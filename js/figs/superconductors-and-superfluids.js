/* ==========================================================================
   RNLearn — The Quantum World | Superconductors and Superfluids, Part 10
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
  var SER_PART = 10;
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
    { name: 'Discovery', color: '#0e7490' },
    { name: 'Understanding', color: '#7c3aed' },
    { name: 'New materials', color: '#dc2626' }
  ];
  var EVENTS = [
    { year: '1908', icon: '🧊', era: 0, sec: 3, title: 'Liquid helium', text: 'Heike Kamerlingh Onnes liquefies helium at Leiden, reaching 4.2 K.' },
    { year: '1911', icon: '⚡', era: 0, sec: 3, title: 'Resistance vanishes', text: 'Onnes’s laboratory finds that mercury loses all electrical resistance below 4.2 K.' },
    { year: '1933', icon: '🧲', era: 0, sec: 4, title: 'The Meissner effect', text: 'Walther Meissner and Robert Ochsenfeld find that superconductors expel magnetic fields.' },
    { year: '1938', icon: '🌀', era: 0, sec: 6, title: 'Superfluid helium', text: 'Pyotr Kapitza, and independently John Allen and Don Misener, find that liquid helium below 2.17 K flows without viscosity.' },
    { year: '1941', icon: '📈', era: 1, sec: 6, title: 'Landau’s theory', text: 'Lev Landau explains superfluidity by the spectrum of excitations in liquid helium.' },
    { year: '1957', icon: '👫', era: 1, sec: 5, title: 'BCS theory', text: 'John Bardeen, Leon Cooper and Robert Schrieffer explain superconductivity by pairs of electrons bound through lattice vibrations.' },
    { year: '1962', icon: '🔗', era: 1, sec: 7, title: 'Josephson effect', text: 'Brian Josephson, a graduate student, predicts that paired electrons can tunnel through a thin insulating barrier.' },
    { year: '1986', icon: '🏺', era: 2, sec: 8, title: 'Copper oxides', text: 'Georg Bednorz and Alex Müller find superconductivity near 35 K in a ceramic copper oxide.' },
    { year: '1987', icon: '🌡️', era: 2, sec: 8, title: 'Above liquid nitrogen', text: 'Paul Chu’s and Maw-Kuen Wu’s groups find superconductivity at 93 K in yttrium barium copper oxide.' },
    { year: '2015', icon: '💎', era: 2, sec: 8, title: 'Hydrides under pressure', text: 'Mikhail Eremets’s group finds superconductivity at 203 K in hydrogen sulfide squeezed to 1.5 million atmospheres.' }
  ];
  FIG['fig-qw10-timeline'] = function (figEl) {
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

  var QW10M = [['Mercury', 4.15], ['Lead', 7.2], ['Niobium', 9.25], ['Nb₃Sn', 18.3], ['MgB₂', 39], ['YBa₂Cu₃O₇', 92]];

  /* -----------------------------------------------------------------------
     Figure: resistance against temperature
     ----------------------------------------------------------------------- */
  FIG['fig-qw10-rt'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var k = 0, T = 10;
    var svgWrap = div('', container);
    var act = buttons(container, QW10M.map(function (m) { return m[0]; }), function (i) { k = i; T = Math.round(QW10M[i][1] * 1.6); container.querySelector('#qw10-rt-t').value = T; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw10-rt-t', label: 'Temperature', min: 1, max: 160, step: 0.5, value: T, unit: ' K', onChange: function (x) { T = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw10-rt-t', T + ' K');
      var m = QW10M[k], Tc = m[1], Tm = Math.max(10, Tc * 2.2);
      function Rn(t) { return 0.04 + 0.96 * Math.pow(t / Tm, 2) / (1 + Math.pow(t / Tm, 1)); }
      function R(t) { return t < Tc - 0.02 * Tc ? 0 : t < Tc ? Rn(Tc) * (t - 0.98 * Tc) / (0.02 * Tc) : Rn(t); }
      var c = C(), A = newSVG(svgWrap, container, 250, 'Electrical resistance against temperature for ' + m[0] + ', dropping abruptly to zero at its critical temperature, compared with a normal metal'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 210, x0: 0, x1: Tm, y0: 0, y1: Rn(Tm) * 1.1, xl: 'temperature (K)', yl: 'resistance (arbitrary)', yt: [[0, '0']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, Rn, { stroke: c.muted, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, 200);
      fplot(svg, ax, o, R, { stroke: BLUE, 'stroke-width': 2.6 }, 600);
      el('line', { x1: ax.X(Tc), y1: o.T, x2: ax.X(Tc), y2: o.B, stroke: RED, 'stroke-dasharray': '3 3' }, svg); txt(svg, ax.X(Tc) + 4, o.T + 12, 'Tc = ' + Tc + ' K', { size: fs(9), fill: RED, anchor: 'start', weight: 600 });
      txt(svg, o.R - 4, ax.Y(Rn(Tm)) - 8, 'ordinary metal', { size: fs(9), fill: c.muted, anchor: 'end' });
      if (T <= Tm) el('circle', { cx: ax.X(T), cy: ax.Y(R(T)), r: 6, fill: R(T) === 0 ? RED : BLUE }, svg);
      if (77 < Tm) { el('line', { x1: ax.X(77), y1: o.B - 8, x2: ax.X(77), y2: o.B, stroke: TEAL, 'stroke-width': 2 }, svg); txt(svg, ax.X(77), o.B - 12, 'liquid N₂', { size: fs(8), fill: TEAL }); }
      var sc = T < Tc;
      out.innerHTML = '<strong>' + m[0] + '</strong> at ' + T + ' K: ' + (sc ? '<strong>superconducting</strong>, with resistance not just small but unmeasurably zero. A current set flowing in a superconducting ring keeps circulating for years without a battery.' : 'normal, with ordinary resistance from electrons scattering off impurities and lattice vibrations. ') + ' In an ordinary metal, resistance falls as it cools but levels off at a residual value set by impurities (dashed). In a superconductor it drops abruptly to zero at the critical temperature T<sub>c</sub> = ' + Tc + ' K. ' + (Tc > 77 ? 'This is above the boiling point of liquid nitrogen (77 K), which is cheaper than milk.' : Tc < 30 ? 'Cooling it needs liquid helium (4.2 K), which is expensive and scarce.' : 'It can be cooled with closed-cycle refrigerators rather than liquid helium.') +
        NOTE + 'Schematic resistance curves with measured critical temperatures.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the Meissner effect
     ----------------------------------------------------------------------- */
  FIG['fig-qw10-meis'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var sc = 1;
    var svgWrap = div('', container);
    var act = buttons(container, ['Above Tc (normal)', 'Below Tc (superconducting)'], function (k) { sc = k; act(k); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Magnetic field lines passing straight through a normal metal cylinder, or bending around a superconducting one that expels the field'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = W / 2, cy = 130, R = 50;
      function B(x, y) { if (!sc) return [1, 0]; var r2 = x * x + y * y; if (r2 < R * R) return [0, 0]; var r4 = r2 * r2; return [1 - R * R * (x * x - y * y) / r4, -2 * R * R * x * y / r4]; }
      for (var j = -7; j <= 6; j++) {
        var y0 = j * 19 + 9.5, x = -cx + 4, y = y0, d = 'M' + (cx + x) + ' ' + (cy + y), steps = 0;
        while (x < cx - 4 && steps < 4000) { var b = B(x, y), n = Math.hypot(b[0], b[1]); if (n < 1e-3) break; x += 2 * b[0] / n; y += 2 * b[1] / n; d += ' L' + (cx + x).toFixed(1) + ' ' + (cy + y).toFixed(1); steps++; }
        el('path', { d: d, fill: 'none', stroke: BLUE, 'stroke-width': 1.6 }, svg);
        arrow(svg, 30, cy + y0, 44, cy + y0, BLUE, 1.6, 6);
      }
      el('circle', { cx: cx, cy: cy, r: R, fill: sc ? '#cbd5e1' : '#e5e7eb', 'fill-opacity': 0.9, stroke: c.ink2, 'stroke-width': 2 }, svg);
      txt(svg, cx, cy + 4, sc ? 'B = 0 inside' : 'normal metal', { size: fs(10), fill: '#111', weight: 600 });
      if (sc) { el('path', { d: 'M' + (cx - R - 6) + ' ' + (cy - 14) + ' A ' + (R + 6) + ' ' + (R + 6) + ' 0 0 1 ' + (cx + R + 6) + ' ' + (cy - 14), fill: 'none', stroke: RED, 'stroke-width': 1.4, 'stroke-dasharray': '3 3' }, svg); txt(svg, cx, cy - R - 12, 'surface currents', { size: fs(9), fill: RED }); }
      out.innerHTML = sc ? 'Below its critical temperature, a superconductor <strong>expels the magnetic field</strong> from its interior: currents flow spontaneously in a thin surface layer, about 100 nm deep, creating a field that exactly cancels the applied one inside. Field lines are pushed around it. This Meissner effect, found in 1933, shows that a superconductor is not merely a perfect conductor (which would trap whatever field was inside when it cooled) but a new state of matter. It is why a small magnet can float above a cooled superconductor.' : 'Above T<sub>c</sub>, the magnetic field passes straight through the metal, which barely affects it.' +
        '';
      out.innerHTML += NOTE + 'Field lines around a long cylinder in a uniform field, computed exactly for a perfect diamagnet; the penetration depth is too thin to show.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: superfluid helium
     ----------------------------------------------------------------------- */
  FIG['fig-qw10-he'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = 1.5, Tl = 2.17;
    function fs_(t) { return t >= Tl ? 0 : 1 - Math.pow(t / Tl, 5.6); }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw10-he-t', label: 'Temperature of liquid helium-4', min: 0.1, max: 4.2, step: 0.01, value: T, unit: ' K', onChange: function (x) { T = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw10-he-t', T.toFixed(2) + ' K');
      var c = C(), A = newSVG(svgWrap, container, 250, 'Fraction of liquid helium that is superfluid against temperature, zero above 2.17 K and rising to one at absolute zero, beside a beaker'), svg = A.svg, fs = A.fs, W = A.W;
      var nar = W < 560, o = { L: 50, R: nar ? W - 14 : W * 0.65, T: 14, B: 206, x0: 0, x1: 4.2, y0: 0, y1: 1.1, xl: 'temperature (K)', yl: 'superfluid fraction', xt: [[0, '0'], [1, '1'], [2.17, '2.17'], [3, '3'], [4.2, '4.2']], yt: [[0, '0'], [0.5, '½'], [1, '1']] };
      var ax = plotAxes(svg, c, fs, o);
      el('rect', { x: o.L, y: o.T, width: ax.X(Tl) - o.L, height: o.B - o.T, fill: TEAL, 'fill-opacity': 0.06 }, svg);
      fplot(svg, ax, o, fs_, { stroke: TEAL, 'stroke-width': 2.6 }, 300);
      el('line', { x1: ax.X(Tl), y1: o.T, x2: ax.X(Tl), y2: o.B, stroke: RED, 'stroke-dasharray': '4 3' }, svg); txt(svg, ax.X(Tl) + 4, o.T + 12, 'lambda point', { size: fs(9), fill: RED, anchor: 'start' });
      var f = fs_(T); el('circle', { cx: ax.X(T), cy: ax.Y(f), r: 6, fill: TEAL }, svg);
      if (!nar) {
        var bx = W * 0.75, bw = W * 0.18, by = 40, bh = 150;
        el('path', { d: 'M' + bx + ' ' + by + ' L' + bx + ' ' + (by + bh) + ' L' + (bx + bw) + ' ' + (by + bh) + ' L' + (bx + bw) + ' ' + by, fill: 'none', stroke: c.ink2, 'stroke-width': 2 }, svg);
        el('rect', { x: bx + 2, y: by + 50, width: bw - 4, height: bh - 52, fill: BLUE, 'fill-opacity': 0.25 }, svg);
        if (f > 0) { el('rect', { x: bx - 3, y: by - 2, width: 3, height: bh + 2, fill: BLUE, 'fill-opacity': 0.5 }, svg); el('rect', { x: bx + bw, y: by - 2, width: 3, height: bh + 2, fill: BLUE, 'fill-opacity': 0.5 }, svg); txt(svg, bx + bw / 2, by + bh + 18, 'creeping film', { size: fs(9), fill: BLUE }); }
        else for (var i = 0; i < 8; i++) el('circle', { cx: bx + 10 + (i * 37 % (bw - 20)), cy: by + 60 + (i * 53 % (bh - 70)), r: 3, fill: 'none', stroke: BLUE }, svg);
        txt(svg, bx + bw / 2, by - 8, f > 0 ? 'calm, no boiling' : 'boiling', { size: fs(9), fill: c.muted });
      }
      out.innerHTML = 'At ' + T.toFixed(2) + ' K ' + (f > 0 ? 'about <strong>' + Math.round(100 * f) + '%</strong> of the liquid behaves as a superfluid: it flows through the narrowest channels without any viscosity, climbs the walls of its container as a thin film, and conducts heat so well that it stops boiling. ' : 'liquid helium is an ordinary, if very cold, liquid that boils vigorously. ') + 'Below 2.17 K, the <strong>lambda point</strong>, a growing fraction of helium-4 atoms, which are bosons, act together in a single quantum state, like a Bose–Einstein condensate (Part 7). Flow in that state cannot be slowed by small disturbances, as Landau explained, so it has no friction. Helium-3, whose atoms are fermions, becomes superfluid only at about 0.0025 K, when its atoms pair up, much as electrons do in a superconductor.' +
        NOTE + 'Approximate two-fluid-model fraction ρ<sub>s</sub>/ρ ≈ 1 − (T/T<sub>λ</sub>)<sup>5.6</sup>.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the record critical temperature over time
     ----------------------------------------------------------------------- */
  FIG['fig-qw10-tc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var D = [[1911, 4.2, 'Hg', 0], [1913, 7.2, 'Pb', 0], [1930, 9.2, 'Nb', 0], [1941, 16, 'NbN', 0], [1954, 18.1, 'Nb₃Sn', 0], [1973, 23.2, 'Nb₃Ge', 0], [1986, 35, 'LaBaCuO', 1], [1987, 93, 'YBCO', 1], [1988, 110, 'BSCCO', 1], [1988, 125, 'TlBaCaCuO', 1], [1993, 133, 'HgBaCaCuO', 1], [2001, 39, 'MgB₂', 0], [2008, 55, 'iron-based', 2], [2015, 203, 'H₃S (high pressure)', 3], [2019, 250, 'LaH₁₀ (high pressure)', 3]], Y = 1987;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw10-tc-y', label: 'Year', min: 1911, max: 2020, step: 1, value: Y, unit: '', onChange: function (x) { Y = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw10-tc-y', '' + Y);
      var c = C(), A = newSVG(svgWrap, container, 280, 'Critical temperatures of notable superconductors against the year of discovery, with the boiling points of liquid helium and nitrogen marked'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var o = { L: 50, R: W - 14, T: 14, B: 236, x0: 1905, x1: 2025, y0: 0, y1: 270, xl: 'year of discovery', yl: 'critical temperature (K)', xt: [[1920, '1920'], [1960, '1960'], [2000, '2000']], yt: [[0, '0'], [77, '77'], [150, '150'], [250, '250']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      [[4.2, 'liquid helium 4.2 K', AMBER], [77, 'liquid nitrogen 77 K', TEAL], [273, '', BLUE]].forEach(function (l) { if (l[0] < 270) { el('line', { x1: o.L, y1: ax.Y(l[0]), x2: o.R, y2: ax.Y(l[0]), stroke: l[2], 'stroke-dasharray': '5 4' }, svg); txt(svg, o.R - 4, ax.Y(l[0]) - 5, l[1], { size: fs(9), fill: l[2], anchor: 'end' }); } });
      var cols = [BLUE, RED, GREEN, PURPLE], shown = D.filter(function (d) { return d[0] <= Y; });
      shown.forEach(function (d, i) { el('circle', { cx: ax.X(d[0]), cy: ax.Y(d[1]), r: 5, fill: cols[d[3]] }, svg); if (!nar || d[1] > 90 || i === shown.length - 1) txt(svg, ax.X(d[0]) + (d[0] > 2000 ? -7 : 7), ax.Y(d[1]) + (d[2] === 'TlBaCaCuO' ? 12 : -4), d[2], { size: fs(8), fill: cols[d[3]], anchor: d[0] > 2000 ? 'end' : 'start' }); });
      var best = shown.reduce(function (a, d) { return d[1] > a[1] ? d : a; }, D[0]), bestAmb = shown.filter(function (d) { return d[3] !== 3; }).reduce(function (a, d) { return d[1] > a[1] ? d : a; }, D[0]);
      out.innerHTML = 'By ' + Y + ' the record was <strong>' + best[1] + ' K</strong> (' + best[2] + ')' + (best !== bestAmb ? ', and ' + bestAmb[1] + ' K at ordinary pressure (' + bestAmb[2] + ')' : '') + '. For 75 years, superconductors needed liquid helium, and theory seemed to cap T<sub>c</sub> near 30 K. Then in 1986 Bednorz and Müller found superconductivity in a ceramic copper oxide, and within months others passed the boiling point of liquid nitrogen. How these <strong>cuprates</strong> (red) superconduct is still debated. Hydrogen-rich compounds squeezed to more than a million atmospheres (purple) superconduct near 200–250 K but only in tiny samples in diamond anvils. A room-temperature superconductor at ordinary pressure remains a dream, and several claims to one have not held up.' +
        NOTE + 'Selected materials; dates and values rounded. Blue: conventional; red: cuprates; green: iron-based; purple: hydrides under pressure.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qw10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Superconductivity was discovered in…', options: ['Mercury, 1911', 'Copper, 1950', 'Silicon, 1947', 'Iron, 1900'], answer: 0, explanation: 'Kamerlingh Onnes’s lab.' },
      { question: 'Below Tc a superconductor’s resistance is…', options: ['Exactly zero', 'Slightly smaller', 'Larger', 'Negative'], answer: 0, explanation: 'Currents persist for years.' },
      { question: 'The Meissner effect is…', options: ['Expulsion of magnetic field', 'Loss of colour', 'Thermal expansion', 'Light emission'], answer: 0, explanation: '1933.' },
      { question: 'In BCS theory, electrons…', options: ['Form Cooper pairs', 'Stop moving', 'Become photons', 'Leave the metal'], answer: 0, explanation: 'Bound via lattice vibrations.' },
      { question: 'Liquid nitrogen boils at…', options: ['77 K', '4.2 K', '273 K', '0 K'], answer: 0, explanation: '−196 °C.' },
      { question: 'YBCO superconducts below about…', options: ['92 K', '4 K', '300 K', '20 K'], answer: 0, explanation: '1987.' },
      { question: 'Superfluid helium-4 appears below…', options: ['2.17 K', '77 K', '4.2 K', '0.001 K'], answer: 0, explanation: 'The lambda point.' },
      { question: 'A superfluid has…', options: ['Zero viscosity', 'Infinite viscosity', 'No mass', 'No temperature'], answer: 0, explanation: 'It climbs walls.' },
      { question: 'A SQUID measures…', options: ['Tiny magnetic fields', 'Temperature', 'Sound', 'Radioactivity'], answer: 0, explanation: 'Uses Josephson junctions.' },
      { question: 'Most MRI magnets use…', options: ['Superconducting wire', 'Permanent magnets only', 'Copper at room temperature', 'Glass'], answer: 0, explanation: 'Niobium–titanium in liquid helium.' }
    ]);
  };
})();
