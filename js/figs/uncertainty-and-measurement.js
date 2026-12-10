/* ==========================================================================
   RNLearn — Uncertainty and Measurement (Waves of Possibility, Part 4)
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

  var QM_PART = 4;
  FIG['fig-qm-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-qm4-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Waves and Fourier', color: AMBER },
      { name: 'Uncertainty', color: BLUE },
      { name: 'Measurement', color: GREEN }
    ], [
      { year: '1822', icon: '🔥', era: 0, sec: 3, title: 'Fourier’s analysis', text: 'Joseph Fourier shows that any shape can be built by adding waves, in his theory of how heat flows.' },
      { year: '1925', icon: '✖️', era: 1, sec: 6, title: 'xp − px = iħ', text: 'Max Born and Pascual Jordan, and independently Paul Dirac, find that position and momentum do not commute: the order of multiplication matters.' },
      { year: 'Mar 1927', icon: '🔭', era: 1, sec: 4, title: 'Heisenberg’s uncertainty paper', text: 'Werner Heisenberg argues, with his gamma-ray microscope, that position and momentum cannot both be sharply defined.' },
      { year: 'Jul 1927', icon: '📐', era: 1, sec: 4, title: 'Kennard’s proof', text: 'Earle Kennard proves the precise inequality Δx Δp ≥ ħ/2.' },
      { year: 'Sep 1927', icon: '☯️', era: 2, sec: 5, title: 'Complementarity', text: 'At a conference in Como, Niels Bohr presents complementarity: wave and particle pictures are mutually exclusive but both necessary.' },
      { year: '1929', icon: '🧮', era: 1, sec: 6, title: 'Robertson’s generalisation', text: 'Howard Percy Robertson extends the uncertainty relation to any pair of observables.' },
      { year: '1930', icon: '📦', era: 2, sec: 5, title: 'Einstein’s box', text: 'At the Solvay Conference Einstein proposes a box of light to beat the energy–time uncertainty. Bohr refutes him overnight using Einstein’s own general relativity.' },
      { year: '1932', icon: '📉', era: 2, sec: 6, title: 'The projection postulate', text: 'John von Neumann formalises measurement: the state jumps to the eigenstate corresponding to the result.' },
      { year: '2012', icon: '🌀', era: 2, sec: 5, title: 'Error and disturbance measured', text: 'Experiments with neutron spins test Masanao Ozawa’s refined relation between measurement error and disturbance.' }
    ]);
  };

  /* Wave packet builder */
  FIG['fig-qm-packet'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var sk = 0.25, nW = 25, K0 = 4;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qm-wp-s', label: 'Spread of wavelengths (momentum spread Δp)', min: 0.08, max: 1.2, step: 0.01, value: sk, onChange: function (v) { sk = v; draw(); } });
    FIG.slider(ctr, { id: 'qm-wp-n', label: 'Number of waves added', min: 1, max: 41, step: 2, value: nW, onChange: function (v) { nW = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 300, 'A wave packet made by adding waves of different wavelengths, and the spread of momenta it contains'), svg = A.svg, fs = A.fs, W = A.W;
      var wide = W >= 560, x0 = 20, x1 = wide ? W * 0.7 : W - 20, top = 20, mid = 120, amp = 80, XR = 20;
      var ks = [], ws = [], half = (nW - 1) / 2, dk = Math.min(0.15, 4 * sk / Math.max(1, half));
      for (var j = -half; j <= half; j++) { var k = K0 + j * dk; ks.push(k); ws.push(Math.exp(-Math.pow(j * dk, 2) / (2 * sk * sk))); }
      var norm = ws.reduce(function (a, b) { return a + b; }, 0);
      var re = [], env = [], envn = [];
      for (var i = 0; i <= 600; i++) {
        var x = -XR + 2 * XR * i / 600, r = 0, im = 0;
        for (var q = 0; q < ks.length; q++) { r += ws[q] * Math.cos(ks[q] * x); im += ws[q] * Math.sin(ks[q] * x); }
        r /= norm; im /= norm; var m = Math.sqrt(r * r + im * im), X = x0 + (x1 - x0) * i / 600;
        re.push([X, mid - amp * r]); env.push([X, mid - amp * m]); envn.push([X, mid + amp * m]);
      }
      el('line', { x1: x0, y1: mid, x2: x1, y2: mid, stroke: c.border }, svg);
      line(svg, env, c.muted, 1.2, { 'stroke-dasharray': '4 3' }); line(svg, envn, c.muted, 1.2, { 'stroke-dasharray': '4 3' });
      line(svg, re, BLUE, 2);
      txt(svg, x0, top - 4, 'position space: the packet ψ(x)', { anchor: 'start', size: fs(9.5), fill: c.ink2 });
      /* component waves strip */
      var sy = 236; txt(svg, x0, sy - 30, 'three of the ' + ks.length + ' component waves', { anchor: 'start', size: fs(9), fill: c.muted });
      [0, Math.floor(ks.length / 2), ks.length - 1].filter(function (v, i, a) { return a.indexOf(v) === i; }).forEach(function (q, idx) {
        var pts = []; for (var i = 0; i <= 300; i++) { var x = -XR + 2 * XR * i / 300; pts.push([x0 + (x1 - x0) * i / 300, sy + idx * 22 - 8 * Math.cos(ks[q] * x)]); }
        line(svg, pts, [PURPLE, TEAL, AMBER][idx], 1.2, { opacity: 0.8 });
      });
      if (wide) {
        var F = { L: x1 + 40, R: W - 10 }, bmax = 1, by = 196, bt = 30;
        txt(svg, (F.L + F.R) / 2, top - 4, 'momentum space', { size: fs(9.5), fill: c.ink2 });
        el('line', { x1: F.L, y1: by, x2: F.R, y2: by, stroke: c.muted }, svg);
        var kmin = K0 - 3.5, kmax = K0 + 3.5;
        function KX(k) { return F.L + (k - kmin) / (kmax - kmin) * (F.R - F.L); }
        ks.forEach(function (k, q) { if (k < kmin || k > kmax) return; el('line', { x1: KX(k), y1: by, x2: KX(k), y2: by - ws[q] * (by - bt), stroke: GREEN, 'stroke-width': 2.5 }, svg); });
        txt(svg, (F.L + F.R) / 2, by + 16, 'wavenumber k = p/ħ', { size: fs(9), fill: c.muted });
      }
      var dx = 1 / (2 * sk);
      out.innerHTML = 'Momentum spread Δk = ' + sk.toFixed(2) + ' gives a packet of width Δx ≈ 1/(2Δk) = <strong>' + dx.toFixed(2) + '</strong> (same units), so <strong>Δx Δk ≈ ½</strong>, or Δx Δp ≈ ħ/2.' + (nW < 9 ? ' With only ' + nW + ' wave' + (nW > 1 ? 's' : '') + ', the packet repeats or never localises: add more.' : '') +
        NOTE + 'A single wave of one wavelength has a definite momentum but stretches forever. To confine the particle you must add many wavelengths, which spreads the momentum. Narrow in position means wide in momentum, and vice versa: the uncertainty principle is a property of waves.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Measurement: random outcomes and collapse */
  FIG['fig-qm-measure'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var P0 = [0.6, 0.3, 0.1], state = null, tally = [0, 0, 0], last = null;
    var svgWrap = div('', container);
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Measure energy', onClick: function () { measure(1, false); } });
    FIG.button(row, { label: 'Prepare and measure 100 times', onClick: function () { measure(100, true); } });
    FIG.button(row, { label: 'Prepare a fresh superposition', onClick: function () { state = null; last = null; draw(); } });
    FIG.button(row, { label: 'Clear tally', onClick: function () { tally = [0, 0, 0]; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function pick() { var r = Math.random(), s = 0; for (var i = 0; i < 3; i++) { s += P0[i]; if (r < s) return i; } return 2; }
    function measure(n, fresh) {
      for (var k = 0; k < n; k++) {
        var res = (state !== null && !fresh) ? state : pick();
        if (fresh) { tally[res]++; } else { if (state === null) tally[res]++; }
        state = res; last = res;
      }
      if (fresh) state = null;
      draw();
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 220, 'Probabilities of three energy outcomes and the tally of measurement results'), svg = A.svg, fs = A.fs, W = A.W;
      var half = W / 2, cur = state === null ? P0 : [0, 0, 0].map(function (v, i) { return i === state ? 1 : 0; });
      function bars(ox, w, vals, col, title, labs) {
        txt(svg, ox + w / 2, 16, title, { size: fs(10), fill: c.ink2, weight: 600 });
        var bw = w / 3 * 0.55, base = 180, hmax = 140;
        el('line', { x1: ox + 10, y1: base, x2: ox + w - 10, y2: base, stroke: c.muted }, svg);
        vals.forEach(function (v, i) {
          var x = ox + w * (i + 0.5) / 3;
          el('rect', { x: x - bw / 2, y: base - v * hmax, width: bw, height: v * hmax, fill: col, rx: 2, opacity: i === last ? 1 : 0.75 }, svg);
          txt(svg, x, base - v * hmax - 5, labs[i], { size: fs(9.5), fill: c.ink2 });
          txt(svg, x, base + 15, 'E' + (i + 1), { size: fs(10), fill: c.ink2, weight: 700 });
        });
      }
      bars(0, half - 10, cur, BLUE, state === null ? 'state: superposition' : 'state after measurement', cur.map(function (v) { return Math.round(v * 100) + '%'; }));
      var tot = tally[0] + tally[1] + tally[2];
      bars(half + 10, half - 10, tally.map(function (v) { return tot ? v / tot : 0; }), GREEN, 'tally of results (' + tot + ')', tally.map(function (v) { return String(v); }));
      out.innerHTML = (state === null ? 'The particle is in a superposition with probabilities |c₁|² = 0.6, |c₂|² = 0.3, |c₃|² = 0.1. Measuring its energy will give one of E₁, E₂ or E₃ at random.' : 'The measurement gave <strong>E' + (state + 1) + '</strong>, and the state has <strong>collapsed</strong> to that energy state. Measure again and you will get E' + (state + 1) + ' every time, until you prepare a fresh superposition.') +
        NOTE + 'Each individual result is unpredictable; only the frequencies over many freshly prepared systems follow Born’s rule. The tally counts only the first measurement on each fresh superposition. Use “Prepare and measure 100 times” to watch it approach 60 : 30 : 10.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Spreading of a free wave packet */
  FIG['fig-qm-spread'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var s0 = 1, t = 0, tLast = 0, v = 1.2;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qm-sp-w', label: 'Initial width of the packet', min: 0.3, max: 3, step: 0.05, value: s0, onChange: function (x) { s0 = x; t = 0; } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Restart', onClick: function () { t = 0; } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var parts = null, lastWrite = -1;
    function build() {
      var c = C(), A = newSVG(svgWrap, container, 200, 'A free wave packet moving to the right and spreading out'), svg = A.svg, fs = A.fs, W = A.W;
      el('line', { x1: 10, y1: 170, x2: W - 10, y2: 170, stroke: c.muted }, svg);
      var ghost = el('polyline', { fill: 'none', stroke: c.border, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, svg);
      var area = el('polygon', { fill: BLUE, opacity: 0.25 }, svg), curve = el('polyline', { fill: 'none', stroke: BLUE, 'stroke-width': 2.4 }, svg);
      txt(svg, 14, 18, 'dashed: the packet at the start', { anchor: 'start', size: fs(9), fill: c.muted });
      parts = { W: W, ghost: ghost, area: area, curve: curve };
    }
    function frameStep() {
      if (!parts) return;
      var P = parts, W = P.W, xr = 30, st = s0 * Math.sqrt(1 + Math.pow(t / (2 * s0 * s0), 2)), xc = -20 + v * t, pts = [], gp = [];
      if (xc > 24) { t = 0; xc = -20; st = s0; }
      var hmax = 140 * Math.min(1, 1 / s0) * 0.9;
      for (var i = 0; i <= 300; i++) {
        var x = -xr + 2 * xr * i / 300, X = 10 + (W - 20) * i / 300;
        var d = (s0 / st) * Math.exp(-Math.pow(x - xc, 2) / (2 * st * st)), g = Math.exp(-Math.pow(x + 20, 2) / (2 * s0 * s0));
        pts.push(X.toFixed(1) + ',' + (170 - d * hmax).toFixed(1)); gp.push(X.toFixed(1) + ',' + (170 - g * hmax).toFixed(1));
      }
      P.curve.setAttribute('points', pts.join(' ')); P.area.setAttribute('points', '10,170 ' + pts.join(' ') + ' ' + (W - 10) + ',170'); P.ghost.setAttribute('points', gp.join(' '));
      var k = Math.round(st * 10);
      if (k !== lastWrite) { lastWrite = k; out.innerHTML = 'Width now <strong>' + st.toFixed(2) + '</strong> (started at ' + s0.toFixed(2) + ').' + NOTE + 'A narrow packet contains a wide range of momenta, so its parts travel at different speeds and it spreads quickly; a wide packet spreads slowly. The width grows as σ(t) = σ₀√(1 + (ħt/2mσ₀²)²). For an electron localised to 0.1 nm, the width doubles in about 3 × 10⁻¹⁶ s.</span>'; }
    }
    build(); frameStep();
    FIG.animate(figEl, function (ts) { var dt = tLast ? Math.min(0.05, (ts - tLast) / 1000) : 0.016; tLast = ts; t += dt * 4; frameStep(); });
    onResize(function () { build(); frameStep(); });
    onTheme(function () { build(); frameStep(); });
  };

  FIG['fig-quiz-qm4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A wave with a single, exact wavelength…', options: ['Is perfectly localised', 'Has a definite momentum but is spread over all space', 'Has no momentum', 'Cannot exist even approximately'], answer: 1, explanation: 'Localising requires adding many wavelengths.' },
      { question: 'Kennard’s precise form of the uncertainty relation is…', options: ['Δx Δp ≥ ħ/2', 'Δx Δp = 0', 'Δx + Δp ≥ h', 'Δx Δp ≤ ħ'], answer: 0, explanation: 'Gaussian packets achieve the equality.' },
      { question: 'Making a wave packet narrower in position…', options: ['Narrows its momentum spread', 'Widens its momentum spread', 'Leaves momentum unchanged', 'Stops it moving'], answer: 1, explanation: 'Narrow in x means wide in p.' },
      { question: 'The uncertainty principle is mainly…', options: ['A limit of poor instruments', 'A property of waves: no state has both sharp position and sharp momentum', 'Only true for electrons', 'Only true at high energy'], answer: 1, explanation: 'It concerns the state itself, not just clumsy measurement.' },
      { question: 'In quantum mechanics, measurable quantities are represented by…', options: ['Numbers', 'Operators', 'Probabilities', 'Wavelengths'], answer: 1, explanation: 'Their eigenvalues are the possible results.' },
      { question: 'Measuring the energy of a superposition of E₁ and E₂ gives…', options: ['The average of E₁ and E₂', 'Either E₁ or E₂, at random', 'Always E₁', 'E₁ + E₂'], answer: 1, explanation: 'With probabilities |c₁|² and |c₂|².' },
      { question: 'Immediately repeating the same measurement gives…', options: ['A new random result', 'The same result', 'Zero', 'The average'], answer: 1, explanation: 'The state has collapsed to the measured eigenstate.' },
      { question: 'xp − px = iħ means that…', options: ['Position and momentum commute', 'The order of measuring position and momentum matters', 'Momentum is imaginary', 'Position is zero'], answer: 1, explanation: 'Non-commuting observables cannot both be sharp.' },
      { question: 'The uncertainty principle explains why atoms do not collapse because…', options: ['Electrons repel the nucleus', 'Squeezing the electron closer raises its kinetic energy', 'The nucleus is too small', 'Atoms are cold'], answer: 1, explanation: 'A balance between kinetic and potential energy sets the size, about 0.05 nm.' },
      { question: 'A free wave packet over time…', options: ['Stays the same width', 'Spreads, faster if it started narrow', 'Shrinks', 'Splits in two'], answer: 1, explanation: 'Its momentum components travel at different speeds.' }
    ]);
  };

})();
