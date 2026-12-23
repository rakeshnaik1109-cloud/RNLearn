/* ==========================================================================
   RNLearn — The Quantum World | Entanglement in the Lab, Part 11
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
  var SER_PART = 11;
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
    { name: 'The paradox', color: '#7c3aed' },
    { name: 'Tests', color: '#0e7490' },
    { name: 'Technology', color: '#dc2626' }
  ];
  var EVENTS = [
    { year: '1935', icon: '❓', era: 0, sec: 3, title: 'The EPR paper', text: 'Einstein, Boris Podolsky and Nathan Rosen argue that quantum mechanics must be incomplete.' },
    { year: '1935', icon: '🐈', era: 0, sec: 3, title: 'Entanglement named', text: 'Schrödinger names entanglement and calls it the characteristic trait of quantum mechanics.' },
    { year: '1964', icon: '📏', era: 0, sec: 4, title: 'Bell’s theorem', text: 'John Bell shows that no local theory of hidden variables can reproduce all the predictions of quantum mechanics.' },
    { year: '1972', icon: '💡', era: 1, sec: 5, title: 'First test', text: 'Stuart Freedman and John Clauser find that entangled photons from calcium atoms violate Bell’s inequality.' },
    { year: '1982', icon: '🔀', era: 1, sec: 5, title: 'Switching settings', text: 'Alain Aspect’s team changes the measurement settings while the photons are in flight.' },
    { year: '1984', icon: '🔐', era: 2, sec: 6, title: 'BB84', text: 'Charles Bennett and Gilles Brassard propose quantum key distribution.' },
    { year: '1997', icon: '📡', era: 2, sec: 7, title: 'Teleportation', text: 'Anton Zeilinger’s group in Innsbruck teleports the polarisation state of a photon.' },
    { year: '2015', icon: '✅', era: 1, sec: 5, title: 'Loophole-free tests', text: 'Teams in Delft, Vienna and Boulder close the main loopholes at once.' },
    { year: '2017', icon: '🛰️', era: 2, sec: 8, title: 'Entanglement from space', text: 'China’s Micius satellite distributes entangled photons to stations 1200 km apart.' },
    { year: '2022', icon: '🏅', era: 1, sec: 8, title: 'Nobel Prize', text: 'Aspect, Clauser and Zeilinger share the Nobel Prize in Physics for experiments with entangled photons.' }
  ];
  FIG['fig-qw11-timeline'] = function (figEl) {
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

  function qw11dial(svg, cx, cy, r, ang, col, lab, fs, c) {
    el('circle', { cx: cx, cy: cy, r: r, fill: 'none', stroke: c.faint }, svg);
    var a = ang * Math.PI / 180; arrow(svg, cx, cy, cx + r * Math.sin(a), cy - r * Math.cos(a), col, 2.4, 7);
    txt(svg, cx, cy + r + 14, lab, { size: fs(9), fill: col, weight: 600 });
  }

  /* -----------------------------------------------------------------------
     Figure: correlations of entangled pairs
     ----------------------------------------------------------------------- */
  FIG['fig-qw11-corr'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var th = 60, seed = 3, sim = null, N = 1000;
    function run() {
      var r = rng(seed++), t = th * Math.PI / 180, qs = 0, cs = 0;
      for (var i = 0; i < N; i++) {
        if (r() < Math.pow(Math.sin(t / 2), 2)) qs++;
        var l = r() * 2 * Math.PI, A = Math.cos(l) >= 0 ? 1 : -1, B = Math.cos(l - t) >= 0 ? -1 : 1; if (A === B) cs++;
      }
      sim = [qs / N, cs / N];
    }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw11-co-t', label: 'Angle between the two detectors', min: 0, max: 180, step: 1, value: th, unit: '°', onChange: function (x) { th = x; run(); draw(); } });
    var act = buttons(container, ['Measure 1000 more pairs'], function () { run(); draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw11-co-t', th + '°');
      var c = C(), A = newSVG(svgWrap, container, 260, 'The chance that two entangled particles give the same result, against the angle between the detectors, for quantum mechanics and for a simple hidden-variable model'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var o = { L: 50, R: nar ? W - 14 : W * 0.68, T: 14, B: 214, x0: 0, x1: 180, y0: 0, y1: 1, xl: 'angle between detectors (°)', yl: 'chance of the same result', xt: [[0, '0'], [45, '45'], [90, '90'], [135, '135'], [180, '180']], yt: [[0, '0'], [0.5, '½'], [1, '1']] };
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (x) { return Math.pow(Math.sin(x * Math.PI / 360), 2); }, { stroke: PURPLE, 'stroke-width': 2.6 }, 200);
      fplot(svg, ax, o, function (x) { return x / 180; }, { stroke: AMBER, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, 50);
      el('circle', { cx: ax.X(th), cy: ax.Y(sim[0]), r: 6, fill: PURPLE }, svg); el('rect', { x: ax.X(th) - 5, y: ax.Y(sim[1]) - 5, width: 10, height: 10, fill: AMBER }, svg);
      legend(svg, [[PURPLE, 'quantum']], o.L + 10, o.T + 12, fs, c); legend(svg, [[AMBER, 'hidden arrows', '6 4']], o.L + 10, o.T + 28, fs, c);
      if (!nar) { var cx = W * 0.86; qw11dial(svg, cx, 60, 30, 0, BLUE, 'Alice', fs, c); qw11dial(svg, cx, 160, 30, th, RED, 'Bob', fs, c); el('circle', { cx: cx - 60, cy: 110, r: 6, fill: c.ink }, svg); el('line', { x1: cx - 54, y1: 106, x2: cx - 32, y2: 74, stroke: c.muted, 'stroke-dasharray': '3 3' }, svg); el('line', { x1: cx - 54, y1: 114, x2: cx - 32, y2: 146, stroke: c.muted, 'stroke-dasharray': '3 3' }, svg); }
      out.innerHTML = 'Pairs of spin-½ particles are prepared in an entangled state with opposite spins, and sent to Alice and Bob, whose detectors differ by ' + th + '°. Quantum mechanics predicts they get the same result with probability sin²(θ/2) = <strong>' + (100 * Math.pow(Math.sin(th * Math.PI / 360), 2)).toFixed(1) + '%</strong>; this run gave ' + (100 * sim[0]).toFixed(1) + '%. A simple local model, in which each pair carries a hidden arrow that fixes both results in advance, predicts ' + (100 * th / 180).toFixed(1) + '% (run: ' + (100 * sim[1]).toFixed(1) + '%). Both agree at 0°, 90° and 180°, but quantum correlations are stronger in between. Each person alone sees a random 50:50 sequence, so no message can be sent this way: the correlation appears only when the records are compared.' +
        NOTE + 'Both models simulated with a random number generator; the curves are the exact predictions.</span>';
    }
    run(); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the CHSH test
     ----------------------------------------------------------------------- */
  FIG['fig-qw11-chsh'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var a = [0, 90], b = [45, 135];
    var svgWrap = div('', container);
    var act = buttons(container, ['Best angles', 'All aligned', 'Spread evenly'], function (k) { var P = [[[0, 90], [45, 135]], [[0, 0], [0, 0]], [[0, 60], [120, 180]]][k]; a = P[0].slice(); b = P[1].slice(); ['qw11-ch-a', 'qw11-ch-a2', 'qw11-ch-b', 'qw11-ch-b2'].forEach(function (id, i) { container.querySelector('#' + id).value = i < 2 ? a[i] : b[i - 2]; }); act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw11-ch-a', label: 'Alice setting a', min: 0, max: 180, step: 1, value: a[0], unit: '°', onChange: function (x) { a[0] = x; act(-1); draw(); } });
    FIG.slider(ctr, { id: 'qw11-ch-a2', label: 'Alice setting a′', min: 0, max: 180, step: 1, value: a[1], unit: '°', onChange: function (x) { a[1] = x; act(-1); draw(); } });
    FIG.slider(ctr, { id: 'qw11-ch-b', label: 'Bob setting b', min: 0, max: 180, step: 1, value: b[0], unit: '°', onChange: function (x) { b[0] = x; act(-1); draw(); } });
    FIG.slider(ctr, { id: 'qw11-ch-b2', label: 'Bob setting b′', min: 0, max: 180, step: 1, value: b[1], unit: '°', onChange: function (x) { b[1] = x; act(-1); draw(); } });
    var out = readout(container);
    function E(x, y) { return -Math.cos((x - y) * Math.PI / 180); }
    function draw() {
      setVal(container, 'qw11-ch-a', a[0] + '°'); setVal(container, 'qw11-ch-a2', a[1] + '°'); setVal(container, 'qw11-ch-b', b[0] + '°'); setVal(container, 'qw11-ch-b2', b[1] + '°');
      var S = E(a[0], b[0]) - E(a[0], b[1]) + E(a[1], b[0]) + E(a[1], b[1]), aS = Math.abs(S);
      var c = C(), A = newSVG(svgWrap, container, 230, 'Alice’s and Bob’s two detector settings each, and a meter showing the CHSH quantity S against the local limit of 2 and the quantum limit of 2.83'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var dx = W * 0.09, r = nar ? 22 : 30;
      if (nar) { [[a[0], BLUE, 'a'], [a[1], BLUE, 'a′'], [b[0], RED, 'b'], [b[1], RED, 'b′']].forEach(function (d, i) { qw11dial(svg, W * (0.125 + 0.25 * i), 48, r, d[0], d[1], d[2], fs, c); }); txt(svg, W * 0.25, 14, 'Alice', { size: fs(10), fill: BLUE, weight: 700 }); txt(svg, W * 0.75, 14, 'Bob', { size: fs(10), fill: RED, weight: 700 }); }
      else {
      qw11dial(svg, dx, 60, r, a[0], BLUE, 'a', fs, c); qw11dial(svg, dx * 2.2, 60, r, a[1], BLUE, 'a′', fs, c);
      qw11dial(svg, dx, 160, r, b[0], RED, 'b', fs, c); qw11dial(svg, dx * 2.2, 160, r, b[1], RED, 'b′', fs, c);
      txt(svg, dx * 1.6, 18, 'Alice', { size: fs(10), fill: BLUE, weight: 700 }); txt(svg, dx * 1.6, 214, 'Bob', { size: fs(10), fill: RED, weight: 700 }); }
      var mx = nar ? 20 : W * 0.35, mw = W - mx - 20, my = nar ? 135 : 90, sc = mw / 4, bx = function (v) { return mx + v * sc; };
      el('rect', { x: mx, y: my, width: mw, height: 34, fill: c.faint, 'fill-opacity': 0.3 }, svg);
      el('rect', { x: mx, y: my, width: Math.min(aS, 4) * sc, height: 34, fill: aS > 2 ? PURPLE : TEAL, 'fill-opacity': 0.8 }, svg);
      [[2, 'local limit 2', AMBER], [2 * Math.SQRT2, 'quantum limit 2.83', PURPLE]].forEach(function (l, i) { el('line', { x1: bx(l[0]), y1: my - 10, x2: bx(l[0]), y2: my + 44, stroke: l[2], 'stroke-width': 2, 'stroke-dasharray': '4 3' }, svg); txt(svg, bx(l[0]), i ? my + 58 : my - 14, l[1], { size: fs(9), fill: l[2], weight: 600 }); });
      [0, 1, 2, 3, 4].forEach(function (v) { txt(svg, bx(v), my + 76, '' + v, { size: fs(9), fill: c.muted }); });
      txt(svg, mx + mw / 2, nar ? 112 : 30, '|S| = ' + aS.toFixed(3), { size: fs(18), fill: aS > 2 ? PURPLE : c.ink, weight: 700 });
      out.innerHTML = 'Alice measures her particle along a or a′, Bob along b or b′, each choosing at random. They then combine their four correlations into S = E(a,b) − E(a,b′) + E(a′,b) + E(a′,b′). Clauser, Horne, Shimony and Holt proved that <em>any</em> local theory, in which results are fixed in advance and nothing travels faster than light, gives |S| ≤ 2. Quantum mechanics predicts here <strong>|S| = ' + aS.toFixed(3) + '</strong>' + (aS > 2.001 ? ', which <strong>violates</strong> the bound.' : ', within the local bound.') + ' The largest possible quantum value is 2√2 ≈ 2.83, reached at 0°, 90°, 45° and 135°. Experiments consistently find values above 2.' +
        NOTE + 'Ideal predictions for the spin singlet, E = −cos(θ<sub>A</sub> − θ<sub>B</sub>).</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: quantum key distribution (BB84)
     ----------------------------------------------------------------------- */
  FIG['fig-qw11-bb84'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var eve = 0, seed = 5, rows = null, M = 16;
    function gen() {
      var r = rng(seed++); rows = [];
      for (var i = 0; i < M; i++) {
        var bit = r() < 0.5 ? 0 : 1, ab = r() < 0.5 ? 0 : 1, bb = r() < 0.5 ? 0 : 1, sb = bit, sbas = ab;
        if (eve) { var eb = r() < 0.5 ? 0 : 1, er = eb === sbas ? sb : (r() < 0.5 ? 0 : 1); sb = er; sbas = eb; }
        var res = bb === sbas ? sb : (r() < 0.5 ? 0 : 1);
        rows.push([bit, ab, bb, res]);
      }
    }
    function stats() { var r = rng(999 + eve), kept = 0, err = 0; for (var i = 0; i < 20000; i++) { var bit = r() < 0.5 ? 0 : 1, ab = r() < 0.5 ? 0 : 1, bb = r() < 0.5 ? 0 : 1, sb = bit, sbas = ab; if (eve) { var eb = r() < 0.5 ? 0 : 1; sb = eb === sbas ? sb : (r() < 0.5 ? 0 : 1); sbas = eb; } var res = bb === sbas ? sb : (r() < 0.5 ? 0 : 1); if (ab === bb) { kept++; if (res !== bit) err++; } } return err / kept; }
    var svgWrap = div('', container);
    var act = buttons(container, ['No eavesdropper', 'Eve intercepts every photon'], function (k) { eve = k; act(k); gen(); draw(); });
    var act2 = buttons(container, ['Send 16 new photons'], function () { gen(); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), nar = (svgWrap.clientWidth || container.clientWidth || 700) < 560, per = nar ? 8 : 16, blocks = M / per, rh = 22, H = blocks * (rh * 5 + 30) + 10;
      var A = newSVG(svgWrap, container, H, 'A table of photons: Alice’s bit and basis, Bob’s basis and result, and which bits are kept and whether they agree'), svg = A.svg, fs = A.fs, W = A.W;
      var lw = nar ? 70 : 110, cw = (W - lw - 10) / per, labs = ['Alice bit', 'Alice basis', 'Bob basis', 'Bob result', 'kept?'];
      var kept = 0, errs = 0;
      for (var bl = 0; bl < blocks; bl++) {
        var y0 = 10 + bl * (rh * 5 + 30);
        labs.forEach(function (l, j) { txt(svg, 4, y0 + j * rh + 15, l, { size: fs(9), fill: c.ink2, anchor: 'start' }); });
        for (var i = 0; i < per; i++) {
          var q = rows[bl * per + i], x = lw + i * cw + cw / 2, same = q[1] === q[2], ok = q[3] === q[0];
          if (same) { kept++; if (!ok) errs++; el('rect', { x: lw + i * cw + 1, y: y0, width: cw - 2, height: rh * 5, fill: ok ? GREEN : RED, 'fill-opacity': 0.12 }, svg); }
          txt(svg, x, y0 + 15, '' + q[0], { size: fs(10), fill: c.ink, weight: 600 });
          txt(svg, x, y0 + rh + 15, q[1] ? '×' : '+', { size: fs(12), fill: BLUE, weight: 700 });
          txt(svg, x, y0 + 2 * rh + 15, q[2] ? '×' : '+', { size: fs(12), fill: RED, weight: 700 });
          txt(svg, x, y0 + 3 * rh + 15, '' + q[3], { size: fs(10), fill: c.ink, weight: 600 });
          txt(svg, x, y0 + 4 * rh + 15, same ? (ok ? '✓' : '✗') : '–', { size: fs(10), fill: same ? (ok ? GREEN : RED) : c.muted, weight: 700 });
        }
      }
      var q = stats();
      out.innerHTML = 'Alice sends single photons, each encoding a random bit in a randomly chosen basis: “+” (vertical or horizontal polarisation) or “×” (diagonal). Bob measures each in a random basis. Afterwards they announce publicly only their bases, never the bits, and keep the cases where the bases matched (shaded): here ' + kept + ' of 16, with ' + errs + ' disagreeing. ' + (eve ? 'Eve measured each photon in her own random basis and resent it. Half the time she chose wrongly and disturbed the photon, so about <strong>25%</strong> of the kept bits disagree (' + (100 * q).toFixed(1) + '% over 20,000 photons). Alice and Bob compare a sample, see the errors and discard the key.' : 'Without an eavesdropper the kept bits agree perfectly (' + (100 * q).toFixed(1) + '% errors over 20,000 photons), and they form a shared secret key.') + ' Security rests on quantum physics: an unknown quantum state cannot be measured without disturbance or copied.' +
        NOTE + 'Ideal BB84 with perfect equipment and an intercept-and-resend attack.</span>';
    }
    act(0); act2(-1); gen(); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: quantum teleportation step by step
     ----------------------------------------------------------------------- */
  FIG['fig-qw11-tele'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var s = 0;
    var ST = [
      ['Share a pair', 'Alice and Bob each hold one particle of an entangled pair (B and C), shared in advance. Alice is also given particle A in an unknown state ψ that she wants to send. She cannot simply measure it: that would give only one bit and destroy the rest.'],
      ['Joint measurement', 'Alice makes a joint “Bell measurement” on A and her half of the pair, B, asking only how they are related, not what each is. This entangles A with B and destroys ψ at Alice’s end. It has four equally likely outcomes, which she records as two classical bits.'],
      ['Phone call', 'Alice sends her two bits to Bob by ordinary means, at or below the speed of light. Until they arrive, Bob’s particle C is in one of four states, and on its own looks completely random: nothing has yet been sent faster than light.'],
      ['Bob’s correction', 'Depending on the two bits, Bob applies one of four simple operations (do nothing, or flip or rotate C). Now C is in exactly the state ψ that A had. The state, not the matter, has been transferred, and the original is gone, as the no-cloning theorem requires.']
    ];
    var svgWrap = div('', container);
    var act = buttons(container, ST.map(function (q, i) { return (i + 1) + '. ' + q[0]; }), function (k) { s = k; act(k); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 220, 'Teleportation step ' + (s + 1) + ': ' + ST[s][0]), svg = A.svg, fs = A.fs, W = A.W;
      var xa = W * 0.22, xb = W * 0.78, y = 110;
      el('rect', { x: xa - W * 0.17, y: 30, width: W * 0.34, height: 150, rx: 10, fill: BLUE, 'fill-opacity': 0.06, stroke: BLUE }, svg); txt(svg, xa, 22, 'Alice', { size: fs(11), fill: BLUE, weight: 700 });
      el('rect', { x: xb - W * 0.17, y: 30, width: W * 0.34, height: 150, rx: 10, fill: RED, 'fill-opacity': 0.06, stroke: RED }, svg); txt(svg, xb, 22, 'Bob', { size: fs(11), fill: RED, weight: 700 });
      var pA = [xa - W * 0.08, y], pB = [xa + W * 0.08, y], pC = [xb, y];
      if (s <= 1) el('path', { d: 'M' + pB[0] + ' ' + pB[1] + ' Q' + (W / 2) + ' ' + (y + 70) + ' ' + pC[0] + ' ' + pC[1], fill: 'none', stroke: PURPLE, 'stroke-width': 2.5, 'stroke-dasharray': s === 1 ? '6 4' : '' }, svg);
      if (s === 0) txt(svg, W / 2, y + 48, 'entangled', { size: fs(9), fill: PURPLE });
      if (s >= 1) el('ellipse', { cx: xa, cy: y, rx: W * 0.12, ry: 26, fill: 'none', stroke: AMBER, 'stroke-width': 2.5 }, svg);
      if (s >= 2) { var x1 = xa + W * 0.17, x2 = xb - W * 0.17; arrow(svg, x1, 60, x2, 60, s === 2 ? AMBER : c.muted, 2.2, 8); txt(svg, (x1 + x2) / 2, 52, '2 bits: “10”', { size: fs(10), fill: s === 2 ? AMBER : c.muted, weight: 600 }); }
      function q(p, lab, col, st) { el('circle', { cx: p[0], cy: p[1], r: 16, fill: col, 'fill-opacity': 0.85, stroke: c.ink2 }, svg); txt(svg, p[0], p[1] + 4, lab, { size: fs(11), fill: '#fff', weight: 700 }); txt(svg, p[0], p[1] + 34, st, { size: fs(9), fill: c.ink2 }); }
      var nar = W < 560;
      q(pA, 'A', s >= 1 ? c.muted : GREEN, s === 0 ? (nar ? 'ψ' : 'ψ (unknown)') : (nar ? '' : 'measured'));
      q(pB, 'B', s >= 1 ? c.muted : PURPLE, s === 0 || nar ? '' : 'measured');
      if (nar && s >= 1) txt(svg, xa, y + 44, 'measured', { size: fs(9), fill: c.ink2 });
      q(pC, 'C', s === 3 ? GREEN : PURPLE, s === 3 ? 'ψ' : s === 0 ? '' : 'one of 4 states');
      out.innerHTML = '<strong>Step ' + (s + 1) + ': ' + ST[s][0] + '.</strong> ' + ST[s][1] + (s === 3 ? ' Proposed by Bennett and colleagues in 1993 and first done with photons in 1997, teleportation is now a basic tool for linking quantum computers and building quantum networks.' : '');
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qw11'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The EPR paper argued that quantum mechanics is…', options: ['Incomplete', 'Wrong in all predictions', 'Classical', 'Unnecessary'], answer: 0, explanation: 'Einstein, Podolsky and Rosen, 1935.' },
      { question: 'Who named entanglement?', options: ['Schrödinger', 'Newton', 'Maxwell', 'Bohr'], answer: 0, explanation: '1935.' },
      { question: 'Bell’s theorem shows that…', options: ['No local hidden-variable theory matches quantum mechanics', 'Quantum mechanics is wrong', 'Signals travel faster than light', 'Particles have fixed values'], answer: 0, explanation: '1964.' },
      { question: 'Local theories obey…', options: ['|S| ≤ 2', '|S| ≤ 4', '|S| = 0', '|S| ≥ 3'], answer: 0, explanation: 'The CHSH inequality.' },
      { question: 'The maximum quantum value of |S| is…', options: ['2√2 ≈ 2.83', '2', '4', '1'], answer: 0, explanation: 'Tsirelson’s bound.' },
      { question: 'Can entanglement send messages faster than light?', options: ['No', 'Yes', 'Only for photons', 'Only in space'], answer: 0, explanation: 'Each side sees random results.' },
      { question: 'In BB84, an eavesdropper is revealed by…', options: ['Errors in the kept bits', 'A loud noise', 'Missing photons only', 'Nothing'], answer: 0, explanation: 'About 25% errors for intercept-resend.' },
      { question: 'Teleportation transfers…', options: ['A quantum state', 'Matter', 'Energy faster than light', 'Classical bits only'], answer: 0, explanation: 'Using entanglement plus two classical bits.' },
      { question: 'The no-cloning theorem says…', options: ['An unknown quantum state cannot be copied', 'Atoms cannot be copied', 'Photons cannot exist', 'Spins cannot flip'], answer: 0, explanation: 'Wootters and Zurek, 1982.' },
      { question: 'Loophole-free Bell tests were first done in…', options: ['2015', '1935', '1964', '1982'], answer: 0, explanation: 'Delft, Vienna and Boulder.' }
    ]);
  };
})();
