/* ==========================================================================
   RNLearn — The Quantum World | Atoms and Their Spectra, Part 5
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
  var SER_PART = 5;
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
    { name: 'Reading light', color: '#b45309' },
    { name: 'The quantum atom', color: '#7c3aed' },
    { name: 'Precision', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1814', icon: '🌈', era: 0, sec: 3, title: 'Fraunhofer’s dark lines', text: 'Joseph von Fraunhofer maps hundreds of dark lines in the spectrum of sunlight.' },
    { year: '1860', icon: '🔥', era: 0, sec: 3, title: 'Fingerprints of elements', text: 'Gustav Kirchhoff and Robert Bunsen show that each element has its own set of spectral lines, and discover caesium and rubidium.' },
    { year: '1885', icon: '🔢', era: 0, sec: 4, title: 'Balmer’s formula', text: 'Johann Balmer, a schoolteacher, finds a simple formula for the wavelengths of hydrogen’s visible lines.' },
    { year: '1913', icon: '⚛️', era: 1, sec: 4, title: 'Bohr’s atom', text: 'Niels Bohr explains hydrogen’s lines with electrons jumping between fixed energy levels.' },
    { year: '1925', icon: '⭐', era: 1, sec: 6, title: 'What stars are made of', text: 'Cecilia Payne uses atomic physics to show that stars are made mostly of hydrogen and helium.' },
    { year: '1926', icon: '☁️', era: 1, sec: 5, title: 'Orbitals', text: 'Schrödinger’s equation gives hydrogen’s levels and the shapes of its orbitals.' },
    { year: '1947', icon: '📡', era: 2, sec: 7, title: 'The Lamb shift', text: 'Willis Lamb and Robert Retherford find a tiny splitting in hydrogen that Dirac’s theory missed, launching modern quantum electrodynamics.' },
    { year: '1955', icon: '⏱️', era: 2, sec: 8, title: 'The caesium clock', text: 'Louis Essen and Jack Parry build the first practical atomic clock at the National Physical Laboratory.' },
    { year: '1967', icon: '🕐', era: 2, sec: 8, title: 'The atomic second', text: 'The second is redefined as 9,192,631,770 oscillations of radiation from caesium atoms.' }
  ];
  FIG['fig-qw5-timeline'] = function (figEl) {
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

  /* -----------------------------------------------------------------------
     Figure: hydrogen energy levels and spectral series
     ----------------------------------------------------------------------- */
  FIG['fig-qw5-lev'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var S = [['Lyman (to n = 1)', 1], ['Balmer (to n = 2)', 2], ['Paschen (to n = 3)', 3]], sI = 1, nu = 3;
    function lam(nl, nh) { return 1 / (1.09678e-2 * (1 / (nl * nl) - 1 / (nh * nh))); }
    var svgWrap = div('', container);
    var act = buttons(container, S.map(function (s) { return s[0]; }), function (k) { sI = k; if (nu <= S[k][1]) nu = S[k][1] + 1; var sl = container.querySelector('#qw5-lv-n'); if (sl) sl.value = nu; act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw5-lv-n', label: 'Starting level', min: 2, max: 7, step: 1, value: nu, unit: '', onChange: function (x) { nu = x; draw(); } });
    var out = readout(container);
    function draw() {
      var nl = S[sI][1]; if (nu <= nl) nu = nl + 1;
      setVal(container, 'qw5-lv-n', 'n = ' + nu);
      var c = C(), A = newSVG(svgWrap, container, 300, 'Energy levels of hydrogen with an arrow showing the chosen transition, and a strip showing the lines of the series'), svg = A.svg, fs = A.fs, W = A.W;
      var nar = W < 560, L = nar ? 40 : 70, R = nar ? W - 60 : W * 0.55, T = 18, B = 220, Y = function (E) { return T + 8 + (B - T - 8) * Math.sqrt(Math.max(0, E / -13.6)); };
      for (var n = 1; n <= 7; n++) { var E = -13.6 / (n * n); el('line', { x1: L, y1: Y(E), x2: R, y2: Y(E), stroke: n === nu || n === nl ? PURPLE : c.muted, 'stroke-width': n === nu || n === nl ? 2 : 1 }, svg); if (n <= 4 || n === 7) txt(svg, R + 6, Y(E) + 4, 'n = ' + n + (nar ? '' : '   ' + E.toFixed(2) + ' eV'), { size: fs(9), fill: c.ink2, anchor: 'start' }); }
      el('line', { x1: L, y1: Y(0), x2: R, y2: Y(0), stroke: c.ink, 'stroke-dasharray': '4 3' }, svg); txt(svg, L, Y(0) - 4, 'free electron (0 eV)', { size: fs(9), fill: c.muted, anchor: 'start' });
      for (var m = nl + 1; m <= 7; m++) { var xx = L + 20 + (m - nl - 1) * ((R - L - 40) / 6), lm = lam(nl, m), col = lm > 380 && lm < 750 ? wlCol(lm) : lm < 380 ? PURPLE : RED; arrow(svg, xx, Y(-13.6 / (m * m)), xx, Y(-13.6 / (nl * nl)) - 2, col, m === nu ? 3 : 1.2, m === nu ? 9 : 5); }
      var l0 = lam(nl, nu), Ep = 13.6 * (1 / (nl * nl) - 1 / (nu * nu));
      var sx0 = nar ? 20 : W * 0.62, sx1 = W - 20, sy = nar ? 250 : 120, lo = nl === 1 ? 80 : nl === 2 ? 350 : 800, hi = nl === 1 ? 130 : nl === 2 ? 700 : 1900;
      if (!nar || true) {
        var SX = function (l) { return sx0 + (sx1 - sx0) * (l - lo) / (hi - lo); };
        el('rect', { x: sx0, y: sy, width: sx1 - sx0, height: 30, fill: '#0b0b12' }, svg);
        for (var mm = nl + 1; mm <= 30; mm++) { var ll = lam(nl, mm); if (ll < lo || ll > hi) continue; el('line', { x1: SX(ll), y1: sy, x2: SX(ll), y2: sy + 30, stroke: ll > 380 && ll < 750 ? wlCol(ll) : '#c4b5fd', 'stroke-width': mm === nu ? 3 : 1.4 }, svg); }
        txt(svg, sx0, sy + 44, lo + ' nm', { size: fs(9), fill: c.muted, anchor: 'start' }); txt(svg, sx1, sy + 44, hi + ' nm', { size: fs(9), fill: c.muted, anchor: 'end' }); txt(svg, (sx0 + sx1) / 2, sy - 8, S[sI][0].split(' ')[0] + ' series', { size: fs(10), fill: c.ink2, weight: 600 });
      }
      var band = l0 < 380 ? 'ultraviolet' : l0 > 750 ? 'infrared' : 'visible';
      out.innerHTML = 'An electron dropping from n = ' + nu + ' to n = ' + nl + ' releases <strong>' + Ep.toFixed(2) + ' eV</strong> as a photon of <strong>' + l0.toFixed(1) + ' nm</strong>, in the ' + band + '. Hydrogen’s levels are E<sub>n</sub> = −13.6 eV / n², so every line follows Rydberg’s formula 1/λ = R(1/n<sub>l</sub>² − 1/n<sub>u</sub>²). Bohr explained this in 1913; Schrödinger’s equation gives the same levels. The lines crowd together towards a limit, the energy needed to free the electron entirely from level ' + nl + '. Balmer’s visible lines (Hα 656 nm red, Hβ 486 nm blue-green) were the first to be fitted by a formula, in 1885.' +
        NOTE + 'Rydberg constant for hydrogen R = 1.0968 × 10⁷ m⁻¹ (vacuum wavelengths). The vertical scale is compressed (position ∝ 1/n) so the upper levels can be seen.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: hydrogen orbitals
     ----------------------------------------------------------------------- */
  FIG['fig-qw5-orb'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var O = [['1s', 1, 0, 6], ['2s', 2, 0, 16], ['2p', 2, 1, 14], ['3s', 3, 0, 28], ['3p', 3, 1, 26], ['3d', 3, 2, 22]], k = 0, cache = {};
    function Rr(n, l, r) {
      if (n === 1) return 2 * Math.exp(-r);
      if (n === 2 && l === 0) return (2 - r) * Math.exp(-r / 2) / (2 * Math.SQRT2);
      if (n === 2) return r * Math.exp(-r / 2) / (2 * Math.sqrt(6));
      if (l === 0) return 2 * (27 - 18 * r + 2 * r * r) * Math.exp(-r / 3) / (81 * Math.sqrt(3));
      if (l === 1) return 8 * r * (1 - r / 6) * Math.exp(-r / 3) / (27 * Math.sqrt(6));
      return 4 * r * r * Math.exp(-r / 3) / (81 * Math.sqrt(30));
    }
    function Yv(l, ct) { return l === 0 ? 1 : l === 1 ? ct : (3 * ct * ct - 1) / 2; }
    function samples(i) {
      if (cache[i]) return cache[i];
      var o = O[i], r = rng(3 + i), Lb = o[3], pts = [], mx = 0;
      for (var t = 0; t < 4000; t++) { var x = (r() * 2 - 1) * Lb, z = (r() * 2 - 1) * Lb, rr = Math.sqrt(x * x + z * z) + 1e-9, v = Math.pow(Rr(o[1], o[2], rr) * Yv(o[2], z / rr), 2); if (v > mx) mx = v; }
      while (pts.length < 9000) { var x2 = (r() * 2 - 1) * Lb, z2 = (r() * 2 - 1) * Lb, r2 = Math.sqrt(x2 * x2 + z2 * z2) + 1e-9, v2 = Math.pow(Rr(o[1], o[2], r2) * Yv(o[2], z2 / r2), 2); if (r() * mx * 1.05 < v2) pts.push([x2 / Lb, z2 / Lb, Yv(o[2], z2 / r2) * Rr(o[1], o[2], r2) >= 0]); }
      return (cache[i] = pts);
    }
    var row = div('', container); row.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:center';
    var cv = document.createElement('canvas'); cv.style.cssText = 'border-radius:6px'; row.appendChild(cv);
    var svgWrap = div('', row); svgWrap.style.cssText = 'flex:1 1 300px;min-width:260px';
    var act = buttons(container, O.map(function (o) { return o[0]; }), function (i) { k = i; act(i); draw(); });
    var out = readout(container);
    function draw() {
      var o = O[k], w = Math.min(240, (container.clientWidth || 600) - 20), dpr = window.devicePixelRatio || 1;
      cv.width = w * dpr; cv.height = w * dpr; cv.style.width = w + 'px'; cv.style.height = w + 'px';
      var g = cv.getContext('2d'); g.scale(dpr, dpr); g.fillStyle = '#05060a'; g.fillRect(0, 0, w, w);
      samples(k).forEach(function (p) { g.fillStyle = p[2] ? 'rgba(147,197,253,0.55)' : 'rgba(252,165,165,0.55)'; g.fillRect((p[0] + 1) / 2 * w - 0.7, (1 - (p[1] + 1) / 2) * w - 0.7, 1.4, 1.4); });
      g.fillStyle = '#fde047'; g.beginPath(); g.arc(w / 2, w / 2, 2.5, 0, 7); g.fill();
      g.fillStyle = '#cbd5e1'; g.font = '11px sans-serif'; g.fillText(o[0] + ' slice, ' + (2 * o[3] * 0.0529).toFixed(1) + ' nm across', 6, 14);
      var c = C(), A = newSVG(svgWrap, container, 230, 'Radial probability of finding the electron at each distance from the nucleus'), svg = A.svg, fs = A.fs, W = A.W;
      var rmax = o[3] * 1.2, mxp = 0; for (var rr = 0; rr < rmax; rr += 0.02) mxp = Math.max(mxp, rr * rr * Math.pow(Rr(o[1], o[2], rr), 2));
      var ox = { L: 40, R: W - 10, T: 14, B: 190, x0: 0, x1: rmax * 0.0529, y0: 0, y1: 1.15, xl: 'distance from nucleus (nm)', yl: 'radial probability', yt: [[0, '0'], [1, '']] };
      var ax = plotAxes(svg, c, fs, ox);
      fplot(svg, ax, ox, function (rn) { var r = rn / 0.0529; return r * r * Math.pow(Rr(o[1], o[2], r), 2) / mxp; }, { stroke: PURPLE, 'stroke-width': 2.4 }, 300);
      var nodesR = o[1] - o[2] - 1, nodesA = o[2];
      out.innerHTML = 'The <strong>' + o[0] + '</strong> orbital (n = ' + o[1] + ', l = ' + o[2] + '). The dark picture is a slice through the cloud: each dot is a possible position of the electron, drawn with probability |ψ|²; blue and red mark opposite signs of ψ. The curve gives the probability of finding the electron at each distance, whatever the direction' + (k === 0 ? '; it peaks at 0.053 nm, exactly Bohr’s radius.' : '.') + ' This orbital has ' + nodesR + ' spherical node' + (nodesR === 1 ? '' : 's') + ' and ' + nodesA + ' angular node' + (nodesA === 1 ? '' : 's') + ', ' + (o[1] - 1) + ' in total: higher energy means more nodes, as in the box of Part 3. Orbitals are not orbits: the electron has no path, only a probability cloud. Their shapes (s spheres, p dumbbells, d cloverleaves) govern how atoms bond (Part 8).' +
        NOTE + 'Exact hydrogen wavefunctions, m = 0, sampled in the x–z plane. Distances in units of the Bohr radius (0.0529 nm) internally.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: spectral fingerprints
     ----------------------------------------------------------------------- */
  FIG['fig-qw5-spec'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var EL = [
      ['Hydrogen', [656.3, 486.1, 434.0, 410.2], 'Four visible Balmer lines; the red Hα line colours glowing nebulae pink.'],
      ['Helium', [447.1, 471.3, 492.2, 501.6, 587.6, 667.8, 706.5], 'First seen in the Sun’s spectrum in 1868 as an unknown yellow line at 587.6 nm, before helium was found on Earth.'],
      ['Sodium', [589.0, 589.6, 568.8, 498.3], 'The bright yellow doublet at 589 nm colours sodium street lamps and flames with salt.'],
      ['Mercury', [404.7, 435.8, 546.1, 577.0, 579.1], 'Violet, blue, green and yellow lines; once used in fluorescent tubes.'],
      ['Neon', [585.2, 588.2, 594.5, 603.0, 607.4, 614.3, 616.4, 621.7, 626.6, 633.4, 638.3, 640.2, 650.7, 659.9, 692.9, 703.2], 'Many red and orange lines give neon signs their glow.'],
      ['Sunlight', [759.4, 686.7, 656.3, 589.6, 589.0, 527.0, 518.4, 517.3, 486.1, 430.8, 396.8, 393.4], 'Dark Fraunhofer lines: cooler gas in the Sun’s atmosphere absorbs its own fingerprints, revealing hydrogen, sodium, iron, magnesium and calcium (and oxygen in Earth’s air).']];
    var k = 0;
    var svgWrap = div('', container);
    var act = buttons(container, EL.map(function (e) { return e[0]; }), function (i) { k = i; act(i); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 130, 'The visible spectrum with the bright emission lines, or dark absorption lines, of the chosen source'), svg = A.svg, fs = A.fs, W = A.W;
      var L = 20, R = W - 20, X = function (l) { return L + (R - L) * (l - 380) / (390); }, sun = k === 5;
      if (sun) { for (var l = 380; l < 770; l += 2) el('rect', { x: X(l), y: 20, width: X(l + 2) - X(l) + 0.5, height: 60, fill: wlCol(l) }, svg); }
      else el('rect', { x: L, y: 20, width: R - L, height: 60, fill: '#06060c' }, svg);
      EL[k][1].forEach(function (l) { if (l < 380 || l > 770) return; el('line', { x1: X(l), y1: 20, x2: X(l), y2: 80, stroke: sun ? '#000' : wlCol(l), 'stroke-width': sun ? 2 : 2.4 }, svg); });
      [400, 450, 500, 550, 600, 650, 700, 750].forEach(function (l) { txt(svg, X(l), 98, String(l), { size: fs(9), fill: c.muted }); });
      txt(svg, (L + R) / 2, 116, 'wavelength (nm)', { size: fs(9), fill: c.muted });
      out.innerHTML = '<strong>' + EL[k][0] + ':</strong> ' + EL[k][2] + ' Each element’s electrons have their own pattern of energy levels, so each emits and absorbs its own set of wavelengths, a fingerprint as distinctive as a barcode. Kirchhoff and Bunsen used this in 1860 to discover two new elements, caesium (“sky blue”) and rubidium (“dark red”), from their lines. The same method tells us what distant stars and galaxies are made of.' +
        NOTE + 'Selected strong lines (air wavelengths, nm); relative intensities not shown.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the improving accuracy of clocks
     ----------------------------------------------------------------------- */
  FIG['fig-qw5-clock'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CL = [['Huygens’s pendulum', 1656, -4], ['Harrison’s H4', 1761, -5.5], ['Precision pendulum', 1921, -7], ['Quartz clock', 1930, -8], ['First caesium clock', 1955, -10], ['Caesium fountain', 2000, -15], ['Optical clocks', 2015, -18], ['Best optical clocks', 2024, -18.9]];
    var k = 4;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw5-cl-k', label: 'Choose a clock', min: 0, max: CL.length - 1, step: 1, value: k, unit: '', onChange: function (x) { k = x; draw(); } });
    var out = readout(container);
    function fmt(s) { var y = s / 3.156e7; if (y > 1e9) return (y / 1e9).toPrecision(2) + ' billion years'; if (y > 1e6) return (y / 1e6).toPrecision(2) + ' million years'; if (y > 1) return Math.round(y).toLocaleString('en-GB') + ' years'; if (s > 86400) return Math.round(s / 86400) + ' days'; return Math.round(s / 3600) + ' hours'; }
    function draw() {
      setVal(container, 'qw5-cl-k', CL[k][0]);
      var c = C(), A = newSVG(svgWrap, container, 270, 'The fractional error of the best clocks against year, on a logarithmic scale, improving from one part in ten thousand to one part in ten to the eighteen'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 64, R: W - 14, T: 14, B: 226, x0: 1640, x1: 2040, y0: -20, y1: -3, xl: 'year', yl: 'fractional error', xt: [[1650, '1650'], [1750, '1750'], [1850, '1850'], [1950, '1950'], [2030, '']], yt: [[-4, '10⁻⁴'], [-8, '10⁻⁸'], [-12, '10⁻¹²'], [-16, '10⁻¹⁶'], [-20, '10⁻²⁰']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 64; o.R = o.L + pw - 78; }
      var ax = plotAxes(svg, c, fs, o);
      el('path', { d: 'M' + CL.map(function (q) { return ax.X(q[1]) + ' ' + ax.Y(q[2]); }).join(' L'), fill: 'none', stroke: c.muted, 'stroke-dasharray': '3 3' }, svg);
      CL.forEach(function (q, i) { el('circle', { cx: ax.X(q[1]), cy: ax.Y(q[2]), r: i === k ? 7 : 4.5, fill: i >= 4 ? TEAL : AMBER, stroke: i === k ? c.ink : 'none', 'stroke-width': 2 }, svg); });
      el('line', { x1: ax.X(1955), y1: o.T, x2: ax.X(1955), y2: o.B, stroke: TEAL, 'stroke-dasharray': '4 3' }, svg); txt(svg, ax.X(1955) + 4, o.T + 12, 'atomic clocks →', { size: fs(9), fill: TEAL, anchor: 'start', weight: 600 });
      var e = Math.pow(10, CL[k][2]);
      out.innerHTML = '<strong>' + CL[k][0] + '</strong> (' + CL[k][1] + '): fractional error about 10' + supN(Math.round(CL[k][2])) + ', so it would gain or lose one second in roughly <strong>' + fmt(1 / e) + '</strong>' + (k === 7 ? ', longer than the age of the universe' : '') + '. Pendulums and quartz crystals drift because their frequency depends on their size, temperature and wear. Atoms of the same kind are identical everywhere, so the frequency of light or microwaves that makes their electrons jump between two levels is a perfect natural standard. Since 1967 the second has been defined by caesium; optical clocks, which count the far faster oscillations of visible light, are now about 1000 times better, and a redefinition of the second is planned.' +
        NOTE + 'Approximate, rounded values for representative clocks of each era.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qw5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Hydrogen’s energy levels are…', options: ['−13.6 eV / n²', '13.6 n eV', '−13.6 / n eV', 'Equally spaced'], answer: 0, explanation: 'Bohr and Schrödinger agree.' },
      { question: 'The Balmer series ends on level…', options: ['n = 2', 'n = 1', 'n = 3', 'n = ∞'], answer: 0, explanation: 'Its lines are visible.' },
      { question: 'Lyman lines lie in the…', options: ['Ultraviolet', 'Infrared', 'Visible', 'Radio'], answer: 0, explanation: 'Big jumps to n = 1.' },
      { question: 'An orbital is…', options: ['A probability cloud for the electron', 'A circular path', 'A shell of charge', 'A nucleus'], answer: 0, explanation: 'No definite path.' },
      { question: 'A 2p orbital is shaped like…', options: ['A dumbbell', 'A sphere', 'A cloverleaf', 'A ring'], answer: 0, explanation: 'One angular node.' },
      { question: 'Dark lines in sunlight are caused by…', options: ['Atoms absorbing their own wavelengths', 'Gaps in the Sun', 'Dust', 'The eye'], answer: 0, explanation: 'Fraunhofer lines.' },
      { question: 'Helium was first discovered…', options: ['In the Sun’s spectrum', 'In a mine', 'In the air', 'In water'], answer: 0, explanation: '1868.' },
      { question: 'Payne showed that stars are mostly…', options: ['Hydrogen and helium', 'Iron', 'Carbon', 'Oxygen'], answer: 0, explanation: '1925 thesis.' },
      { question: 'The second is defined by…', options: ['Caesium atoms', 'The Earth’s rotation', 'A pendulum', 'Quartz'], answer: 0, explanation: '9,192,631,770 cycles since 1967.' },
      { question: 'The Lamb shift revealed…', options: ['Effects of the quantum vacuum', 'A new element', 'Electron mass', 'Neutrons'], answer: 0, explanation: 'Launched quantum electrodynamics.' }
    ]);
  };
})();
