/* ==========================================================================
   RNLearn — Entanglement and Bell’s Theorem (Waves of Possibility, Part 8)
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

  var QM_PART = 8;
  FIG['fig-qm-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-qm8-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'The debate', color: AMBER },
      { name: 'Bell and the tests', color: BLUE },
      { name: 'Quantum information', color: GREEN }
    ], [
      { year: 'May 1935', icon: '📄', era: 0, sec: 3, title: 'EPR', text: 'Einstein, Boris Podolsky and Nathan Rosen argue that quantum mechanics must be incomplete, because measuring one particle seems to fix the properties of another far away.' },
      { year: 'Oct 1935', icon: '🔗', era: 0, sec: 3, title: '“Entanglement”', text: 'Schrödinger names the phenomenon Verschränkung, entanglement, and calls it the characteristic trait of quantum mechanics. Bohr replies to EPR the same month.' },
      { year: '1947', icon: '👻', era: 0, sec: 1, title: '“Spooky action at a distance”', text: 'In a letter to Max Born, Einstein dismisses the idea that a measurement here could affect a system there.' },
      { year: '1951', icon: '🧭', era: 0, sec: 3, title: 'Bohm’s spin version', text: 'David Bohm restates the EPR argument with pairs of spins, the form used in later experiments.' },
      { year: '1964', icon: '📐', era: 1, sec: 5, title: 'Bell’s theorem', text: 'John Bell proves that no local hidden-variable theory can reproduce all the predictions of quantum mechanics, and that experiment can decide.' },
      { year: '1969', icon: '🧪', era: 1, sec: 5, title: 'CHSH', text: 'John Clauser, Michael Horne, Abner Shimony and Richard Holt turn Bell’s inequality into a practical test.' },
      { year: '1972', icon: '💡', era: 1, sec: 6, title: 'First test', text: 'Stuart Freedman and John Clauser at Berkeley find that entangled photons violate Bell’s inequality.' },
      { year: '1982', icon: '🔀', era: 1, sec: 6, title: 'Aspect’s switches', text: 'Alain Aspect and colleagues in Orsay change the measurement settings while the photons are in flight.' },
      { year: '1991', icon: '🔐', era: 2, sec: 7, title: 'Entanglement for secrecy', text: 'Artur Ekert proposes using Bell tests to distribute secret keys.' },
      { year: '1997', icon: '📡', era: 2, sec: 7, title: 'Teleportation', text: 'Anton Zeilinger’s group in Innsbruck teleports the polarisation state of a photon.' },
      { year: '2015', icon: '🔒', era: 1, sec: 6, title: 'Loophole-free tests', text: 'Groups in Delft, Vienna and Boulder close the main loopholes simultaneously.' },
      { year: '2017', icon: '🛰️', era: 2, sec: 6, title: 'Entanglement from space', text: 'China’s Micius satellite sends entangled photons to ground stations 1200 km apart.' },
      { year: '2022', icon: '🏅', era: 1, sec: 1, title: 'Nobel Prize', text: 'Aspect, Clauser and Zeilinger share the Nobel Prize in Physics for experiments with entangled photons.' }
    ]);
  };

  /* Correlations without signals */
  FIG['fig-qm-nosignal'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ang = 30, A = [], B = [], run = false, acc = 0, last = null;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qm-ns-a', label: 'Angle between Alice’s and Bob’s polarisers (degrees)', min: 0, max: 90, step: 1, value: ang, onChange: function (v) { ang = v; A = []; B = []; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    var rb = FIG.button(row, { label: 'Start the source', onClick: function () { run = !run; rb.textContent = run ? 'Stop the source' : 'Start the source'; } });
    FIG.button(row, { label: 'Add 500 pairs at once', onClick: function () { for (var i = 0; i < 500; i++) pair(); draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function pair() { var a = Math.random() < 0.5 ? 1 : -1, same = Math.random() < Math.pow(Math.cos(ang * Math.PI / 180), 2); A.push(a); B.push(same ? a : -a); }
    function draw() {
      var c = C(), S = newSVG(svgWrap, container, 150, 'Recent measurement results for Alice and Bob'), svg = S.svg, fs = S.fs, W = S.W;
      var n = A.length, show = Math.min(n, Math.floor((W - 70) / 14)), x0 = 62;
      txt(svg, 8, 44, 'Alice', { anchor: 'start', size: fs(11), weight: 700, fill: c.ink2 });
      txt(svg, 8, 84, 'Bob', { anchor: 'start', size: fs(11), weight: 700, fill: c.ink2 });
      for (var i = 0; i < show; i++) {
        var k = n - show + i, x = x0 + i * 14;
        [[A[k], 30], [B[k], 70]].forEach(function (q) { el('rect', { x: x, y: q[1], width: 11, height: 20, rx: 2, fill: q[0] > 0 ? BLUE : AMBER }, svg); txt(svg, x + 5.5, q[1] + 14, q[0] > 0 ? '+' : '−', { size: fs(10), weight: 700, fill: '#fff' }); });
        if (A[k] === B[k]) el('line', { x1: x + 5.5, y1: 51, x2: x + 5.5, y2: 69, stroke: c.faint }, svg);
      }
      txt(svg, x0, 120, n ? 'most recent pairs, newest on the right (grey ticks: results agree)' : 'start the source to see results', { anchor: 'start', size: fs(10), fill: c.muted });
      var ap = 0, bp = 0, ag = 0; for (var j = 0; j < n; j++) { if (A[j] > 0) ap++; if (B[j] > 0) bp++; if (A[j] === B[j]) ag++; }
      var pr = Math.pow(Math.cos(ang * Math.PI / 180), 2);
      out.innerHTML = n ? '<strong>' + n + '</strong> pairs. Alice got + <strong>' + (100 * ap / n).toFixed(0) + '%</strong> of the time; Bob got + <strong>' + (100 * bp / n).toFixed(0) + '%</strong>. Their results agree <strong>' + (100 * ag / n).toFixed(0) + '%</strong> of the time (quantum prediction cos²θ = ' + (100 * pr).toFixed(0) + '%).' : 'Set an angle and start the source.';
      out.innerHTML += NOTE + 'Each side on its own sees a perfectly random 50 : 50 sequence, whatever the other side’s polariser does, so no message can be sent this way. The correlation only appears when the two lists are brought together and compared, which needs an ordinary signal no faster than light.</span>';
    }
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = (ts - last) / 1000; last = ts;
      if (!run) return;
      acc += dt * 12; var added = false;
      while (acc >= 1) { pair(); acc -= 1; added = true; }
      if (added) draw();
    });
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* CHSH Bell test */
  FIG['fig-qm-bell'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, AS = [0, 45], BS = [22.5, 67.5], same, tot;
    choices(container, ['Entangled photons (quantum)', 'Hidden instructions (local model)'], 0, function (i) { mode = i; reset(); });
    var svgWrap = div('', container);
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Run 100 pairs', onClick: function () { run(100); } });
    FIG.button(row, { label: 'Run 2000 pairs', onClick: function () { run(2000); } });
    FIG.button(row, { label: 'Reset', onClick: function () { reset(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function reset() { same = [[0, 0], [0, 0]]; tot = [[0, 0], [0, 0]]; draw(); }
    function outcome(setting, lam) { return Math.cos(2 * (setting - lam) * Math.PI / 180) >= 0 ? 1 : -1; }
    function run(N) {
      for (var i = 0; i < N; i++) {
        var ia = Math.random() < 0.5 ? 0 : 1, ib = Math.random() < 0.5 ? 0 : 1, a = AS[ia], b = BS[ib], x, y;
        if (mode === 0) { x = Math.random() < 0.5 ? 1 : -1; y = Math.random() < Math.pow(Math.cos((a - b) * Math.PI / 180), 2) ? x : -x; }
        else { var lam = Math.random() * 180; x = outcome(a, lam); y = outcome(b, lam); }
        tot[ia][ib]++; if (x === y) same[ia][ib]++;
      }
      draw();
    }
    function E(i, j) { return tot[i][j] ? (2 * same[i][j] - tot[i][j]) / tot[i][j] : null; }
    function draw() {
      var c = C(), S = newSVG(svgWrap, container, (svgWrap.clientWidth || 700) > 520 ? 250 : 272, 'Correlation against angle for quantum mechanics and a local hidden-variable model, with measured points and the Bell–CHSH value'), svg = S.svg, fs = S.fs, W = S.W;
      var wide = W > 520, pw = wide ? W * 0.62 : W;
      var g = el('g', {}, svg);
      var F = frame(g, c, fs, { L: 44, R: pw - 10, T: 12, B: wide ? 210 : 150, x0: 0, x1: 90, y0: -1, y1: 1, xt: [[0, '0°'], [22.5, '22.5°'], [45, '45°'], [67.5, '67.5°'], [90, '90°']], yt: [[-1, '−1'], [0, '0'], [1, '+1']], xl: 'angle between polarisers', yl: 'correlation' });
      var q = [], l = []; for (var t = 0; t <= 90; t += 1) { q.push([F.X(t), F.Y(Math.cos(2 * t * Math.PI / 180))]); l.push([F.X(t), F.Y(1 - 4 * t / 180)]); }
      line(g, q, BLUE, 2.2); line(g, l, RED, 1.8, { 'stroke-dasharray': '6 4' });
      txt(g, F.X(30), F.Y(0.95), 'quantum: cos 2θ', { anchor: 'start', size: fs(10), fill: BLUE, weight: 700 });
      txt(g, F.X(4), F.Y(-0.6), 'best local model', { anchor: 'start', size: fs(10), fill: RED, weight: 700 });
      var pts = [[E(0, 0), 22.5], [E(0, 1), 67.5], [E(1, 0), 22.5], [E(1, 1), 22.5]];
      pts.forEach(function (p, i) { if (p[0] !== null) el('circle', { cx: F.X(p[1]) + (i === 2 ? -4 : i === 3 ? 4 : 0), cy: F.Y(p[0]), r: 5, fill: mode ? RED : BLUE, stroke: c.surface, 'stroke-width': 1.5 }, g); });
      var e = [E(0, 0), E(0, 1), E(1, 0), E(1, 1)], n = tot[0][0] + tot[0][1] + tot[1][0] + tot[1][1];
      var Sv = e.indexOf(null) < 0 ? e[0] - e[1] + e[2] + e[3] : null;
      var bx = wide ? pw + 30 : 44, by = wide ? 30 : 212, bw = wide ? W - pw - 50 : W - 70, bh = 22, smax = 3;
      txt(svg, bx, by - 8, 'S = ' + (Sv === null ? '…' : Sv.toFixed(2)), { anchor: 'start', size: fs(13), weight: 700, fill: c.ink });
      el('rect', { x: bx, y: by, width: bw, height: bh, fill: c.raised, stroke: c.border }, svg);
      if (Sv !== null) el('rect', { x: bx, y: by, width: bw * Math.max(0, Math.min(smax, Sv)) / smax, height: bh, fill: Sv > 2 ? BLUE : RED, 'fill-opacity': 0.8 }, svg);
      [[2, 'local limit 2'], [2 * Math.SQRT2, '2√2']].forEach(function (m, i) {
        var x = bx + bw * m[0] / smax;
        el('line', { x1: x, y1: by - 3, x2: x, y2: by + bh + 3, stroke: c.ink, 'stroke-width': 2 }, svg);
        txt(svg, x, by + bh + 14 + i * 12, m[1], { size: fs(9), fill: c.ink2 });
      });
      var err = n ? 2 / Math.sqrt(n / 4) : 0;
      var msg = Sv === null ? 'Run some pairs. Each pair is measured with a random choice of setting on each side: Alice at 0° or 45°, Bob at 22.5° or 67.5°.' :
        '<strong>' + n + '</strong> pairs measured. S = ' + Sv.toFixed(2) + ' ± ' + err.toFixed(2) + '. ' + (mode === 0 ? 'Quantum mechanics predicts 2√2 ≈ 2.83.' : 'This model gives each photon a hidden polarisation that fixes its answers in advance; it reaches S = 2 but no more.');
      out.innerHTML = msg + NOTE + 'S combines the four correlations, S = E(0°, 22.5°) − E(0°, 67.5°) + E(45°, 22.5°) + E(45°, 67.5°). Bell and CHSH proved that any theory in which results are fixed by local hidden instructions must give S ≤ 2. Entangled particles reach 2√2, and real experiments agree with quantum mechanics.</span>';
    }
    reset();
    onResize(draw);
    onTheme(draw);
  };

  /* Bell tests through the years */
  FIG['fig-qm-belltests'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = [
      [1982, 12, 'Aspect, Dalibard & Roger', 'Orsay. Photons from calcium atoms; acousto-optic switches changed the settings every 10 ns while the photons were in flight.'],
      [1998, 400, 'Weihs, Zeilinger et al.', 'Innsbruck. Settings chosen by fast random number generators at each end, 400 m apart: the locality loophole closed.'],
      [2001, 3e-6, 'Rowe, Wineland et al.', 'Boulder. Two trapped beryllium ions 3 µm apart, detected almost every time: the detection loophole closed, but not locality.'],
      [2015, 1280, 'Hensen, Hanson et al.', 'Delft. Electron spins in diamonds 1.3 km apart, entangled by swapping photons: the first test closing both main loopholes at once.'],
      [2017, 1.2e6, 'Yin, Pan et al. (Micius)', 'A satellite sent entangled photons to two Chinese observatories 1200 km apart; Bell’s inequality was still violated.'],
      [2023, 30, 'Storz, Wallraff et al.', 'Zurich. Superconducting circuits in two fridges joined by a 30 m cryogenic link: a loophole-free test with the hardware of quantum computers.']
    ], sel = 3;
    var svgWrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), S = newSVG(svgWrap, container, 250, 'Distance between the two measurement stations in landmark Bell tests'), svg = S.svg, fs = S.fs, W = S.W;
      var F = frame(svg, c, fs, { L: 56, R: W - 16, T: 16, B: 206, x0: 1978, x1: 2027, y0: 1e-6, y1: 1e7, logY: true, xt: ticks(1980, 2020, 10, function (v) { return v + ''; }), yt: [[1e-6, '1 µm'], [1e-3, '1 mm'], [1, '1 m'], [1e3, '1 km'], [1e6, '1000 km']], xl: 'year', yl: 'separation' });
      T.forEach(function (t, i) {
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': t[2], style: 'cursor:pointer' }, svg), x = F.X(t[0]), y = F.Y(t[1]);
        el('circle', { cx: x, cy: y, r: i === sel ? 9 : 7, fill: i === sel ? PURPLE : c.surface, stroke: PURPLE, 'stroke-width': 2 }, g);
        txt(g, x + (t[0] > 2014 ? -12 : 12), y + 4, t[2].split(/[ ,]/)[0], { anchor: t[0] > 2014 ? 'end' : 'start', size: fs(9), fill: c.ink2 });
        keyClick(g, function () { sel = i; draw(); });
      });
      var t = T[sel];
      out.innerHTML = '<strong>' + t[0] + ': ' + t[2] + (/\.$/.test(t[2]) ? '' : '.') + '</strong> ' + t[3] + NOTE + 'Tap a point. Every Bell test so far has agreed with quantum mechanics and violated the local-realist limit, from ions a few micrometres apart to a satellite in orbit.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-qm8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Two particles are entangled when…', options: ['They are close together', 'Their joint state cannot be written as separate states for each', 'They have the same mass', 'They collide'], answer: 1, explanation: 'Only the pair has a definite state; the parts do not.' },
      { question: 'The EPR paper (1935) argued that…', options: ['Quantum mechanics is wrong', 'Quantum mechanics is incomplete', 'Light is a wave', 'Atoms do not exist'], answer: 1, explanation: 'They thought hidden elements of reality must exist.' },
      { question: 'For two spins in the singlet state measured along the same axis, the results are…', options: ['Always the same', 'Always opposite', 'Random and uncorrelated', 'Always up'], answer: 1, explanation: 'Perfect anticorrelation, whatever axis is chosen.' },
      { question: 'Bell’s theorem shows that…', options: ['Entanglement is impossible', 'No local hidden-variable theory can reproduce all quantum predictions', 'Quantum mechanics is deterministic', 'Signals can travel faster than light'], answer: 1, explanation: 'And experiments can tell the difference.' },
      { question: 'In the CHSH test, local hidden-variable theories satisfy…', options: ['S ≤ 2', 'S ≤ 2√2', 'S = 0', 'S ≥ 4'], answer: 0, explanation: 'Quantum mechanics reaches 2√2 ≈ 2.83.' },
      { question: 'Aspect’s 1982 experiment improved on earlier tests by…', options: ['Using electrons', 'Switching the settings while the photons were in flight', 'Using a satellite', 'Using larger magnets'], answer: 1, explanation: 'So that one side’s setting could not influence the other by any slower-than-light signal.' },
      { question: 'Can entanglement be used to send a message faster than light?', options: ['Yes', 'No: each side’s results look random on their own', 'Only with satellites', 'Only with electrons'], answer: 1, explanation: 'The no-signalling theorem.' },
      { question: 'In 2015, “loophole-free” Bell tests closed…', options: ['The locality and detection loopholes at once', 'Only the detection loophole', 'Only the locality loophole', 'No loopholes'], answer: 0, explanation: 'Delft, Vienna and Boulder.' },
      { question: 'Quantum teleportation transfers…', options: ['Matter', 'A quantum state, using entanglement and an ordinary message', 'Energy faster than light', 'Classical information instantly'], answer: 1, explanation: 'Two classical bits must be sent, at light speed or slower.' },
      { question: 'The 2022 Nobel Prize in Physics went to…', options: ['Aspect, Clauser and Zeilinger', 'Bell and Bohm', 'Einstein and Bohr', 'Higgs and Englert'], answer: 0, explanation: 'For experiments with entangled photons. Bell died in 1990.' }
    ]);
  };

})();
