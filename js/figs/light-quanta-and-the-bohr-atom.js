/* ==========================================================================
   RNLearn — The Crisis of Classical Physics (Waves of Possibility, Part 1)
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

  var QM_PART = 1;
  FIG['fig-qm-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-qm1-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Light and spectra', color: AMBER },
      { name: 'Quanta of energy', color: BLUE },
      { name: 'Inside the atom', color: GREEN }
    ], [
      { year: '1860', icon: '🌈', era: 0, sec: 3, title: 'Spectral fingerprints', text: 'Gustav Kirchhoff and Robert Bunsen show that each element emits and absorbs light only at its own sharp wavelengths, and use this to discover caesium and rubidium.' },
      { year: '1885', icon: '🔢', era: 0, sec: 3, title: 'Balmer’s formula', text: 'Johann Balmer, a Swiss schoolteacher, finds a simple formula that gives the wavelengths of the four visible lines of hydrogen.' },
      { year: '1887', icon: '⚡', era: 1, sec: 5, title: 'Hertz’s spark', text: 'Heinrich Hertz notices that ultraviolet light makes sparks jump more easily: the first sighting of the photoelectric effect.' },
      { year: '1897', icon: '🔋', era: 2, sec: 6, title: 'The electron', text: 'J. J. Thomson shows that cathode rays are streams of tiny negatively charged particles, much lighter than atoms.' },
      { year: '1900', icon: '🔥', era: 1, sec: 4, title: 'Planck’s quantum', text: 'Max Planck explains the spectrum of hot objects by assuming that energy is exchanged in lumps of size hf.' },
      { year: '1905', icon: '💡', era: 1, sec: 5, title: 'Einstein’s light quanta', text: 'Albert Einstein proposes that light itself comes in packets of energy hf, explaining the photoelectric effect. It wins him the Nobel Prize.' },
      { year: '1911', icon: '🎯', era: 2, sec: 6, title: 'The nucleus', text: 'Ernest Rutherford interprets Geiger and Marsden’s scattering experiments: almost all of an atom’s mass sits in a tiny central nucleus.' },
      { year: '1913', icon: '⚛️', era: 2, sec: 6, title: 'Bohr’s atom', text: 'Niels Bohr allows electrons only certain orbits and explains the hydrogen spectrum, including Balmer’s formula.' },
      { year: '1916', icon: '📏', era: 1, sec: 5, title: 'Millikan’s test', text: 'Robert Millikan sets out to disprove Einstein’s photoelectric equation and instead confirms it, measuring Planck’s constant.' },
      { year: '1923', icon: '🎱', era: 1, sec: 7, title: 'Compton scattering', text: 'Arthur Compton finds that X-rays bounce off electrons like billiard balls, carrying momentum: light quanta are real particles.' }
    ]);
  };

  var HC = 1239.84; /* eV nm */

  /* Photoelectric effect lab */
  FIG['fig-qm-photo'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var METALS = [['Caesium', 2.1], ['Sodium', 2.3], ['Zinc', 4.3]], mi = 1, lam = 450, inten = 0.6, photons = [], elecs = [], count = 0, tLast = 0;
    choices(container, METALS.map(function (m) { return m[0] + ' (φ = ' + m[1] + ' eV)'; }), mi, function (i) { mi = i; elecs = []; });
    var wrap = div('', container), cv;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qm-ph-l', label: 'Wavelength of the light (nm)', min: 150, max: 750, step: 5, value: lam, onChange: function (v) { lam = v; } });
    FIG.slider(ctr, { id: 'qm-ph-i', label: 'Brightness', min: 0, max: 1, step: 0.05, value: inten, onChange: function (v) { inten = v; } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function mk() { var w = wrap.clientWidth || container.clientWidth || 600; cv = canvasIn(wrap, container, w >= 560 ? 260 : 400, 'Light falling on a metal plate, ejecting electrons, beside a graph of electron energy against light frequency'); }
    function write() {
      var E = HC / lam, phi = METALS[mi][1], K = E - phi;
      out.innerHTML = 'Each photon of ' + lam + ' nm light carries <strong>E = hf = ' + E.toFixed(2) + ' eV</strong>. ' +
        (K > 0 ? 'That beats the work function of ' + METALS[mi][0].toLowerCase() + ' (' + phi + ' eV), so electrons fly out with up to <strong>' + K.toFixed(2) + ' eV</strong> of kinetic energy (stopping voltage ' + K.toFixed(2) + ' V).' : 'That is less than the ' + phi + ' eV needed to free an electron from ' + METALS[mi][0].toLowerCase() + ', so <strong>no electrons</strong> come out, however bright the light.') +
        NOTE + 'Brightness changes how many photons arrive, and so how many electrons are ejected, but not their energy. Only the colour (frequency) sets the energy. Classical wave theory predicted the opposite.</span>';
    }
    var lastW = '';
    function draw(dt) {
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H, wide = W >= 560, sw = wide ? W * 0.5 : W, E = HC / lam, phi = METALS[mi][1], K = E - phi, col = wlRGB(lam);
      var px = sw * 0.42, top = 30, bot = wide ? H - 30 : 150;
      /* spawn */
      var rate = inten * 40;
      if (Math.random() < rate * dt) photons.push({ x: 10, y: top + 10 + Math.random() * 40, t: 0 });
      photons.forEach(function (p) { p.t += dt; var tx = px, ty = top + 40 + (p.y - top) * 1.6; p.x += (tx - 10) * dt * 1.2; p.y += (ty - p.y) * dt * 1.6; if (p.x >= px - 3) { p.dead = true; if (K > 0 && Math.random() < 0.6) { var f = Math.random(), v = Math.sqrt(K * f) * 90; elecs.push({ x: px + 6, y: p.y, vx: v * (0.7 + 0.3 * Math.random()), vy: (Math.random() - 0.5) * v * 0.8 }); count++; } } });
      photons = photons.filter(function (p) { return !p.dead; });
      elecs.forEach(function (e) { e.x += e.vx * dt; e.y += e.vy * dt; if (e.x > sw - 4 || e.y < 4 || e.y > (wide ? H : 160) - 4) e.dead = true; });
      elecs = elecs.filter(function (e) { return !e.dead; });
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = c.muted; ctx.fillRect(px, top, 8, bot - top);
      ctx.font = '11px ' + FIG.getCSSVar('--font-sans'); ctx.textAlign = 'center'; ctx.fillText(METALS[mi][0], px + 4, bot + 14);
      ctx.fillStyle = col; photons.forEach(function (p) { ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, 6.283); ctx.fill(); });
      ctx.fillStyle = c.ink; elecs.forEach(function (e) { ctx.beginPath(); ctx.arc(e.x, e.y, 2.6, 0, 6.283); ctx.fill(); });
      ctx.fillStyle = c.muted; ctx.textAlign = 'left'; ctx.fillText('light', 8, top - 8); ctx.textAlign = 'right'; ctx.fillText('electrons', sw - 6, top - 8);
      /* graph */
      var gx0 = wide ? sw + 50 : 50, gx1 = W - 10, gy0 = wide ? 16 : 200, gy1 = H - 28, fmax = 20, kmax = 6;
      function X(f) { return gx0 + f / fmax * (gx1 - gx0); }
      function Y(k) { return gy1 - k / kmax * (gy1 - gy0); }
      ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gy1); ctx.lineTo(gx1, gy1); ctx.stroke();
      ctx.fillStyle = c.muted; ctx.textAlign = 'center';
      for (var f = 0; f <= 20; f += 5) ctx.fillText(String(f), X(f), gy1 + 12);
      ctx.fillText('frequency (10¹⁴ Hz)', (gx0 + gx1) / 2, gy1 + 25);
      ctx.textAlign = 'right'; for (var k = 0; k <= kmax; k += 2) ctx.fillText(k + ' eV', gx0 - 4, Y(k) + 4);
      METALS.forEach(function (m, j) {
        var f0 = m[1] / 0.41357;
        ctx.strokeStyle = j === mi ? AMBER : c.border; ctx.lineWidth = j === mi ? 2.4 : 1.2; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(f0), Y(0)); ctx.lineTo(X(fmax), Y(0.41357 * fmax - m[1])); ctx.stroke();
      });
      var fc = 2997.92458 / lam;
      if (fc <= fmax) { ctx.fillStyle = col; ctx.strokeStyle = c.ink; ctx.beginPath(); ctx.arc(X(fc), Y(Math.max(0, K)), 6, 0, 6.283); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = c.ink2; ctx.textAlign = 'left'; ctx.fillText('max electron energy = hf − φ', gx0 + 8, gy0 + 10);
      var key = lam + '|' + mi; if (key !== lastW) { lastW = key; write(); }
    }
    mk(); write(); draw(0);
    FIG.animate(figEl, function (ts) { var dt = tLast ? Math.min(0.05, (ts - tLast) / 1000) : 0.016; tLast = ts; draw(dt); });
    onResize(function () { mk(); draw(0); });
    onTheme(function () { draw(0); });
  };

  /* Hydrogen energy levels and spectral lines */
  FIG['fig-qm-spectrum'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var SER = [['Lyman (to n = 1)', 1], ['Balmer (to n = 2)', 2], ['Paschen (to n = 3)', 3]], si = 1, up = 3, RH = 1.09678e-2; /* per nm */
    choices(container, SER.map(function (s) { return s[0]; }), si, function (i) { si = i; up = SER[i][1] + 1; draw(); });
    var svgWrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    function lamOf(n1, n2) { return 1 / (RH * (1 / (n1 * n1) - 1 / (n2 * n2))); }
    function region(l) { return l < 380 ? 'ultraviolet' : l > 750 ? 'infrared' : 'visible'; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 330, 'Energy levels of hydrogen with transitions, and the resulting spectral lines'), svg = A.svg, fs = A.fs, W = A.W;
      var n1 = SER[si][1], L = 70, R = Math.min(W - 70, 420), T = 16, B = 220;
      function Yn(n) { var E = -13.6 / (n * n); return B - (E + 13.6) / 13.6 * (B - T); }
      for (var n = 1; n <= 7; n++) {
        var y = Yn(n);
        el('line', { x1: L, y1: y, x2: R, y2: y, stroke: n === n1 ? c.ink : c.muted, 'stroke-width': n === n1 ? 2 : 1 }, svg);
        if (n <= 3) { txt(svg, L - 6, y + 4, 'n = ' + n, { anchor: 'end', size: fs(9.5), fill: c.ink2 }); txt(svg, R + 4, y + 4, (-13.6 / (n * n)).toFixed(2) + ' eV', { anchor: 'start', size: fs(8.5), fill: c.muted }); }
      }
      el('line', { x1: L, y1: T, x2: R, y2: T, stroke: c.muted, 'stroke-dasharray': '4 3' }, svg);
      txt(svg, L - 6, T + 2, 'n = ∞', { anchor: 'end', size: fs(9.5), fill: c.ink2 }); txt(svg, R + 4, T + 4, '0 eV', { anchor: 'start', size: fs(8.5), fill: c.muted });
      for (var n2 = n1 + 1; n2 <= n1 + 5; n2++) {
        (function (n2) {
          var x = L + 20 + (n2 - n1 - 1) * ((R - L - 40) / 4), l = lamOf(n1, n2), col = l >= 380 && l <= 750 ? wlRGB(l) : c.ink2, sel = n2 === up;
          var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Transition from n = ' + n2 + ' to n = ' + n1, style: 'cursor:pointer' }, svg);
          el('line', { x1: x, y1: Yn(n2), x2: x, y2: Yn(n1) - 6, stroke: col, 'stroke-width': sel ? 4 : 2, opacity: sel ? 1 : 0.6 }, g);
          el('polygon', { points: (x - 5) + ',' + (Yn(n1) - 8) + ' ' + (x + 5) + ',' + (Yn(n1) - 8) + ' ' + x + ',' + Yn(n1), fill: col }, g);
          el('rect', { x: x - 10, y: Yn(n2), width: 20, height: Yn(n1) - Yn(n2), fill: 'transparent' }, g);
          keyClick(g, function () { up = n2; draw(); });
        })(n2);
      }
      /* spectrum strip, log wavelength 90–2000 nm */
      var sL = 20, sR = W - 20, sT = 252, sB = 288, l0 = Math.log(90), l1 = Math.log(2000);
      function SX(l) { return sL + (Math.log(l) - l0) / (l1 - l0) * (sR - sL); }
      el('rect', { x: sL, y: sT, width: sR - sL, height: sB - sT, fill: '#111', rx: 3 }, svg);
      for (var v = 380; v < 750; v += 5) el('rect', { x: SX(v), y: sT, width: SX(v + 5) - SX(v) + 0.5, height: 6, fill: wlRGB(v) }, svg);
      SER.forEach(function (s, j) {
        for (var m = s[1] + 1; m <= s[1] + 12; m++) {
          var l = lamOf(s[1], m), x = SX(l), on = j === si, sel = on && m === up;
          el('line', { x1: x, y1: sT + 8, x2: x, y2: sB, stroke: l >= 380 && l <= 750 ? wlRGB(l) : '#bbb', 'stroke-width': sel ? 3 : 1.2, opacity: on ? 1 : 0.3 }, svg);
        }
      });
      [100, 200, 500, 1000, 2000].forEach(function (t) { txt(svg, SX(t), sB + 14, t + ' nm', { size: fs(9), fill: c.muted }); });
      var l = lamOf(n1, up), E = 13.6 * (1 / (n1 * n1) - 1 / (up * up));
      out.innerHTML = 'Electron drops from <strong>n = ' + up + '</strong> to <strong>n = ' + n1 + '</strong>, releasing a photon of <strong>' + E.toFixed(2) + ' eV</strong> with wavelength <strong>' + l.toFixed(1) + ' nm</strong> (' + region(l) + ').' +
        NOTE + 'Tap an arrow to choose a transition. Bohr’s energies E<sub>n</sub> = −13.6 eV / n² reproduce every line: the photon carries away exactly the energy difference between two allowed orbits. The strip shows all three series on a logarithmic wavelength scale; only Balmer lines fall in the visible band.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Compton scattering */
  FIG['fig-qm-compton'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var th = 90, L0 = 71.1, LC = 2.4263;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qm-co-t', label: 'Scattering angle θ (degrees)', min: 0, max: 180, step: 1, value: th, onChange: function (v) { th = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'An X-ray photon scattering off an electron, and the wavelength shift against angle'), svg = A.svg, fs = A.fs, W = A.W;
      var wide = W >= 560, w1 = wide ? W * 0.45 : W, cx = w1 * 0.5, cy = 105, r = Math.min(80, w1 * 0.35), t = th * Math.PI / 180, dl = LC * (1 - Math.cos(t));
      el('line', { x1: cx - r * 1.4, y1: cy, x2: cx - 10, y2: cy, stroke: PURPLE, 'stroke-width': 2.5 }, svg);
      txt(svg, cx - r * 1.4, cy - 8, 'X-ray in', { anchor: 'start', size: fs(9.5), fill: PURPLE });
      el('circle', { cx: cx, cy: cy, r: 7, fill: BLUE }, svg);
      var ex = cx + r * Math.cos(t), ey = cy - r * Math.sin(t);
      el('line', { x1: cx, y1: cy, x2: ex, y2: ey, stroke: RED, 'stroke-width': 2.5, 'stroke-dasharray': '7 3' }, svg);
      txt(svg, ex + (Math.cos(t) >= 0 ? 6 : -6), ey - 4, 'scattered', { anchor: Math.cos(t) >= 0 ? 'start' : 'end', size: fs(9.5), fill: RED });
      var ang = -Math.atan2(Math.sin(t) / (L0 + dl), 1 / L0 - Math.cos(t) / (L0 + dl));
      if (th > 0.5) { var len = 0.5 * r; el('line', { x1: cx, y1: cy, x2: cx + len * Math.cos(ang), y2: cy - len * Math.sin(ang), stroke: BLUE, 'stroke-width': 2 }, svg); txt(svg, cx + len * Math.cos(ang) + 4, cy - len * Math.sin(ang) + 12, 'electron recoils', { anchor: 'start', size: fs(9), fill: BLUE }); }
      if (wide) {
        var gg = el('g', { transform: 'translate(' + w1 + ',0)' }, svg), F = frame(gg, c, fs, { L: 50, R: W - w1 - 10, T: 12, B: 186, x0: 0, x1: 180, y0: 0, y1: 5.2, xt: ticks(0, 180, 45, function (v) { return v + '°'; }), yt: ticks(0, 5, 1, function (v) { return String(v); }), xl: 'scattering angle θ', yl: 'shift Δλ (pm)' });
        var pts = []; for (var a = 0; a <= 180; a += 2) pts.push([F.X(a), F.Y(LC * (1 - Math.cos(a * Math.PI / 180)))]);
        line(gg, pts, AMBER, 2.4);
        el('circle', { cx: F.X(th), cy: F.Y(dl), r: 5.5, fill: AMBER }, gg);
      }
      var Ee = HC * 1000 * (1 / L0 - 1 / (L0 + dl));
      out.innerHTML = 'At θ = ' + th + '°, the X-ray’s wavelength grows from 71.1 pm to <strong>' + (L0 + dl).toFixed(2) + ' pm</strong> (Δλ = ' + dl.toFixed(2) + ' pm), and the electron carries off <strong>' + Math.round(Ee) + ' eV</strong>.' +
        NOTE + 'Compton’s formula Δλ = (h / m<sub>e</sub>c)(1 − cos θ) follows from treating the X-ray as a particle with energy hf and momentum h/λ colliding elastically with an electron. A classical wave would scatter with its wavelength unchanged.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-qm1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The energy of a photon of frequency f is…', options: ['hf', 'h/f', 'mc²', 'kT'], answer: 0, explanation: 'Planck’s relation, applied to light by Einstein.' },
      { question: 'Making ultraviolet light brighter on a metal plate…', options: ['Increases the energy of each ejected electron', 'Increases the number of ejected electrons', 'Has no effect at all', 'Stops the emission'], answer: 1, explanation: 'More photons, more electrons; the energy per electron depends only on frequency.' },
      { question: 'Red light does not eject electrons from zinc because…', options: ['It is not bright enough', 'Each red photon has less energy than zinc’s work function', 'Zinc reflects red light', 'Red light has no energy'], answer: 1, explanation: 'About 1.9 eV per photon, but 4.3 eV is needed.' },
      { question: 'Einstein’s Nobel Prize was awarded for…', options: ['Special relativity', 'General relativity', 'The law of the photoelectric effect', 'E = mc²'], answer: 2, explanation: 'The 1921 prize, awarded in 1922.' },
      { question: 'Rutherford’s scattering experiments showed that the atom…', options: ['Is a uniform ball of charge', 'Has its mass concentrated in a tiny nucleus', 'Has no electrons', 'Is indivisible'], answer: 1, explanation: 'A few alpha particles bounced almost straight back.' },
      { question: 'Classical physics predicts that an orbiting electron should…', options: ['Orbit forever', 'Radiate and spiral into the nucleus in about 10⁻¹¹ s', 'Escape the atom', 'Stop moving'], answer: 1, explanation: 'An accelerating charge radiates energy.' },
      { question: 'In Bohr’s model, the energy levels of hydrogen are…', options: ['−13.6 eV × n', '−13.6 eV / n²', '13.6 eV × n²', 'All equal'], answer: 1, explanation: 'Spectral lines come from differences between these levels.' },
      { question: 'The Balmer series of hydrogen consists of transitions…', options: ['To n = 1, in the ultraviolet', 'To n = 2, partly visible', 'To n = 3, in the infrared', 'Between any levels'], answer: 1, explanation: 'Hα at 656 nm is red.' },
      { question: 'Compton scattering showed that X-ray photons carry…', options: ['Charge', 'Momentum', 'Mass at rest', 'Spin 2'], answer: 1, explanation: 'Momentum h/λ, as in a billiard-ball collision.' },
      { question: 'The famous quote that “there is nothing new to be discovered in physics” is…', options: ['Reliably from Kelvin in 1900', 'Not found in any of Kelvin’s writings', 'From Einstein', 'From Bohr'], answer: 1, explanation: 'Kelvin actually pointed to “clouds” that turned out to be relativity and quantum theory.' }
    ]);
  };

})();
