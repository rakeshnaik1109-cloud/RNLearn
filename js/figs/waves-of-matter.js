/* ==========================================================================
   RNLearn — Waves of Matter (Waves of Possibility, Part 2)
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

  var QM_PART = 2;
  FIG['fig-qm-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-qm2-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Waves of light', color: AMBER },
      { name: 'Waves of matter', color: BLUE },
      { name: 'One particle at a time', color: GREEN }
    ], [
      { year: '1801', icon: '〰️', era: 0, sec: 3, title: 'Young’s slits', text: 'Thomas Young shows that light passing through two narrow openings makes bright and dark bands: interference, the signature of waves.' },
      { year: '1909', icon: '🕯️', era: 2, sec: 6, title: 'Feeble light', text: 'G. I. Taylor photographs an interference pattern with light so dim that it took three months, yet the pattern is unchanged.' },
      { year: '1924', icon: '🎓', era: 1, sec: 4, title: 'De Broglie’s thesis', text: 'Louis de Broglie proposes that every particle has a wavelength λ = h/p. Einstein praises the idea.' },
      { year: '1927', icon: '💎', era: 1, sec: 5, title: 'Electrons diffract', text: 'Clinton Davisson and Lester Germer find electrons bouncing off a nickel crystal in a wave pattern; George Paget Thomson sees electron rings through thin foils.' },
      { year: '1932', icon: '🔬', era: 1, sec: 7, title: 'Electron microscope', text: 'Max Knoll and Ernst Ruska build the first electron microscope, using electron waves far shorter than light.' },
      { year: '1961', icon: '🧪', era: 2, sec: 6, title: 'Electron double slit', text: 'Claus Jönsson in Tübingen makes the first double-slit experiment with electrons.' },
      { year: '1974', icon: '⏱️', era: 2, sec: 6, title: 'One electron at a time', text: 'Pier Giorgio Merli, Gianfranco Missiroli and Giulio Pozzi in Bologna film an interference pattern built up from single electrons.' },
      { year: '1989', icon: '🎞️', era: 2, sec: 6, title: 'Tonomura’s film', text: 'Akira Tonomura’s team at Hitachi records thousands of single electrons arriving as dots that add up to interference fringes.' },
      { year: '1999', icon: '⚽', era: 1, sec: 7, title: 'Buckyballs interfere', text: 'Markus Arndt, Anton Zeilinger and colleagues in Vienna show interference of C₆₀ molecules, each made of 60 carbon atoms.' },
      { year: '2019', icon: '🧬', era: 1, sec: 7, title: '2000 atoms at once', text: 'The Vienna group shows quantum interference of molecules with almost 2000 atoms and masses above 25 000 atomic mass units.' }
    ]);
  };

  var H_ = 6.62607015e-34, ME = 9.1093837e-31, QE = 1.602176634e-19, CL = 299792458;
  function lamElectron(V) { var p = Math.sqrt(2 * ME * QE * V * (1 + QE * V / (2 * ME * CL * CL))); return H_ / p; }

  /* De Broglie wavelength calculator */
  FIG['fig-qm-debroglie'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var OBJ = [
      ['Electron', ME, 1e5, 1e8, 3e6, 'm/s'],
      ['Neutron', 1.675e-27, 100, 1e5, 2200, 'm/s'],
      ['C₆₀ molecule', 720 * AMU, 50, 1000, 220, 'm/s'],
      ['Dust grain (1 µg)', 1e-9, 1e-3, 10, 0.01, 'm/s'],
      ['Cricket ball', 0.16, 1, 50, 40, 'm/s']
    ], oi = 0, v = OBJ[0][4];
    var sl;
    function fr(o, x) { return (Math.log10(x) - Math.log10(o[2])) / (Math.log10(o[3]) - Math.log10(o[2])); }
    choices(container, OBJ.map(function (o) { return o[0]; }), oi, function (i) { oi = i; v = OBJ[i][4]; sl.setValue(Math.round(100 * fr(OBJ[i], v))); draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    sl = FIG.slider(ctr, { id: 'qm-db-v', label: 'Speed (0 = slowest, 100 = fastest, logarithmic)', min: 0, max: 100, step: 1, value: Math.round(100 * fr(OBJ[0], v)), onChange: function (x) { var o = OBJ[oi]; v = Math.pow(10, Math.log10(o[2]) + x / 100 * (Math.log10(o[3]) - Math.log10(o[2]))); draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), o = OBJ[oi], gamma = 1 / Math.sqrt(1 - Math.min(0.999999, v * v / (CL * CL))), lam = H_ / (o[1] * v * gamma);
      var A = newSVG(svgWrap, container, 150, 'The de Broglie wavelength on a logarithmic scale of sizes from 10⁻³⁶ to 10⁻⁵ metres'), svg = A.svg, fs = A.fs, W = A.W;
      var L = 20, R = W - 20, e0 = -36, e1 = -5, y = 70;
      function X(m) { return L + (Math.log10(m) - e0) / (e1 - e0) * (R - L); }
      el('line', { x1: L, y1: y, x2: R, y2: y, stroke: c.muted, 'stroke-width': 1.5 }, svg);
      for (var e = e0; e <= e1; e += (W < 560 ? 6 : 3)) { el('line', { x1: X(Math.pow(10, e)), y1: y - 4, x2: X(Math.pow(10, e)), y2: y + 4, stroke: c.muted }, svg); txt(svg, X(Math.pow(10, e)), y + 18, '10' + sup(e) + ' m', { size: fs(9), fill: c.muted }); }
      [[1.6e-35, 'Planck length'], [1e-15, 'proton'], [1e-10, 'atom'], [1e-7, 'virus'], [5e-7, 'visible light']].forEach(function (m, k) {
        var yy = k % 2 ? y + 38 : y + 50; el('line', { x1: X(m[0]), y1: y + 6, x2: X(m[0]), y2: yy - 10, stroke: c.border, 'stroke-dasharray': '2 2' }, svg);
        txt(svg, X(m[0]), yy, m[1], { size: fs(9), fill: c.ink2 });
      });
      var lx = Math.max(L, Math.min(R, X(lam)));
      el('polygon', { points: (lx - 7) + ',' + (y - 22) + ' ' + (lx + 7) + ',' + (y - 22) + ' ' + lx + ',' + (y - 6), fill: AMBER }, svg);
      txt(svg, lx, y - 28, 'λ = ' + sci(lam, 2) + ' m', { size: fs(10.5), fill: AMBER, weight: 700, anchor: lx < L + 60 ? 'start' : lx > R - 60 ? 'end' : 'middle' });
      var verdict = lam > 1e-11 ? 'comparable to or larger than atoms, so waves show up clearly in crystals and slits' : lam > 1e-15 ? 'smaller than atoms but still measurable with fine gratings' : 'far smaller than any object, so no experiment could ever reveal its wave nature';
      out.innerHTML = o[0] + ' moving at <strong>' + sci(v, 3) + ' m/s</strong>: de Broglie wavelength λ = h/p = <strong>' + sci(lam, 3) + ' m</strong>, ' + verdict + '.' +
        NOTE + 'λ = h/p with momentum p = mv (relativistically corrected for fast electrons). Planck’s constant is so small that only very light, slow objects have wavelengths big enough to notice.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Davisson–Germer electron diffraction */
  FIG['fig-qm-davisson'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var V = 54, D = 0.215;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qm-dg-v', label: 'Accelerating voltage (V)', min: 20, max: 200, step: 1, value: V, onChange: function (x) { V = x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Intensity of electrons scattered from a nickel crystal against angle'), svg = A.svg, fs = A.fs, W = A.W;
      var lam = lamElectron(V) * 1e9, s = lam / D;
      var F = frame(svg, c, fs, { L: 46, R: W - 12, T: 14, B: 196, x0: 0, x1: 90, y0: 0, y1: 1.15, xt: ticks(0, 90, 15, function (v) { return v + '°'; }), yt: [], xl: 'scattering angle', yl: 'electrons detected' });
      var pts = [];
      for (var a = 0; a <= 90; a += 0.5) {
        var sa = Math.sin(a * Math.PI / 180), I = 0.18 + 0.12 * Math.cos(a * Math.PI / 180);
        for (var m = 1; m <= 3; m++) { var pk = m * s; if (pk < 1) { var ap = Math.asin(pk) * 180 / Math.PI; I += (m === 1 ? 0.8 : 0.35) * Math.exp(-Math.pow((a - ap) / 4, 2)); } }
        pts.push([F.X(a), F.Y(I)]);
      }
      line(svg, pts, BLUE, 2.4);
      var msg;
      if (s < 1) { var ang = Math.asin(s) * 180 / Math.PI; el('line', { x1: F.X(ang), y1: 14, x2: F.X(ang), y2: 196, stroke: AMBER, 'stroke-dasharray': '5 4', 'stroke-width': 1.5 }, svg); txt(svg, F.X(ang) + 5, 28, 'peak at ' + ang.toFixed(1) + '°', { anchor: 'start', size: fs(10), fill: AMBER, weight: 700 }); msg = 'The first diffraction peak appears where d sin θ = λ, at <strong>θ = ' + ang.toFixed(1) + '°</strong>.'; }
      else msg = 'The wavelength is longer than the atomic spacing, so there is <strong>no diffraction peak</strong>.';
      out.innerHTML = 'Electrons accelerated through ' + V + ' V have wavelength λ = <strong>' + (lam * 1000).toFixed(0) + ' pm</strong>. ' + msg +
        NOTE + 'Nickel’s surface atoms are spaced d = 0.215 nm apart, so its rows act like a diffraction grating. Davisson and Germer found their strongest peak at 54 V and 50°, just as de Broglie’s formula predicts. Raise the voltage and the peak moves to smaller angles, because the wavelength shrinks.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Double slit, one particle at a time */
  FIG['fig-qm-doubleslit'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var sep = 5, which = false, dots = [], NB = 120, hist = new Array(NB).fill(0), n = 0, rate = 1, tLast = 0, acc = 0;
    var MODES = ['No detector', 'Watch which slit'];
    choices(container, MODES, 0, function (i) { which = i === 1; reset(); });
    var wrap = div('', container), cv;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qm-ds-d', label: 'Slit separation (in wavelengths × 10)', min: 2, max: 10, step: 0.5, value: sep, onChange: function (x) { sep = x; reset(); } });
    FIG.slider(ctr, { id: 'qm-ds-r', label: 'Arrival rate', min: 0, max: 3, step: 0.1, value: rate, onChange: function (x) { rate = x; } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Clear screen', onClick: function () { reset(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function reset() { dots = []; hist.fill(0); n = 0; }
    function P(y) { /* y in [-1,1] */
      var b = Math.PI * 2.2 * y, env = b === 0 ? 1 : Math.pow(Math.sin(b) / b, 2);
      return which ? env : env * Math.pow(Math.cos(Math.PI * sep * y), 2);
    }
    function sample() { for (var k = 0; k < 200; k++) { var y = Math.random() * 2 - 1; if (Math.random() < P(y)) return y; } return 0; }
    function mk() { cv = canvasIn(wrap, container, 300, 'Particles passing through two slits and landing one by one on a screen, with a histogram of where they land'); }
    function draw() {
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H, sx = W * 0.22, scrX = W * 0.5, scrW = W * 0.1, hx = W * 0.64, hw = W - hx - 8, top = 10, bot = H - 10, mid = (top + bot) / 2, half = (bot - top) / 2;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = c.muted; var g = half * 0.1 * sep / 5 * 1.5;
      ctx.fillRect(sx - 3, top, 6, mid - g - 6 - top); ctx.fillRect(sx - 3, mid - g + 6, 6, 2 * g - 12); ctx.fillRect(sx - 3, mid + g + 6, 6, bot - mid - g - 6);
      ctx.fillStyle = c.ink2; ctx.font = '11px ' + FIG.getCSSVar('--font-sans'); ctx.textAlign = 'center';
      ctx.fillText('source', 24, mid - 12); ctx.beginPath(); ctx.arc(24, mid, 6, 0, 6.283); ctx.fill();
      if (which) { ctx.fillStyle = RED; ctx.fillRect(sx + 8, mid - g - 7, 10, 14); ctx.fillRect(sx + 8, mid + g - 7, 10, 14); ctx.fillText('detectors', sx + 13, mid - g - 12); }
      ctx.fillStyle = c.raised; ctx.fillRect(scrX, top, scrW, bot - top);
      ctx.fillStyle = BLUE; ctx.globalAlpha = 0.75;
      dots.forEach(function (d) { ctx.fillRect(scrX + (d[1] + 0.5) * scrW - 0.8, mid + d[0] * half - 0.8, 1.6, 1.6); });
      ctx.globalAlpha = 1;
      var hm = Math.max(1, Math.max.apply(null, hist));
      ctx.fillStyle = BLUE;
      for (var i = 0; i < NB; i++) { var w = hist[i] / hm * hw; ctx.fillRect(hx, top + i / NB * (bot - top), w, (bot - top) / NB + 0.3); }
      ctx.strokeStyle = AMBER; ctx.lineWidth = 1.6; ctx.beginPath();
      var pm = 0, S = 0; for (var q = 0; q < NB; q++) { var pq = P((q + 0.5) / NB * 2 - 1); S += pq; pm = Math.max(pm, pq); }
      for (var j2 = 0; j2 <= 300; j2++) { var yy = j2 / 150 - 1, X = hx + (n >= 60 ? n * P(yy) / S / hm : 0.9 * P(yy) / pm) * hw; if (j2) ctx.lineTo(X, mid + yy * half); else ctx.moveTo(X, mid + yy * half); }
      ctx.stroke();
    }
    function write() {
      out.innerHTML = '<strong>' + n + '</strong> particles detected. ' + (which ? 'With detectors recording which slit each particle passes, the fringes vanish: the screen shows just a broad smear.' : 'Each particle lands as a single dot at a random place, yet together they build up bright and dark fringes.') +
        NOTE + 'The orange curve is the quantum prediction: the square of the sum of the waves from the two slits (or, when the path is known, the sum of the separate probabilities). No individual landing spot can be predicted, only the pattern. Dark fringes are places where waves from the two slits cancel.</span>';
    }
    mk(); draw(); write();
    FIG.animate(figEl, function (ts) {
      var dt = tLast ? Math.min(0.05, (ts - tLast) / 1000) : 0.016; tLast = ts;
      acc += dt * 6 * Math.pow(10, rate);
      var k = 0; while (acc >= 1 && k < 400) { acc -= 1; var y = sample(); dots.push([y, Math.random() - 0.5]); if (dots.length > 6000) dots.shift(); var b = Math.min(NB - 1, Math.floor((y + 1) / 2 * NB)); hist[b]++; n++; k++; }
      draw(); if (k) write();
    });
    onResize(function () { mk(); draw(); });
    onTheme(draw);
  };

  FIG['fig-quiz-qm2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'De Broglie proposed that a particle with momentum p has a wavelength…', options: ['λ = hp', 'λ = h/p', 'λ = p/h', 'λ = hc/p²'], answer: 1, explanation: 'The same relation that holds for photons.' },
      { question: 'Why don’t we notice the wave nature of a cricket ball?', options: ['It has no wavelength', 'Its wavelength, about 10⁻³⁴ m, is far too small', 'It moves too slowly', 'It is not made of atoms'], answer: 1, explanation: 'Planck’s constant is tiny compared with everyday momenta.' },
      { question: 'Davisson and Germer showed that electrons…', options: ['Have charge', 'Diffract from a crystal like waves', 'Are made of quarks', 'Travel faster than light'], answer: 1, explanation: 'Nickel atoms acted as a grating.' },
      { question: 'J. J. Thomson showed that the electron is a particle; his son G. P. Thomson showed that it…', options: ['Is also a wave', 'Has spin', 'Is a positron', 'Has no mass'], answer: 0, explanation: 'Both won Nobel Prizes.' },
      { question: 'In a double-slit experiment with electrons sent one at a time…', options: ['No pattern forms', 'Each electron lands as a dot, and the dots build up fringes', 'Each electron spreads over the whole screen', 'Only two bands form'], answer: 1, explanation: 'Seen directly by Merli et al. (1974) and Tonomura (1989).' },
      { question: 'If you detect which slit each electron goes through…', options: ['The fringes become sharper', 'The fringes disappear', 'Electrons stop arriving', 'Nothing changes'], answer: 1, explanation: 'Which-path information destroys interference.' },
      { question: 'Dark fringes are places where…', options: ['No waves arrive', 'Waves from the two slits cancel', 'Electrons are absorbed', 'The screen is faulty'], answer: 1, explanation: 'Destructive interference.' },
      { question: 'Electron microscopes can see smaller details than light microscopes because…', options: ['Electrons are brighter', 'Fast electrons have much shorter wavelengths than visible light', 'They use magnets', 'Electrons are smaller than photons'], answer: 1, explanation: 'Picometre wavelengths at tens of kilovolts.' },
      { question: 'De Broglie’s idea explains Bohr’s orbits as…', options: ['Standing waves fitting a whole number of wavelengths around the orbit', 'Gravitational orbits', 'Random paths', 'Spirals'], answer: 0, explanation: '2πr = nλ gives angular momentum nħ.' },
      { question: 'The largest objects shown to interfere so far contain about…', options: ['10 atoms', '2000 atoms', 'A billion atoms', 'A cat'], answer: 1, explanation: 'Molecules over 25 000 atomic mass units (2019).' }
    ]);
  };

})();
