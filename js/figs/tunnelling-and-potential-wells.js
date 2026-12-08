/* ==========================================================================
   RNLearn — Tunnelling and Potential Wells (Waves of Possibility, Part 5)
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

  var QM_PART = 5;
  FIG['fig-qm-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-qm5-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Discovery', color: BLUE },
      { name: 'Nuclei and stars', color: RED },
      { name: 'Devices', color: GREEN }
    ], [
      { year: '1927', icon: '🧪', era: 0, sec: 3, title: 'Hund’s molecules', text: 'Friedrich Hund realises that molecules can switch between mirror-image shapes by passing through an energy barrier: the first recognition of tunnelling.' },
      { year: '1928', icon: '☢️', era: 1, sec: 5, title: 'Alpha decay explained', text: 'George Gamow, and independently Ronald Gurney and Edward Condon, explain alpha decay as tunnelling out of the nucleus.' },
      { year: '1928', icon: '⚡', era: 0, sec: 6, title: 'Field emission', text: 'Ralph Fowler and Lothar Nordheim explain how strong electric fields pull electrons out of cold metals by tunnelling.' },
      { year: '1929', icon: '☀️', era: 1, sec: 5, title: 'Why stars shine', text: 'Robert Atkinson and Fritz Houtermans show that tunnelling lets nuclei fuse in stars at temperatures far below the classical requirement.' },
      { year: '1957', icon: '🔌', era: 2, sec: 6, title: 'The tunnel diode', text: 'Leo Esaki at Sony builds a diode in which electrons tunnel through a thin junction. Nobel Prize 1973.' },
      { year: '1962', icon: '🧲', era: 2, sec: 6, title: 'Josephson effect', text: 'Brian Josephson predicts that pairs of electrons tunnel between superconductors, producing a current with no voltage.' },
      { year: '1981', icon: '🔍', era: 2, sec: 6, title: 'The tunnelling microscope', text: 'Gerd Binnig and Heinrich Rohrer at IBM Zurich image individual atoms using the tunnelling current to a sharp tip. Nobel Prize 1986.' },
      { year: '1985', icon: '🌀', era: 2, sec: 6, title: 'Tunnelling in a circuit', text: 'John Clarke, Michel Devoret and John Martinis show that a whole superconducting circuit can tunnel and has quantised energy levels. Nobel Prize 2025.' }
    ]);
  };

  /* Time-dependent tunnelling simulation (Visscher's method, ħ = m = 1) */
  FIG['fig-qm-tunnel'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 800, DX = 0.1, DT = 0.004, K0 = 2, E0 = K0 * K0 / 2, X0 = 20, SIG = 3, BX = 40;
    var ratio = 1.2, wid = 1, R = new Float64Array(N), I = new Float64Array(N), V = new Float64Array(N), t = 0, done = false, Tm = null;
    var wrap = div('', container), cv;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qm-tn-h', label: 'Barrier height (× the particle’s average energy)', min: 0, max: 3, step: 0.05, value: ratio, onChange: function (v) { ratio = v; reset(); } });
    FIG.slider(ctr, { id: 'qm-tn-w', label: 'Barrier width', min: 0.2, max: 3, step: 0.1, value: wid, onChange: function (v) { wid = v; reset(); } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Fire again', onClick: function () { reset(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function reset() {
      for (var j = 0; j < N; j++) {
        var x = j * DX, g = Math.exp(-Math.pow(x - X0, 2) / (4 * SIG * SIG));
        R[j] = g * Math.cos(K0 * x); I[j] = g * Math.sin(K0 * x - K0 * K0 * DT / 4);
        V[j] = (x >= BX && x < BX + wid) ? ratio * E0 : 0;
      }
      var s = 0; for (var k = 0; k < N; k++) s += R[k] * R[k] + I[k] * I[k];
      s = Math.sqrt(s * DX); for (var k2 = 0; k2 < N; k2++) { R[k2] /= s; I[k2] /= s; }
      t = 0; done = false; Tm = null; write();
    }
    function step() {
      var c = 1 / (2 * DX * DX), j;
      for (j = 1; j < N - 1; j++) R[j] += DT * (-c * (I[j + 1] - 2 * I[j] + I[j - 1]) + V[j] * I[j]);
      for (j = 1; j < N - 1; j++) I[j] -= DT * (-c * (R[j + 1] - 2 * R[j] + R[j - 1]) + V[j] * R[j]);
      t += DT;
    }
    function Tan() {
      var V0 = ratio * E0, E = E0, a = wid;
      if (V0 === 0) return 1;
      if (Math.abs(E - V0) < 1e-6) return 1 / (1 + V0 * a * a / 2);
      if (E < V0) { var k = Math.sqrt(2 * (V0 - E)), sh = Math.sinh(k * a); return 1 / (1 + V0 * V0 * sh * sh / (4 * E * (V0 - E))); }
      var q = Math.sqrt(2 * (E - V0)), sn = Math.sin(q * a); return 1 / (1 + V0 * V0 * sn * sn / (4 * E * (E - V0)));
    }
    function measured() { var s = 0, j0 = Math.ceil((BX + wid) / DX); for (var j = j0; j < N; j++) s += R[j] * R[j] + I[j] * I[j]; return s * DX; }
    function write() {
      out.innerHTML = 'Barrier ' + (ratio > 1 ? '<strong>higher</strong>' : ratio === 1 ? 'equal to' : '<strong>lower</strong>') + ' than the particle’s average energy (×' + ratio.toFixed(2) + '), width ' + wid.toFixed(1) + '. ' + (Tm === null ? 'Watch the packet hit the barrier…' : 'Probability of getting through: <strong>' + (Tm * 100).toFixed(1) + '%</strong>') + ' (single-energy formula: ' + (Tan() * 100).toFixed(1) + '%).' +
        NOTE + 'Classically, a particle passes every barrier lower than its energy and none higher. Quantum mechanically, part of the wave leaks through even a barrier that is too high, and part bounces off even a barrier that is too low. The packet contains a spread of energies, so its transmission differs a little from the single-energy formula.</span>';
    }
    function mk() { cv = canvasIn(wrap, container, 240, 'A wave packet striking a potential barrier, partly reflecting and partly tunnelling through'); }
    function draw() {
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H, base = H - 30, top = 20, xs = (W - 20) / (N * DX), pmax = 0.22;
      function X(x) { return 10 + x * xs; }
      ctx.clearRect(0, 0, W, H);
      var eY = base - (E0 / (3.2 * E0)) * (base - top);
      ctx.fillStyle = RED; ctx.globalAlpha = 0.25; var bh = ratio / 3.2 * (base - top); ctx.fillRect(X(BX), base - bh, Math.max(2, wid * xs), bh); ctx.globalAlpha = 1;
      ctx.strokeStyle = RED; ctx.lineWidth = 1.5; ctx.strokeRect(X(BX), base - bh, Math.max(2, wid * xs), bh);
      ctx.strokeStyle = AMBER; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(10, eY); ctx.lineTo(W - 10, eY); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = AMBER; ctx.font = '11px ' + FIG.getCSSVar('--font-sans'); ctx.textAlign = 'left'; ctx.fillText('particle’s average energy', 14, eY - 5);
      ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(10, base); ctx.lineTo(W - 10, base); ctx.stroke();
      ctx.fillStyle = BLUE; ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.moveTo(X(0), base);
      for (var j = 0; j < N; j += 2) { var d = R[j] * R[j] + I[j] * I[j]; ctx.lineTo(X(j * DX), base - Math.min(1, d / pmax) * (base - top)); }
      ctx.lineTo(X((N - 1) * DX), base); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = BLUE; ctx.lineWidth = 2; ctx.beginPath();
      for (var j2 = 0; j2 < N; j2 += 2) { var d2 = R[j2] * R[j2] + I[j2] * I[j2], yy = base - Math.min(1, d2 / pmax) * (base - top); if (j2) ctx.lineTo(X(j2 * DX), yy); else ctx.moveTo(X(0), yy); }
      ctx.stroke();
      ctx.fillStyle = c.muted; ctx.textAlign = 'center'; ctx.fillText('blue: probability density |ψ|²     red: barrier', W / 2, base + 18);
    }
    mk(); reset(); draw();
    FIG.animate(figEl, function () {
      if (!done) { for (var k = 0; k < 50; k++) step(); if (t > 22 && Tm === null) { Tm = measured(); write(); } if (t > 28) done = true; }
      else { t += 0.2; if (t > 34) reset(); }
      draw();
    });
    onResize(function () { mk(); draw(); });
    onTheme(draw);
  };

  /* Geiger–Nuttall: alpha energy versus half-life */
  FIG['fig-qm-alpha'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NUC = [
      ['Thorium-232', 4.012, 4.43e17, '14 billion years'], ['Uranium-238', 4.198, 1.41e17, '4.5 billion years'], ['Radium-226', 4.784, 5.05e10, '1600 years'],
      ['Polonium-210', 5.304, 1.196e7, '138 days'], ['Radon-222', 5.490, 3.30e5, '3.8 days'], ['Polonium-218', 6.002, 186, '3.1 minutes'],
      ['Polonium-214', 7.687, 1.643e-4, '164 microseconds'], ['Polonium-212', 8.785, 2.99e-7, '0.3 microseconds']
    ], sel = 1;
    var svgWrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Half-life against alpha-particle energy for eight nuclei, on a logarithmic scale'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 54, R: W - 14, T: 14, B: 224, x0: 3.6, x1: 9.3, y0: 1e-8, y1: 1e19, logY: true, xt: ticks(4, 9, 1, function (v) { return v + ' MeV'; }), yt: [[1e-6, 'µs'], [1, '1 s'], [3.15e7, '1 yr'], [3.15e16, '1 Gyr']], xl: 'energy of the emitted alpha particle', yl: 'half-life' });
      var pts = []; for (var e = 4; e <= 9.1; e += 0.05) { var lt = 138.156 / Math.sqrt(e) - 53.446; if (lt < 19 && lt > -8) pts.push([F.X(e), F.Y(Math.pow(10, lt))]); }
      line(svg, pts, c.muted, 1.4, { 'stroke-dasharray': '5 4' });
      NUC.forEach(function (n, i) {
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': n[0], style: 'cursor:pointer' }, svg), x = F.X(n[1]), y = F.Y(n[2]);
        el('circle', { cx: x, cy: y, r: i === sel ? 8 : 6, fill: i === sel ? RED : c.surface, stroke: RED, 'stroke-width': 2 }, g);
        txt(g, i === 0 ? x - 4 : x + 9, i === 0 ? y - 11 : y - 8, n[0].replace('Polonium', 'Po').replace('Thorium', 'Th').replace('Uranium', 'U').replace('Radium', 'Ra').replace('Radon', 'Rn'), { anchor: i === 0 ? 'end' : 'start', size: fs(9), fill: c.ink2 });
        keyClick(g, function () { sel = i; draw(); });
      });
      var n = NUC[sel];
      out.innerHTML = '<strong>' + n[0] + '</strong> emits alpha particles of ' + n[1] + ' MeV and has a half-life of <strong>' + n[3] + '</strong>.' +
        NOTE + 'Tap a point. Doubling the alpha energy from about 4 to 9 MeV shortens the half-life by more than 24 powers of ten, because the chance of tunnelling through the nuclear barrier depends exponentially on the energy. The dashed line is a Geiger–Nuttall fit to the polonium isotopes; Gamow’s tunnelling theory explains its shape.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Quantum harmonic oscillator */
  function hermite(n, x) { if (n === 0) return 1; var h0 = 1, h1 = 2 * x; for (var k = 1; k < n; k++) { var h2 = 2 * x * h1 - 2 * k * h0; h0 = h1; h1 = h2; } return h1; }
  function fact(n) { var f = 1; for (var k = 2; k <= n; k++) f *= k; return f; }
  FIG['fig-qm-oscillator'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 0, showP = false, NM = 12;
    var labels = []; for (var q = 0; q <= 7; q++) labels.push('n = ' + q);
    labels.push('n = 20');
    choices(container, labels, 0, function (i) { n = i === 8 ? 20 : i; draw(); });
    var svgWrap = div('', container);
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    var tg = FIG.button(row, { label: 'Compare probability with classical', onClick: function () { showP = !showP; tg.textContent = showP ? 'Show wavefunction' : 'Compare probability with classical'; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function psi(n, x) { return Math.pow(Math.PI, -0.25) / Math.sqrt(Math.pow(2, n) * fact(n)) * hermite(n, x) * Math.exp(-x * x / 2); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 300, 'Energy levels and wavefunctions of the quantum harmonic oscillator in its parabolic potential'), svg = A.svg, fs = A.fs, W = A.W;
      var XR = n === 20 ? 7.5 : 5, Emax = n === 20 ? 22 : 9, L = 30, Rr = W - 30, T = 14, B = 280;
      function X(x) { return L + (x + XR) / (2 * XR) * (Rr - L); }
      function Y(E) { return B - E / Emax * (B - T); }
      var par = []; for (var i = 0; i <= 200; i++) { var x = -XR + 2 * XR * i / 200, Vx = x * x / 2; if (Vx <= Emax) par.push([X(x), Y(Vx)]); }
      line(svg, par, c.muted, 1.8);
      var maxn = n === 20 ? 20 : 8;
      for (var m = 0; m <= maxn; m++) { if (n === 20 && m % 4 !== 0 && m !== 20) continue; var Em = m + 0.5, xt = Math.sqrt(2 * Em); el('line', { x1: X(-xt), y1: Y(Em), x2: X(xt), y2: Y(Em), stroke: m === n ? AMBER : c.border, 'stroke-width': m === n ? 2 : 1 }, svg); }
      var En = n + 0.5, xt = Math.sqrt(2 * En), sc = n === 20 ? 2.2 : 1.6, pts = [], cls = [];
      for (var k = 0; k <= 400; k++) {
        var x2 = -XR + 2 * XR * k / 400, p = psi(n, x2), val = showP ? p * p * 2.2 * sc : p * sc;
        pts.push([X(x2), Y(En + val)]);
        if (showP && Math.abs(x2) < xt * 0.995) cls.push([X(x2), Y(En + 2.2 * sc / (Math.PI * Math.sqrt(xt * xt - x2 * x2)))]);
      }
      line(svg, pts, BLUE, 2.2);
      if (showP) line(svg, cls, RED, 1.6, { 'stroke-dasharray': '5 3' });
      [-xt, xt].forEach(function (v) { el('line', { x1: X(v), y1: Y(En) - 4, x2: X(v), y2: Y(En) + 4, stroke: AMBER, 'stroke-width': 2 }, svg); });
      txt(svg, X(XR) - 4, Y(En) - 6, 'E = (' + n + ' + ½)ħω', { anchor: 'end', size: fs(10), fill: AMBER, weight: 700 });
      out.innerHTML = 'Level <strong>n = ' + n + '</strong>: energy (n + ½)ħω = <strong>' + (n + 0.5) + ' ħω</strong>, with ' + n + ' node' + (n === 1 ? '' : 's') + '. The orange ticks mark where a classical particle with this energy would turn round.' +
        NOTE + 'The levels are equally spaced, ħω apart, and the lowest has energy ½ħω, the zero-point energy. The wavefunction leaks a little beyond the classical turning points: tunnelling into the forbidden region. ' + (showP ? 'The dashed red curve is the classical probability, highest near the turning points where a pendulum moves slowest. At high n the quantum curve (blue) averages to it: the correspondence principle.' : 'Try n = 20 with the probability comparison.') + '</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-qm5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Quantum tunnelling means a particle can…', options: ['Pass through a barrier higher than its energy', 'Travel faster than light', 'Create energy', 'Split in two'], answer: 0, explanation: 'Its wave decays inside the barrier but does not vanish.' },
      { question: 'Inside a barrier higher than the particle’s energy, the wavefunction…', options: ['Oscillates faster', 'Decays roughly exponentially', 'Is exactly zero', 'Grows'], answer: 1, explanation: 'As e^(−κx), with κ = √(2m(V − E))/ħ.' },
      { question: 'Doubling the width of a thick barrier makes the tunnelling probability…', options: ['Half as big', 'Roughly squared (much smaller)', 'Twice as big', 'Unchanged'], answer: 1, explanation: 'T ≈ e^(−2κa), so doubling a squares T.' },
      { question: 'Alpha decay was explained in 1928 as…', options: ['Nuclear fission', 'Tunnelling of an alpha particle through the nuclear barrier', 'Beta decay', 'Gravity'], answer: 1, explanation: 'Gamow, and Gurney and Condon.' },
      { question: 'The Sun can fuse hydrogen at 15 million K because…', options: ['Its core is hotter than we think', 'Protons tunnel through their electrical repulsion', 'Gravity pushes them together', 'Neutrinos help'], answer: 1, explanation: 'Thermal energies are about 1 keV, far below the barrier.' },
      { question: 'The scanning tunnelling microscope is so sensitive because…', options: ['It uses X-rays', 'The tunnelling current changes about tenfold for each 0.1 nm change in gap', 'It is very large', 'It uses lasers'], answer: 1, explanation: 'The exponential dependence on distance.' },
      { question: 'Heavier particles tunnel…', options: ['More easily', 'Far less easily', 'Equally', 'Never'], answer: 1, explanation: 'κ grows as √m.' },
      { question: 'The energy levels of a quantum harmonic oscillator are…', options: ['n²ħω', '(n + ½)ħω, equally spaced', 'Continuous', '−13.6/n² eV'], answer: 1, explanation: 'Equal spacing ħω and zero-point energy ½ħω.' },
      { question: 'The 2025 Nobel Prize in Physics recognised…', options: ['Tunnelling and quantised energy in a macroscopic electric circuit', 'The first laser', 'Neutrino oscillations', 'Gravitational waves'], answer: 0, explanation: 'Clarke, Devoret and Martinis, for experiments in 1984–1985.' },
      { question: 'Experiments show that tunnelling…', options: ['Lets signals travel faster than light', 'Does not allow faster-than-light signalling', 'Takes infinite time', 'Never happens for atoms'], answer: 1, explanation: 'Apparent superluminal peaks carry no information.' }
    ]);
  };

})();
