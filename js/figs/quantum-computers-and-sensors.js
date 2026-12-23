/* ==========================================================================
   RNLearn — The Quantum World | Quantum Computers and Sensors, Part 12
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
  var SER_PART = 12;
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
    { name: 'Ideas', color: '#7c3aed' },
    { name: 'First machines', color: '#0e7490' },
    { name: 'Scaling up', color: '#dc2626' }
  ];
  var EVENTS = [
    { year: '1982', icon: '💭', era: 0, sec: 4, title: 'Feynman’s proposal', text: 'Richard Feynman argues that simulating quantum physics needs a computer that itself obeys quantum laws.' },
    { year: '1985', icon: '🖥️', era: 0, sec: 4, title: 'Universal quantum computer', text: 'David Deutsch describes a universal quantum computer.' },
    { year: '1994', icon: '🔢', era: 0, sec: 5, title: 'Shor’s algorithm', text: 'Peter Shor finds a quantum algorithm that would factor large numbers efficiently, threatening widely used encryption.' },
    { year: '1995', icon: '🛡️', era: 0, sec: 7, title: 'Error correction', text: 'Shor shows that quantum information can be protected from errors; Ignacio Cirac and Peter Zoller propose a trapped-ion quantum computer.' },
    { year: '1996', icon: '🔍', era: 0, sec: 5, title: 'Grover’s search', text: 'Lov Grover finds a quantum algorithm that searches an unsorted list quadratically faster.' },
    { year: '1999', icon: '⚡', era: 1, sec: 6, title: 'Superconducting qubit', text: 'Yasunobu Nakamura, Yuri Pashkin and Jaw-Shen Tsai control a superconducting qubit.' },
    { year: '2013', icon: '🌌', era: 1, sec: 8, title: 'Squeezed light in LIGO', text: 'Squeezed light improves the sensitivity of the LIGO gravitational-wave detector beyond the standard quantum limit.' },
    { year: '2019', icon: '🏁', era: 2, sec: 6, title: 'Beyond classical simulation?', text: 'Google’s 53-qubit processor performs a sampling task claimed to be impractical for classical supercomputers.' },
    { year: '2023', icon: '📉', era: 2, sec: 7, title: 'Bigger code, fewer errors', text: 'A larger surface-code logical qubit makes slightly fewer errors than a smaller one, a key milestone.' }
  ];
  FIG['fig-qw12-timeline'] = function (figEl) {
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
     Figure: a qubit on the Bloch sphere
     ----------------------------------------------------------------------- */
  FIG['fig-qw12-bloch'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var v = [0, 0, 1], seed = 11, r0 = rng(seed), msg = '';
    function th() { return Math.acos(Math.max(-1, Math.min(1, v[2]))); } function ph() { return Math.atan2(v[1], v[0]); }
    var svgWrap = div('', container);
    var act = buttons(container, ['X (flip)', 'H (Hadamard)', 'Z (phase)', 'S (quarter phase)', 'Measure', 'Reset to |0⟩'], function (k) {
      var x = v[0], y = v[1], z = v[2];
      if (k === 0) v = [x, -y, -z]; else if (k === 1) v = [z, -y, x]; else if (k === 2) v = [-x, -y, z]; else if (k === 3) v = [-y, x, z];
      else if (k === 4) { var p0 = (1 + z) / 2; v = r0() < p0 ? [0, 0, 1] : [0, 0, -1]; msg = 'Measured: the qubit gave <strong>' + (v[2] > 0 ? '0' : '1') + '</strong> (chance was ' + Math.round(100 * (v[2] > 0 ? p0 : 1 - p0)) + '%) and is now in that state. '; }
      else v = [0, 0, 1];
      if (k !== 4) msg = '';
      container.querySelector('#qw12-bl-t').value = Math.round(th() * 180 / Math.PI); container.querySelector('#qw12-bl-p').value = Math.round(((ph() * 180 / Math.PI) + 360) % 360);
      draw();
    });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw12-bl-t', label: 'Polar angle θ', min: 0, max: 180, step: 1, value: 0, unit: '°', onChange: function (x) { var p = ph(), t = x * Math.PI / 180; v = [Math.sin(t) * Math.cos(p), Math.sin(t) * Math.sin(p), Math.cos(t)]; msg = ''; draw(); } });
    FIG.slider(ctr, { id: 'qw12-bl-p', label: 'Phase φ', min: 0, max: 359, step: 1, value: 0, unit: '°', onChange: function (x) { var t = th(), p = x * Math.PI / 180; v = [Math.sin(t) * Math.cos(p), Math.sin(t) * Math.sin(p), Math.cos(t)]; msg = ''; draw(); } });
    var out = readout(container);
    function draw() {
      var t = th(), p = ph(), tdeg = Math.round(t * 180 / Math.PI), pdeg = Math.round(((p * 180 / Math.PI) + 360) % 360);
      setVal(container, 'qw12-bl-t', tdeg + '°'); setVal(container, 'qw12-bl-p', pdeg + '°');
      var c = C(), A = newSVG(svgWrap, container, 270, 'The Bloch sphere with the qubit state shown as an arrow; the north pole is 0 and the south pole is 1'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var cx = nar ? W * 0.5 : W * 0.35, cy = 135, R = 100, el_ = 0.35, az = -0.6;
      function pr(q) { var x = q[0] * Math.cos(az) - q[1] * Math.sin(az), y = q[0] * Math.sin(az) + q[1] * Math.cos(az); return [cx + y * R, cy - (q[2] * Math.cos(el_) - x * Math.sin(el_)) * R, x]; }
      el('circle', { cx: cx, cy: cy, r: R, fill: PURPLE, 'fill-opacity': 0.04, stroke: c.ink2 }, svg);
      var d = ''; for (var i = 0; i <= 72; i++) { var a = 2 * Math.PI * i / 72, P = pr([Math.cos(a), Math.sin(a), 0]); d += (i ? ' L' : 'M') + P[0].toFixed(1) + ' ' + P[1].toFixed(1); } el('path', { d: d, fill: 'none', stroke: c.muted, 'stroke-dasharray': '3 3' }, svg);
      [[[0, 0, 1.15], '|0⟩'], [[0, 0, -1.15], '|1⟩'], [[1.25, 0, 0], '|+⟩'], [[0, 1.25, 0], '|+i⟩']].forEach(function (q) { var P = pr(q[0]), O = pr([0, 0, 0]); el('line', { x1: O[0], y1: O[1], x2: P[0], y2: P[1], stroke: c.faint }, svg); txt(svg, P[0], P[1] + (q[0][2] < 0 ? 14 : -4), q[1], { size: fs(10), fill: c.ink2, weight: 600 }); });
      var O = pr([0, 0, 0]), S = pr(v), Sz = pr([v[0], v[1], 0]);
      el('line', { x1: S[0], y1: S[1], x2: Sz[0], y2: Sz[1], stroke: PURPLE, 'stroke-dasharray': '2 3' }, svg);
      arrow(svg, O[0], O[1], S[0], S[1], PURPLE, 3, 10); el('circle', { cx: S[0], cy: S[1], r: 5, fill: PURPLE }, svg);
      var p0 = (1 + v[2]) / 2;
      if (!nar) { var bx = W * 0.68, bw = W * 0.26; [['0', p0, BLUE], ['1', 1 - p0, RED]].forEach(function (b, i) { var y = 80 + i * 60; txt(svg, bx, y - 8, 'P(' + b[0] + ') = ' + Math.round(100 * b[1]) + '%', { size: fs(11), fill: b[2], anchor: 'start', weight: 700 }); el('rect', { x: bx, y: y, width: bw, height: 16, fill: c.faint, 'fill-opacity': 0.3 }, svg); el('rect', { x: bx, y: y, width: bw * b[1], height: 16, fill: b[2], 'fill-opacity': 0.75 }, svg); }); }
      var a0 = Math.cos(t / 2), a1 = Math.sin(t / 2);
      out.innerHTML = msg + 'The qubit is in the state <strong>' + a0.toFixed(2) + '|0⟩ + ' + a1.toFixed(2) + 'e<sup>i' + pdeg + '°</sup>|1⟩</strong>. Measured, it gives 0 with probability ' + Math.round(100 * p0) + '% and 1 with probability ' + Math.round(100 * (1 - p0)) + '%. A classical bit is only ever at the north or south pole; a qubit can point anywhere on the sphere, and the phase φ, invisible in a single measurement, matters when qubits interfere. Gates are rotations: X flips the poles, H turns |0⟩ into the equal superposition |+⟩, and Z and S rotate the phase. A measurement, however, always gives just one bit and resets the arrow to a pole.' +
        NOTE + 'Any pure state of one qubit is cos(θ/2)|0⟩ + e<sup>iφ</sup>sin(θ/2)|1⟩, drawn as a point on the Bloch sphere.</span>';
    }
    act(-1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: why qubits are hard to simulate
     ----------------------------------------------------------------------- */
  FIG['fig-qw12-scale'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 30;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw12-sc-n', label: 'Number of qubits', min: 1, max: 80, step: 1, value: n, unit: '', onChange: function (x) { n = x; draw(); } });
    var out = readout(container);
    var REF = [[Math.log10(16e9), 'a laptop (16 GB)', BLUE], [15, 'a petabyte', TEAL], [18, 'an exabyte', AMBER], [50, 'atoms in the Earth (~10⁵⁰)', RED]];
    function draw() {
      setVal(container, 'qw12-sc-n', n + (n === 1 ? ' qubit' : ' qubits'));
      var lb = Math.log10(16) + n * Math.log10(2);
      var c = C(), A = newSVG(svgWrap, container, 250, 'Memory needed to store the full state of n qubits on a classical computer, doubling with every qubit, on a logarithmic scale'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 56, R: W - 14, T: 14, B: 206, x0: 0, x1: 80, y0: 0, y1: 27, xl: 'number of qubits', yl: 'bytes to store the state', xt: [[0, '0'], [20, '20'], [40, '40'], [60, '60'], [80, '80']], yt: [[0, '1'], [9, '10⁹'], [18, '10¹⁸'], [27, '10²⁷']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 56; o.R = o.L + pw - 70; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      REF.forEach(function (r) { if (r[0] < 27) { el('line', { x1: o.L, y1: ax.Y(r[0]), x2: o.R, y2: ax.Y(r[0]), stroke: r[2], 'stroke-dasharray': '5 4' }, svg); txt(svg, o.L + 6, ax.Y(r[0]) - 4, r[1], { size: fs(9), fill: r[2], anchor: 'start' }); } });
      fplot(cl, ax, o, function (q) { return Math.log10(16) + q * Math.log10(2); }, { stroke: PURPLE, 'stroke-width': 2.6 }, 100);
      if (lb < 27) el('circle', { cx: ax.X(n), cy: ax.Y(lb), r: 6, fill: PURPLE }, svg);
      var unit = lb < 3 ? Math.round(Math.pow(10, lb)) + ' bytes' : lb < 9 ? (Math.pow(10, lb - 6)).toPrecision(3) + ' MB' : lb < 12 ? (Math.pow(10, lb - 9)).toPrecision(3) + ' GB' : lb < 15 ? (Math.pow(10, lb - 12)).toPrecision(3) + ' TB' : '10<sup>' + lb.toFixed(1) + '</sup> bytes';
      out.innerHTML = 'Describing ' + n + ' qubits in general needs 2<sup>' + n + '</sup> ≈ ' + sci(Math.pow(2, n), 1) + ' complex amplitudes, one for every combination of 0s and 1s, or about <strong>' + unit + '</strong> at 16 bytes each. Every added qubit doubles it. ' + (n <= 33 ? 'A laptop can still hold this.' : n <= 50 ? 'This needs a large supercomputer, or clever tricks.' : n <= 166 ? 'No classical computer could store this.' : '') + ' This is what Feynman noticed in 1982: nature handles the state of many quantum particles effortlessly, but classical computers cannot keep up. It is also why a quantum computer is not simply “trying every answer at once”: the amplitudes are there, but a measurement reveals only n bits, so an algorithm must make wrong answers cancel and right ones add up.' +
        NOTE + 'Full state-vector storage with 16-byte complex numbers; special states can be stored far more compactly.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Grover's search
     ----------------------------------------------------------------------- */
  FIG['fig-qw12-grover'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NS = [4, 8, 16, 32, 64, 256, 1024], ni = 2, k = 0, mk = 5;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw12-gr-n', label: 'Items in the list', min: 0, max: NS.length - 1, step: 1, value: ni, unit: '', onChange: function (x) { ni = x; k = 0; mk = Math.min(5, NS[ni] - 1); draw(); } });
    var act = buttons(container, ['One Grover step', 'Start again'], function (i) { if (i === 0) k++; else k = 0; draw(); });
    var out = readout(container);
    function draw() {
      var N = NS[ni]; setVal(container, 'qw12-gr-n', N + ' items');
      var t = Math.asin(1 / Math.sqrt(N)), am = Math.sin((2 * k + 1) * t), ao = Math.cos((2 * k + 1) * t) / Math.sqrt(N - 1), kopt = Math.round(Math.PI / (4 * t) - 0.5);
      var c = C(), A = newSVG(svgWrap, container, 260, 'Amplitudes of all items in the list after ' + k + ' Grover steps, with the marked item growing, and its probability against the number of steps'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var bL = 20, bR = nar ? W - 20 : W * 0.5, bT = 20, bB = nar ? 110 : 220, mid = (bT + bB) / 2, h = (bB - bT) / 2 - 6, nb = Math.min(N, 32);
      el('line', { x1: bL, y1: mid, x2: bR, y2: mid, stroke: c.muted }, svg);
      for (var i = 0; i < nb; i++) { var isM = i === Math.min(mk, nb - 1), val = isM ? am : ao, x = bL + (bR - bL) * i / nb, w = (bR - bL) / nb - 2; el('rect', { x: x, y: val >= 0 ? mid - val * h : mid, width: w, height: Math.abs(val) * h, fill: isM ? RED : BLUE, 'fill-opacity': 0.8 }, svg); }
      txt(svg, bL, bT - 6, 'amplitudes' + (N > 32 ? ' (first 32 of ' + N + ')' : ''), { size: fs(9), fill: c.muted, anchor: 'start' });
      var o = nar ? { L: 50, R: W - 14, T: 140, B: 236 } : { L: W * 0.58, R: W - 14, T: 20, B: 210 }, km = Math.max(4, Math.ceil(2.2 * kopt));
      Object.assign(o, { x0: 0, x1: km, y0: 0, y1: 1.05, xl: 'Grover steps', yl: 'P(marked)', yt: [[0, '0'], [0.5, '½'], [1, '1']] });
      var ax = plotAxes(svg, c, fs, o);
      var d = ''; for (var j = 0; j <= km; j++) { d += (j ? ' L' : 'M') + ax.X(j).toFixed(1) + ' ' + ax.Y(Math.pow(Math.sin((2 * j + 1) * t), 2)).toFixed(1); el('circle', { cx: ax.X(j), cy: ax.Y(Math.pow(Math.sin((2 * j + 1) * t), 2)), r: 2.5, fill: PURPLE }, svg); }
      el('path', { d: d, fill: 'none', stroke: PURPLE, 'stroke-width': 1.6 }, svg);
      if (k <= km) el('circle', { cx: ax.X(k), cy: ax.Y(am * am), r: 6, fill: RED }, svg);
      out.innerHTML = 'After <strong>' + k + '</strong> step' + (k === 1 ? '' : 's') + ', the chance of finding the marked item (red) is <strong>' + (100 * am * am).toFixed(1) + '%</strong>. Each step flips the sign of the marked item’s amplitude, then reflects every amplitude about the average, so the marked one grows while the rest shrink. The best is ' + kopt + ' step' + (kopt === 1 ? '' : 's') + ' for ' + N + ' items, about (π/4)√N; checking items one by one would take ' + (N / 2) + ' tries on average. ' + (k > kopt ? 'Going further overshoots, and the probability falls again: quantum algorithms are about interference, not brute force.' : '') + ' Grover’s speed-up is quadratic. Shor’s factoring algorithm achieves an exponential one, but only for problems with special structure.' +
        NOTE + 'Exact amplitudes for one marked item in a list of N.</span>';
    }
    act(-1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: error correction with a repetition code
     ----------------------------------------------------------------------- */
  FIG['fig-qw12-err'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lp = -1.5, D = [1, 3, 5, 7, 9], COLS = ['#6b7280', BLUE, GREEN, AMBER, RED];
    function binom(n, k) { var r = 1; for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; }
    function PL(p, d) { var s = 0; for (var k = Math.ceil(d / 2); k <= d; k++) s += binom(d, k) * Math.pow(p, k) * Math.pow(1 - p, d - k); return s; }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw12-er-p', label: 'Error rate per physical qubit', min: -3, max: -0.31, step: 0.01, value: lp, unit: '', onChange: function (x) { lp = x; draw(); } });
    var out = readout(container);
    function draw() {
      var p = Math.pow(10, lp); setVal(container, 'qw12-er-p', (100 * p).toPrecision(2) + '%');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Logical error rate against physical error rate for repetition codes of 1, 3, 5, 7 and 9 qubits on logarithmic axes; below the threshold, bigger codes make fewer errors'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var o = { L: 56, R: W - 14, T: 14, B: 226, x0: -3, x1: -0.3, y0: -12, y1: 0, xl: 'physical error rate', yl: 'logical error rate', xt: [[-3, '0.1%'], [-2, '1%'], [-1, '10%'], [-0.301, '50%']], yt: [[0, '1'], [-4, '10⁻⁴'], [-8, '10⁻⁸'], [-12, '10⁻¹²']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 56; o.R = o.L + pw - 70; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      D.forEach(function (d, i) { fplot(cl, ax, o, function (x) { return Math.log10(PL(Math.pow(10, x), d)); }, { stroke: COLS[i], 'stroke-width': 2.2 }, 200); var y = Math.log10(PL(p, d)); if (y > -12) el('circle', { cx: ax.X(lp), cy: ax.Y(y), r: 4.5, fill: COLS[i] }, svg); });
      el('line', { x1: ax.X(lp), y1: o.T, x2: ax.X(lp), y2: o.B, stroke: c.muted, 'stroke-dasharray': '3 3' }, svg);
      D.forEach(function (d, i) { legend(svg, [[COLS[i], d + (d === 1 ? ' qubit (no code)' : ' qubits')]], o.R - (nar ? 130 : 150), o.B - 92 + i * 16, fs, c); });
      var r9 = PL(p, 9);
      out.innerHTML = 'Each physical qubit fails with probability ' + (100 * p).toPrecision(2) + '%. Copying one bit onto d qubits and taking a majority vote fails only if more than half go wrong: with 9 qubits the logical error rate is <strong>' + sci(r9, 1) + '</strong>. ' + (p < 0.5 ? 'Below a threshold, adding qubits suppresses errors faster and faster.' : '') + ' Quantum states cannot be copied, but Shor showed in 1995 that they can be spread across many qubits and errors detected by measuring only group properties, never the data itself. Practical codes such as the surface code protect against all kinds of error and have a threshold near 1% per operation. Real machines must reach well below it, and will need perhaps a thousand physical qubits for each reliable logical one.' +
        NOTE + 'Repetition code against independent bit flips only: logical error = probability that more than half of d qubits flip.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qw12'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A qubit can be…', options: ['Any superposition of 0 and 1', 'Only 0', 'Only 1', 'A number between 0 and 1 measured exactly'], answer: 0, explanation: 'A point on the Bloch sphere.' },
      { question: 'Measuring a qubit gives…', options: ['One bit', 'Its whole state', 'Two bits', 'Nothing'], answer: 0, explanation: 'And collapses it.' },
      { question: 'Storing the state of n qubits classically needs about…', options: ['2ⁿ numbers', 'n numbers', 'n² numbers', '2n numbers'], answer: 0, explanation: 'Doubling per qubit.' },
      { question: 'Who first proposed quantum computers for simulating physics?', options: ['Feynman', 'Newton', 'Turing', 'Darwin'], answer: 0, explanation: '1982.' },
      { question: 'Shor’s algorithm efficiently…', options: ['Factors large numbers', 'Sorts lists', 'Adds numbers', 'Compresses files'], answer: 0, explanation: '1994.' },
      { question: 'Grover’s search on N items takes about…', options: ['√N steps', 'N steps', 'log N steps', '1 step'], answer: 0, explanation: '(π/4)√N.' },
      { question: 'Quantum computers work mainly by…', options: ['Interference of amplitudes', 'Trying every answer and reading all of them', 'Faster clocks', 'Bigger memory'], answer: 0, explanation: 'Wrong answers cancel.' },
      { question: 'Quantum error correction…', options: ['Spreads information over many qubits', 'Copies qubits', 'Is impossible', 'Needs no extra qubits'], answer: 0, explanation: 'Shor, 1995.' },
      { question: 'Leading qubit technologies include…', options: ['Superconducting circuits and trapped ions', 'Vacuum tubes', 'Magnetic tape', 'Punched cards'], answer: 0, explanation: 'Also neutral atoms and photons.' },
      { question: 'LIGO improved its sensitivity with…', options: ['Squeezed light', 'Brighter bulbs', 'Bigger mirrors only', 'Radio waves'], answer: 0, explanation: 'A quantum sensing technique.' }
    ]);
  };
})();
