/* ==========================================================================
   RNLearn — The Quantum World | Spin and Magnetism, Part 6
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
  var SER_PART = 6;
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
    { name: 'Discovering spin', color: '#7c3aed' },
    { name: 'Spin in nuclei', color: '#0e7490' },
    { name: 'Magnets and devices', color: '#dc2626' }
  ];
  var EVENTS = [
    { year: '1907', icon: '🧲', era: 2, sec: 7, title: 'Weiss’s molecular field', text: 'Pierre Weiss proposes that tiny magnets inside iron are aligned by a powerful internal field, and that heat disorders them.' },
    { year: '1922', icon: '🥈', era: 0, sec: 3, title: 'Stern and Gerlach', text: 'Otto Stern and Walther Gerlach send silver atoms through a magnet and see the beam split cleanly into two.' },
    { year: '1925', icon: '🌀', era: 0, sec: 4, title: 'Electron spin', text: 'George Uhlenbeck and Samuel Goudsmit propose that the electron has an intrinsic angular momentum: spin one-half.' },
    { year: '1928', icon: '📐', era: 0, sec: 4, title: 'Dirac’s equation', text: 'Paul Dirac’s relativistic equation for the electron produces spin and its magnetic moment naturally.' },
    { year: '1928', icon: '🤝', era: 2, sec: 7, title: 'Exchange', text: 'Werner Heisenberg explains Weiss’s field as a quantum effect: the exchange interaction between electron spins.' },
    { year: '1938', icon: '📻', era: 1, sec: 6, title: 'Magnetic resonance', text: 'Isidor Rabi’s group flips nuclear spins in a molecular beam with radio waves, measuring nuclear magnetic moments.' },
    { year: '1946', icon: '💧', era: 1, sec: 6, title: 'NMR in matter', text: 'Felix Bloch and Edward Purcell independently detect nuclear magnetic resonance in water and wax.' },
    { year: '1973', icon: '🏥', era: 1, sec: 6, title: 'MRI', text: 'Paul Lauterbur shows how magnetic field gradients turn NMR into images.' },
    { year: '1988', icon: '💽', era: 2, sec: 8, title: 'Giant magnetoresistance', text: 'Albert Fert and Peter Grünberg find that electron spin controls current through layered magnets, transforming hard drives.' }
  ];
  FIG['fig-qw6-timeline'] = function (figEl) {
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
     Figure: the Stern–Gerlach experiment
     ----------------------------------------------------------------------- */
  FIG['fig-qw6-sg'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var q = 1, r = rng(4), cl = [], qu = [];
    for (var i = 0; i < 500; i++) { cl.push([r() * 2 - 1, (r() - 0.5) * 0.25]); var s = r() < 0.5 ? 1 : -1; qu.push([s * (0.8 + (r() - 0.5) * 0.25), (r() - 0.5) * 0.25]); }
    var svgWrap = div('', container);
    var act = buttons(container, ['Tiny classical magnets', 'Silver atoms (what happens)'], function (k) { q = k; act(k); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'An oven sends atoms between the shaped poles of a magnet onto a screen; classical magnets would smear into a line, silver atoms land in two spots'), svg = A.svg, fs = A.fs, W = A.W;
      var nar = W < 560, cy = 110, ox = 20, mx0 = nar ? 70 : W * 0.25, mx1 = nar ? W * 0.62 : W * 0.6, sx = nar ? W - 60 : W * 0.8;
      el('rect', { x: ox, y: cy - 16, width: 34, height: 32, rx: 4, fill: RED, 'fill-opacity': 0.7 }, svg); txt(svg, ox + 17, cy + 30, 'oven', { size: fs(9), fill: c.muted });
      el('path', { d: 'M' + mx0 + ' ' + (cy - 70) + ' L' + mx1 + ' ' + (cy - 70) + ' L' + mx1 + ' ' + (cy - 30) + ' L' + ((mx0 + mx1) / 2 + 8) + ' ' + (cy - 14) + ' L' + ((mx0 + mx1) / 2 - 8) + ' ' + (cy - 14) + ' L' + mx0 + ' ' + (cy - 30) + ' Z', fill: RED, 'fill-opacity': 0.25, stroke: RED }, svg);
      el('rect', { x: mx0, y: cy + 22, width: mx1 - mx0, height: 48, fill: BLUE, 'fill-opacity': 0.25, stroke: BLUE }, svg);
      txt(svg, (mx0 + mx1) / 2, cy - 48, 'N', { size: fs(12), fill: RED, weight: 700 }); txt(svg, (mx0 + mx1) / 2, cy + 52, 'S', { size: fs(12), fill: BLUE, weight: 700 });
      el('line', { x1: ox + 34, y1: cy, x2: mx0, y2: cy, stroke: AMBER, 'stroke-width': 3 }, svg);
      if (q) { [-1, 1].forEach(function (s) { el('path', { d: 'M' + mx0 + ' ' + cy + ' Q' + mx1 + ' ' + cy + ' ' + sx + ' ' + (cy - s * 60), fill: 'none', stroke: AMBER, 'stroke-width': 2.5 }, svg); }); }
      else el('path', { d: 'M' + mx0 + ' ' + cy + ' L' + sx + ' ' + (cy - 60) + ' L' + sx + ' ' + (cy + 60) + ' Z', fill: AMBER, 'fill-opacity': 0.25 }, svg);
      el('rect', { x: sx, y: cy - 90, width: 40, height: 180, fill: c.panel || '#f1f5f9', stroke: c.ink2 }, svg);
      (q ? qu : cl).forEach(function (p) { el('circle', { cx: sx + 20 + p[1] * 60, cy: cy - p[0] * 75, r: 1.6, fill: c.ink }, svg); });
      txt(svg, sx + 20, cy + 106, 'screen', { size: fs(9), fill: c.muted });
      out.innerHTML = q ? 'Silver atoms land in <strong>just two spots</strong>, one deflected up and one down, never in between. Each atom carries a tiny magnet from its single unpaired electron, and the uneven field pushes it up or down depending on how that magnet points. Stern and Gerlach saw the split in 1922, when the faint silver deposit on their glass plate darkened, by Stern’s account because sulphur from his cheap cigar turned the silver black. The atom’s magnet can only point “up” or “down” along the field, whatever direction it started in: its orientation is quantised.' : 'If each atom were a tiny classical bar magnet pointing in a random direction, the uneven field would push it by an amount depending on its angle, and the beam would <strong>smear into a continuous line</strong> on the screen. That is not what happens. Switch to silver atoms.' +
        '' + NOTE + 'Schematic; the real deflections were about 0.2 mm.</span>';
      if (q) out.innerHTML += NOTE + 'Schematic; the real deflections were about 0.2 mm.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: spin measurements in sequence
     ----------------------------------------------------------------------- */
  FIG['fig-qw6-seq'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var th = 90, N = 1000, seed = 1, counts = null;
    function run() { var r = rng(seed++), p = Math.pow(Math.cos(th * Math.PI / 360), 2), u = 0; for (var i = 0; i < N; i++) if (r() < p) u++; counts = [u, N - u]; }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw6-sq-t', label: 'Angle of the second magnet', min: 0, max: 180, step: 1, value: th, unit: '°', onChange: function (x) { th = x; run(); draw(); } });
    var act = buttons(container, ['Send 1000 more atoms'], function () { run(); draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw6-sq-t', th + '°');
      var c = C(), A = newSVG(svgWrap, container, 240, 'Two magnets in a row: the first keeps only atoms that went up; the second, tilted, splits them again. Bars show the counts'), svg = A.svg, fs = A.fs, W = A.W;
      var nar = W < 560, cy = 90;
      function magnet(x, ang, lab) { var g = el('g', { transform: 'rotate(' + (-ang) + ' ' + x + ' ' + cy + ')' }, svg); el('rect', { x: x - 22, y: cy - 34, width: 44, height: 22, fill: RED, 'fill-opacity': 0.35, stroke: RED }, g); el('rect', { x: x - 22, y: cy + 12, width: 44, height: 22, fill: BLUE, 'fill-opacity': 0.35, stroke: BLUE }, g); txt(svg, x, cy + 58, lab, { size: fs(9), fill: c.ink2 }); }
      var x1 = nar ? 60 : W * 0.15, x2 = nar ? W * 0.5 : W * 0.4;
      el('line', { x1: 10, y1: cy, x2: x1, y2: cy, stroke: AMBER, 'stroke-width': 3 }, svg);
      magnet(x1, 0, 'magnet 1: vertical'); el('line', { x1: x1 + 22, y1: cy, x2: x2 - 24, y2: cy - 10, stroke: AMBER, 'stroke-width': 3 }, svg); el('line', { x1: x1 + 22, y1: cy, x2: x1 + 60, y2: cy + 26, stroke: c.muted, 'stroke-width': 2, 'stroke-dasharray': '3 3' }, svg); txt(svg, x1 + 62, cy + 40, 'down: blocked', { size: fs(9), fill: c.muted, anchor: 'start' });
      magnet(x2, th, 'magnet 2: ' + th + '°');
      var p = Math.pow(Math.cos(th * Math.PI / 360), 2), bx = nar ? 30 : W * 0.58, bw = nar ? W - 60 : W * 0.38, by = nar ? 160 : 40, bh = nar ? 60 : 150;
      if (!nar) { [['up', counts[0], p, BLUE], ['down', counts[1], 1 - p, RED]].forEach(function (b, i) { var x = bx + i * bw / 2 + 10, w = bw / 2 - 20, h = bh * b[1] / N; el('rect', { x: x, y: by + bh - h, width: w, height: h, fill: b[3], 'fill-opacity': 0.75 }, svg); el('line', { x1: x - 4, y1: by + bh - bh * b[2], x2: x + w + 4, y2: by + bh - bh * b[2], stroke: c.ink, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, svg); txt(svg, x + w / 2, by + bh + 16, b[0] + ': ' + b[1], { size: fs(10), fill: c.ink2, weight: 600 }); }); }
      else { [['up', counts[0], BLUE], ['down', counts[1], RED]].forEach(function (b, i) { var y = by + i * 34, w = (bw - 70) * b[1] / N; el('rect', { x: bx + 70, y: y, width: w, height: 22, fill: b[2], 'fill-opacity': 0.75 }, svg); txt(svg, bx, y + 15, b[0] + ': ' + b[1], { size: fs(10), fill: c.ink2, anchor: 'start', weight: 600 }); }); }
      out.innerHTML = 'Every atom leaving the first magnet is “up” along the vertical. The second magnet, tilted by ' + th + '°, splits them again: quantum mechanics predicts a fraction cos²(θ/2) = <strong>' + (100 * p).toFixed(1) + '%</strong> up and ' + (100 - 100 * p).toFixed(1) + '% down, and this run gave ' + counts[0] + ' and ' + counts[1] + '. ' + (th === 90 ? 'At 90° it is a coin toss: knowing the vertical spin exactly means knowing nothing about the horizontal spin, just as sharp position means no definite momentum. ' : th === 0 ? 'At 0° every atom goes up again: a repeated measurement gives the same answer. ' : th === 180 ? 'At 180° the “down” channel of the reversed magnet is the original “up”, so all go down. ' : '') + 'Each individual atom’s result is random; only the probabilities are predictable. A spin-½ particle is the simplest quantum system, a <strong>qubit</strong>.' +
        NOTE + 'Simulated with a random number generator using the quantum probability; the dashed lines show the predicted fractions.</span>';
    }
    run(); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: nuclear magnetic resonance
     ----------------------------------------------------------------------- */
  FIG['fig-qw6-mri'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var B = 1.5;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw6-mr-b', label: 'Magnetic field', min: 0.2, max: 11.7, step: 0.1, value: B, unit: ' T', onChange: function (x) { B = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw6-mr-b', B.toFixed(1) + ' T');
      var f = 42.577 * B, dE = 4.1357e-15 * f * 1e6, pop = dE / (2 * 8.617e-5 * 310);
      var c = C(), A = newSVG(svgWrap, container, 240, 'Left: a proton spin precessing about the magnetic field. Right: two energy levels separated in proportion to the field'), svg = A.svg, fs = A.fs, W = A.W;
      var nar = W < 560, cx = nar ? W * 0.3 : W * 0.3, cy = 150, Lr = 80, tilt = 0.5;
      arrow(svg, cx, cy + 70, cx, cy - 110, c.muted, 1.5, 8); txt(svg, cx + 8, cy - 100, 'B', { size: fs(11), fill: c.ink2, anchor: 'start', weight: 700 });
      el('ellipse', { cx: cx, cy: cy - Lr * Math.cos(tilt), rx: Lr * Math.sin(tilt), ry: Lr * Math.sin(tilt) * 0.3, fill: 'none', stroke: PURPLE, 'stroke-dasharray': '4 3' }, svg);
      var ph = 0.9; arrow(svg, cx, cy, cx + Lr * Math.sin(tilt) * Math.cos(ph), cy - Lr * Math.cos(tilt) + Lr * Math.sin(tilt) * 0.3 * Math.sin(ph), PURPLE, 3, 9);
      el('circle', { cx: cx, cy: cy, r: 7, fill: RED }, svg); txt(svg, cx, cy + 24, 'proton', { size: fs(9), fill: c.muted });
      var ex = nar ? W * 0.55 : W * 0.6, ew = nar ? W * 0.22 : W * 0.25, mid = 120, gap = Math.min(90, 8 * B);
      el('line', { x1: ex, y1: mid - gap / 2, x2: ex + ew, y2: mid - gap / 2, stroke: RED, 'stroke-width': 2.5 }, svg); el('line', { x1: ex, y1: mid + gap / 2, x2: ex + ew, y2: mid + gap / 2, stroke: BLUE, 'stroke-width': 2.5 }, svg);
      txt(svg, ex + ew / 2, mid - gap / 2 - 6, 'spin against field', { size: fs(9), fill: RED }); txt(svg, ex + ew / 2, mid + gap / 2 + 14, 'spin along field', { size: fs(9), fill: BLUE });
      arrow(svg, ex + ew + 12, mid + gap / 2, ex + ew + 12, mid - gap / 2, AMBER, 2, 6); txt(svg, ex + ew + 16, mid + 4, f.toFixed(0) + ' MHz', { size: fs(9), fill: AMBER, anchor: 'start', weight: 600 });
      out.innerHTML = 'Protons, the nuclei of hydrogen in the water and fat of your body, are spin-½ magnets. In a field of ' + B.toFixed(1) + ' T a proton spin precesses like a top at the <strong>Larmor frequency, ' + f.toFixed(1) + ' MHz</strong>, in the radio band, and the two spin states differ in energy by just ' + (dE * 1e6).toFixed(2) + ' µeV. At body temperature only about ' + Math.round(pop * 1e6) + ' extra protons in every million point along the field, but a sample has so many that radio waves at exactly this frequency are absorbed and re-emitted measurably: nuclear magnetic resonance. In MRI, gradients make the field, and so the frequency, vary with position, turning the signal into an image of soft tissue. Hospital scanners use 1.5–3 T; the strongest human scanner reaches 11.7 T.' +
        NOTE + 'Proton gyromagnetic ratio γ/2π = 42.58 MHz/T; population excess ≈ hf/(2kT) at 310 K.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: ferromagnetism and the Curie temperature
     ----------------------------------------------------------------------- */
  FIG['fig-qw6-ferro'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = 300, Tc = 1043, r = rng(9), th = [];
    for (var i = 0; i < 160; i++) th.push(r());
    function mag(t) { if (t >= 1) return 0; var m = 1; for (var k = 0; k < 500; k++) m = Math.tanh(m / t); return m; }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw6-fe-t', label: 'Temperature of iron', min: 0, max: 1400, step: 5, value: T, unit: ' K', onChange: function (x) { T = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw6-fe-t', T + ' K (' + (T - 273) + ' °C)');
      var m = mag(Math.max(0.001, T / Tc));
      var c = C(), A = newSVG(svgWrap, container, 260, 'A grid of atomic magnets, mostly aligned below the Curie temperature and random above it, beside a graph of magnetisation against temperature'), svg = A.svg, fs = A.fs, W = A.W;
      var nar = W < 560, gx = nar ? 20 : 30, gw = nar ? W - 40 : W * 0.42, cols = nar ? 12 : 16, rows = nar ? 9 : 10, cs = gw / cols, gy = 20;
      for (var j = 0; j < rows * cols; j++) { var up = th[j] < (1 + m) / 2, x = gx + (j % cols) * cs + cs / 2, y = gy + Math.floor(j / cols) * cs + cs / 2; arrow(svg, x, y + (up ? 1 : -1) * cs * 0.32, x, y - (up ? 1 : -1) * cs * 0.32, up ? BLUE : RED, 1.6, 4); }
      if (!nar) {
        var o = { L: W * 0.55, R: W - 14, T: 14, B: 226, x0: 0, x1: 1400, y0: 0, y1: 1.1, xl: 'temperature (K)', yl: 'magnetisation', xt: [[0, '0'], [500, '500'], [1043, '1043'], [1400, '1400']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] };
        var ax = plotAxes(svg, c, fs, o); fplot(svg, ax, o, function (t) { return mag(Math.max(0.001, t / Tc)); }, { stroke: PURPLE, 'stroke-width': 2.4 }, 300);
        el('circle', { cx: ax.X(T), cy: ax.Y(m), r: 6, fill: PURPLE }, svg);
      }
      out.innerHTML = 'At ' + T + ' K the spins of the iron atoms are <strong>' + Math.round(100 * m) + '%</strong> aligned on average' + (T >= Tc ? ': above the Curie temperature of 1043 K (770 °C) thermal jiggling wins, and iron is no longer a permanent magnet.' : '.') + ' Each iron atom carries the magnetic moment of a few unpaired electron spins. What lines them up is not their tiny magnetic attraction, which could not survive above about 1 K, but the <strong>exchange interaction</strong>: a quantum effect of the Pauli principle (Part 7) that makes neighbouring electron spins prefer to be parallel, with an energy equivalent to hundreds of kelvin. Heisenberg explained this in 1928, giving a quantum basis to Weiss’s “molecular field” of 1907. In a real magnet, regions called domains each point their own way until a field aligns them.' +
        NOTE + 'Mean-field (Weiss) model: m = tanh(m T<sub>c</sub>/T). The grid shows one random configuration with the average alignment.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qw6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In the Stern–Gerlach experiment, silver atoms…', options: ['Split into two spots', 'Smear into a line', 'Pass straight through', 'Split into three'], answer: 0, explanation: 'Spin-½: two outcomes.' },
      { question: 'Electron spin is…', options: ['An intrinsic angular momentum', 'The electron literally spinning', 'Its orbit', 'Its charge'], answer: 0, explanation: 'No classical picture works.' },
      { question: 'After measuring spin up vertically, a horizontal measurement gives…', options: ['50% left, 50% right', 'Always up', 'Always right', 'Nothing'], answer: 0, explanation: 'cos²(45°) = ½.' },
      { question: 'The probability of “up” along an axis at angle θ is…', options: ['cos²(θ/2)', 'cos θ', 'sin θ', 'θ/180'], answer: 0, explanation: 'For spin-½.' },
      { question: 'MRI detects…', options: ['Proton spins in a magnetic field', 'X-rays', 'Sound', 'Electrons'], answer: 0, explanation: 'Nuclear magnetic resonance.' },
      { question: 'Proton spins in 1.5 T precess at about…', options: ['64 MHz', '1.5 Hz', '64 GHz', '42 kHz'], answer: 0, explanation: '42.58 MHz per tesla.' },
      { question: 'Iron’s spins align because of…', options: ['The exchange interaction', 'Gravity', 'Their magnetic attraction alone', 'The Earth’s field'], answer: 0, explanation: 'A quantum effect.' },
      { question: 'Above its Curie temperature iron…', options: ['Stops being a permanent magnet', 'Melts', 'Becomes superconducting', 'Gets stronger'], answer: 0, explanation: '1043 K.' },
      { question: 'Giant magnetoresistance transformed…', options: ['Hard-disk read heads', 'Light bulbs', 'Batteries', 'Lasers'], answer: 0, explanation: 'Fert and Grünberg.' },
      { question: 'The simplest qubit is…', options: ['A spin-½ particle', 'A pendulum', 'A capacitor', 'A coin'], answer: 0, explanation: 'Two basis states, any superposition.' }
    ]);
  };
})();
