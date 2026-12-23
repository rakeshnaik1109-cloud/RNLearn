/* ==========================================================================
   RNLearn — The Quantum World | Molecules and the Chemical Bond, Part 8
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
  var SER_PART = 8;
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
    { name: 'Before quantum mechanics', color: '#b45309' },
    { name: 'The quantum bond', color: '#7c3aed' },
    { name: 'Chemistry by computer', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1861', icon: '🌡️', era: 0, sec: 6, title: 'Tyndall’s gases', text: 'John Tyndall measures how strongly water vapour and carbon dioxide absorb heat radiation, while oxygen and nitrogen barely do.' },
    { year: '1916', icon: '⚫', era: 0, sec: 3, title: 'Lewis’s shared pairs', text: 'Gilbert Lewis proposes that a chemical bond is a pair of electrons shared between two atoms.' },
    { year: '1927', icon: '🔗', era: 1, sec: 3, title: 'Heitler and London', text: 'Walter Heitler and Fritz London calculate the bond in the hydrogen molecule with the new quantum mechanics.' },
    { year: '1929', icon: '➕', era: 1, sec: 4, title: 'Orbitals from atoms', text: 'John Lennard-Jones builds molecular orbitals by adding and subtracting atomic orbitals.' },
    { year: '1931', icon: '🔺', era: 1, sec: 5, title: 'Hybrid orbitals', text: 'Linus Pauling explains the tetrahedral shape of carbon’s bonds with hybrid orbitals.' },
    { year: '1949', icon: '🎨', era: 1, sec: 7, title: 'Dyes as boxes', text: 'Hans Kuhn explains the colours of dyes by treating their electrons as particles in a box.' },
    { year: '1957', icon: '📐', era: 1, sec: 5, title: 'Electron pairs repel', text: 'Ronald Gillespie and Ronald Nyholm predict molecular shapes from the repulsion of electron pairs.' },
    { year: '1965', icon: '💻', era: 2, sec: 8, title: 'Density functional theory', text: 'Walter Kohn and Lu Jeu Sham give practical equations for computing molecules from their electron density.' },
    { year: '1998', icon: '🏅', era: 2, sec: 8, title: 'Nobel for computation', text: 'Walter Kohn and John Pople share the Nobel Prize in Chemistry for computational quantum chemistry.' }
  ];
  FIG['fig-qw8-timeline'] = function (figEl) {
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
     Figure: the hydrogen molecule bond
     ----------------------------------------------------------------------- */
  FIG['fig-qw8-h2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var R = 0.074, De = 4.75, re = 0.0741, a = 19.4, a0 = 0.0529;
    function Eb(r) { var x = Math.exp(-a * (r - re)); return De * (1 - x) * (1 - x) - De; }
    function Ea(r) { var x = Math.exp(-a * (r - re)); return De / 2 * (x * x + 2 * x); }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw8-h2-r', label: 'Distance between the protons', min: 0.03, max: 0.3, step: 0.002, value: R, unit: ' nm', onChange: function (x) { R = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw8-h2-r', R.toFixed(3) + ' nm');
      var c = C(), nar = (svgWrap.clientWidth || container.clientWidth || 700) < 560, H = nar ? 440 : 260;
      var A = newSVG(svgWrap, container, H, 'Energy of two hydrogen atoms against their separation for the bonding and antibonding states, and the electron density along the axis for each'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: nar ? W - 14 : W * 0.5 - 10, T: 14, B: 210, x0: 0, x1: 0.3, y0: -5.5, y1: 6, xl: 'separation (nm)', yl: 'energy (eV)', xt: [[0, '0'], [0.1, '0.1'], [0.2, '0.2'], [0.3, '0.3']], yt: [[-4, '−4'], [0, '0'], [4, '4']] };
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      fplot(cl, ax, o, Eb, { stroke: BLUE, 'stroke-width': 2.4 }, 300); fplot(cl, ax, o, Ea, { stroke: RED, 'stroke-width': 2.4 }, 300);
      el('circle', { cx: ax.X(R), cy: ax.Y(Eb(R)), r: 6, fill: BLUE }, svg); if (Ea(R) < 6) el('circle', { cx: ax.X(R), cy: ax.Y(Ea(R)), r: 6, fill: RED }, svg);
      txt(svg, ax.X(0.2), ax.Y(-0.9), 'bonding', { size: fs(10), fill: BLUE, weight: 600 }); txt(svg, ax.X(0.08), ax.Y(4.6), 'antibonding', { size: fs(10), fill: RED, weight: 600, anchor: 'start' });
      var p = nar ? { L: 20, R: W - 20, T: 260, B: 420 } : { L: W * 0.55, R: W - 14, T: 20, B: 210 }, xm = 0.3, mid = (p.L + p.R) / 2, sx = (p.R - p.L) / (2 * xm);
      function psi(x, s) { return Math.exp(-Math.abs(x - R / 2) / a0) + s * Math.exp(-Math.abs(x + R / 2) / a0); }
      var norm = Math.pow(psi(R / 2, 1), 2), hb = (p.B - p.T) / 2 - 12;
      [[1, BLUE, p.T + hb + 4], [-1, RED, p.B]].forEach(function (q) {
        var d = 'M'; for (var i = 0; i <= 300; i++) { var x = -xm + 2 * xm * i / 300, v = Math.pow(psi(x, q[0]), 2) / norm; d += (i ? ' L' : '') + (mid + x * sx).toFixed(1) + ' ' + (q[2] - v * (hb - 8)).toFixed(1); }
        el('path', { d: d + ' L' + (mid + xm * sx) + ' ' + q[2] + ' L' + (mid - xm * sx) + ' ' + q[2] + ' Z', fill: q[1], 'fill-opacity': 0.25, stroke: q[1], 'stroke-width': 2 }, svg);
        el('line', { x1: p.L, y1: q[2], x2: p.R, y2: q[2], stroke: c.faint }, svg);
        [-1, 1].forEach(function (s) { el('circle', { cx: mid + s * R / 2 * sx, cy: q[2], r: 4, fill: c.ink }, svg); });
        txt(svg, p.L, q[2] - hb + 6, q[0] > 0 ? 'bonding: ψ(A) + ψ(B)' : 'antibonding: ψ(A) − ψ(B)', { size: fs(9), fill: q[1], anchor: 'start', weight: 600 });
      });
      var eb = Eb(R);
      out.innerHTML = 'At a separation of ' + R.toFixed(3) + ' nm the bonding state has energy <strong>' + eb.toFixed(2) + ' eV</strong> relative to two separate atoms, and the antibonding state ' + (Ea(R) > 0 ? '+' : '') + Ea(R).toFixed(2) + ' eV. ' + (Math.abs(R - re) < 0.006 ? 'This is the bond length, 0.074 nm, where the bonding energy is lowest: breaking the bond takes about 4.5 eV. ' : R < re ? 'Pushed closer, the protons repel each other strongly. ' : 'Pulled apart, the atoms gradually stop sharing. ') + 'Adding the two atomic wavefunctions piles up electron density between the protons, where it is attracted by both; subtracting them leaves a node in the middle and pushes the atoms apart. With both electrons, spins paired, in the bonding orbital, H₂ is stable. This sharing has no classical explanation: it is a wave interference effect.' +
        NOTE + 'Bonding curve: Morse fit to H₂ (D<sub>e</sub> = 4.75 eV); antibonding curve schematic. Densities from simple 1s orbitals along the axis.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: molecular shapes
     ----------------------------------------------------------------------- */
  FIG['fig-qw8-shape'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var t = 1 / Math.sqrt(3), TET = [[t, t, t], [t, -t, -t], [-t, t, -t], [-t, -t, t]];
    function bent(ang) { var h = ang * Math.PI / 360; return [[Math.sin(h), -Math.cos(h), 0], [-Math.sin(h), -Math.cos(h), 0]]; }
    function pyr(ang) { var th = Math.acos(Math.sqrt((1 + 2 * Math.cos(ang * Math.PI / 180)) / 3)); var r = []; for (var k = 0; k < 3; k++) { var p = 2 * Math.PI * k / 3; r.push([Math.sin(th) * Math.cos(p), -Math.cos(th), Math.sin(th) * Math.sin(p)]); } return r; }
    var MOL = [
      { n: 'Methane CH₄', c: 'C', o: 'H', b: TET.map(function (v) { return [v[1], -v[2] * 0 + v[0] * 0 + v[2], v[0]]; }), lp: [], ang: 109.5, txt: 'Four bonding pairs around carbon spread as far apart as possible: a tetrahedron, with every angle 109.5°. Pauling explained this by mixing carbon’s 2s and three 2p orbitals into four equivalent <strong>sp³ hybrid orbitals</strong>.' },
      { n: 'Ammonia NH₃', c: 'N', o: 'H', b: pyr(107.8), lp: [[0, 1, 0]], ang: 107.8, txt: 'Three bonds and one lone pair. The lone pair, held only by nitrogen, spreads wider and squeezes the bonds closer: 107.8°, a trigonal pyramid.' },
      { n: 'Water H₂O', c: 'O', o: 'H', b: bent(104.5), lp: [[0, 0.55, 0.8], [0, 0.55, -0.8]], ang: 104.5, txt: 'Two bonds and two lone pairs squeeze the angle further to 104.5°. That bend makes water a polar molecule, the origin of its high boiling point, surface tension and power as a solvent.' },
      { n: 'Boron trifluoride BF₃', c: 'B', o: 'F', b: [[0, -1, 0], [0.866, 0.5, 0], [-0.866, 0.5, 0]], lp: [], ang: 120, txt: 'Boron has only three pairs around it, which spread out in a flat triangle at 120° (sp² hybrids).' },
      { n: 'Carbon dioxide CO₂', c: 'C', o: 'O', b: [[1, 0, 0], [-1, 0, 0]], lp: [], ang: 180, txt: 'Two double bonds point in opposite directions: a straight line at 180°. Although each C=O bond is polar, they cancel, so CO₂ has no permanent dipole; its bending vibration, however, does create one (section 6).' }
    ], k = 0, rot = 30;
    var svgWrap = div('', container);
    var act = buttons(container, MOL.map(function (m) { return m.n.split(' ')[0]; }), function (i) { k = i; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw8-sh-r', label: 'Turn the molecule', min: 0, max: 360, step: 2, value: rot, unit: '°', onChange: function (x) { rot = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw8-sh-r', rot + '°');
      var m = MOL[k], c = C(), A = newSVG(svgWrap, container, 260, m.n + ': a ball-and-stick model with lone pairs shown as lobes, and the bond angle marked'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = W / 2, cy = 135, L = 85, ca = Math.cos(rot * Math.PI / 180), sa = Math.sin(rot * Math.PI / 180), tl = 0.3;
      function pr(v) { var x = v[0] * ca + v[2] * sa, z = -v[0] * sa + v[2] * ca, y = v[1] * Math.cos(tl) - z * Math.sin(tl), z2 = v[1] * Math.sin(tl) + z * Math.cos(tl); var s = 1 + 0.18 * z2; return [cx + x * L * s, cy + y * L * s, z2]; }
      var items = [];
      m.lp.forEach(function (v) { var n = Math.hypot(v[0], v[1], v[2]), u = [v[0] / n, v[1] / n, v[2] / n], P = pr([u[0] * 0.7, u[1] * 0.7, u[2] * 0.7]); items.push({ z: P[2], f: function () { el('ellipse', { cx: (cx + P[0]) / 2 + (P[0] - cx) * 0.25, cy: (cy + P[1]) / 2 + (P[1] - cy) * 0.25, rx: 26, ry: 14, transform: 'rotate(' + (Math.atan2(P[1] - cy, P[0] - cx) * 180 / Math.PI) + ' ' + ((cx + P[0]) / 2 + (P[0] - cx) * 0.25) + ' ' + ((cy + P[1]) / 2 + (P[1] - cy) * 0.25) + ')', fill: PURPLE, 'fill-opacity': 0.25, stroke: PURPLE, 'stroke-dasharray': '3 3' }, svg); } }); });
      var P2 = m.b.map(pr);
      P2.forEach(function (P, i) { items.push({ z: P[2], f: function () { el('line', { x1: cx, y1: cy, x2: P[0], y2: P[1], stroke: c.ink2, 'stroke-width': 5 }, svg); el('circle', { cx: P[0], cy: P[1], r: 14 * (1 + 0.15 * P[2]), fill: m.o === 'H' ? '#e5e7eb' : m.o === 'O' ? RED : GREEN, stroke: c.ink2 }, svg); txt(svg, P[0], P[1] + 4, m.o, { size: fs(10), fill: m.o === 'H' ? '#111' : '#fff', weight: 700 }); } }); });
      items.push({ z: 0, f: function () { el('circle', { cx: cx, cy: cy, r: 20, fill: m.c === 'C' ? '#374151' : m.c === 'N' ? BLUE : m.c === 'O' ? RED : AMBER, stroke: c.ink }, svg); txt(svg, cx, cy + 5, m.c, { size: fs(12), fill: '#fff', weight: 700 }); } });
      items.sort(function (x, y) { return x.z - y.z; }).forEach(function (it) { it.f(); });
      txt(svg, W - 14, 28, m.ang + '°', { size: fs(24), fill: PURPLE, anchor: 'end', weight: 700 }); txt(svg, W - 14, 46, 'bond angle', { size: fs(9), fill: c.muted, anchor: 'end' });
      out.innerHTML = '<strong>' + m.n + ':</strong> ' + m.txt + ' The rule of thumb, that electron pairs around a central atom repel and spread out as far as possible, was set out by Gillespie and Nyholm in 1957.' +
        NOTE + 'Measured bond angles. Purple lobes mark lone pairs; nearer atoms are drawn slightly larger.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: molecular vibrations and the greenhouse effect
     ----------------------------------------------------------------------- */
  FIG['fig-qw8-vib'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MOL = [
      ['N₂', 2331, false, 'Nitrogen’s stretch changes no electric dipole: two identical atoms stay symmetric. It cannot absorb infrared light, so 78% of the air is transparent to Earth’s heat.'],
      ['O₂', 1556, false, 'The same for oxygen: a symmetric molecule with no dipole to shake. Oxygen and nitrogen are not greenhouse gases.'],
      ['CO₂', 667, true, 'Carbon dioxide’s bending vibration makes the molecule momentarily bent and polar, so it absorbs strongly at 15 µm, near the peak of Earth’s heat radiation. This is the absorption Tyndall measured.'],
      ['H₂O', 1595, true, 'Water vapour’s bending mode absorbs near 6.3 µm, and its rotations absorb at longer wavelengths; it is the largest natural greenhouse gas.'],
      ['CH₄', 1306, true, 'Methane’s bending vibrations absorb near 7.7 µm, in a part of the spectrum where the air is otherwise fairly clear, which makes each molecule potent.'],
      ['CO', 2143, true, 'Carbon monoxide’s stretch absorbs at 4.7 µm. Being polar, it is infrared active, but at short wavelengths where Earth emits little.']
    ], k = 2;
    var svgWrap = div('', container);
    var act = buttons(container, MOL.map(function (m) { return m[0]; }), function (i) { k = i; act(i); draw(); });
    var out = readout(container);
    function planck(lum) { var l = lum * 1e-6, T = 288; return 1 / (Math.pow(l, 5) * (Math.exp(0.014388 / (l * T)) - 1)); }
    var pmax = planck(10.06);
    function draw() {
      var m = MOL[k], lam = 1e4 / m[1], c = C(), A = newSVG(svgWrap, container, 260, 'The spectrum of heat radiated by Earth at 288 K against wavelength, with the vibration wavelength of the chosen molecule marked'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 20, B: 220, x0: 2, x1: 30, y0: 0, y1: 1.15, xl: 'wavelength (µm)', yl: 'Earth’s emission', xt: [[5, '5'], [10, '10'], [15, '15'], [20, '20'], [25, '25'], [30, '30']], yt: [[0, '0'], [1, 'peak']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      var d = 'M' + ax.X(2) + ' ' + ax.Y(0); for (var i = 0; i <= 200; i++) { var l = 2 + 28 * i / 200; d += ' L' + ax.X(l).toFixed(1) + ' ' + ax.Y(planck(l) / pmax).toFixed(1); } d += ' L' + ax.X(30) + ' ' + ax.Y(0) + ' Z';
      el('path', { d: d, fill: AMBER, 'fill-opacity': 0.2, stroke: AMBER, 'stroke-width': 2 }, svg);
      var col = m[2] ? RED : c.muted;
      el('rect', { x: ax.X(lam) - 5, y: o.T, width: 10, height: o.B - o.T, fill: col, 'fill-opacity': m[2] ? 0.35 : 0.12 }, svg);
      el('line', { x1: ax.X(lam), y1: o.T, x2: ax.X(lam), y2: o.B, stroke: col, 'stroke-width': 2, 'stroke-dasharray': m[2] ? '' : '5 4' }, svg);
      txt(svg, ax.X(lam) + (lam > 20 ? -8 : 8), o.T + 14, m[0] + (m[2] ? ' absorbs' : ' transparent'), { size: fs(10), fill: col, anchor: lam > 20 ? 'end' : 'start', weight: 700 });
      out.innerHTML = '<strong>' + m[0] + '</strong> vibrates at ' + m[1] + ' cm⁻¹, a wavelength of <strong>' + lam.toFixed(1) + ' µm</strong> in the infrared. ' + m[3] + ' Vibrations, like everything in molecules, are quantised: a molecule can only absorb a photon whose energy matches a step up its vibrational ladder, and only if the vibration shakes its electric charge distribution.' +
        NOTE + 'Fundamental vibration wavenumbers (for CO₂, H₂O and CH₄ the main bending modes). The shaded curve is black-body emission at 288 K, peaking near 10 µm.</span>';
    }
    act(2); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: colour from a quantum box
     ----------------------------------------------------------------------- */
  FIG['fig-qw8-dye'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 8;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw8-dy-n', label: 'Electrons in the chain', min: 4, max: 14, step: 2, value: N, unit: '', onChange: function (x) { N = x; draw(); } });
    var out = readout(container);
    function draw() {
      var L = N * 0.14e-9, lam = 8 * 9.109e-31 * 2.998e8 * L * L / (6.626e-34 * (N + 1)) * 1e9;
      setVal(container, 'qw8-dy-n', N + ' (box ' + (L * 1e9).toFixed(2) + ' nm)');
      var c = C(), A = newSVG(svgWrap, container, 260, 'Energy levels of electrons in a box the length of a dye molecule’s chain, filled two per level, with the jump from the highest filled to the lowest empty level'), svg = A.svg, fs = A.fs, W = A.W;
      var nar = W < 560, bx = nar ? 50 : W * 0.15, bw = nar ? W * 0.45 : W * 0.35, T = 20, B = 230, nmax = N / 2 + 2, Emax = nmax * nmax, Y = function (n) { return B - (B - T) * n * n / Emax; };
      el('line', { x1: bx, y1: T, x2: bx, y2: B, stroke: c.ink, 'stroke-width': 3 }, svg); el('line', { x1: bx + bw, y1: T, x2: bx + bw, y2: B, stroke: c.ink, 'stroke-width': 3 }, svg);
      for (var n = 1; n <= nmax; n++) {
        var y = Y(n), filled = n <= N / 2;
        el('line', { x1: bx + 6, y1: y, x2: bx + bw - 6, y2: y, stroke: filled ? BLUE : c.muted, 'stroke-width': filled ? 2.2 : 1.4, 'stroke-dasharray': filled ? '' : '4 3' }, svg);
        if (filled) { arrow(svg, bx + bw / 2 - 6, y + 6, bx + bw / 2 - 6, y - 6, c.ink, 1.5, 4); arrow(svg, bx + bw / 2 + 6, y - 6, bx + bw / 2 + 6, y + 6, c.ink, 1.5, 4); }
        if (n >= N / 2 - 1) txt(svg, bx - 6, y + 4, 'n=' + n, { size: fs(9), fill: c.muted, anchor: 'end' });
      }
      var col = lam >= 380 && lam <= 750 ? wlCol(lam) : '#9ca3af';
      arrow(svg, bx + bw * 0.8, Y(N / 2), bx + bw * 0.8, Y(N / 2 + 1), col === '#9ca3af' ? AMBER : col, 3, 8);
      var sx = nar ? bx + bw + 20 : W * 0.62, sw = nar ? W - sx - 10 : W * 0.3;
      el('rect', { x: sx, y: 50, width: sw, height: 50, rx: 6, fill: col, stroke: c.ink2 }, svg); txt(svg, sx + sw / 2, 42, 'absorbs', { size: fs(10), fill: c.ink2 });
      var comp = { 'violet': 'yellow-green', 'blue': 'yellow-orange', 'cyan': 'red', 'green': 'purple-red', 'yellow': 'blue', 'orange': 'blue-green', 'red': 'green-blue' };
      var cname = lam < 380 ? 'ultraviolet' : lam < 450 ? 'violet' : lam < 490 ? 'blue' : lam < 520 ? 'cyan' : lam < 565 ? 'green' : lam < 590 ? 'yellow' : lam < 625 ? 'orange' : lam <= 750 ? 'red' : 'infrared';
      txt(svg, sx + sw / 2, 130, Math.round(lam) + ' nm', { size: fs(18), fill: c.ink, weight: 700 }); txt(svg, sx + sw / 2, 150, cname, { size: fs(10), fill: c.muted });
      if (comp[cname]) { txt(svg, sx + sw / 2, 180, 'looks', { size: fs(10), fill: c.ink2 }); txt(svg, sx + sw / 2, 200, comp[cname], { size: fs(12), fill: c.ink, weight: 700 }); }
      out.innerHTML = 'In a dye molecule, ' + N + ' electrons roam freely along a chain of alternating bonds about ' + (L * 1e9).toFixed(2) + ' nm long. Treating the chain as a box (Part 3), the electrons fill the levels two at a time; the lowest-energy light they can absorb lifts one from level ' + (N / 2) + ' to level ' + (N / 2 + 1) + ', at about <strong>' + Math.round(lam) + ' nm</strong> (' + cname + '). ' + (comp[cname] ? 'The dye absorbs that colour and so looks ' + comp[cname] + '. ' : lam < 380 ? 'The molecule is colourless to us. ' : 'The absorption is beyond red. ') + 'Longer chains make a bigger box, closer levels and longer absorbed wavelengths. This is why carrots, tomatoes and the light-sensing retinal in your eye, with long chains of alternating bonds, are coloured.' +
        NOTE + 'Kuhn’s free-electron model, λ = 8mcL²/[h(N + 1)], with L ≈ N × 0.14 nm; a rough guide to cyanine dyes.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qw8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A covalent bond is…', options: ['A shared pair of electrons', 'A magnetic attraction', 'A gravitational pull', 'A transfer of protons'], answer: 0, explanation: 'Lewis, 1916.' },
      { question: 'In a bonding orbital, electron density is…', options: ['Increased between the nuclei', 'Zero between the nuclei', 'Only on one atom', 'Outside the molecule'], answer: 0, explanation: 'Constructive interference.' },
      { question: 'The H₂ bond length is about…', options: ['0.074 nm', '7.4 nm', '0.74 mm', '74 nm'], answer: 0, explanation: '74 picometres.' },
      { question: 'Methane’s bond angle is…', options: ['109.5°', '90°', '120°', '180°'], answer: 0, explanation: 'Tetrahedral.' },
      { question: 'Water is bent because of…', options: ['Two lone pairs on oxygen', 'Hydrogen’s mass', 'Gravity', 'Its colour'], answer: 0, explanation: 'Electron-pair repulsion.' },
      { question: 'CO₂ is…', options: ['Linear', 'Bent', 'Tetrahedral', 'Pyramidal'], answer: 0, explanation: '180°.' },
      { question: 'Nitrogen is not a greenhouse gas because…', options: ['Its vibration has no dipole change', 'It is too light', 'It is rare', 'It is a liquid'], answer: 0, explanation: 'Symmetric molecule.' },
      { question: 'CO₂ absorbs strongly near…', options: ['15 µm', '0.5 µm', '1 mm', '15 nm'], answer: 0, explanation: 'Bending mode, 667 cm⁻¹.' },
      { question: 'Longer conjugated chains absorb…', options: ['Longer wavelengths', 'Shorter wavelengths', 'No light', 'Only X-rays'], answer: 0, explanation: 'Bigger box, closer levels.' },
      { question: 'Density functional theory is used to…', options: ['Compute molecules and materials', 'Measure stars', 'Build lasers', 'Count photons'], answer: 0, explanation: 'Kohn and Sham, 1965.' }
    ]);
  };
})();
