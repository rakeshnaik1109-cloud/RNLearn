/* ==========================================================================
   RNLearn — What Does Quantum Mechanics Mean? Measurement, Decoherence and Interpretations (Waves of Possibility, Part 9)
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

  var QM_PART = 9;
  FIG['fig-qm-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-qm9-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Founders’ debates', color: AMBER },
      { name: 'Alternatives', color: BLUE },
      { name: 'Decoherence and tests', color: GREEN }
    ], [
      { year: '1927', icon: '🏛️', era: 0, sec: 6, title: 'Copenhagen takes shape', text: 'At Como and the Solvay Conference, Bohr and Heisenberg present the view that later became known as the Copenhagen interpretation.' },
      { year: '1932', icon: '⛓️', era: 0, sec: 3, title: 'Von Neumann’s chain', text: 'John von Neumann shows that the boundary between measured system and measuring device can be moved at will, but a collapse must happen somewhere.' },
      { year: '1935', icon: '🐈', era: 0, sec: 4, title: 'Schrödinger’s cat', text: 'Schrödinger imagines a cat whose life depends on a single atom, to show how absurd it is to apply superposition to everyday objects.' },
      { year: '1952', icon: '🌊', era: 1, sec: 6, title: 'Pilot waves revived', text: 'David Bohm publishes a deterministic hidden-variable theory, reviving de Broglie’s 1927 pilot-wave idea.' },
      { year: '1957', icon: '🌳', era: 1, sec: 6, title: 'Many worlds', text: 'Hugh Everett III proposes that the wavefunction never collapses: every outcome happens, in branches that cannot see each other.' },
      { year: '1961', icon: '👥', era: 0, sec: 4, title: 'Wigner’s friend', text: 'Eugene Wigner asks what happens when a friend inside a sealed lab makes a measurement that Wigner, outside, describes as a superposition.' },
      { year: '1970', icon: '🌫️', era: 2, sec: 5, title: 'Decoherence', text: 'H. Dieter Zeh points out that no real system is isolated: its entanglement with the surroundings hides superpositions from view.' },
      { year: '1978', icon: '⏳', era: 2, sec: 3, title: 'Delayed choice', text: 'John Wheeler proposes deciding whether to look for wave or particle behaviour after the photon has entered the apparatus.' },
      { year: '1986', icon: '💥', era: 1, sec: 6, title: 'Spontaneous collapse', text: 'Giancarlo Ghirardi, Alberto Rimini and Tullio Weber propose that wavefunctions collapse spontaneously, rarely for one particle but almost instantly for large objects.' },
      { year: '1996', icon: '📦', era: 2, sec: 5, title: 'Decoherence watched', text: 'Serge Haroche’s group in Paris watches a superposition of light fields in a cavity lose its coherence step by step.' },
      { year: '2019', icon: '🧬', era: 2, sec: 4, title: 'Molecules in two places', text: 'Molecules of 2000 atoms show quantum interference in Vienna, the largest objects so far.' },
      { year: '2021', icon: '⛰️', era: 2, sec: 7, title: 'Collapse models tested', text: 'An experiment deep under the Gran Sasso mountain rules out the simplest version of gravity-related collapse.' }
    ]);
  };

  /* Mach–Zehnder interferometer with which-path marker and eraser */
  FIG['fig-qm-mz'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var bs2 = true, mark = false, erase = false, phi = 60, cnt;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qm-mz-p', label: 'Phase shift in the upper path (degrees)', min: 0, max: 360, step: 5, value: phi, onChange: function (v) { phi = v; reset(); } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    var b1 = FIG.button(row, { label: 'Remove second beam splitter', onClick: function () { bs2 = !bs2; b1.textContent = bs2 ? 'Remove second beam splitter' : 'Insert second beam splitter'; reset(); } });
    var b2 = FIG.button(row, { label: 'Mark which path', onClick: function () { mark = !mark; if (!mark) erase = false; b2.textContent = mark ? 'Remove path marker' : 'Mark which path'; b3.textContent = erase ? 'Remove eraser' : 'Erase the marker'; reset(); } });
    var b3 = FIG.button(row, { label: 'Erase the marker', onClick: function () { if (!mark) return; erase = !erase; b3.textContent = erase ? 'Remove eraser' : 'Erase the marker'; reset(); } });
    var row2 = div('', container); row2.style.cssText = ROW_CSS;
    FIG.button(row2, { label: 'Fire 1 photon', onClick: function () { fire(1); } });
    FIG.button(row2, { label: 'Fire 200 photons', onClick: function () { fire(200); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function pD1(sign) { var p = phi * Math.PI / 180; if (!bs2) return 0.5; if (mark && !erase) return 0.5; var c2 = Math.pow(Math.cos(p / 2), 2); return sign < 0 ? 1 - c2 : c2; }
    function reset() { cnt = { d1p: 0, d1m: 0, d2p: 0, d2m: 0 }; draw(); }
    function fire(N) {
      for (var i = 0; i < N; i++) {
        var s = erase ? (Math.random() < 0.5 ? 1 : -1) : 1, d1 = Math.random() < pD1(s);
        if (d1) { if (s > 0) cnt.d1p++; else cnt.d1m++; } else { if (s > 0) cnt.d2p++; else cnt.d2m++; }
      }
      draw();
    }
    function draw() {
      var c = C(), S = newSVG(svgWrap, container, 300, 'A Mach–Zehnder interferometer with two paths, two detectors, and a graph of detection probability against phase'), svg = S.svg, fs = S.fs, W = S.W;
      var sc = Math.min(1, W / 520), x0 = 30, xA = x0 + 70 * sc, xB = xA + 220 * sc, yT = 30, yB = 170;
      function seg(xa, ya, xb, yb, col, dash) { el('line', { x1: xa, y1: ya, x2: xb, y2: yb, stroke: col, 'stroke-width': 3, 'stroke-opacity': 0.75, 'stroke-dasharray': dash || '' }, svg); }
      seg(x0, yB, xA, yB, RED);
      seg(xA, yB, xB, yB, mark ? AMBER : RED); seg(xB, yB, xB, yT, mark ? AMBER : RED);
      seg(xA, yB, xA, yT, RED); seg(xA, yT, xB, yT, RED);
      seg(xB, yT, xB + 60 * sc, yT, RED); seg(xB, yT, xB, yT - 22, RED);
      function bs(x, y, on) { el('line', { x1: x - 14, y1: y + 14, x2: x + 14, y2: y - 14, stroke: on ? TEAL : c.faint, 'stroke-width': on ? 4 : 2, 'stroke-dasharray': on ? '' : '3 3' }, svg); }
      function mir(x, y) { el('line', { x1: x - 14, y1: y + 14, x2: x + 14, y2: y - 14, stroke: c.ink2, 'stroke-width': 5 }, svg); }
      bs(xA, yB, true); bs(xB, yT, bs2); mir(xA, yT); mir(xB, yB);
      el('rect', { x: (xA + xB) / 2 - 8, y: yT - 10, width: 16, height: 20, fill: BLUE, 'fill-opacity': 0.3, stroke: BLUE }, svg);
      txt(svg, (xA + xB) / 2, yT - 16, 'phase ' + phi + '°', { size: fs(9), fill: BLUE });
      if (mark) { el('rect', { x: (xA + xB) / 2 - 8, y: yB - 10, width: 16, height: 20, fill: AMBER, 'fill-opacity': 0.4, stroke: AMBER }, svg); txt(svg, (xA + xB) / 2, yB + 24, 'path marker', { size: fs(9), fill: AMBER }); }
      if (erase) { el('rect', { x: xB + 18 * sc, y: yT - 12, width: 8, height: 24, fill: PURPLE, 'fill-opacity': 0.5 }, svg); txt(svg, xB + 22 * sc, yT + 26, 'eraser', { size: fs(9), fill: PURPLE }); }
      el('rect', { x: x0 - 22, y: yB - 9, width: 22, height: 18, rx: 3, fill: RED, 'fill-opacity': 0.25, stroke: RED }, svg);
      var d1x = xB + 60 * sc, d2y = yT - 22;
      el('rect', { x: d1x, y: yT - 10, width: 14, height: 20, rx: 3, fill: GREEN }, svg);
      el('rect', { x: xB - 10, y: d2y - 14, width: 20, height: 14, rx: 3, fill: PURPLE }, svg);
      var n1 = cnt.d1p + cnt.d1m, n2 = cnt.d2p + cnt.d2m;
      txt(svg, d1x + 18, yT + 4, 'D1: ' + n1, { anchor: 'start', size: fs(11), weight: 700, fill: GREEN });
      txt(svg, xB + 14, d2y - 3, 'D2: ' + n2, { anchor: 'start', size: fs(11), weight: 700, fill: PURPLE });
      /* probability curve */
      var g = el('g', { transform: 'translate(0,0)' }, svg);
      var gx = W > 560 ? xB + 140 * sc : 50, gw = W > 560 ? W - gx - 12 : W - 64, gy0 = W > 560 ? 60 : 196;
      if (W > 560) { gx = Math.max(gx, W - 200); gw = W - gx - 12; }
      var F = frame(g, c, fs, { L: gx, R: gx + gw, T: gy0, B: W > 560 ? 200 : 270, x0: 0, x1: 360, y0: 0, y1: 1, xt: [[0, '0°'], [180, '180°'], [360, '360°']], yt: [[0, '0'], [0.5, '½'], [1, '1']], xl: '', yl: '' });
      var pts = []; for (var t = 0; t <= 360; t += 4) { var save = phi; phi = t; pts.push([F.X(t), F.Y(pD1(1))]); phi = save; }
      line(g, pts, GREEN, 2);
      el('circle', { cx: F.X(phi), cy: F.Y(pD1(1)), r: 5, fill: GREEN }, g);
      txt(g, gx + gw / 2, (W > 560 ? 200 : 270) + 26, erase ? 'P(D1) for eraser result +' : 'P(photon reaches D1) vs phase', { size: fs(9), fill: c.muted });
      var msg;
      if (!bs2) msg = 'Without the second beam splitter, each detector sees only one path: D1 the upper, D2 the lower. Every photon is found on one definite path, half the time each. Particle behaviour.';
      else if (!mark) msg = 'With both beam splitters, each photon’s two paths recombine and interfere: the chance of D1 is cos²(phase/2). Change the phase and the photons switch between detectors. Wave behaviour: each photon took both paths.';
      else if (!erase) msg = 'The marker (a polarisation rotator in the lower path) leaves a record of which path each photon took. Even though no one reads it, the interference vanishes: 50 : 50 whatever the phase.';
      else msg = 'The eraser (a polariser at 45° before the detectors) destroys the path record. Sorting photons by the eraser’s result brings the interference back: for “+” results D1 follows cos², for “−” results the opposite. Overall it is still 50 : 50. D1 counts split + / −: ' + cnt.d1p + ' / ' + cnt.d1m + '.';
      out.innerHTML = (n1 + n2 ? '<strong>' + (n1 + n2) + '</strong> photons: D1 ' + (100 * n1 / (n1 + n2)).toFixed(0) + '%, D2 ' + (100 * n2 / (n1 + n2)).toFixed(0) + '%. ' : 'Fire photons one at a time or in batches. ') + NOTE + msg + '</span>';
    }
    reset();
    onResize(draw);
    onTheme(draw);
  };

  /* Decoherence: environment records which path */
  FIG['fig-qm-decohere'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 0, r = 0.98;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qm-dc-n', label: 'Number of gas molecules that bounce off the particle in flight', min: 0, max: 300, step: 1, value: N, onChange: function (v) { N = Math.round(v); draw(); } });
    FIG.slider(ctr, { id: 'qm-dc-r', label: 'Path information carried by each collision', min: 0.001, max: 0.1, step: 0.001, value: 0.02, onChange: function (v) { r = 1 - v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), S = newSVG(svgWrap, container, (svgWrap.clientWidth || 700) > 520 ? 230 : 250, 'An interference pattern fading as the environment learns which path, with the density matrix beside it'), svg = S.svg, fs = S.fs, W = S.W;
      var V = Math.pow(r, N), wide = W > 520, pw = wide ? W - 190 : W;
      var g = el('g', {}, svg);
      var F = frame(g, c, fs, { L: 40, R: pw - 10, T: 12, B: wide ? 200 : 130, x0: -1, x1: 1, y0: 0, y1: 2.1, xt: [], yt: [], xl: 'position on the screen', yl: 'hits' });
      var pts = []; for (var i = 0; i <= 300; i++) { var x = -1 + 2 * i / 300, env = Math.exp(-x * x * 2.2); pts.push([F.X(x), F.Y(env * (1 + V * Math.cos(28 * x)))]); }
      line(g, pts, BLUE, 2);
      line(g, (function () { var q = []; for (var i = 0; i <= 100; i++) { var x = -1 + 2 * i / 100; q.push([F.X(x), F.Y(Math.exp(-x * x * 2.2))]); } return q; })(), c.faint, 1.2, { 'stroke-dasharray': '4 3' });
      var mx = wide ? pw + 30 : W / 2 - 60, my = wide ? 40 : 178, cs = wide ? 60 : 32, lab = ['left', 'right'];
      if (wide) txt(svg, mx + cs, my - 14, 'density matrix', { size: fs(10), fill: c.muted });
      for (var a = 0; a < 2; a++) for (var b = 0; b < 2; b++) {
        var val = a === b ? 0.5 : 0.5 * V;
        el('rect', { x: mx + b * cs, y: my + a * cs, width: cs - 4, height: cs - 4, rx: 4, fill: a === b ? BLUE : PURPLE, 'fill-opacity': 0.08 + 0.85 * val * 2 * (a === b ? 0.6 : 1), stroke: c.border }, svg);
        txt(svg, mx + b * cs + cs / 2 - 2, my + a * cs + cs / 2 + 3, val.toFixed(2), { size: fs(wide ? 11 : 8), weight: 700, fill: c.ink });
      }
      if (wide) { txt(svg, mx - 8, my + cs / 2, lab[0], { anchor: 'end', size: fs(9), fill: c.muted }); txt(svg, mx - 8, my + 1.5 * cs, lab[1], { anchor: 'end', size: fs(9), fill: c.muted }); }
      out.innerHTML = 'After <strong>' + N + '</strong> collisions the fringe visibility is <strong>' + (V * 100).toFixed(V < 0.01 && V > 0 ? 2 : 0) + '%</strong>.' +
        NOTE + 'Each collision leaves the gas molecule slightly different depending on which path the particle took, so the particle becomes entangled with its surroundings. The interference terms (purple, off the diagonal of the density matrix) shrink as (overlap)ᴺ and the pattern fades to a smooth spread with no fringes, the sum of the two single-path patterns: the particle now looks as if it went one way or the other. Nothing collapsed; the coherence leaked into the environment, where it is practically impossible to recover.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Interpretations compared */
  FIG['fig-qm-interp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var I = [
      ['Copenhagen', 'Bohr, Heisenberg, Born (1927)', 'Quantum mechanics is a tool for predicting the results of experiments described in classical language. The wavefunction encodes what can be known; asking what happens between measurements is meaningless. The most common working view among physicists.', ['✗', '~', '✓', '✓', '✗']],
      ['Many worlds', 'Everett (1957)', 'The wavefunction is everything and never collapses. A measurement entangles observer and system, and every outcome happens in its own branch. Probabilities must then be explained as how a rational observer should weigh the branches, a point still debated.', ['✓', '✓', '✗', '✗', '✗']],
      ['Pilot wave', 'de Broglie (1927), Bohm (1952)', 'Particles always have definite positions, guided by the wavefunction. Randomness comes from not knowing the starting positions. The theory is deterministic but explicitly non-local, as Bell’s theorem requires.', ['✓', '✓', '✓', '✗', '✗']],
      ['Spontaneous collapse', 'Ghirardi, Rimini, Weber (1986); Penrose', 'Schrödinger’s equation is modified: wavefunctions occasionally collapse by themselves, very rarely for a single particle but almost instantly for anything large. It makes slightly different predictions, which experiments are testing.', ['✗', '✓', '✓', '✗', '✓']],
      ['QBism', 'Fuchs, Mermin, Schack (2000s)', 'The wavefunction represents an agent’s personal degrees of belief about the outcomes of their own actions, and collapse is just updating those beliefs on new experience. Quantum mechanics is a rulebook for decision-making, not a description of the world.', ['✗', '✗', '✓', '✓', '✗']],
      ['Relational', 'Rovelli (1996)', 'Properties exist only relative to other systems. A measurement result is a fact for the system that interacted, but not necessarily for others, so Wigner and his friend can both be right.', ['✗', '✗', '~', '~', '✗']]
    ], ROWS = ['Deterministic', 'Wavefunction is physically real', 'Each measurement has a single outcome', 'Measurement or observer plays a special role', 'Predicts something different from standard quantum mechanics'], sel = 0;
    choices(container, I.map(function (x) { return x[0]; }), 0, function (i) { sel = i; draw(); });
    var card = div('', container); card.style.cssText = READ_CSS + 'margin-top:0;margin-bottom:0.6rem;';
    var tw = div('', container); tw.style.cssText = 'overflow-x:auto;';
    function draw() {
      var x = I[sel];
      card.innerHTML = '<strong>' + x[0] + '</strong> <span style="color:var(--ink-muted);">(' + x[1] + ')</span><br>' + x[2];
      var h = '<table style="width:100%;border-collapse:collapse;font-family:var(--font-sans);font-size:0.82rem;"><thead><tr><th style="text-align:left;padding:0.35rem;"></th>';
      I.forEach(function (y, j) { h += '<th style="padding:0.35rem;text-align:center;' + (j === sel ? 'background:var(--surface-raised);color:var(--ink);' : 'color:var(--ink-muted);') + '">' + y[0] + '</th>'; });
      h += '</tr></thead><tbody>';
      ROWS.forEach(function (rw, k) {
        h += '<tr style="border-top:1px solid var(--border);"><td style="padding:0.35rem;color:var(--ink-secondary);">' + rw + '</td>';
        I.forEach(function (y, j) { var v = y[3][k], col = v === '✓' ? GREEN : v === '✗' ? RED : AMBER; h += '<td style="text-align:center;padding:0.35rem;font-weight:700;color:' + col + ';' + (j === sel ? 'background:var(--surface-raised);' : '') + '">' + v + '</td>'; });
        h += '</tr>';
      });
      h += '</tbody></table><div style="font-family:var(--font-sans);font-size:0.8rem;color:var(--ink-muted);margin-top:0.4rem;">✓ yes &nbsp; ✗ no &nbsp; ~ depends on the version or on whom you ask. All six agree on the predictions of every experiment done so far, except where spontaneous collapse is being tested.</div>';
      tw.innerHTML = h;
    }
    draw();
  };

  FIG['fig-quiz-qm9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The measurement problem arises because quantum mechanics has…', options: ['No equations', 'Two different rules: smooth evolution and sudden collapse', 'Too many particles', 'No probabilities'], answer: 1, explanation: 'When does one rule stop and the other start?' },
      { question: 'Schrödinger invented his cat to show…', options: ['That cats are quantum', 'How absurd superpositions of everyday objects seem', 'That poison is dangerous', 'How to measure radioactivity'], answer: 1, explanation: 'He meant it as a criticism.' },
      { question: 'In a Mach–Zehnder interferometer, marking which path a photon took…', options: ['Makes interference stronger', 'Destroys the interference, even if no one reads the marker', 'Changes the photon’s colour', 'Has no effect'], answer: 1, explanation: 'The existence of path information is enough.' },
      { question: 'Decoherence happens because…', options: ['Systems become entangled with their environment', 'Consciousness collapses the wavefunction', 'Energy is lost', 'Particles slow down'], answer: 0, explanation: 'Interference terms leak into the surroundings.' },
      { question: 'Does decoherence fully solve the measurement problem?', options: ['Yes', 'No: it explains why superpositions become invisible, not why one outcome occurs', 'It makes the problem worse', 'It only applies to light'], answer: 1, explanation: 'Most physicists agree on this.' },
      { question: 'In the many-worlds interpretation…', options: ['The wavefunction collapses often', 'Every outcome occurs in a separate branch', 'Only one world exists', 'Particles have definite positions'], answer: 1, explanation: 'Everett, 1957.' },
      { question: 'The pilot-wave theory is…', options: ['Deterministic and non-local', 'Random and local', 'Disproved by experiment', 'The same as Copenhagen'], answer: 0, explanation: 'Particles with definite positions guided by the wavefunction.' },
      { question: 'Spontaneous collapse theories differ from the others because they…', options: ['Make testably different predictions', 'Deny quantum mechanics', 'Require consciousness', 'Use classical physics'], answer: 0, explanation: 'Experiments are already ruling out some versions.' },
      { question: 'The largest objects shown to interfere with themselves so far are…', options: ['Electrons', 'Molecules of about 2000 atoms', 'Bacteria', 'Cats'], answer: 1, explanation: 'Fein et al., 2019.' },
      { question: 'An “observation” in quantum mechanics means…', options: ['A human looking', 'Any interaction that leaves a record of the result', 'Taking a photograph', 'Writing down a number'], answer: 1, explanation: 'Consciousness is not required.' }
    ]);
  };

})();
