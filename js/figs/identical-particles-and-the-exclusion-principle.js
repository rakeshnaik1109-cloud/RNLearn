/* ==========================================================================
   RNLearn — The Quantum World | Identical Particles and the Exclusion Principle, Part 7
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
    var last = 0;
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

  /* Physics helpers */
  var KB = 1.380649e-23, EV = 1.602176634e-19, YEAR = 365.25 * 86400;
  function erfc(x) {
    var z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    var r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }
  function Qf(z) { return 0.5 * erfc(z / Math.SQRT2); }
  function sup(n) { var m = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }; return String(n).split('').map(function (ch) { return m[ch] || ch; }).join(''); }
  function sci(v, d) {
    if (v === 0) return '0';
    var e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e);
    if (Math.abs(e) < 3) return sig2(v);
    return m.toFixed(d === undefined ? 1 : d - 1) + ' × 10' + sup(e);
  }
  function oneIn(p) {
    if (p >= 0.5) return 'about 1 in 2 or worse';
    if (p < 1e-15) return 'less than 1 in 10' + sup(15);
    var n = 1 / p;
    if (n < 1e4) return '1 in ' + Math.round(n).toLocaleString('en-GB');
    return '1 in ' + sci(n, 2);
  }
  function sig2(v) { return Number(Number(v).toPrecision(2)).toLocaleString('en-GB', { maximumFractionDigits: 3 }); }
  function duration(s) {
    if (!isFinite(s) || s > 1e30) return 'longer than the age of the universe';
    var a = Math.abs(s);
    if (a < 1e-6) return sci(s * 1e9, 2) + ' ns';
    if (a < 1e-3) return sig2(s * 1e6) + ' µs';
    if (a < 1) return sig2(s * 1e3) + ' ms';
    if (a < 120) return sig2(s) + ' s';
    if (a < 7200) return sig2(s / 60) + ' minutes';
    if (a < 2 * 86400) return sig2(s / 3600) + ' hours';
    if (a < YEAR) return sig2(s / 86400) + ' days';
    if (a < 1e3 * YEAR) return sig2(s / YEAR) + ' years';
    if (a > 4.35e17) return sci(s / YEAR, 2) + ' years (longer than the age of the universe)';
    return sci(s / YEAR, 2) + ' years';
  }

  /* shared plotting helpers (Parts 3 onwards) */
  function axes(svg, c, fs, o) {
    // o: L,R,T,B, x0,x1,y0,y1, xt:[[v,label]], yt:[[v,label]], xl, yl
    function X(v) { return o.L + (v - o.x0) / (o.x1 - o.x0) * (o.R - o.L); }
    function Y(v) { return o.B - (v - o.y0) / (o.y1 - o.y0) * (o.B - o.T); }
    (o.yt || []).forEach(function (t) {
      el('line', { x1: o.L, y1: Y(t[0]), x2: o.R, y2: Y(t[0]), stroke: c.border, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, o.L - 6, Y(t[0]) + 4, t[1], { anchor: 'end', size: fs(9.5), fill: c.muted });
    });
    (o.xt || []).forEach(function (t) {
      el('line', { x1: X(t[0]), y1: o.B, x2: X(t[0]), y2: o.B + 4, stroke: c.muted }, svg);
      txt(svg, X(t[0]), o.B + 15, t[1], { size: fs(9.5), fill: c.muted });
    });
    el('line', { x1: o.L, y1: o.B, x2: o.R, y2: o.B, stroke: c.muted }, svg);
    el('line', { x1: o.L, y1: o.T, x2: o.L, y2: o.B, stroke: c.muted }, svg);
    if (o.xl) txt(svg, (o.L + o.R) / 2, o.B + 32, o.xl, { size: fs(10), fill: c.ink2 });
    if (o.yl) {
      var yx = Math.max(11, o.L - 38);
      var t = el('text', { x: yx, y: (o.T + o.B) / 2, 'text-anchor': 'middle', 'font-size': fs(10), fill: c.ink2, 'font-family': FIG.getCSSVar('--font-sans'), transform: 'rotate(-90 ' + yx + ' ' + ((o.T + o.B) / 2) + ')' }, svg);
      t.textContent = o.yl;
    }
    return { X: X, Y: Y };
  }
  function poly(svg, pts, X, Y, attrs) {
    var a = { points: pts.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' '), fill: 'none' };
    for (var k in attrs) a[k] = attrs[k];
    return el('polyline', a, svg);
  }

  function arrow(svg, x1, y1, x2, y2, col, w, head) {
    w = w || 1.6; head = head || 7;
    el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': w }, svg);
    var a = Math.atan2(y2 - y1, x2 - x1), h = head;
    el('polygon', { points: [x2, y2, x2 - h * Math.cos(a - 0.4), y2 - h * Math.sin(a - 0.4), x2 - h * Math.cos(a + 0.4), y2 - h * Math.sin(a + 0.4)].map(function (v) { return v.toFixed(1); }).join(','), fill: col }, svg);
  }
  function deg(r) { return r * 180 / Math.PI; }
  function rad(d) { return d * Math.PI / 180; }
  function fmt(v, d) { return Number(v).toFixed(d === undefined ? 2 : d); }
  var RED = '#dc2626', BLUE = '#2563eb', GREEN = '#16a34a', AMBER = '#d97706', TEAL = '#0e7490', PURPLE = '#7c3aed';
  function pts(svg, P, attrs) {
    var a = { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: 'none' };
    for (var k in attrs) a[k] = attrs[k];
    return el('polyline', a, svg);
  }
  function setVal(container, id, text) { var i = container.querySelector('#' + id); if (i) i.parentNode.querySelector('.fig-control-value').textContent = text; }
  function setR(container, id, v) { var i = container.querySelector('#' + id); if (i) i.value = v; }
  function clipG(svg, x, y, w, h) {
    var cid = 'mc' + Math.round(Math.random() * 1e9);
    el('rect', { x: x, y: y, width: w, height: h }, el('clipPath', { id: cid }, el('defs', {}, svg)));
    return el('g', { 'clip-path': 'url(#' + cid + ')' }, svg);
  }
  function p2(x) { return Math.abs(x) >= 100 ? String(Math.round(x)) : String(Number(Number(x).toPrecision(2))); }
  function p3(x) { return Math.abs(x) >= 1000 ? String(Math.round(x)) : String(Number(Number(x).toPrecision(3))); }
  function num(x, d) { var s = Number(x).toFixed(d === undefined ? 2 : d); return s.replace('-', '−'); }
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function gauss(r) { var u = Math.max(1e-12, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function buttons(container, names, onPick) {
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bs = names.map(function (q, i) { var b = btn(q, row); b.addEventListener('click', function () { onPick(i); }); return b; });
    return function (k) { bs.forEach(function (b, i) { b.classList.toggle('active', i === k); }); };
  }
  function readout(container) { var o = div('', container); o.style.cssText = READ_CSS; return o; }
  function niceTicks(a, b, n) {
    var span = b - a, step = Math.pow(10, Math.floor(Math.log10(span / (n || 5)))), err = span / (n || 5) / step;
    step *= err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1;
    var t = [], v = Math.ceil(a / step - 1e-9) * step;
    for (; v <= b + 1e-9 * span; v += step) { var vv = Math.abs(v) < step * 1e-6 ? 0 : v; t.push([vv, String(Number(vv.toPrecision(6))).replace('-', '−')]); }
    return t;
  }
  // a standard x–y plot of functions; o: {L,R,T,B,x0,x1,y0,y1,xl,yl} → axes with nice ticks and a zero line
  function plotAxes(svg, c, fs, o) {
    o.xt = o.xt || niceTicks(o.x0, o.x1, o.nx || 6); o.yt = o.yt || niceTicks(o.y0, o.y1, o.ny || 5);
    var ax = axes(svg, c, fs, o);
    if (o.y0 < 0 && o.y1 > 0) el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.muted, 'stroke-width': 1 }, svg);
    if (o.x0 < 0 && o.x1 > 0) el('line', { x1: ax.X(0), y1: o.T, x2: ax.X(0), y2: o.B, stroke: c.muted, 'stroke-width': 1 }, svg);
    return ax;
  }
  function fplot(svg, ax, o, f, attrs, n) {
    var P = [], N = n || 400, seg = [];
    for (var k = 0; k <= N; k++) {
      var x = o.x0 + (o.x1 - o.x0) * k / N, y = f(x);
      if (!isFinite(y) || y > o.y1 + 10 * (o.y1 - o.y0) || y < o.y0 - 10 * (o.y1 - o.y0)) { if (P.length > 1) seg.push(P); P = []; continue; }
      P.push([x, Math.max(o.y0 - (o.y1 - o.y0), Math.min(o.y1 + (o.y1 - o.y0), y))]);
    }
    if (P.length > 1) seg.push(P);
    var g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
    seg.forEach(function (S) { poly(g, S, ax.X, ax.Y, attrs); });
    return g;
  }
  function legend(svg, items, x, y, fs, c) {
    var lx = x, tw = 0;
    items.forEach(function (q) { tw += 30 + q[1].length * fs(9) * 0.52; });
    el('rect', { x: x - 4, y: y - fs(9) - 3, width: tw - 6, height: fs(9) + 8, rx: 3, fill: c.surface, 'fill-opacity': 0.85 }, svg);
    items.forEach(function (q) { el('line', { x1: lx, y1: y - 4, x2: lx + 16, y2: y - 4, stroke: q[0], 'stroke-width': 2.5, 'stroke-dasharray': q[2] || '' }, svg); txt(svg, lx + 20, y, q[1], { anchor: 'start', size: fs(9), fill: c.ink2 }); lx += 30 + q[1].length * fs(9) * 0.52; });
  }

  /* The Quantum World shared helpers */
  function sg(x, d) { return num(x, d === undefined ? 2 : d); }
  function supN(n) { return String(n).split('').map(function (d) { return d === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; }).join(''); }
  function sci(x, d) { if (x === 0) return '0'; var e = Math.floor(Math.log10(Math.abs(x))), m = x / Math.pow(10, e); if (Math.abs(m) >= 9.995) { m /= 10; e++; } return (e >= -2 && e <= 3) ? num(x, d === undefined ? 3 : d) : m.toFixed(d === undefined ? 2 : d) + ' × 10' + supN(e); }
  function wlCol(nm) { var r = 0, g = 0, b = 0; if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1; var f = nm < 420 ? 0.3 + 0.7 * (nm - 380) / 40 : nm > 700 ? 0.3 + 0.7 * (780 - nm) / 80 : 1; f = Math.max(0.25, Math.min(1, f)); return 'rgb(' + Math.round(255 * r * f) + ',' + Math.round(255 * g * f) + ',' + Math.round(255 * b * f) + ')'; }
  var HC = 1239.84; /* eV nm */

  /* Series map */
  var SER_PART = 7;
  var SER_SLUGS = ['light-in-packets', 'matter-waves-and-the-double-slit', 'the-wavefunction-at-work', 'quantum-tunnelling-from-nuclei-to-microscopes', 'atoms-and-their-spectra', 'spin-and-magnetism', 'identical-particles-and-the-exclusion-principle', 'molecules-and-the-chemical-bond', 'quantum-solids-bands-and-semiconductors', 'superconductors-and-superfluids', 'entanglement-in-the-lab', 'quantum-computers-and-sensors'];
  var SER_PARTS = [
    ['Light in Packets', 'Black-body radiation, Planck’s quanta, the photoelectric effect and Compton scattering.'],
    ['Matter Waves and the Double Slit', 'De Broglie waves, electron diffraction, the double slit one particle at a time, and electron microscopes.'],
    ['The Wavefunction at Work', 'The Schrödinger equation, the particle in a box, quantum dots, the harmonic oscillator and uncertainty.'],
    ['Quantum Tunnelling', 'Barriers, alpha decay, the scanning tunnelling microscope, flash memory and fusion in the Sun.'],
    ['Atoms and Their Spectra', 'Hydrogen’s levels, orbitals, spectral lines, fine structure and atomic clocks.'],
    ['Spin and Magnetism', 'Stern–Gerlach, spin one-half, magnetic moments, MRI and why iron is magnetic.'],
    ['Identical Particles', 'Bosons and fermions, the exclusion principle, the periodic table and white dwarfs.'],
    ['Molecules and the Chemical Bond', 'Bonding and antibonding orbitals, covalent bonds, molecular vibrations and spectroscopy.'],
    ['Quantum Solids', 'Electrons in crystals, energy bands, metals and insulators, semiconductors, LEDs and solar cells.'],
    ['Superconductors and Superfluids', 'Zero resistance, the Meissner effect, Cooper pairs, flux quanta, SQUIDs and superfluid helium.'],
    ['Entanglement in the Lab', 'Correlations, EPR, Bell’s inequality and loophole-free tests, teleportation and quantum keys.'],
    ['Quantum Computers and Sensors', 'Qubits, gates, interference algorithms, error correction, and atomic sensors.']
  ];
  var SER_SHORT = ['Quanta', 'Matter waves', 'Wavefunction', 'Tunnelling', 'Atoms', 'Spin', 'Identical', 'Bonds', 'Solids', 'Superconductors', 'Entanglement', 'Computers'];
  var SER_GROUPS = [[0, '#7c3aed', 'Purple: the quantum rules (Parts 1–4).'], [4, '#0e7490', 'Teal: atoms and molecules (5–8).'], [8, '#dc2626', 'Red: quantum matter and technology (9–12).']];
  FIG['fig-qw-map'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CUR = SER_PART, sel = CUR, N = SER_PARTS.length;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function grp(i) { var g = 0; for (var k = 0; k < SER_GROUPS.length; k++) if (i >= SER_GROUPS[k][0]) g = k; return SER_GROUPS[g]; }
    function draw() {
      var c = C(), w0 = svgWrap.clientWidth || container.clientWidth || 700, per = w0 < 520 ? 4 : w0 < 900 ? Math.min(N, 6) : N, rows = Math.ceil(N / per);
      var A = newSVG(svgWrap, container, rows * 74 + 14, 'Map of the parts of the series'), W = A.W, svg = A.svg, fs = A.fs;
      for (var i = 0; i < N; i++) {
        var rr = Math.floor(i / per), kk = i % per, cx = 26 + (W - 52) * (kk + 0.5) / per, cy = 32 + rr * 74, col = grp(i)[1];
        if (kk > 0) el('line', { x1: 26 + (W - 52) * (kk - 0.5) / per + 13, y1: cy, x2: cx - 13, y2: cy, stroke: c.border, 'stroke-width': 2 }, svg);
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Part ' + (i + 1) + ': ' + SER_PARTS[i][0], style: 'cursor:pointer' }, svg);
        el('circle', { cx: cx, cy: cy, r: i + 1 === sel ? 14 : 11, fill: i + 1 === CUR ? col : c.surface, stroke: col, 'stroke-width': i + 1 === sel ? 3 : 2 }, g);
        txt(g, cx, cy + 4, String(i + 1), { size: fs(10), weight: 700, fill: i + 1 === CUR ? '#fff' : col });
        txt(g, cx, cy + 30, SER_SHORT[i], { size: fs(9), fill: c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i + 1);
      }
      var link = sel === CUR ? ' <em>(you are here)</em>' : SER_SLUGS[sel - 1] ? ' <a href="' + SER_SLUGS[sel - 1] + '.html">Go to Part ' + sel + ' →</a>' : ' <em>(coming soon)</em>';
      out.innerHTML = '<strong>Part ' + sel + ': ' + SER_PARTS[sel - 1][0] + '.</strong> ' + SER_PARTS[sel - 1][1] + link + NOTE + SER_GROUPS.map(function (q) { return q[2]; }).join(' ') + '</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Timeline */
  var ERAS = [
    { name: 'Order in the elements', color: '#b45309' },
    { name: 'Counting quantum particles', color: '#7c3aed' },
    { name: 'Consequences', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1869', icon: '📋', era: 0, sec: 5, title: 'Mendeleev’s table', text: 'Dmitri Mendeleev arranges the elements in a periodic table, leaving gaps for elements yet to be discovered.' },
    { year: '1924', icon: '✉️', era: 1, sec: 4, title: 'Bose’s counting', text: 'Satyendra Nath Bose derives Planck’s law by counting photons as indistinguishable; Einstein translates and publishes his paper.' },
    { year: '1925', icon: '🚫', era: 1, sec: 5, title: 'The exclusion principle', text: 'Wolfgang Pauli proposes that no two electrons in an atom can share the same set of quantum numbers.' },
    { year: '1925', icon: '❄️', era: 1, sec: 4, title: 'Einstein’s condensate', text: 'Einstein predicts that a gas of bosons will pile into its lowest state when cold enough.' },
    { year: '1926', icon: '🧮', era: 1, sec: 4, title: 'Fermi–Dirac statistics', text: 'Enrico Fermi and Paul Dirac work out how particles obeying the exclusion principle share energy.' },
    { year: '1926', icon: '⚪', era: 2, sec: 8, title: 'Fowler’s white dwarfs', text: 'Ralph Fowler explains that white dwarf stars are held up by the pressure of electrons obeying the exclusion principle.' },
    { year: '1931', icon: '⭐', era: 2, sec: 8, title: 'Chandrasekhar’s limit', text: 'Subrahmanyan Chandrasekhar shows that white dwarfs above about 1.4 solar masses cannot support themselves.' },
    { year: '1967', icon: '🧱', era: 2, sec: 7, title: 'Stability of matter', text: 'Freeman Dyson and Andrew Lenard prove that matter is stable only because electrons obey the exclusion principle.' },
    { year: '1995', icon: '🧊', era: 2, sec: 4, title: 'Bose–Einstein condensate', text: 'Eric Cornell and Carl Wieman cool rubidium atoms to 170 nK and see Einstein’s condensate.' }
  ];
  FIG['fig-qw7-timeline'] = function (figEl) {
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
      var rows = W < 560 ? 3 : W < 860 ? 2 : 1, per = Math.ceil(EVENTS.length / rows), rowH = 118, H = rows * rowH + 6, pad = 40;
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
  };

  var QW7EL = ['H Hydrogen', 'He Helium', 'Li Lithium', 'Be Beryllium', 'B Boron', 'C Carbon', 'N Nitrogen', 'O Oxygen', 'F Fluorine', 'Ne Neon', 'Na Sodium', 'Mg Magnesium', 'Al Aluminium', 'Si Silicon', 'P Phosphorus', 'S Sulfur', 'Cl Chlorine', 'Ar Argon', 'K Potassium', 'Ca Calcium', 'Sc Scandium', 'Ti Titanium', 'V Vanadium', 'Cr Chromium', 'Mn Manganese', 'Fe Iron', 'Co Cobalt', 'Ni Nickel', 'Cu Copper', 'Zn Zinc', 'Ga Gallium', 'Ge Germanium', 'As Arsenic', 'Se Selenium', 'Br Bromine', 'Kr Krypton'];
  var QW7IE = [13.60, 24.59, 5.39, 9.32, 8.30, 11.26, 14.53, 13.62, 17.42, 21.56, 5.14, 7.65, 5.99, 8.15, 10.49, 10.36, 12.97, 15.76, 4.34, 6.11, 6.56, 6.83, 6.75, 6.77, 7.43, 7.90, 7.88, 7.64, 7.73, 9.39, 6.00, 7.90, 9.79, 9.75, 11.81, 14.00];
  var QW7SUB = [['1s', 2], ['2s', 2], ['2p', 6], ['3s', 2], ['3p', 6], ['4s', 2], ['3d', 10], ['4p', 6]];
  function qw7conf(Z) {
    var left = Z, out = QW7SUB.map(function (s) { var n = Math.min(s[1], left); left -= n; return [s[0], n, s[1]]; });
    if (Z === 24 || Z === 29) { out[5][1] = 1; out[6][1] += 1; }
    return out;
  }

  /* -----------------------------------------------------------------------
     Figure: counting identical particles
     ----------------------------------------------------------------------- */
  FIG['fig-qw7-count'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var K = [['Distinguishable (classical)', 0], ['Bosons', 1], ['Fermions', 2]], k = 0;
    function arr(kind) { var a = []; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) { if (kind === 0) a.push([i, j]); else if (kind === 1 && j >= i) a.push([i, j]); else if (kind === 2 && j > i) a.push([i, j]); } return a; }
    var svgWrap = div('', container);
    var act = buttons(container, K.map(function (q) { return q[0]; }), function (i) { k = i; act(i); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), list = arr(k), nar0 = (svgWrap.clientWidth || container.clientWidth || 700) < 560, per = nar0 ? 3 : 5, rows = Math.ceil(list.length / per);
      var A = newSVG(svgWrap, container, rows * 64 + 20, 'All the ways of placing two particles in three states, for the chosen kind of particle'), svg = A.svg, fs = A.fs, W = A.W;
      var cw = Math.min(150, (W - 20) / per), bw = cw / 3.6;
      list.forEach(function (p, n) {
        var x0 = 10 + (n % per) * cw + (W - 20 - per * cw) / 2, y0 = 14 + Math.floor(n / per) * 64, same = p[0] === p[1];
        for (var b = 0; b < 3; b++) el('rect', { x: x0 + b * (bw + 4), y: y0, width: bw, height: 40, fill: same ? AMBER : 'none', 'fill-opacity': same ? 0.15 : 0, stroke: c.ink2 }, svg);
        if (k === 0) { el('circle', { cx: x0 + p[0] * (bw + 4) + bw / 2 - (same ? 7 : 0), cy: y0 + 20, r: 6, fill: RED }, svg); el('circle', { cx: x0 + p[1] * (bw + 4) + bw / 2 + (same ? 7 : 0), cy: y0 + 20, r: 6, fill: BLUE }, svg); }
        else { var col = k === 1 ? PURPLE : TEAL; el('circle', { cx: x0 + p[0] * (bw + 4) + bw / 2 - (same ? 7 : 0), cy: y0 + 20, r: 6, fill: col }, svg); el('circle', { cx: x0 + p[1] * (bw + 4) + bw / 2 + (same ? 7 : 0), cy: y0 + 20, r: 6, fill: col }, svg); }
      });
      var ns = list.filter(function (p) { return p[0] === p[1]; }).length;
      out.innerHTML = '<strong>' + K[k][0] + ':</strong> ' + list.length + ' distinct arrangements of two particles among three states, ' + ns + ' with both in the same state (shaded). If every arrangement is equally likely, the chance of finding the two together is <strong>' + (ns === 0 ? '0' : ns + '/' + list.length + ' = ' + Math.round(100 * ns / list.length) + '%') + '</strong>. ' + (k === 0 ? 'Labelled particles (red and blue) can be swapped to make a new arrangement.' : k === 1 ? 'Identical particles have no labels: swapping them changes nothing, so “red in 1, blue in 2” and “blue in 1, red in 2” are one arrangement. Bosons are more likely to bunch together than classical particles; this is the root of lasers and Bose–Einstein condensates.' : 'Fermions are also identical, but no two may share a state: the exclusion principle. They avoid each other completely, which is why atoms have shells and matter takes up space.') +
        NOTE + 'Photons, helium-4 atoms and Higgs bosons are bosons (whole-number spin); electrons, protons, neutrons and quarks are fermions (half-integer spin).</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: filling the shells
     ----------------------------------------------------------------------- */
  FIG['fig-qw7-shell'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Z = 8;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw7-sh-z', label: 'Atomic number Z', min: 1, max: 36, step: 1, value: Z, unit: '', onChange: function (x) { Z = x; draw(); } });
    var out = readout(container);
    function draw() {
      var e = QW7EL[Z - 1].split(' '), cf = qw7conf(Z);
      setVal(container, 'qw7-sh-z', Z + ' (' + e[1] + ')');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Orbital boxes in order of energy, filled with up and down arrows for the electrons of the chosen element'), svg = A.svg, fs = A.fs, W = A.W;
      var nar = W < 560, bw = nar ? 17 : 24, T = 20, B = 250, lev = { '1s': 0, '2s': 1, '2p': 1.6, '3s': 2.6, '3p': 3.2, '4s': 4.1, '3d': 4.5, '4p': 5.2 }, Y = function (l) { return B - (B - T) * l / 5.6; };
      var col = { s: BLUE, p: GREEN, d: AMBER };
      var xs = { '1s': 0, '2s': 0, '2p': 1, '3s': 0, '3p': 1, '4s': 0, '3d': 2, '4p': 1 }, X0 = nar ? 40 : W * 0.12, gap = nar ? 70 : 120;
      cf.forEach(function (s) {
        var name = s[0], nb = s[2] / 2, x = X0 + xs[name] * gap + (name === '3d' && !nar ? 30 : 0), y = Y(lev[name]), t = name[1];
        if (name === '3d' && nar) x = X0 + 2 * gap - 30;
        for (var b = 0; b < nb; b++) {
          el('rect', { x: x + b * bw, y: y - bw / 2, width: bw, height: bw, fill: 'none', stroke: col[t], 'stroke-width': 1.5 }, svg);
          var up = s[1] > b, dn = s[1] > nb + b;
          if (up) arrow(svg, x + b * bw + bw * 0.33, y + bw * 0.35, x + b * bw + bw * 0.33, y - bw * 0.35, c.ink, 1.6, 4);
          if (dn) arrow(svg, x + b * bw + bw * 0.67, y - bw * 0.35, x + b * bw + bw * 0.67, y + bw * 0.35, c.ink, 1.6, 4);
        }
        txt(svg, x - 6, y + 4, name, { size: fs(10), fill: col[t], anchor: 'end', weight: 700 });
      });
      txt(svg, W - 14, 30, e[0], { size: fs(30), fill: PURPLE, anchor: 'end', weight: 700 }); txt(svg, W - 14, 50, e[1], { size: fs(10), fill: c.ink2, anchor: 'end' });
      txt(svg, 10, T - 6, '↑ energy', { size: fs(9), fill: c.muted, anchor: 'start' });
      var cfs = cf.filter(function (s) { return s[1] > 0; }).map(function (s) { return s[0] + '<sup>' + s[1] + '</sup>'; }).join(' ');
      var last = cf.filter(function (s) { return s[1] > 0; }), full = [2, 10, 18, 36].indexOf(Z) >= 0;
      out.innerHTML = '<strong>' + e[1] + '</strong>: ' + cfs + '. Electrons fill the lowest available orbitals, at most two per orbital with opposite spins (the exclusion principle), and spread out with parallel spins across orbitals of equal energy before pairing (Hund’s rule). ' + (full ? 'Every shell up to here is full: a noble gas, chemically almost inert.' : Z === 24 || Z === 29 ? 'Chromium and copper break the simple order, taking one electron from 4s to make a half-full or full 3d set, which is especially stable.' : 'Its outermost electrons, which govern its chemistry, are in ' + last[last.length - 1][0] + '.') + ' Atoms in the same column of the periodic table have the same arrangement of outer electrons, which is why they behave alike.' +
        NOTE + 'Simplified energy ordering (the 4s orbital fills before 3d in neutral atoms). Arrows show spin up and down.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: ionisation energies
     ----------------------------------------------------------------------- */
  FIG['fig-qw7-ie'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Z = 11;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw7-ie-z', label: 'Element', min: 1, max: 36, step: 1, value: Z, unit: '', onChange: function (x) { Z = x; draw(); } });
    var out = readout(container);
    function draw() {
      var e = QW7EL[Z - 1].split(' ');
      setVal(container, 'qw7-ie-z', Z + ' ' + e[1]);
      var c = C(), A = newSVG(svgWrap, container, 270, 'First ionisation energy against atomic number for elements 1 to 36, with peaks at the noble gases and dips at the alkali metals'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: 0, x1: 37, y0: 0, y1: 27, xl: 'atomic number Z', yl: 'ionisation energy (eV)', xt: [[2, '2'], [10, '10'], [18, '18'], [36, '36']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      el('path', { d: 'M' + QW7IE.map(function (v, i) { return ax.X(i + 1) + ' ' + ax.Y(v); }).join(' L'), fill: 'none', stroke: PURPLE, 'stroke-width': 1.8 }, svg);
      QW7IE.forEach(function (v, i) { var z = i + 1, ng = [2, 10, 18, 36].indexOf(z) >= 0, am = [3, 11, 19].indexOf(z) >= 0; el('circle', { cx: ax.X(z), cy: ax.Y(v), r: z === Z ? 7 : 3.5, fill: ng ? RED : am ? BLUE : PURPLE, stroke: z === Z ? c.ink : 'none', 'stroke-width': 2 }, svg); if (ng || am) txt(svg, ax.X(z), ax.Y(v) + (ng ? -9 : 15), QW7EL[i].split(' ')[0], { size: fs(9), fill: ng ? RED : BLUE, weight: 700 }); });
      var v = QW7IE[Z - 1];
      out.innerHTML = 'Removing the most loosely held electron from ' + e[1].toLowerCase() + ' takes <strong>' + v.toFixed(2) + ' eV</strong>. The pattern repeats: energies climb across each row as the nuclear charge grows, peak at the noble gases (red), whose shells are full, then crash at the alkali metals (blue), whose single outer electron starts a new shell, far from the nucleus and shielded by the inner ones. This periodicity, which Mendeleev found empirically in 1869, follows directly from the exclusion principle filling shells one by one. Small dips (after beryllium and nitrogen, for example) mark the start of a new subshell and the first paired electron in a p subshell.' +
        NOTE + 'Measured first ionisation energies (NIST Atomic Spectra Database), rounded.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: white dwarfs and the Chandrasekhar limit
     ----------------------------------------------------------------------- */
  FIG['fig-qw7-wd'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var M = 0.6, Mch = 1.454;
    function Rwd(m) { return m >= Mch ? 0 : 0.01125 * Math.pow(m, -1 / 3) * Math.sqrt(1 - Math.pow(m / Mch, 4 / 3)) * 696000; }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw7-wd-m', label: 'White dwarf mass', min: 0.2, max: 1.45, step: 0.01, value: M, unit: ' solar masses', onChange: function (x) { M = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw7-wd-m', M.toFixed(2) + ' M☉');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Radius of a white dwarf against its mass: heavier white dwarfs are smaller, shrinking to zero at the Chandrasekhar limit'), svg = A.svg, fs = A.fs, W = A.W;
      var nar = W < 560, o = { L: 56, R: nar ? W - 14 : W * 0.66, T: 14, B: 226, x0: 0, x1: 1.6, y0: 0, y1: 20000, xl: 'mass (solar masses)', yl: 'radius (km)', yt: [[0, '0'], [6371, 'Earth'], [10000, '10,000'], [20000, '20,000']] };
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      fplot(cl, ax, o, function (m) { return m < 0.15 ? NaN : Rwd(m); }, { stroke: PURPLE, 'stroke-width': 2.4 }, 300);
      el('line', { x1: ax.X(Mch), y1: o.T, x2: ax.X(Mch), y2: o.B, stroke: RED, 'stroke-dasharray': '5 4' }, svg); txt(svg, ax.X(Mch) - 4, o.T + 12, 'limit', { size: fs(9), fill: RED, anchor: 'end', weight: 600 });
      el('line', { x1: o.L, y1: ax.Y(6371), x2: o.R, y2: ax.Y(6371), stroke: BLUE, 'stroke-dasharray': '2 3' }, svg);
      el('circle', { cx: ax.X(1.02), cy: ax.Y(5800), r: 5, fill: AMBER }, svg); txt(svg, ax.X(1.02) + 7, ax.Y(5800) - 6, 'Sirius B', { size: fs(9), fill: AMBER, anchor: 'start' });
      var R = Rwd(M); el('circle', { cx: ax.X(M), cy: ax.Y(R), r: 6, fill: PURPLE }, svg);
      if (!nar) { var cx = W * 0.83, s = 70 / 20000; el('circle', { cx: cx, cy: 120, r: Math.max(1, R * s * 1.4), fill: '#e0e7ff', stroke: PURPLE }, svg); el('circle', { cx: cx, cy: 120, r: 6371 * s * 1.4, fill: 'none', stroke: BLUE, 'stroke-dasharray': '3 3' }, svg); txt(svg, cx, 220, 'to scale; dashed = Earth', { size: fs(9), fill: c.muted }); }
      var rho = M * 1.989e30 / (4 / 3 * Math.PI * Math.pow(R * 1000, 3));
      out.innerHTML = 'A white dwarf of ' + M.toFixed(2) + ' solar masses has a radius of about <strong>' + Math.round(R).toLocaleString('en-GB') + ' km</strong>, ' + (R > 6371 ? 'a little larger than' : 'smaller than') + ' the Earth, so a teaspoon of it would weigh about ' + (rho * 5e-6 / 1000).toFixed(0) + ' tonnes. With no fuel left, it is held up only by its electrons, which the exclusion principle forbids from sharing states: squeezed together, they must occupy states of ever higher momentum, and that motion pushes back. Strangely, adding mass makes the star <em>smaller</em>. Near ' + Mch.toFixed(2) + ' solar masses the electrons become relativistic, their pressure can no longer keep up with gravity, and the radius drops to zero: the Chandrasekhar limit. Heavier stellar cores collapse into neutron stars, held up by the exclusion principle for neutrons, or into black holes.' +
        NOTE + 'Nauenberg’s (1972) analytic fit for a cold carbon–oxygen white dwarf; real stars differ slightly (Sirius B: about 1.02 M☉, 5800 km).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qw7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Identical quantum particles…', options: ['Cannot be labelled or told apart', 'Have serial numbers', 'Are always bosons', 'Are classical'], answer: 0, explanation: 'Swapping them changes nothing.' },
      { question: 'Electrons are…', options: ['Fermions', 'Bosons', 'Neither', 'Both'], answer: 0, explanation: 'Spin ½.' },
      { question: 'Photons are…', options: ['Bosons', 'Fermions', 'Neither', 'Leptons'], answer: 0, explanation: 'Spin 1.' },
      { question: 'The exclusion principle says two electrons cannot…', options: ['Share the same quantum state', 'Repel', 'Have spin', 'Exist in one atom'], answer: 0, explanation: 'Pauli, 1925.' },
      { question: 'How many electrons fit in one orbital?', options: ['Two, with opposite spins', 'One', 'Eight', 'Unlimited'], answer: 0, explanation: 'Spin up and spin down.' },
      { question: 'Noble gases are inert because…', options: ['Their shells are full', 'They are heavy', 'They have no electrons', 'They are cold'], answer: 0, explanation: 'High ionisation energy.' },
      { question: 'Alkali metals have low ionisation energy because…', options: ['One electron starts a new shell', 'They are radioactive', 'Their nuclei are small', 'They are gases'], answer: 0, explanation: 'Far from the nucleus, shielded.' },
      { question: 'White dwarfs are held up by…', options: ['Electron degeneracy pressure', 'Nuclear fusion', 'Rotation', 'Magnetic fields'], answer: 0, explanation: 'Fowler, 1926.' },
      { question: 'Adding mass to a white dwarf makes it…', options: ['Smaller', 'Larger', 'No different', 'Hotter only'], answer: 0, explanation: 'Up to the Chandrasekhar limit.' },
      { question: 'A Bose–Einstein condensate is…', options: ['Many bosons in the same lowest state', 'A frozen fermion gas', 'A white dwarf', 'A crystal'], answer: 0, explanation: 'Seen in 1995.' }
    ]);
  };
})();
