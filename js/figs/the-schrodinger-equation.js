/* ==========================================================================
   RNLearn — The Schrödinger Equation (Waves of Possibility, Part 3)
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

  var QM_PART = 3;
  FIG['fig-qm-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-qm3-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Matrix mechanics', color: PURPLE },
      { name: 'Wave mechanics', color: BLUE },
      { name: 'Meaning and foundations', color: GREEN }
    ], [
      { year: 'Jun 1925', icon: '🏝️', era: 0, sec: 1, title: 'Heisenberg on Helgoland', text: 'Recovering from hay fever on the North Sea island of Helgoland, Werner Heisenberg finds a new mechanics built only on observable quantities.' },
      { year: 'Sep 1925', icon: '🔢', era: 0, sec: 7, title: 'Matrix mechanics', text: 'Max Born and Pascual Jordan recognise that Heisenberg’s tables are matrices, and with him develop matrix mechanics.' },
      { year: 'Dec 1925', icon: '🏔️', era: 1, sec: 4, title: 'Schrödinger at Arosa', text: 'On a Christmas holiday in the Swiss Alps, Erwin Schrödinger writes down a wave equation for de Broglie’s matter waves.' },
      { year: 'Jan 1926', icon: '📄', era: 1, sec: 6, title: 'Quantisation as an eigenvalue problem', text: 'Schrödinger’s first paper derives the hydrogen energy levels from his equation, with no ad hoc rules.' },
      { year: 'Mar 1926', icon: '🔗', era: 1, sec: 7, title: 'Two theories, one', text: 'Schrödinger shows that wave mechanics and matrix mechanics give identical predictions.' },
      { year: 'Jun 1926', icon: '🎲', era: 2, sec: 5, title: 'Born’s rule', text: 'Max Born proposes that the wavefunction gives the probability of finding the particle, in a footnote added in proof.' },
      { year: '1927', icon: '🏛️', era: 2, sec: 5, title: 'The Solvay Conference', text: 'Bohr, Einstein, Schrödinger, Heisenberg, Born and others debate the meaning of the new theory in Brussels.' },
      { year: '1930', icon: '📘', era: 2, sec: 7, title: 'Dirac’s Principles', text: 'Paul Dirac’s book presents quantum mechanics in the abstract form still used today.' },
      { year: '1932', icon: '📐', era: 2, sec: 7, title: 'Von Neumann’s foundations', text: 'John von Neumann gives quantum mechanics a rigorous mathematical basis in Hilbert space.' }
    ]);
  };

  /* Complex amplitudes as rotating arrows */
  FIG['fig-qm-complex'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dphi = 0, t = 0, tLast = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qm-cx-p', label: 'Phase difference between the two waves (degrees)', min: 0, max: 360, step: 1, value: 0, onChange: function (v) { dphi = v; write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function write() {
      var p = dphi * Math.PI / 180, I = 2 + 2 * Math.cos(p);
      out.innerHTML = 'Two equal amplitudes, each of size 1, with a phase difference of ' + dphi + '°: their sum has size <strong>' + Math.sqrt(I).toFixed(2) + '</strong>, so the probability is <strong>' + I.toFixed(2) + '</strong> (compared with 1 + 1 = 2 if probabilities simply added).' +
        NOTE + 'A complex number e<sup>iθ</sup> = cos θ + i sin θ is an arrow of length 1 at angle θ. Both arrows rotate at the same rate, so the angle between them, and the length of their sum, stays fixed. In phase (0°) they reinforce to probability 4; opposite (180°) they cancel to 0. This is how quantum amplitudes interfere.</span>';
    }
    var parts = null;
    function build() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Two rotating arrows representing complex amplitudes and their sum'), svg = A.svg, fs = A.fs, W = A.W;
      var wide = W >= 560, cx = wide ? 130 : W / 2, cy = 120, R = 50;
      el('circle', { cx: cx, cy: cy, r: R, fill: 'none', stroke: c.border, 'stroke-dasharray': '3 3' }, svg);
      el('line', { x1: cx - 2.2 * R, y1: cy, x2: cx + 2.2 * R, y2: cy, stroke: c.border }, svg);
      el('line', { x1: cx, y1: cy - 2.2 * R, x2: cx, y2: cy + 2.2 * R, stroke: c.border }, svg);
      txt(svg, cx + 2.2 * R, cy - 5, 'real', { anchor: 'end', size: fs(9), fill: c.muted });
      txt(svg, cx + 5, cy - 2.2 * R + 10, 'imaginary', { anchor: 'start', size: fs(9), fill: c.muted });
      var s = el('line', { stroke: AMBER, 'stroke-width': 6, opacity: 0.55, 'stroke-linecap': 'round' }, svg), a1 = el('line', { stroke: BLUE, 'stroke-width': 3 }, svg), a2 = el('line', { stroke: GREEN, 'stroke-width': 3 }, svg);
      var gx = wide ? 300 : 0, gw = wide ? W - 310 : 0, wave1 = null, wave2 = null, waveS = null;
      if (wide) {
        txt(svg, gx, 20, 'real parts over time', { anchor: 'start', size: fs(9.5), fill: c.ink2 });
        el('line', { x1: gx, y1: cy, x2: gx + gw, y2: cy, stroke: c.border }, svg);
        waveS = el('polyline', { fill: 'none', stroke: AMBER, 'stroke-width': 2.4 }, svg); wave1 = el('polyline', { fill: 'none', stroke: BLUE, 'stroke-width': 1.6 }, svg); wave2 = el('polyline', { fill: 'none', stroke: GREEN, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, svg);
      }
      parts = { cx: cx, cy: cy, R: R, a1: a1, a2: a2, s: s, gx: gx, gw: gw, w1: wave1, w2: wave2, ws: waveS };
    }
    function frameStep() {
      if (!parts) return;
      var P = parts, p = dphi * Math.PI / 180, th = t, x1 = Math.cos(th), y1 = Math.sin(th), x2 = Math.cos(th + p), y2 = Math.sin(th + p);
      P.a1.setAttribute('x1', P.cx); P.a1.setAttribute('y1', P.cy); P.a1.setAttribute('x2', P.cx + P.R * x1); P.a1.setAttribute('y2', P.cy - P.R * y1);
      P.a2.setAttribute('x1', P.cx + P.R * x1); P.a2.setAttribute('y1', P.cy - P.R * y1); P.a2.setAttribute('x2', P.cx + P.R * (x1 + x2)); P.a2.setAttribute('y2', P.cy - P.R * (y1 + y2));
      P.s.setAttribute('x1', P.cx); P.s.setAttribute('y1', P.cy); P.s.setAttribute('x2', P.cx + P.R * (x1 + x2)); P.s.setAttribute('y2', P.cy - P.R * (y1 + y2));
      if (P.w1) {
        var a = [], b = [], s = [];
        for (var k = 0; k <= 120; k++) { var tt = th - k * 0.08, X = P.gx + k / 120 * P.gw; a.push(X.toFixed(1) + ',' + (P.cy - 40 * Math.cos(tt)).toFixed(1)); b.push(X.toFixed(1) + ',' + (P.cy - 40 * Math.cos(tt + p)).toFixed(1)); s.push(X.toFixed(1) + ',' + (P.cy - 40 * (Math.cos(tt) + Math.cos(tt + p))).toFixed(1)); }
        P.w1.setAttribute('points', a.join(' ')); P.w2.setAttribute('points', b.join(' ')); P.ws.setAttribute('points', s.join(' '));
      }
    }
    build(); write(); frameStep();
    FIG.animate(figEl, function (ts) { var dt = tLast ? Math.min(0.05, (ts - tLast) / 1000) : 0.016; tLast = ts; t += dt * 1.5; frameStep(); });
    onResize(function () { build(); frameStep(); });
    onTheme(function () { build(); frameStep(); });
  };

  /* Particle in a box */
  FIG['fig-qm-box'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 1, Lnm = 1, showP = false;
    choices(container, ['n = 1', 'n = 2', 'n = 3', 'n = 4', 'n = 5', 'n = 6'], 0, function (i) { n = i + 1; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qm-bx-l', label: 'Width of the box (nm)', min: 0.3, max: 3, step: 0.05, value: Lnm, onChange: function (v) { Lnm = v; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    var tg = FIG.button(row, { label: 'Show probability |ψ|²', onClick: function () { showP = !showP; tg.textContent = showP ? 'Show wavefunction ψ' : 'Show probability |ψ|²'; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Wavefunction of an electron in a box and the ladder of allowed energies'), svg = A.svg, fs = A.fs, W = A.W;
      var wide = W >= 560, bx0 = 30, bx1 = wide ? W * 0.62 : W - 30, top = 20, bot = wide ? 220 : 150, mid = (top + bot) / 2, amp = (bot - top) / 2 - 8;
      el('rect', { x: bx0 - 10, y: top - 6, width: 10, height: bot - top + 12, fill: c.muted }, svg);
      el('rect', { x: bx1, y: top - 6, width: 10, height: bot - top + 12, fill: c.muted }, svg);
      el('line', { x1: bx0, y1: showP ? bot : mid, x2: bx1, y2: showP ? bot : mid, stroke: c.border }, svg);
      var pts = [], area = [];
      for (var k = 0; k <= 200; k++) { var x = k / 200, s = Math.sin(n * Math.PI * x), X = bx0 + x * (bx1 - bx0), Y = showP ? bot - s * s * (bot - top - 10) : mid - s * amp; pts.push([X, Y]); }
      if (showP) el('polygon', { points: bx0 + ',' + bot + ' ' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + ' ' + bx1 + ',' + bot, fill: BLUE, opacity: 0.25 }, svg);
      line(svg, pts, BLUE, 2.6);
      txt(svg, (bx0 + bx1) / 2, bot + 18, '0 ← position in the box → L = ' + Lnm + ' nm', { size: fs(9.5), fill: c.muted });
      var E1 = 0.37603 / (Lnm * Lnm), En = n * n * E1;
      if (wide) {
        var lx0 = W * 0.7, lx1 = W - 70, Emax = 36 * E1;
        txt(svg, (lx0 + lx1) / 2, top - 4, 'energy levels', { size: fs(9.5), fill: c.ink2 });
        for (var m = 1; m <= 6; m++) {
          var y = bot - (m * m * E1) / Emax * (bot - top - 10);
          el('line', { x1: lx0, y1: y, x2: lx1, y2: y, stroke: m === n ? AMBER : c.muted, 'stroke-width': m === n ? 3 : 1.2 }, svg);
          txt(svg, lx1 + 6, y + 4, 'n=' + m + ': ' + sig(m * m * E1, 3) + ' eV', { anchor: 'start', size: fs(9), fill: m === n ? AMBER : c.muted });
        }
      }
      out.innerHTML = 'State <strong>n = ' + n + '</strong> of an electron in a ' + Lnm + ' nm box: energy <strong>E = n²h²/8mL² = ' + sig(En, 3) + ' eV</strong>, with ' + (n - 1) + ' node' + (n === 2 ? '' : 's') + ' (points where the electron is never found).' +
        NOTE + 'Only whole numbers of half-wavelengths fit between the walls, so only these energies are allowed. Narrow the box and every energy rises as 1/L²; even the lowest state has energy, the zero-point energy. ' + (showP ? 'The shaded curve is |ψ|², the probability density.' : 'The curve is the wavefunction ψ; it can be positive or negative.') + '</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Superposition of two stationary states evolving in time */
  FIG['fig-qm-superpos'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var PAIRS = [[1, 2], [1, 3], [2, 3]], pi = 0, mix = 0.5, t = 0, tLast = 0;
    choices(container, PAIRS.map(function (p) { return 'States ' + p[0] + ' + ' + p[1]; }), 0, function (i) { pi = i; write(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qm-sp-m', label: 'Share of the higher state |c₂|²', min: 0, max: 1, step: 0.01, value: mix, onChange: function (v) { mix = v; write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var parts = null;
    function build() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'The probability density of a superposition of two states sloshing back and forth in a box'), svg = A.svg, fs = A.fs, W = A.W;
      var bx0 = 30, bx1 = W - 30, top = 14, bot = 196;
      el('rect', { x: bx0 - 8, y: top - 4, width: 8, height: bot - top + 8, fill: c.muted }, svg);
      el('rect', { x: bx1, y: top - 4, width: 8, height: bot - top + 8, fill: c.muted }, svg);
      el('line', { x1: bx0, y1: bot, x2: bx1, y2: bot, stroke: c.border }, svg);
      el('line', { x1: bx0, y1: (top + bot) / 2, x2: bx1, y2: (top + bot) / 2, stroke: c.border, 'stroke-dasharray': '3 3' }, svg);
      var area = el('polygon', { fill: BLUE, opacity: 0.25 }, svg), prob = el('polyline', { fill: 'none', stroke: BLUE, 'stroke-width': 2.6 }, svg), re = el('polyline', { fill: 'none', stroke: PURPLE, 'stroke-width': 1.4, 'stroke-dasharray': '5 3' }, svg);
      var mean = el('circle', { r: 6, fill: AMBER }, svg);
      txt(svg, bx0 + 4, top + 12, 'blue: probability |ψ|²   dashed: real part of ψ   orange: average position', { anchor: 'start', size: fs(9), fill: c.muted });
      parts = { bx0: bx0, bx1: bx1, top: top, bot: bot, area: area, prob: prob, re: re, mean: mean };
    }
    function frameStep() {
      if (!parts) return;
      var P = parts, p = PAIRS[pi], c1 = Math.sqrt(1 - mix), c2 = Math.sqrt(mix), w1 = p[0] * p[0], w2 = p[1] * p[1];
      var pts = [], rpts = [], sx = 0, sw = 0, scale = (P.bot - P.top - 30) / 4;
      for (var k = 0; k <= 200; k++) {
        var x = k / 200, f1 = Math.SQRT2 * Math.sin(p[0] * Math.PI * x), f2 = Math.SQRT2 * Math.sin(p[1] * Math.PI * x);
        var r = c1 * f1 * Math.cos(w1 * t) + c2 * f2 * Math.cos(w2 * t), im = -c1 * f1 * Math.sin(w1 * t) - c2 * f2 * Math.sin(w2 * t), d = r * r + im * im;
        var X = P.bx0 + x * (P.bx1 - P.bx0);
        pts.push(X.toFixed(1) + ',' + (P.bot - d * scale).toFixed(1)); rpts.push(X.toFixed(1) + ',' + ((P.top + P.bot) / 2 - r * scale * 0.8).toFixed(1));
        sx += x * d; sw += d;
      }
      P.prob.setAttribute('points', pts.join(' '));
      P.area.setAttribute('points', P.bx0 + ',' + P.bot + ' ' + pts.join(' ') + ' ' + P.bx1 + ',' + P.bot);
      P.re.setAttribute('points', rpts.join(' '));
      P.mean.setAttribute('cx', P.bx0 + sx / sw * (P.bx1 - P.bx0)); P.mean.setAttribute('cy', P.bot);
    }
    function write() {
      var p = PAIRS[pi], dE = 0.37603 * (p[1] * p[1] - p[0] * p[0]), f = dE * 1.602176634e-19 / 6.62607015e-34;
      out.innerHTML = 'Superposition of states ' + p[0] + ' and ' + p[1] + ' with |c₁|² = ' + (1 - mix).toFixed(2) + ' and |c₂|² = ' + mix.toFixed(2) + '. For an electron in a 1 nm box, the probability sloshes back and forth with period <strong>h/(E₂ − E₁) = ' + (1e15 / f).toFixed(2) + ' fs</strong>.' +
        NOTE + 'Each stationary state on its own has a probability that never changes: only its phase rotates. A mixture of two states beats like two notes, at a frequency set by their energy difference. ' + (mix === 0 || mix === 1 ? 'With only one state present, nothing moves.' : 'An electron sloshing like this radiates light at exactly Bohr’s frequency (E₂ − E₁)/h.') + (p[0] === 1 && p[1] === 3 ? ' States 1 and 3 are both symmetric, so the average position stays in the middle even though the shape changes.' : '') + '</span>';
    }
    build(); write(); frameStep();
    FIG.animate(figEl, function (ts) { var dt = tLast ? Math.min(0.05, (ts - tLast) / 1000) : 0.016; tLast = ts; t += dt * 0.6; frameStep(); });
    onResize(function () { build(); frameStep(); });
    onTheme(function () { build(); frameStep(); });
  };

  FIG['fig-quiz-qm3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In quantum mechanics, the state of a particle is described by…', options: ['Its position and velocity', 'A wavefunction ψ', 'Its temperature', 'A single number'], answer: 1, explanation: 'ψ(x, t), a complex-valued function.' },
      { question: 'According to Born’s rule, the probability of finding a particle near x is proportional to…', options: ['ψ', '|ψ|²', 'The real part of ψ', '1/ψ'], answer: 1, explanation: 'The squared magnitude of the amplitude.' },
      { question: 'e^(iθ) represents…', options: ['An exponential growth', 'An arrow of length 1 at angle θ in the complex plane', 'A probability', 'A real number'], answer: 1, explanation: 'cos θ + i sin θ.' },
      { question: 'Two equal amplitudes with opposite phase (180° apart) give a total probability of…', options: ['2', '4', '0', '1'], answer: 2, explanation: 'They cancel: destructive interference.' },
      { question: 'The energies of a particle in a box are proportional to…', options: ['n', 'n²', '1/n²', '√n'], answer: 1, explanation: 'E_n = n²h²/8mL².' },
      { question: 'If you make the box narrower, the energies…', options: ['Fall', 'Rise as 1/L²', 'Stay the same', 'Become continuous'], answer: 1, explanation: 'Confinement costs energy; quantum dots use this to tune colour.' },
      { question: 'The lowest energy of a particle in a box is…', options: ['Zero', 'Greater than zero: the zero-point energy', 'Negative', 'Infinite'], answer: 1, explanation: 'A confined particle can never be completely at rest.' },
      { question: 'A stationary state is called stationary because…', options: ['The particle is not moving', 'Its probability distribution does not change with time', 'It has zero energy', 'It cannot be measured'], answer: 1, explanation: 'Only its phase rotates.' },
      { question: 'A superposition of two energy states…', options: ['Is impossible', 'Has a probability that oscillates at (E₂ − E₁)/h', 'Has a fixed probability', 'Has energy E₁ + E₂'], answer: 1, explanation: 'Like two musical notes beating.' },
      { question: 'Schrödinger showed in 1926 that his wave mechanics was…', options: ['Wrong', 'Equivalent to Heisenberg’s matrix mechanics', 'Only valid for light', 'The same as Newton’s laws'], answer: 1, explanation: 'Two formulations of one theory.' }
    ]);
  };

})();
