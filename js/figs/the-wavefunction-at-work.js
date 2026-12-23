/* ==========================================================================
   RNLearn — The Quantum World | The Wavefunction at Work, Part 3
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
  var SER_PART = 3;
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
    { name: 'The new mechanics', color: '#7c3aed' },
    { name: 'Interpretation', color: '#b45309' },
    { name: 'Engineering the wavefunction', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1925', icon: '🧮', era: 0, sec: 3, title: 'Matrix mechanics', text: 'Werner Heisenberg, on the island of Heligoland, invents a mechanics of observable quantities, soon written with matrices by Born and Jordan.' },
    { year: '1926', icon: '🌊', era: 0, sec: 3, title: 'Schrödinger’s equation', text: 'Erwin Schrödinger publishes a wave equation for matter and derives the energy levels of hydrogen from it.' },
    { year: '1926', icon: '🎲', era: 1, sec: 7, title: 'Born’s rule', text: 'Max Born proposes that the square of the wavefunction gives the probability of finding the particle.' },
    { year: '1927', icon: '🌫️', era: 1, sec: 8, title: 'Uncertainty', text: 'Heisenberg argues that position and momentum cannot both be sharply defined; Earle Kennard proves σₓσₚ ≥ ħ/2.' },
    { year: '1981', icon: '🔴', era: 2, sec: 5, title: 'Quantum dots in glass', text: 'Alexei Ekimov finds that tiny semiconductor crystals in coloured glass change colour with size.' },
    { year: '1984', icon: '🧪', era: 2, sec: 5, title: 'Brus’s model', text: 'Louis Brus explains the size-dependent colours of nanocrystals in solution as electrons confined in a box.' },
    { year: '1993', icon: '🌈', era: 2, sec: 5, title: 'Made to measure', text: 'Moungi Bawendi’s group makes nearly identical nanocrystals of chosen size, and so of chosen colour.' },
    { year: '2023', icon: '🏅', era: 2, sec: 5, title: 'Nobel Prize', text: 'Bawendi, Brus and Ekimov share the Nobel Prize in Chemistry for quantum dots, now used in displays and medical imaging.' }
  ];
  FIG['fig-qw3-timeline'] = function (figEl) {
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
     Figure: particle in a box
     ----------------------------------------------------------------------- */
  FIG['fig-qw3-box'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 1, L = 1, sq = false;
    var svgWrap = div('', container);
    var act = buttons(container, ['n = 1', 'n = 2', 'n = 3', 'n = 4', 'n = 5'], function (k) { n = k + 1; act(k); draw(); });
    var act2 = buttons(container, ['Wavefunction ψ', 'Probability |ψ|²'], function (k) { sq = !!k; act2(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw3-bx-l', label: 'Box width', min: 0.3, max: 3, step: 0.05, value: L, unit: ' nm', onChange: function (x) { L = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw3-bx-l', L.toFixed(2) + ' nm');
      var c = C(), A = newSVG(svgWrap, container, 280, 'Energy levels of an electron in a box, with the chosen wavefunction drawn at its level'), svg = A.svg, fs = A.fs, W = A.W;
      var nar = W < 560, E1 = 0.376 / (L * L), Emax = 26 * E1;
      var bx0 = nar ? 60 : W * 0.3, bx1 = nar ? W - 60 : W * 0.7, T = 16, B = 256, Y = function (E) { return B - (B - T) * E / Emax; };
      el('line', { x1: bx0, y1: T - 6, x2: bx0, y2: B, stroke: c.ink, 'stroke-width': 3 }, svg); el('line', { x1: bx1, y1: T - 6, x2: bx1, y2: B, stroke: c.ink, 'stroke-width': 3 }, svg); el('line', { x1: bx0, y1: B, x2: bx1, y2: B, stroke: c.ink, 'stroke-width': 1.5 }, svg);
      for (var m = 1; m <= 5; m++) { var E = m * m * E1; el('line', { x1: bx0, y1: Y(E), x2: bx1, y2: Y(E), stroke: m === n ? PURPLE : c.faint, 'stroke-width': m === n ? 1.5 : 1, 'stroke-dasharray': m === n ? '' : '4 3' }, svg); txt(svg, bx1 + 6, Y(E) + 4, 'n = ' + m + ' · ' + (E < 10 ? E.toFixed(2) : E.toFixed(1)) + ' eV', { size: fs(9), fill: m === n ? PURPLE : c.muted, anchor: 'start', weight: m === n ? 700 : 400 }); }
      var amp = (B - T) * 0.09, pts = [], y0 = Y(n * n * E1);
      for (var i = 0; i <= 200; i++) { var x = i / 200, v = Math.sin(n * Math.PI * x); pts.push((bx0 + (bx1 - bx0) * x) + ' ' + (y0 - amp * (sq ? v * v * 1.6 : v))); }
      if (sq) el('path', { d: 'M' + bx0 + ' ' + y0 + ' L' + pts.join(' L') + ' L' + bx1 + ' ' + y0 + ' Z', fill: PURPLE, 'fill-opacity': 0.25 }, svg);
      el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: PURPLE, 'stroke-width': 2.4 }, svg);
      txt(svg, bx0 - 6, B - 4, '0', { size: fs(9), fill: c.muted, anchor: 'end' }); txt(svg, (bx0 + bx1) / 2, B + 16, 'width ' + L.toFixed(2) + ' nm', { size: fs(9), fill: c.muted });
      var dE = (2 * n + 1) * E1, lam = HC / dE;
      out.innerHTML = 'An electron trapped between impenetrable walls can only hold waves that fit exactly: a whole number of half-wavelengths, λ = 2L/n. Since momentum is h/λ, the energy is quantised: <strong>E<sub>n</sub> = n²h²/(8mL²)</strong>, here ' + (n * n * E1).toFixed(2) + ' eV for n = ' + n + '. The lowest energy is not zero: a confined particle can never be at rest. ' + (sq ? 'The shaded curve |ψ|² is the probability of finding the electron at each point; for n = ' + n + ' there ' + (n === 1 ? 'is no point inside where it is never found.' : 'are ' + (n - 1) + ' points inside where it is never found (nodes).') : (n === 1 ? 'The wavefunction has no nodes inside the box.' : 'The wavefunction has ' + (n - 1) + ' node' + (n === 2 ? '' : 's') + ' inside the box.')) + ' A jump from n = ' + (n + 1) + ' to n = ' + n + ' would emit a photon of ' + dE.toFixed(2) + ' eV (' + (lam > 2000 ? (lam / 1000).toFixed(1) + ' µm' : Math.round(lam) + ' nm') + '). Squeeze the box and every level rises as 1/L².' +
        NOTE + 'E<sub>n</sub> = 0.376 n² / L² eV for an electron with L in nanometres.</span>';
    }
    act(0); act2(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: quantum dot colours
     ----------------------------------------------------------------------- */
  FIG['fig-qw3-dot'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var D = 3.5;
    function Dof(l) { return 1.6122e-9 * Math.pow(l, 4) - 2.6575e-6 * Math.pow(l, 3) + 1.6242e-3 * l * l - 0.4277 * l + 41.57; }
    function lof(d) { var a = 455, b = 648; for (var i = 0; i < 40; i++) { var m = (a + b) / 2; if (Dof(m) < d) a = m; else b = m; } return (a + b) / 2; }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw3-qd-d', label: 'Nanocrystal diameter', min: 2, max: 7, step: 0.05, value: D, unit: ' nm', onChange: function (x) { D = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw3-qd-d', D.toFixed(2) + ' nm');
      var c = C(), A = newSVG(svgWrap, container, 236, 'A row of quantum-dot vials from small to large, glowing blue to red, with the chosen size highlighted'), svg = A.svg, fs = A.fs, W = A.W;
      var nar = W < 560, ds = [2.2, 2.6, 3.0, 3.6, 4.4, 5.4, 6.6], vw = Math.min(64, (W - 40) / (ds.length + 1.5)), x0 = (W - vw * ds.length * 1.2) / 2;
      ds.forEach(function (d, i) { var l = lof(d) + 20, x = x0 + i * vw * 1.2; el('rect', { x: x, y: 40, width: vw, height: 110, rx: 8, fill: wlCol(l), 'fill-opacity': 0.85, stroke: c.ink2 }, svg); txt(svg, x + vw / 2, 168, d.toFixed(1) + ' nm', { size: fs(9), fill: c.muted }); });
      var la = lof(D), le = la + 20, xr = x0 + (Math.max(2.2, Math.min(6.6, D)) - 2.2) / 4.4 * (ds.length - 1) * vw * 1.2 + vw / 2;
      var cr = 6 + D * 3; el('circle', { cx: W / 2, cy: 205, r: Math.min(18, cr / 2), fill: wlCol(le), stroke: c.ink2 }, svg);
      if (nar) txt(svg, W / 2, 226, 'your dot: ' + D.toFixed(1) + ' nm → ' + Math.round(le) + ' nm', { size: fs(10), fill: c.ink, weight: 600 }); else txt(svg, W / 2 + 26, 209, 'your dot: ' + D.toFixed(1) + ' nm → glows at ' + Math.round(le) + ' nm', { size: fs(10), fill: c.ink, anchor: 'start', weight: 600 });
      txt(svg, W / 2, 24, 'cadmium selenide nanocrystals under ultraviolet light', { size: fs(10), fill: c.muted });
      var Eg = HC / le;
      out.innerHTML = 'A cadmium selenide crystal ' + D.toFixed(1) + ' nm across, containing only about ' + (Math.round(34 * Math.pow(D, 3) / 50) * 50).toLocaleString('en-GB') + ' atoms, absorbs most strongly at about ' + Math.round(la) + ' nm and glows at about <strong>' + Math.round(le) + ' nm</strong> (' + Eg.toFixed(2) + ' eV). In a large crystal the gap between the energies of a free electron and the hole it leaves is 1.74 eV, giving deep red light near 710 nm. Squeezing the electron and hole into a tiny box raises their energies, as in Figure 3, so smaller dots emit bluer light. The same material, made at different sizes, gives every colour: this is how quantum-dot displays and biological labels are tuned.' +
        NOTE + 'Absorption peak from the empirical sizing curve of Yu and colleagues (2003); emission taken as 20 nm longer. Colours approximate.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the quantum harmonic oscillator
     ----------------------------------------------------------------------- */
  FIG['fig-qw3-osc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 0, cls = false;
    function herm(n, x) { var h0 = 1, h1 = 2 * x; if (n === 0) return h0; for (var k = 1; k < n; k++) { var h2 = 2 * x * h1 - 2 * k * h0; h0 = h1; h1 = h2; } return h1; }
    var fact = [1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880, 3628800, 39916800, 479001600, 6227020800, 87178291200, 1307674368000, 20922789888000];
    function psi(n, x) { return herm(n, x) * Math.exp(-x * x / 2) / Math.sqrt(Math.pow(2, n) * fact[n] * Math.sqrt(Math.PI)); }
    var svgWrap = div('', container);
    var act = buttons(container, ['n = 0', 'n = 1', 'n = 2', 'n = 3', 'n = 4', 'n = 15'], function (k) { n = k < 5 ? k : 15; act(k); draw(); });
    var act2 = buttons(container, ['Quantum only', 'Compare with classical'], function (k) { cls = !!k; act2(k); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 290, 'A parabolic potential well with equally spaced energy levels, and the probability distribution of the chosen level'), svg = A.svg, fs = A.fs, W = A.W;
      var xm = 6.2, L = 30, R = W - 30, T = 14, B = 270, Emax = n === 15 ? 23 : 6.5, X = function (x) { return L + (R - L) * (x + xm) / (2 * xm); }, Y = function (E) { return B - (B - T) * E / Emax; };
      var pp = []; for (var x = -xm; x <= xm; x += 0.05) pp.push(X(x) + ' ' + Y(Math.min(Emax, x * x / 2)));
      el('path', { d: 'M' + pp.join(' L'), fill: 'none', stroke: c.ink, 'stroke-width': 2 }, svg);
      [0, 1, 2, 3, 4, 5, 15].forEach(function (m) { var E = m + 0.5; if (E > Emax) return; var xt = Math.sqrt(2 * E); el('line', { x1: X(-xt), y1: Y(E), x2: X(xt), y2: Y(E), stroke: m === n ? PURPLE : c.faint, 'stroke-width': m === n ? 1.5 : 1 }, svg); });
      var En = n + 0.5, xt = Math.sqrt(2 * En), pts = [], mp = 0; for (var xq = -xm; xq <= xm; xq += 0.02) mp = Math.max(mp, psi(n, xq) * psi(n, xq)); var sc = (B - T) * (n === 15 ? 0.12 : 0.22) / (3 * mp);
      for (var x2 = -xm; x2 <= xm; x2 += 0.02) { var p = psi(n, x2); pts.push(X(x2) + ' ' + (Y(En) - sc * 3 * p * p)); }
      el('path', { d: 'M' + X(-xm) + ' ' + Y(En) + ' L' + pts.join(' L') + ' L' + X(xm) + ' ' + Y(En) + ' Z', fill: PURPLE, 'fill-opacity': 0.25, stroke: PURPLE, 'stroke-width': 1.8 }, svg);
      if (cls) { var cp = []; for (var x3 = -xt + 0.01; x3 < xt; x3 += 0.02) cp.push(X(x3) + ' ' + (Y(En) - sc * 3 * Math.min(1.2, 1 / (Math.PI * Math.sqrt(xt * xt - x3 * x3))))); el('path', { d: 'M' + cp.join(' L'), fill: 'none', stroke: AMBER, 'stroke-width': 2.2, 'stroke-dasharray': '6 3' }, svg); }
      [-1, 1].forEach(function (s) { el('line', { x1: X(s * xt), y1: Y(En) - 6, x2: X(s * xt), y2: Y(En) + 6, stroke: RED, 'stroke-width': 2 }, svg); });
      txt(svg, X(0), B + 14, 'position', { size: fs(9), fill: c.muted });
      var inside = 0, tot = 0; for (var x4 = -8; x4 <= 8; x4 += 0.005) { var q = psi(n, x4); tot += q * q; if (Math.abs(x4) <= xt) inside += q * q; }
      out.innerHTML = 'A particle on a spring, like an atom vibrating in a molecule, has equally spaced levels <strong>E<sub>n</sub> = (n + ½)ħω</strong>. Even the lowest state keeps ½ħω of “zero-point” energy and never stops jiggling. The shaded curve is |ψ|² for n = ' + n + '; the red marks are where a classical particle with the same energy would turn back. Strangely, the quantum particle has a ' + (100 - 100 * inside / tot).toFixed(1) + '% chance of being found beyond them, in the classically forbidden region (Part 4). ' + (cls ? 'The dashed amber curve is the classical probability: a classical particle spends most time near the turning points, where it moves slowest. ' + (n === 15 ? 'At n = 15 the quantum curve already follows it on average: large quantum numbers look classical (the correspondence principle).' : 'At low n the two look nothing alike; try n = 15.') : '') +
        NOTE + 'Exact wavefunctions ψ<sub>n</sub> ∝ H<sub>n</sub>(x) e<sup>−x²/2</sup> in natural units.</span>';
    }
    act(0); act2(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the uncertainty principle
     ----------------------------------------------------------------------- */
  FIG['fig-qw3-unc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var sx = 1;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw3-un-s', label: 'Width of the wave packet in position', min: 0.3, max: 3, step: 0.05, value: sx, unit: '', onChange: function (x) { sx = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw3-un-s', 'σₓ = ' + sx.toFixed(2) + ' nm');
      var c = C(), A = newSVG(svgWrap, container, 250, 'Left: a wave packet in position with its envelope. Right: the corresponding spread of momenta. A narrower packet has a wider momentum spread'), svg = A.svg, fs = A.fs, W = A.W;
      var nar = W < 560, sp = 1 / (2 * sx), k0 = 6;
      var o1 = { L: 30, R: nar ? W - 10 : W / 2 - 10, T: 20, B: nar ? 110 : 210 }, o2 = { L: nar ? 30 : W / 2 + 20, R: W - 10, T: nar ? 140 : 20, B: nar ? 230 : 210 };
      [o1, o2].forEach(function (o) { el('line', { x1: o.L, y1: o.B, x2: o.R, y2: o.B, stroke: c.ink2 }, svg); });
      var X1 = function (x) { return (o1.L + o1.R) / 2 + (o1.R - o1.L) / 2 * x / 8; }, h1 = o1.B - o1.T - 10, p1 = [], e1 = [];
      for (var x = -8; x <= 8; x += 0.02) { var env = Math.exp(-x * x / (4 * sx * sx)); p1.push(X1(x) + ' ' + (o1.B - h1 / 2 - h1 / 2 * env * Math.cos(k0 * x))); e1.push(X1(x) + ' ' + (o1.B - h1 / 2 - h1 / 2 * env)); }
      el('path', { d: 'M' + p1.join(' L'), fill: 'none', stroke: BLUE, 'stroke-width': 1.6 }, svg);
      el('path', { d: 'M' + e1.join(' L'), fill: 'none', stroke: BLUE, 'stroke-width': 1, 'stroke-dasharray': '4 3' }, svg);
      txt(svg, (o1.L + o1.R) / 2, o1.T - 6, 'position: spread σₓ = ' + sx.toFixed(2) + ' nm', { size: fs(10), fill: BLUE, weight: 600 });
      var X2 = function (k) { return (o2.L + o2.R) / 2 + (o2.R - o2.L) / 2 * (k - k0) / 6; }, h2 = o2.B - o2.T - 10, p2 = [];
      for (var k = 0; k <= 12; k += 0.02) p2.push(X2(k) + ' ' + (o2.B - h2 * Math.exp(-(k - k0) * (k - k0) / (2 * sp * sp)) * 0.95));
      el('path', { d: 'M' + X2(0) + ' ' + o2.B + ' L' + p2.join(' L') + ' L' + X2(12) + ' ' + o2.B + ' Z', fill: RED, 'fill-opacity': 0.2, stroke: RED, 'stroke-width': 2 }, svg);
      txt(svg, (o2.L + o2.R) / 2, o2.T - 6, 'momentum: spread σₚ = ħ / (2σₓ)', { size: fs(10), fill: RED, weight: 600 });
      var dv = 1.0546e-34 / (2 * sx * 1e-9) / 9.109e-31;
      out.innerHTML = 'A wave packet confined to a region about ' + sx.toFixed(2) + ' nm wide must be built by adding waves of many different wavelengths, and so many different momenta. The narrower the packet, the wider the spread of momenta: for this smooth Gaussian shape <strong>σₓσₚ = ħ/2</strong> exactly, the minimum that Heisenberg’s uncertainty principle allows. For an electron, the spread in velocity is about ' + Math.round(dv / 1000).toLocaleString('en-GB') + ' km/s. This is not a limit of our instruments: an electron simply does not have a sharp position and a sharp momentum at the same time. It is why atoms do not collapse: squeezing an electron close to the nucleus would give it a huge momentum, and so a high energy.' +
        NOTE + 'Gaussian wave packet ψ ∝ e<sup>−x²/4σ²</sup> e<sup>ik₀x</sup>; the momentum distribution is Gaussian with σₚ = ħ/2σₓ.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qw3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The Schrödinger equation describes how…', options: ['The wavefunction changes in time', 'Planets orbit', 'Light refracts', 'Heat flows'], answer: 0, explanation: 'Schrödinger, 1926.' },
      { question: 'According to Born, |ψ|² gives…', options: ['The probability of finding the particle', 'Its charge', 'Its mass', 'Its speed'], answer: 0, explanation: 'Born’s rule.' },
      { question: 'For a particle in a box, energy scales as…', options: ['n²/L²', 'n/L', 'nL', 'L²/n²'], answer: 0, explanation: 'E = n²h²/8mL².' },
      { question: 'The lowest energy of a confined particle is…', options: ['Greater than zero', 'Exactly zero', 'Negative', 'Infinite'], answer: 0, explanation: 'Zero-point energy.' },
      { question: 'Smaller quantum dots glow…', options: ['Bluer', 'Redder', 'The same', 'Not at all'], answer: 0, explanation: 'Confinement raises the energy.' },
      { question: 'Harmonic oscillator levels are…', options: ['Equally spaced', 'Spaced as n²', 'Getting closer', 'Random'], answer: 0, explanation: 'E = (n + ½)ħω.' },
      { question: 'A quantum oscillator can be found…', options: ['Slightly beyond the classical turning points', 'Only at the centre', 'Only at the turning points', 'Nowhere'], answer: 0, explanation: 'The wavefunction leaks into forbidden regions.' },
      { question: 'Squeezing a wave packet in position…', options: ['Widens its momentum spread', 'Narrows its momentum spread', 'Does nothing to momentum', 'Stops it'], answer: 0, explanation: 'σₓσₚ ≥ ħ/2.' },
      { question: 'The uncertainty principle is a limit of…', options: ['Nature itself', 'Our instruments only', 'Classical physics', 'Computers'], answer: 0, explanation: 'Sharp position and momentum do not coexist.' },
      { question: 'Who shared the 2023 chemistry Nobel for quantum dots?', options: ['Bawendi, Brus and Ekimov', 'Bohr, Born and Heisenberg', 'Curie and Rutherford', 'Watson and Crick'], answer: 0, explanation: 'For discovering and synthesising quantum dots.' }
    ]);
  };
})();
