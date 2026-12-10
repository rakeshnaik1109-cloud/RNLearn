/* ==========================================================================
   RNLearn — Quantum Technology (Waves of Possibility, Part 10)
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

  var QM_PART = 10;
  FIG['fig-qm-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-qm10-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'First quantum revolution', color: AMBER },
      { name: 'Quantum information', color: BLUE },
      { name: 'Building quantum machines', color: GREEN }
    ], [
      { year: '1917', icon: '✨', era: 0, sec: 3, title: 'Stimulated emission', text: 'Einstein shows that light can stimulate an excited atom to emit an identical photon, the principle of the laser.' },
      { year: '1947', icon: '🔌', era: 0, sec: 3, title: 'The transistor', text: 'John Bardeen, Walter Brattain and William Shockley at Bell Labs build the first transistor, made possible by the quantum theory of solids.' },
      { year: '1954', icon: '📡', era: 0, sec: 3, title: 'The maser', text: 'Charles Townes and colleagues amplify microwaves by stimulated emission in ammonia molecules.' },
      { year: '1955', icon: '⏱️', era: 0, sec: 3, title: 'The caesium clock', text: 'Louis Essen and Jack Parry build the first accurate atomic clock at the National Physical Laboratory. In 1967 the second is redefined by caesium.' },
      { year: '1960', icon: '🔴', era: 0, sec: 3, title: 'The laser', text: 'Theodore Maiman at Hughes Research Laboratories makes a ruby crystal emit the first laser light.' },
      { year: '1982', icon: '💭', era: 1, sec: 4, title: 'Simulating physics', text: 'Richard Feynman argues that only a quantum computer could efficiently simulate quantum systems.' },
      { year: '1984', icon: '🔑', era: 1, sec: 6, title: 'BB84', text: 'Charles Bennett and Gilles Brassard propose quantum key distribution, secured by the laws of physics.' },
      { year: '1994', icon: '🔓', era: 1, sec: 5, title: 'Shor’s algorithm', text: 'Peter Shor shows that a quantum computer could factor large numbers efficiently, threatening widely used encryption.' },
      { year: '1995', icon: '🛡️', era: 1, sec: 7, title: 'Quantum error correction', text: 'Shor, and independently Andrew Steane, show that quantum information can be protected from errors despite the no-cloning theorem.' },
      { year: '1996', icon: '🔍', era: 1, sec: 5, title: 'Grover’s search', text: 'Lov Grover finds a quantum algorithm that searches an unsorted list in about √N steps.' },
      { year: '2017', icon: '🛰️', era: 2, sec: 6, title: 'Quantum keys from space', text: 'The Micius satellite distributes quantum keys to ground stations over 1200 km.' },
      { year: '2019', icon: '🏁', era: 2, sec: 7, title: 'Quantum advantage claimed', text: 'Google’s 53-qubit Sycamore processor performs a sampling task estimated to be very hard for classical supercomputers.' },
      { year: '2024', icon: '📉', era: 2, sec: 7, title: 'Below threshold', text: 'Error-corrected logical qubits improve as more physical qubits are added; NIST publishes its first post-quantum encryption standards.' },
      { year: '2025', icon: '🎉', era: 2, sec: 1, title: 'International Year of Quantum', text: 'The United Nations marks a century since the birth of quantum mechanics.' }
    ]);
  };

  /* Two-qubit circuit playground */
  FIG['fig-qm-qubit'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var a = [1, 0, 0, 0], hist = [], shots = null, R2 = Math.SQRT1_2;
    var row = div('', container); row.style.cssText = ROW_CSS;
    function gate(label, fn) { var b = btn(label, row); b.addEventListener('click', function () { fn(); hist.push(label); shots = null; draw(); }); }
    function H(q) { var m = q === 0 ? 2 : 1, n = a.slice(); for (var i = 0; i < 4; i++) if (!(i & m)) { n[i] = R2 * (a[i] + a[i | m]); n[i | m] = R2 * (a[i] - a[i | m]); } a = n; }
    function X(q) { var m = q === 0 ? 2 : 1, n = a.slice(); for (var i = 0; i < 4; i++) n[i] = a[i ^ m]; a = n; }
    function Z(q) { var m = q === 0 ? 2 : 1; for (var i = 0; i < 4; i++) if (i & m) a[i] = -a[i]; }
    gate('H on A', function () { H(0); }); gate('H on B', function () { H(1); });
    gate('X on A', function () { X(0); }); gate('X on B', function () { X(1); });
    gate('Z on A', function () { Z(0); }); gate('Z on B', function () { Z(1); });
    gate('CNOT A→B', function () { var t = a[2]; a[2] = a[3]; a[3] = t; });
    var row2 = div('', container); row2.style.cssText = ROW_CSS;
    FIG.button(row2, { label: 'Measure 100 times', onClick: function () { shots = [0, 0, 0, 0]; for (var s = 0; s < 100; s++) { var r = Math.random(), k = 0, acc = a[0] * a[0]; while (r > acc && k < 3) { k++; acc += a[k] * a[k]; } shots[k]++; } draw(); } });
    FIG.button(row2, { label: 'Reset to |00⟩', onClick: function () { a = [1, 0, 0, 0]; hist = []; shots = null; draw(); } });
    var svgWrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), S = newSVG(svgWrap, container, 230, 'Amplitudes of the four basis states of two qubits'), svg = S.svg, fs = S.fs, W = S.W;
      var L = 50, Rr = W - 16, mid = 110, h = 80, bw = (Rr - L) / 4;
      el('line', { x1: L, y1: mid, x2: Rr, y2: mid, stroke: c.muted }, svg);
      txt(svg, L - 8, mid - h + 4, '+1', { anchor: 'end', size: fs(9), fill: c.muted }); txt(svg, L - 8, mid + h + 4, '−1', { anchor: 'end', size: fs(9), fill: c.muted });
      txt(svg, 12, mid, 'amplitude', { size: fs(10), fill: c.muted, rotate: -90 });
      ['|00⟩', '|01⟩', '|10⟩', '|11⟩'].forEach(function (lab, i) {
        var x = L + i * bw + bw * 0.2, v = a[i], hh = Math.abs(v) * h;
        el('rect', { x: x, y: v >= 0 ? mid - hh : mid, width: bw * 0.6, height: Math.max(0.5, hh), rx: 3, fill: v >= 0 ? BLUE : RED, 'fill-opacity': 0.85 }, svg);
        txt(svg, x + bw * 0.3, 214, lab, { size: fs(12), weight: 700, fill: c.ink });
        txt(svg, x + bw * 0.3, v >= 0 ? mid - hh - 6 : mid + hh + 14, (Math.abs(v) < 1e-9 ? '0' : v.toFixed(2)) + (shots ? '  (' + shots[i] + ')' : ''), { size: fs(10), fill: c.ink2 });
      });
      var ent = Math.abs(a[0] * a[3] - a[1] * a[2]) > 1e-6;
      var probs = a.map(function (v) { return Math.round(v * v * 100) + '%'; });
      out.innerHTML = 'Circuit: <strong>' + (hist.length ? hist.slice(-10).join(' → ') : 'nothing yet') + '</strong>. Probabilities for 00, 01, 10, 11: ' + probs.join(', ') + '. ' + (ent ? '<strong>The qubits are entangled.</strong>' : 'The qubits are not entangled.') + (shots ? ' Measured counts in brackets.' : '') +
        NOTE + 'Two qubits, A and B, have four amplitudes; n qubits have 2ⁿ. H (Hadamard) makes superpositions, X flips a qubit, Z flips the sign of its |1⟩ part, and CNOT flips B when A is 1. Try H on A then CNOT: the Bell state, half |00⟩ and half |11⟩. Measuring gives just one outcome each time, with probability equal to the amplitude squared.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Grover search */
  FIG['fig-qm-grover'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 5, N, amp, mark, k;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qm-gr-n', label: 'Number of qubits (list of 2ⁿ items)', min: 2, max: 8, step: 1, value: n, onChange: function (v) { n = Math.round(v); reset(); } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'One Grover step', onClick: function () { step(); draw(); } });
    FIG.button(row, { label: 'Start again', onClick: function () { reset(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function reset() { N = Math.pow(2, n); amp = []; for (var i = 0; i < N; i++) amp.push(1 / Math.sqrt(N)); mark = Math.floor(Math.random() * N); k = 0; draw(); }
    function step() { amp[mark] = -amp[mark]; var m = 0; for (var i = 0; i < N; i++) m += amp[i]; m /= N; for (var j = 0; j < N; j++) amp[j] = 2 * m - amp[j]; k++; }
    function draw() {
      var c = C(), S = newSVG(svgWrap, container, 220, 'Amplitudes of every item in a Grover search, with the marked item growing'), svg = S.svg, fs = S.fs, W = S.W;
      var L = 40, Rr = W - 12, mid = 120, h = 95, bw = (Rr - L) / N, mean = 0;
      for (var i = 0; i < N; i++) mean += amp[i]; mean /= N;
      el('line', { x1: L, y1: mid, x2: Rr, y2: mid, stroke: c.muted }, svg);
      for (var j = 0; j < N; j++) {
        var v = amp[j], hh = Math.abs(v) * h;
        el('rect', { x: L + j * bw + bw * 0.1, y: v >= 0 ? mid - hh : mid, width: Math.max(0.8, bw * 0.8), height: Math.max(0.5, hh), fill: j === mark ? RED : BLUE, 'fill-opacity': 0.85 }, svg);
      }
      el('line', { x1: L, y1: mid - mean * h, x2: Rr, y2: mid - mean * h, stroke: AMBER, 'stroke-dasharray': '5 3', 'stroke-width': 1.5 }, svg);
      txt(svg, Rr, mid - mean * h - 5, 'average', { anchor: 'end', size: fs(9), fill: AMBER });
      txt(svg, L + mark * bw + bw / 2, mid + 22 + (amp[mark] < 0 ? Math.abs(amp[mark]) * h : 0), 'marked', { size: fs(9), weight: 700, fill: RED });
      txt(svg, 12, mid, 'amplitude', { size: fs(10), fill: c.muted, rotate: -90 });
      var p = amp[mark] * amp[mark], opt = Math.floor(Math.PI / 4 * Math.sqrt(N));
      out.innerHTML = 'Searching <strong>' + N + '</strong> items. After <strong>' + k + '</strong> step' + (k === 1 ? '' : 's') + ', measuring finds the marked item with probability <strong>' + (100 * p).toFixed(1) + '%</strong>. The best number of steps is about (π/4)√N = <strong>' + opt + '</strong>; a classical search needs ' + (N / 2) + ' checks on average.' +
        NOTE + 'Each step flips the sign of the marked item’s amplitude (the oracle), then reflects every amplitude about the average (dashed). The marked amplitude grows while the rest shrink. Go too far and it shrinks again: quantum search works by interference, not by checking every item at once.</span>';
    }
    reset();
    onResize(draw);
    onTheme(draw);
  };

  /* BB84 quantum key distribution */
  FIG['fig-qm-bb84'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var eve = false, rows = [];
    choices(container, ['No eavesdropper', 'Eve intercepts every photon'], 0, function (i) { eve = i === 1; rows = []; draw(); });
    var row = div('', container); row.style.cssText = ROW_CSS;
    FIG.button(row, { label: 'Send 10 photons', onClick: function () { send(10); } });
    FIG.button(row, { label: 'Send 500 photons', onClick: function () { send(500); } });
    FIG.button(row, { label: 'Clear', onClick: function () { rows = []; draw(); } });
    var tw = div('', container); tw.style.cssText = 'overflow-x:auto;';
    var out = div('', container); out.style.cssText = READ_CSS;
    function rb() { return Math.random() < 0.5 ? 0 : 1; }
    function send(N) {
      for (var i = 0; i < N; i++) {
        var r = { ab: rb(), aB: rb(), bB: rb() }, bit = r.ab, basis = r.aB;
        if (eve) { r.eB = rb(); r.eb = r.eB === basis ? bit : rb(); bit = r.eb; basis = r.eB; }
        r.bb = r.bB === basis ? bit : rb();
        rows.push(r);
      }
      draw();
    }
    function pol(bit, B) { return B === 0 ? (bit ? '↔' : '↕') : (bit ? '⤡' : '⤢'); }
    function draw() {
      var show = rows.slice(-12), td = 'padding:0.3rem 0.4rem;text-align:center;border-top:1px solid var(--border);';
      var h = '<table style="width:100%;border-collapse:collapse;font-family:var(--font-sans);font-size:0.82rem;"><thead><tr style="color:var(--ink-muted);"><th style="' + td + '">Alice’s bit</th><th style="' + td + '">Alice sends</th>' + (eve ? '<th style="' + td + '">Eve’s basis</th>' : '') + '<th style="' + td + '">Bob’s basis</th><th style="' + td + '">Bob’s bit</th><th style="' + td + '">Same basis?</th><th style="' + td + '">Match?</th></tr></thead><tbody>';
      show.forEach(function (r) {
        var keep = r.aB === r.bB, ok = r.ab === r.bb;
        h += '<tr style="' + (keep ? '' : 'opacity:0.45;') + '"><td style="' + td + '">' + r.ab + '</td><td style="' + td + 'font-size:1rem;">' + pol(r.ab, r.aB) + '</td>' + (eve ? '<td style="' + td + '">' + (r.eB ? '×' : '+') + '</td>' : '') + '<td style="' + td + '">' + (r.bB ? '×' : '+') + '</td><td style="' + td + '">' + r.bb + '</td><td style="' + td + '">' + (keep ? 'keep' : 'discard') + '</td><td style="' + td + 'font-weight:700;color:' + (!keep ? 'var(--ink-faint)' : ok ? GREEN : RED) + ';">' + (keep ? (ok ? '✓' : '✗ error') : '–') + '</td></tr>';
      });
      h += '</tbody></table>';
      tw.innerHTML = rows.length ? h : '';
      var kept = 0, err = 0; rows.forEach(function (r) { if (r.aB === r.bB) { kept++; if (r.ab !== r.bb) err++; } });
      out.innerHTML = rows.length ? '<strong>' + rows.length + '</strong> photons sent; <strong>' + kept + '</strong> kept after comparing bases; error rate in the kept bits <strong>' + (kept ? (100 * err / kept).toFixed(1) : '0') + '%</strong>' + (eve ? ' (Eve’s interception causes about 25%).' : ' (with no eavesdropper, 0% apart from equipment noise).') : 'Send some photons. Each row shows one photon (the last 12 are listed).';
      out.innerHTML += NOTE + 'Alice encodes each random bit as a polarisation in a randomly chosen basis, + (↕ ↔) or × (⤢ ⤡). Bob measures in his own random basis. They then announce their bases, not their bits, and keep only the rows where the bases matched. An eavesdropper must measure without knowing the basis, so she disturbs the photons and leaves errors that Alice and Bob detect by comparing a sample of their key.</span>';
    }
    draw();
  };

  FIG['fig-quiz-qm10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The laser works by…', options: ['Heating a filament', 'Stimulated emission of identical photons', 'Tunnelling', 'Nuclear fusion'], answer: 1, explanation: 'Predicted by Einstein in 1917.' },
      { question: 'Since 1967 the second has been defined by…', options: ['The Earth’s rotation', 'A frequency of caesium atoms', 'A pendulum', 'The speed of light'], answer: 1, explanation: '9 192 631 770 oscillations of a caesium transition.' },
      { question: 'A register of n qubits is described by…', options: ['n numbers', '2n numbers', '2ⁿ amplitudes', 'One number'], answer: 2, explanation: 'Which is why classical simulation becomes impossible quickly.' },
      { question: 'Applying H to A and then CNOT (A→B) to |00⟩ produces…', options: ['|11⟩', 'An entangled Bell state', '|01⟩', 'Nothing'], answer: 1, explanation: '(|00⟩ + |11⟩)/√2.' },
      { question: 'Shor’s algorithm efficiently…', options: ['Sorts lists', 'Factors large numbers', 'Searches the internet', 'Compresses files'], answer: 1, explanation: 'Threatening RSA encryption.' },
      { question: 'Grover’s algorithm searches N items in about…', options: ['1 step', '√N steps', 'N/2 steps', 'log N steps'], answer: 1, explanation: 'A quadratic speed-up.' },
      { question: 'BB84 is secure because…', options: ['Its keys are long', 'Measuring an unknown quantum state disturbs it, revealing eavesdroppers', 'It uses satellites', 'Photons are fast'], answer: 1, explanation: 'And unknown quantum states cannot be copied.' },
      { question: 'The no-cloning theorem says…', options: ['Sheep cannot be cloned', 'An unknown quantum state cannot be copied perfectly', 'Qubits cannot be measured', 'Information is lost'], answer: 1, explanation: 'Wootters and Zurek, 1982.' },
      { question: 'Quantum error correction protects information by…', options: ['Copying qubits', 'Spreading one logical qubit across many physical qubits', 'Cooling to absolute zero', 'Avoiding measurement'], answer: 1, explanation: 'Errors are detected without measuring the stored information.' },
      { question: 'Quantum computers are fast because they…', options: ['Try every answer in parallel and read them all', 'Use interference to amplify right answers and cancel wrong ones', 'Run at higher clock speeds', 'Use more electricity'], answer: 1, explanation: 'A measurement reveals only one outcome.' }
    ]);
  };

})();
