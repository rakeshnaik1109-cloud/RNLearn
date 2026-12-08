/* ==========================================================================
   RNLearn — The Hydrogen Atom and the Periodic Table (Waves of Possibility, Part 6)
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

  var QM_PART = 6;
  FIG['fig-qm-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-qm6-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Patterns in the elements', color: AMBER },
      { name: 'Quantum atom', color: BLUE },
      { name: 'Quantum chemistry', color: GREEN }
    ], [
      { year: '1869', icon: '📋', era: 0, sec: 6, title: 'Mendeleev’s table', text: 'Dmitri Mendeleev arranges the 63 known elements by atomic weight and chemical behaviour, leaving gaps for elements still undiscovered.' },
      { year: '1913', icon: '🩻', era: 0, sec: 6, title: 'Atomic number', text: 'Henry Moseley’s X-ray spectra show that each element’s place in the table is set by the charge of its nucleus, not its weight.' },
      { year: '1922', icon: '🏗️', era: 0, sec: 6, title: 'Bohr’s building-up principle', text: 'Niels Bohr explains the periodic table by filling electron shells one by one, though his reasons are partly guesswork.' },
      { year: '1924', icon: '🔢', era: 1, sec: 5, title: 'Stoner’s counting', text: 'Edmund Stoner notices that the number of electrons in each subshell matches the number of spectral states: 2, 6, 10…' },
      { year: 'Jan 1925', icon: '🚫', era: 1, sec: 5, title: 'The exclusion principle', text: 'Wolfgang Pauli proposes that no two electrons in an atom can share the same set of quantum numbers, which needs a fourth, two-valued number.' },
      { year: 'Oct 1925', icon: '🌀', era: 1, sec: 5, title: 'Electron spin', text: 'George Uhlenbeck and Samuel Goudsmit identify Pauli’s fourth number as the electron’s spin.' },
      { year: '1926', icon: '〰️', era: 1, sec: 3, title: 'Schrödinger solves hydrogen', text: 'In the first paper on wave mechanics, Erwin Schrödinger derives hydrogen’s energy levels, E = −13.6 eV/n², from his equation.' },
      { year: '1927', icon: '🔗', era: 2, sec: 7, title: 'The chemical bond', text: 'Walter Heitler and Fritz London explain the bond in the hydrogen molecule as a quantum effect of two shared electrons.' },
      { year: '1928', icon: '🧮', era: 2, sec: 7, title: 'Self-consistent fields', text: 'Douglas Hartree devises a method for calculating many-electron atoms, refined by Vladimir Fock in 1930.' },
      { year: '1929', icon: '📜', era: 2, sec: 7, title: '“The whole of chemistry”', text: 'Paul Dirac declares that the laws needed for the whole of chemistry are now known; the difficulty is only that the equations are too complicated to solve.' },
      { year: '1964–65', icon: '💻', era: 2, sec: 7, title: 'Density functional theory', text: 'Pierre Hohenberg, Walter Kohn and Lu Jeu Sham show that the electron density alone determines an atom’s or molecule’s properties, the basis of most modern chemistry calculations.' },
      { year: '2016', icon: '🧪', era: 2, sec: 9, title: 'The seventh row complete', text: 'Nihonium, moscovium, tennessine and oganesson are named, completing the seventh row of the periodic table.' }
    ]);
  };

  /* Hydrogen orbital viewer */
  var ORB = [
    { name: '1s', n: 1, l: 0, R: function (r) { return Math.exp(-r); }, A: function () { return 1; }, ext: 5, m: '0' },
    { name: '2s', n: 2, l: 0, R: function (r) { return (2 - r) * Math.exp(-r / 2); }, A: function () { return 1; }, ext: 14, m: '0' },
    { name: '2p', n: 2, l: 1, R: function (r) { return r * Math.exp(-r / 2); }, A: function (x, z, r) { return z / r; }, ext: 14, m: '0 (the 2p z orbital)' },
    { name: '3s', n: 3, l: 0, R: function (r) { return (27 - 18 * r + 2 * r * r) * Math.exp(-r / 3); }, A: function () { return 1; }, ext: 26, m: '0' },
    { name: '3p', n: 3, l: 1, R: function (r) { return (6 - r) * r * Math.exp(-r / 3); }, A: function (x, z, r) { return z / r; }, ext: 26, m: '0 (3p z)' },
    { name: '3d z²', n: 3, l: 2, R: function (r) { return r * r * Math.exp(-r / 3); }, A: function (x, z, r) { return (3 * z * z - r * r) / (r * r); }, ext: 26, m: '0' },
    { name: '3d xz', n: 3, l: 2, R: function (r) { return r * r * Math.exp(-r / 3); }, A: function (x, z, r) { return x * z / (r * r); }, ext: 26, m: '±1 (combined into a real orbital)' },
    { name: '4f z³', n: 4, l: 3, R: function (r) { return r * r * r * Math.exp(-r / 4); }, A: function (x, z, r) { var c = z / r; return 5 * c * c * c - 3 * c; }, ext: 40, m: '0' }
  ];
  FIG['fig-qm-orbital'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var sel = 0, cv;
    choices(container, ORB.map(function (o) { return o.name; }), 0, function (i) { sel = i; draw(); });
    var wrap = div('', container), svgWrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    function mk() { cv = canvasIn(wrap, container, 300, 'Cross-section through a hydrogen orbital, showing where the electron is likely to be found'); }
    function draw() {
      var o = ORB[sel], c = C(), ctx = cv.ctx, W = cv.W, H = cv.H, S = H - 10, x0 = (W - S) / 2, G = 110, cs = S / G, max = 0, vals = [];
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < G; i++) for (var j = 0; j < G; j++) {
        var x = (i + 0.5) / G * 2 * o.ext - o.ext, z = o.ext - (j + 0.5) / G * 2 * o.ext, r = Math.sqrt(x * x + z * z) + 1e-9;
        var p = o.R(r) * o.A(x, z, r); vals.push(p); if (p * p > max) max = p * p;
      }
      var bg = rgbOf(c.surface), pos = rgbOf(BLUE), neg = rgbOf(RED), k = 0;
      for (var i2 = 0; i2 < G; i2++) for (var j2 = 0; j2 < G; j2++) {
        var v = vals[k++], a = Math.pow(v * v / max, 0.45), col = v >= 0 ? pos : neg;
        ctx.fillStyle = 'rgb(' + Math.round(bg[0] + (col[0] - bg[0]) * a) + ',' + Math.round(bg[1] + (col[1] - bg[1]) * a) + ',' + Math.round(bg[2] + (col[2] - bg[2]) * a) + ')';
        ctx.fillRect(x0 + i2 * cs, 5 + j2 * cs, cs + 0.6, cs + 0.6);
      }
      ctx.strokeStyle = c.border; ctx.lineWidth = 1; ctx.strokeRect(x0, 5, S, S);
      ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(x0 + S / 2, 5 + S / 2, 2.5, 0, 7); ctx.fill();
      ctx.font = '11px ' + FIG.getCSSVar('--font-sans'); ctx.fillStyle = c.muted; ctx.textAlign = 'left';
      ctx.fillText('z', x0 + S / 2 + 5, 18); ctx.textAlign = 'right'; ctx.fillText('x', x0 + S - 5, 5 + S / 2 - 5);
      ctx.textAlign = 'left'; ctx.fillText('width ' + (2 * o.ext * 0.0529).toFixed(1) + ' nm', x0 + 5, H - 10);
      /* radial probability */
      var A = newSVG(svgWrap, container, 150, 'Radial probability distribution for the chosen orbital'), svg = A.svg, fs = A.fs, Wd = A.W;
      var pts = [], pm = 0, N = 300, rmax = o.ext * 1.15;
      for (var q = 1; q <= N; q++) { var rr = rmax * q / N, P = rr * rr * Math.pow(o.R(rr), 2); pts.push([rr, P]); if (P > pm) pm = P; }
      var F = frame(svg, c, fs, { L: 40, R: Wd - 14, T: 10, B: 112, x0: 0, x1: rmax, y0: 0, y1: 1.1, xt: ticks(0, rmax, o.ext > 20 ? 10 : o.ext > 10 ? 4 : 1, function (v) { return v + ''; }), yt: [], xl: 'distance from the nucleus (Bohr radii, 0.053 nm)', yl: 'P(r)' });
      line(svg, pts.map(function (p) { return [F.X(p[0]), F.Y(p[1] / pm)]; }), BLUE, 2.2);
      var nodes = o.n - o.l - 1;
      out.innerHTML = '<strong>' + o.name + ' orbital</strong>: n = ' + o.n + ', l = ' + o.l + ', m = ' + o.m + '. Energy ' + (-13.6 / (o.n * o.n)).toFixed(2) + ' eV. ' +
        nodes + ' radial node' + (nodes === 1 ? '' : 's') + ' (spheres where ψ = 0) and ' + o.l + ' angular node' + (o.l === 1 ? '' : 's') + ' (planes or cones).' +
        NOTE + 'A slice through the electron cloud: brightness shows the probability density |ψ|², and colour shows the sign of ψ (blue positive, red negative), which matters when orbitals combine into chemical bonds. The lower graph gives the probability of finding the electron at each distance from the nucleus, whatever the direction.</span>';
    }
    mk(); draw();
    onResize(function () { mk(); draw(); });
    onTheme(draw);
  };

  /* Elements 1–36 */
  var ELS = ['H Hydrogen', 'He Helium', 'Li Lithium', 'Be Beryllium', 'B Boron', 'C Carbon', 'N Nitrogen', 'O Oxygen', 'F Fluorine', 'Ne Neon', 'Na Sodium', 'Mg Magnesium', 'Al Aluminium', 'Si Silicon', 'P Phosphorus', 'S Sulfur', 'Cl Chlorine', 'Ar Argon', 'K Potassium', 'Ca Calcium', 'Sc Scandium', 'Ti Titanium', 'V Vanadium', 'Cr Chromium', 'Mn Manganese', 'Fe Iron', 'Co Cobalt', 'Ni Nickel', 'Cu Copper', 'Zn Zinc', 'Ga Gallium', 'Ge Germanium', 'As Arsenic', 'Se Selenium', 'Br Bromine', 'Kr Krypton'].map(function (s) { var p = s.split(' '); return { sym: p[0], name: p[1] }; });
  var IE = [13.598, 24.587, 5.392, 9.323, 8.298, 11.260, 14.534, 13.618, 17.423, 21.565, 5.139, 7.646, 5.986, 8.152, 10.487, 10.360, 12.968, 15.760, 4.341, 6.113, 6.561, 6.828, 6.746, 6.767, 7.434, 7.902, 7.881, 7.640, 7.726, 9.394, 5.999, 7.899, 9.789, 9.752, 11.814, 14.000];
  function cellOf(Z) {
    if (Z === 1) return [0, 0]; if (Z === 2) return [0, 17];
    var starts = [3, 11, 19], row = Z < 11 ? 1 : Z < 19 ? 2 : 3, k = Z - starts[row - 1];
    if (row < 3) return [row, k < 2 ? k : k + 10];
    return [3, k];
  }
  var SUB = [['1s', 1], ['2s', 1], ['2p', 3], ['3s', 1], ['3p', 3], ['4s', 1], ['3d', 5], ['4p', 3]];
  function fill(Z) {
    var occ = [], left = Z;
    SUB.forEach(function (s) { var t = Math.min(left, 2 * s[1]); occ.push(t); left -= t; });
    if (Z === 24) { occ[5] = 1; occ[6] = 5; }
    if (Z === 29) { occ[5] = 1; occ[6] = 10; }
    return occ;
  }
  function blockOf(Z) { var c = cellOf(Z)[1]; return Z === 2 ? 's' : c < 2 ? 's' : c < 12 ? 'd' : 'p'; }
  FIG['fig-qm-shells'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Z = 6, sl;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    sl = FIG.slider(ctr, { id: 'qm-sh-z', label: 'Atomic number Z (number of electrons)', min: 1, max: 36, step: 1, value: Z, onChange: function (v) { Z = Math.round(v); draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), cs = 0, W0 = svgWrap.clientWidth || container.clientWidth || 700;
      cs = Math.min(30, (Math.max(300, W0) - 20) / 18);
      var tH = 4 * cs + 24, H = tH + 8 * 27 + 16;
      var A = newSVG(svgWrap, container, H, 'Periodic table to krypton, with the electron configuration of the chosen element'), svg = A.svg, fs = A.fs, W = A.W, tx = (W - 18 * cs) / 2;
      var BC = { s: BLUE, p: AMBER, d: GREEN };
      for (var e = 1; e <= 36; e++) {
        (function (e) {
          var p = cellOf(e), g = el('g', { tabindex: 0, role: 'button', 'aria-label': ELS[e - 1].name, style: 'cursor:pointer' }, svg), col = BC[blockOf(e)];
          el('rect', { x: tx + p[1] * cs + 1, y: 4 + p[0] * cs + 1, width: cs - 2, height: cs - 2, rx: 3, fill: col, 'fill-opacity': e === Z ? 0.9 : 0.16, stroke: col, 'stroke-width': e === Z ? 2 : 1 }, g);
          txt(g, tx + p[1] * cs + cs / 2, 4 + p[0] * cs + cs / 2 + 4, ELS[e - 1].sym, { size: fs(Math.min(11, cs * 0.42)), weight: 700, fill: e === Z ? '#fff' : c.ink });
          keyClick(g, function () { Z = e; sl.setValue(e); draw(); });
        })(e);
      }
      txt(svg, tx, tH - 2, 's block', { anchor: 'start', size: fs(10), fill: BLUE, weight: 700 });
      txt(svg, tx + 6 * cs, tH - 2, 'd block', { anchor: 'middle', size: fs(10), fill: GREEN, weight: 700 });
      txt(svg, tx + 18 * cs, tH - 2, 'p block', { anchor: 'end', size: fs(10), fill: AMBER, weight: 700 });
      var occ = fill(Z), bs = 22, bx = Math.max(60, W / 2 - 70);
      SUB.forEach(function (s, i) {
        var y = H - 14 - (i + 1) * 27, col = BC[s[0][1]], used = occ[i] > 0;
        txt(svg, bx - 10, y + 16, s[0], { anchor: 'end', size: fs(11), weight: 700, fill: used ? col : c.faint });
        for (var b = 0; b < s[1]; b++) {
          el('rect', { x: bx + b * (bs + 3), y: y, width: bs, height: bs, rx: 3, fill: 'none', stroke: used ? col : c.border, 'stroke-width': 1.4 }, svg);
          var up = occ[i] > b, dn = occ[i] > b + s[1];
          if (up) txt(svg, bx + b * (bs + 3) + bs * (dn ? 0.32 : 0.5), y + 16, '↑', { size: fs(13), weight: 700, fill: c.ink });
          if (dn) txt(svg, bx + b * (bs + 3) + bs * 0.68, y + 16, '↓', { size: fs(13), weight: 700, fill: c.ink });
        }
      });
      txt(svg, bx + 3 * (bs + 3) + 12, H - 14 - 8 * 27 + 16, '↑ higher energy', { anchor: 'start', size: fs(10), fill: c.muted });
      var conf = SUB.map(function (s, i) { return occ[i] ? s[0] + sup(occ[i]) : ''; }).filter(Boolean).join(' ');
      var el1 = ELS[Z - 1], note;
      if ([2, 10, 18, 36].indexOf(Z) >= 0) note = 'A noble gas: every occupied shell is full, so it is very hard to remove or add an electron and the element is chemically inert.';
      else if ([1, 3, 11, 19].indexOf(Z) >= 0) note = 'One electron sits alone in a new outer s orbital, loosely held and easily lost: hydrogen aside, these are the reactive alkali metals.';
      else if ([9, 17, 35].indexOf(Z) >= 0) note = 'One electron short of a full shell, so it grabs electrons eagerly: a halogen.';
      else if (Z === 24 || Z === 29) note = 'An exception to the simple filling order: one 4s electron moves into 3d, because a half-full or full d subshell is especially stable.';
      else if (Z >= 21 && Z <= 30) note = 'A transition metal: 4s fills before 3d, and the 3d subshell fills across the row, giving metals with similar chemistry and often coloured compounds.';
      else note = 'Electrons fill the lowest available orbitals, two to an orbital with opposite spins (Pauli), and spread out singly across orbitals of equal energy before pairing (Hund’s rule).';
      out.innerHTML = '<strong>' + el1.name + ' (' + el1.sym + ', Z = ' + Z + ')</strong>: ' + conf + '.' + NOTE + note + ' Tap an element in the table or use the slider.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* First ionisation energies */
  FIG['fig-qm-ionisation'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Z = 11, F = null, Wc = 700;
    var svgWrap = div('', container);
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: '◀ Previous element', onClick: function () { Z = Math.max(1, Z - 1); draw(); } });
    FIG.button(row, { label: 'Next element ▶', onClick: function () { Z = Math.min(36, Z + 1); draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    svgWrap.addEventListener('click', function (e) {
      if (!F) return;
      var r = svgWrap.getBoundingClientRect(), x = (e.clientX - r.left) * Wc / r.width, best = 1, bd = 1e9;
      for (var k = 1; k <= 36; k++) { var d = Math.abs(F.X(k) - x); if (d < bd) { bd = d; best = k; } }
      Z = best; draw();
    });
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'First ionisation energy of the elements hydrogen to krypton'), svg = A.svg, fs = A.fs, W = A.W;
      Wc = W;
      F = frame(svg, c, fs, { L: 46, R: W - 14, T: 14, B: 226, x0: 0, x1: 37, y0: 0, y1: 27, xt: [[2, 'He'], [10, 'Ne'], [18, 'Ar'], [36, 'Kr']], yt: ticks(0, 25, 5, function (v) { return v + ''; }), xl: 'atomic number Z', yl: 'energy (eV)' });
      [2, 10, 18].forEach(function (z) { el('line', { x1: F.X(z + 0.5), y1: 14, x2: F.X(z + 0.5), y2: 226, stroke: c.border, 'stroke-dasharray': '3 3' }, svg); });
      line(svg, IE.map(function (v, i) { return [F.X(i + 1), F.Y(v)]; }), c.muted, 1.4);
      IE.forEach(function (v, i) {
        var z = i + 1, col = [2, 10, 18, 36].indexOf(z) >= 0 ? PURPLE : [3, 11, 19].indexOf(z) >= 0 ? RED : BLUE;
        el('circle', { cx: F.X(z), cy: F.Y(v), r: z === Z ? 6.5 : 3.5, fill: z === Z ? col : c.surface, stroke: col, 'stroke-width': 2 }, svg);
      });
      txt(svg, F.X(Z), F.Y(IE[Z - 1]) - 11, ELS[Z - 1].sym, { size: fs(11), weight: 700, fill: c.ink });
      var note;
      if ([2, 10, 18, 36].indexOf(Z) >= 0) note = 'A peak: noble gases hold their electrons in full shells, so they are the hardest atoms to ionise.';
      else if ([3, 11, 19].indexOf(Z) >= 0) note = 'A sharp drop: the new electron starts a new shell, further out and shielded by the full shells beneath, so it is easily removed.';
      else if (Z === 5 || Z === 13 || Z === 31) note = 'A small dip: the outermost electron is the first in a p subshell, slightly higher in energy than the full s subshell below it.';
      else if (Z === 8 || Z === 16 || Z === 34) note = 'A small dip: this is the first p electron forced to share an orbital, and the repulsion between the paired electrons makes it easier to remove.';
      else if (Z >= 21 && Z <= 30) note = 'Across the transition metals the energy barely changes: the added electrons go into inner 3d orbitals, while the outer 4s electrons stay much the same.';
      else note = 'Across a row the nuclear charge grows while the electrons stay in the same shell, so they are held more tightly and the energy rises.';
      out.innerHTML = 'Removing the outermost electron from <strong>' + ELS[Z - 1].name + '</strong> takes <strong>' + IE[Z - 1].toFixed(2) + ' eV</strong>.' + NOTE + note + ' Tap the graph to choose an element.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-qm6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The energy levels of hydrogen from Schrödinger’s equation are…', options: ['E = −13.6 eV/n²', 'E = (n + ½)ħω', 'Evenly spaced', 'Continuous'], answer: 0, explanation: 'The same as Bohr’s formula, now derived from waves.' },
      { question: 'The three quantum numbers of a hydrogen orbital are…', options: ['n, l and m', 'x, y and z', 'E, p and t', 'Mass, charge and spin'], answer: 0, explanation: 'Principal, orbital angular momentum and magnetic quantum numbers.' },
      { question: 'How many orbitals (ignoring spin) share the energy of level n = 3?', options: ['3', '6', '9', '18'], answer: 2, explanation: 'n² = 9: one 3s, three 3p and five 3d.' },
      { question: 'The 2p orbital has…', options: ['No nodes', 'One angular node (a plane)', 'Two radial nodes', 'Three angular nodes'], answer: 1, explanation: 'n − l − 1 = 0 radial nodes and l = 1 angular node.' },
      { question: 'The Pauli exclusion principle says…', options: ['Electrons repel', 'No two electrons in an atom share all four quantum numbers', 'Energy is conserved', 'Orbitals are spherical'], answer: 1, explanation: 'So each orbital holds at most two electrons, with opposite spins.' },
      { question: 'The maximum number of electrons in shell n is…', options: ['n', 'n²', '2n²', '8'], answer: 2, explanation: '2, 8, 18, 32…' },
      { question: 'Noble gases are unreactive because…', options: ['They are heavy', 'Their occupied shells are full', 'They have no electrons', 'They are gases'], answer: 1, explanation: 'Full shells make electrons hard to remove or add.' },
      { question: 'Potassium’s outermost electron goes into 4s rather than 3d because…', options: ['4s is lower in energy in potassium', 'Of chance', 'The 3d orbital does not exist', 'Spin forbids it'], answer: 0, explanation: 'Penetration of the s orbital near the nucleus lowers its energy.' },
      { question: 'In a 1s state the electron…', options: ['Orbits in a circle of radius 0.053 nm', 'Has zero orbital angular momentum and no definite path', 'Is always at the nucleus', 'Moves at the speed of light'], answer: 1, explanation: 'It is a standing wave; the Bohr radius is just its most probable distance.' },
      { question: 'Gold is yellow rather than silvery mainly because of…', options: ['Impurities', 'Relativistic effects on its electrons', 'Its crystal structure', 'Magnetism'], answer: 1, explanation: 'Fast inner electrons shrink the 6s orbital and shift gold’s absorption into the blue.' }
    ]);
  };

})();
