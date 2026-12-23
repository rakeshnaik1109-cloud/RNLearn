/* ==========================================================================
   RNLearn — The Quantum World | Matter Waves and the Double Slit, Part 2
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
  var SER_PART = 2;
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
    { name: 'Waves and particles', color: '#b45309' },
    { name: 'Matter waves', color: '#7c3aed' },
    { name: 'One particle at a time', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1803', icon: '🌊', era: 0, sec: 3, title: 'Young’s two slits', text: 'Thomas Young shows that light passing through two openings makes bright and dark fringes, evidence that light is a wave.' },
    { year: '1924', icon: '💭', era: 1, sec: 4, title: 'De Broglie’s idea', text: 'Louis de Broglie proposes in his doctoral thesis that every particle has a wavelength, λ = h/p.' },
    { year: '1927', icon: '💎', era: 1, sec: 5, title: 'Electrons diffract', text: 'Clinton Davisson and Lester Germer in New York, and George Paget Thomson in Aberdeen, observe electrons diffracting from crystals.' },
    { year: '1930', icon: '🎈', era: 1, sec: 5, title: 'Atoms diffract', text: 'Immanuel Estermann and Otto Stern diffract beams of helium atoms and hydrogen molecules from a crystal surface.' },
    { year: '1931', icon: '🔬', era: 1, sec: 8, title: 'The electron microscope', text: 'Max Knoll and Ernst Ruska build the first electron microscope, using electron waves far shorter than light.' },
    { year: '1961', icon: '🪟', era: 2, sec: 6, title: 'Jönsson’s slits', text: 'Claus Jönsson performs the double-slit experiment with electrons through tiny slits cut in foil.' },
    { year: '1989', icon: '✨', era: 2, sec: 6, title: 'One electron at a time', text: 'Akira Tonomura and colleagues film an interference pattern building up from single electrons arriving one by one.' },
    { year: '1999', icon: '⚽', era: 2, sec: 7, title: 'Buckyballs interfere', text: 'Markus Arndt, Anton Zeilinger and colleagues observe interference of C₆₀ molecules, each made of 60 carbon atoms.' },
    { year: '2019', icon: '🧬', era: 2, sec: 7, title: 'Giant molecules', text: 'Molecules of more than 2000 atoms, with masses above 25,000 atomic units, show quantum interference.' }
  ];
  FIG['fig-qw2-timeline'] = function (figEl) {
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

  function qw2lam(mkg, v) { return 6.626e-34 / (mkg * v); }

  /* -----------------------------------------------------------------------
     Figure: the de Broglie wavelength
     ----------------------------------------------------------------------- */
  FIG['fig-qw2-db'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var P = [['Electron', 9.109e-31, 6], ['Neutron', 1.675e-27, 3.3], ['C₆₀ molecule', 1.197e-24, 2.3], ['Dust grain', 1e-15, -2], ['Baseball', 0.145, 1.6]];
    var k = 0, lv = P[0][2];
    var svgWrap = div('', container);
    var act = buttons(container, P.map(function (p) { return p[0]; }), function (i) { k = i; lv = P[i][2]; var s = container.querySelector('#qw2-db-v'); if (s) s.value = lv; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw2-db-v', label: 'Speed (log scale)', min: -3, max: 7.4, step: 0.05, value: lv, unit: '', onChange: function (x) { lv = x; draw(); } });
    var out = readout(container);
    var REF = [[-15, 'proton', '#64748b'], [-10, 'atom', '#64748b'], [-6.3, 'green light', GREEN], [-3, 'hair', '#64748b'], [0, 'person', '#64748b']];
    function fmtv(v) { return v >= 1000 ? Math.round(v / 1000).toLocaleString('en-GB') + ' km/s' : v >= 1 ? v.toPrecision(3) + ' m/s' : (v * 1000).toPrecision(3) + ' mm/s'; }
    function fmtl(l) { var u = [[1, 'm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm'], [1e-12, 'pm'], [1e-15, 'fm']]; for (var i = 0; i < u.length; i++) if (l >= u[i][0]) return (l / u[i][0]).toPrecision(3) + ' ' + u[i][1]; return sci(l, 2) + ' m'; }
    function draw() {
      var v = Math.pow(10, lv), l = qw2lam(P[k][1], v);
      setVal(container, 'qw2-db-v', fmtv(v));
      var c = C(), A = newSVG(svgWrap, container, 170, 'A logarithmic ruler of lengths from 10 to the minus 36 metres to 1 metre, with the particle’s wavelength marked'), svg = A.svg, fs = A.fs, W = A.W;
      var L = 20, R = W - 20, lo = -36, hi = 1, X = function (e) { return L + (R - L) * (e - lo) / (hi - lo); }, y = 90;
      el('line', { x1: L, y1: y, x2: R, y2: y, stroke: c.ink2, 'stroke-width': 1.5 }, svg);
      var stp = W < 560 ? 6 : 3; for (var e = lo + (W < 560 ? 0 : 0); e <= hi; e += stp) { el('line', { x1: X(e), y1: y - 4, x2: X(e), y2: y + 4, stroke: c.ink2 }, svg); txt(svg, X(e), y + 18, '10' + supN(e), { size: fs(9), fill: c.muted }); }
      txt(svg, (L + R) / 2, y + 36, 'length (m)', { size: fs(9), fill: c.muted });
      REF.forEach(function (q, i) { el('line', { x1: X(q[0]), y1: y, x2: X(q[0]), y2: y - 22 - (i % 3) * 13, stroke: q[2], 'stroke-dasharray': '2 2' }, svg); txt(svg, X(q[0]), y - 26 - (i % 3) * 13, q[1], { size: fs(9), fill: q[2] }); });
      var le = Math.log10(l), xe = X(Math.max(lo, Math.min(hi, le)));
      arrow(svg, xe, 14, xe, y - 6, PURPLE, 2.4, 8); txt(svg, Math.max(50, Math.min(W - 50, xe)), 10, 'λ = ' + fmtl(l), { size: fs(10), fill: PURPLE, weight: 700 });
      var E = 0.5 * P[k][1] * v * v, Ee = E / 1.602e-19;
      out.innerHTML = (k === 0 ? 'An ' : 'A ') + (k === 2 ? P[k][0] : P[k][0].toLowerCase()) + ' moving at ' + fmtv(v) + ' has momentum p = mv and a de Broglie wavelength <strong>λ = h/p = ' + fmtl(l) + '</strong>' + (k < 2 ? ' (kinetic energy ' + (Ee < 1 ? (Ee * 1000).toPrecision(3) + ' meV' : Ee < 1000 ? Ee.toPrecision(3) + ' eV' : (Ee / 1000).toPrecision(3) + ' keV') + ')' : '') + '. ' + (le > -11 && le < -8.5 ? 'That is about the spacing of atoms in a crystal, so crystals diffract it, just as they diffract X-rays.' : le <= -20 ? 'That is vastly smaller than a proton: there is no slit or crystal fine enough to reveal its wave nature, which is why everyday objects behave classically.' : le < -11 ? 'That is smaller than an atom: such short waves can resolve atomic detail, as in electron microscopes.' : 'That is longer than the spacing of atoms; very slow, cold particles have long wavelengths and their wave nature dominates.') +
        NOTE + 'Non-relativistic formula; above about a tenth of the speed of light the relativistic momentum must be used.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Davisson and Germer
     ----------------------------------------------------------------------- */
  FIG['fig-qw2-dg'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var V = 54, d = 0.215;
    function lamV(V) { return 1.226 / Math.sqrt(V); }
    function I(th, V) { var l = lamV(V), s = Math.sin(th * Math.PI / 180), bg = 0.35 * Math.exp(-th / 60), pk = 0; for (var n = 1; n <= 3; n++) { var s0 = n * l / d; if (s0 < 1) pk += Math.exp(-Math.pow((s - s0) / 0.05, 2)) * (1 - 0.25 * n); } return bg + 0.75 * pk; }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw2-dg-v', label: 'Accelerating voltage', min: 20, max: 120, step: 1, value: V, unit: ' V', onChange: function (x) { V = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw2-dg-v', V + ' V');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Number of scattered electrons against angle from a nickel crystal; a peak appears where the electron wavelength fits the atomic spacing'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: 0, x1: 90, y0: 0, y1: 1.2, xl: 'scattering angle (°)', yl: 'electrons detected', xt: [[0, '0'], [30, '30'], [60, '60'], [90, '90']], yt: [[0, ''], [0.5, ''], [1, '']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), l = lamV(V), s1 = l / d;
      fplot(svg, ax, o, function (t) { return I(t, V); }, { stroke: BLUE, 'stroke-width': 2.4 }, 300);
      if (s1 < 1) { var t1 = Math.asin(s1) * 180 / Math.PI; el('line', { x1: ax.X(t1), y1: o.T, x2: ax.X(t1), y2: o.B, stroke: PURPLE, 'stroke-dasharray': '4 3' }, svg); txt(svg, ax.X(t1) + 4, o.T + 12, 'd sin θ = λ  (θ = ' + t1.toFixed(0) + '°)', { size: fs(9), fill: PURPLE, anchor: 'start', weight: 600 }); }
      out.innerHTML = 'Electrons accelerated through ' + V + ' V have wavelength <strong>λ = ' + l.toFixed(3) + ' nm</strong>. The rows of atoms on a nickel surface, ' + d + ' nm apart, act like a diffraction grating: waves from neighbouring rows add up where d sin θ = λ, ' + (s1 < 1 ? 'here at <strong>' + (Math.asin(s1) * 180 / Math.PI).toFixed(0) + '°</strong>' : 'which here has no solution, so there is no peak') + '. Davisson and Germer found a strong peak at 54 V and about 50°, exactly where de Broglie’s formula put it. Raise the voltage and the wavelength shortens, so the peak moves to smaller angles. Particles do not do this; waves do.' +
        NOTE + 'λ (nm) = 1.226 / √V for electrons (non-relativistic). Peak widths and the background are schematic.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the double slit, one electron at a time
     ----------------------------------------------------------------------- */
  FIG['fig-qw2-slit'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NS = [10, 100, 1000, 10000, 50000], k = 2, det = false, r = rng(7), xs = [[], []];
    function P(x, w) { var env = Math.pow(Math.sin(4 * x) / (4 * x || 1e-9), 2); if (Math.abs(x) < 1e-6) env = 1; return w ? env : env * Math.pow(Math.cos(14 * x), 2); }
    for (var m = 0; m < 2; m++) while (xs[m].length < 50000) { var x = (r() - 0.5) * 2; if (r() < P(x, m)) xs[m].push([x, r()]); }
    var cv = document.createElement('canvas'); cv.style.cssText = 'display:block;margin:0 auto;border-radius:6px;max-width:100%'; container.appendChild(cv);
    var act = buttons(container, NS.map(function (n) { return n.toLocaleString('en-GB'); }), function (i) { k = i; act(i); draw(); });
    var act2 = buttons(container, ['No detector at the slits', 'Watch which slit'], function (i) { det = !!i; act2(i); draw(); });
    var out = readout(container);
    function draw() {
      var w = Math.min(560, (container.clientWidth || 600) - 10), h = 220, dpr = window.devicePixelRatio || 1, c = C();
      cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px';
      var g = cv.getContext('2d'); g.scale(dpr, dpr); g.fillStyle = '#05060a'; g.fillRect(0, 0, w, h);
      var n = NS[k], pts = xs[det ? 1 : 0], top = 140, s = n > 5000 ? 1 : 2, a = n > 5000 ? 0.35 : 0.9, bins = new Array(80).fill(0);
      g.fillStyle = 'rgba(120,200,255,' + a + ')';
      for (var i = 0; i < n; i++) { var px = (pts[i][0] + 1) / 2 * w; g.fillRect(px - s / 2, pts[i][1] * (top - 8) + 4 - s / 2, s, s); bins[Math.min(79, Math.floor((pts[i][0] + 1) / 2 * 80))]++; }
      var mx = Math.max.apply(null, bins) || 1; g.fillStyle = 'rgba(120,200,255,0.85)';
      for (var b = 0; b < 80; b++) { var bh = (h - top - 10) * bins[b] / mx; g.fillRect(b * w / 80 + 1, h - 4 - bh, w / 80 - 2, bh); }
      g.fillStyle = '#cbd5e1'; g.font = '11px sans-serif'; g.fillText('screen: each dot is one electron', 8, 16); g.fillText('count across the screen', 8, top + 14);
      out.innerHTML = (n < 200 ? 'With only ' + n + ' electrons the hits look random: each electron arrives whole, at a single point, like a particle.' : n < 3000 ? 'With ' + n.toLocaleString('en-GB') + ' electrons a pattern is emerging.' : 'With ' + n.toLocaleString('en-GB') + ' electrons the pattern is clear.') + ' ' + (det ? 'With a detector recording which slit each electron passes through, the fringes vanish: the electrons pile up in a broad hump, as particles would. Gaining the which-path information destroys the interference.' : 'The electrons build up <strong>interference fringes</strong>, bright and dark bands that only a wave passing through both slits can make, even though they were sent one at a time and could not interfere with each other. Each electron interferes with itself.') + ' Feynman called this experiment “impossible, absolutely impossible, to explain in any classical way”, and said it contains the only mystery of quantum mechanics.' +
        NOTE + 'Simulated: positions drawn at random from |ψ|² for two slits (fringes times a single-slit envelope), or the envelope alone with which-path detection.</span>';
    }
    act(2); act2(0); draw();
    onResize(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: seeing with electrons
     ----------------------------------------------------------------------- */
  FIG['fig-qw2-em'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lv = 5;
    function lamE(V) { return 1.2264 / Math.sqrt(V * (1 + 0.9785e-6 * V)); }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw2-em-v', label: 'Accelerating voltage (log scale)', min: 1, max: 6.5, step: 0.05, value: lv, unit: '', onChange: function (x) { lv = x; draw(); } });
    var out = readout(container);
    function draw() {
      var V = Math.pow(10, lv), l = lamE(V);
      setVal(container, 'qw2-em-v', V >= 1e6 ? (V / 1e6).toFixed(2) + ' MV' : V >= 1000 ? (V / 1000).toPrecision(3) + ' kV' : Math.round(V) + ' V');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Electron wavelength against accelerating voltage on logarithmic axes, compared with visible light and atom sizes'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 56, R: W - 14, T: 14, B: 226, x0: 1, x1: 6.5, y0: -3.3, y1: 3, xl: 'accelerating voltage (V)', yl: 'wavelength (nm)', xt: [[1, '10'], [2, '100'], [3, '1 k'], [4, '10 k'], [5, '100 k'], [6, '1 M']], yt: [[-3, '0.001'], [-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100'], [3, '1000']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 56; o.R = o.L + pw - 70; }
      var ax = plotAxes(svg, c, fs, o);
      el('rect', { x: o.L, y: ax.Y(Math.log10(750)), width: o.R - o.L, height: ax.Y(Math.log10(380)) - ax.Y(Math.log10(750)), fill: GREEN, 'fill-opacity': 0.15 }, svg);
      txt(svg, o.R - 6, ax.Y(Math.log10(530)) + 4, 'visible light', { size: fs(9), fill: GREEN, anchor: 'end', weight: 600 });
      el('line', { x1: o.L, y1: ax.Y(Math.log10(0.2)), x2: o.R, y2: ax.Y(Math.log10(0.2)), stroke: AMBER, 'stroke-dasharray': '5 4' }, svg);
      txt(svg, o.R - 6, ax.Y(Math.log10(0.2)) - 5, 'spacing of atoms (~0.2 nm)', { size: fs(9), fill: AMBER, anchor: 'end' });
      fplot(svg, ax, o, function (x) { return Math.log10(lamE(Math.pow(10, x))); }, { stroke: BLUE, 'stroke-width': 2.4 });
      el('circle', { cx: ax.X(lv), cy: ax.Y(Math.log10(l)), r: 6, fill: BLUE }, svg);
      out.innerHTML = 'At this voltage electrons have a wavelength of <strong>' + (l < 0.01 ? (l * 1000).toFixed(2) + ' pm' : l.toFixed(3) + ' nm') + '</strong>, about ' + Math.round(500 / l).toLocaleString('en-GB') + ' times shorter than green light. A microscope cannot resolve details much smaller than about half its wavelength, so light microscopes stop at about 200 nm. Knoll and Ruska’s electron microscope of 1931 used magnetic lenses to focus electron waves instead. Modern instruments at 100–300 kV resolve individual atoms; in practice lens imperfections, not the wavelength, set the limit, at around 0.05 nm in the best corrected instruments.' +
        NOTE + 'Relativistic formula λ = h / √(2m<sub>e</sub>eV(1 + eV/2m<sub>e</sub>c²)).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qw2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'De Broglie’s wavelength of a particle with momentum p is…', options: ['h/p', 'hp', 'p/h', 'h/p²'], answer: 0, explanation: 'λ = h/p.' },
      { question: 'Who first observed electron diffraction (1927)?', options: ['Davisson and Germer, and G. P. Thomson', 'Young', 'Einstein', 'Bohr'], answer: 0, explanation: 'Two independent groups.' },
      { question: 'Why don’t we notice the wavelength of a baseball?', options: ['It is far smaller than any slit or atom', 'Baseballs have no momentum', 'It is too long', 'It only exists in vacuum'], answer: 0, explanation: 'About 10⁻³⁴ m.' },
      { question: 'Doubling an electron’s speed makes its wavelength…', options: ['Half as long', 'Twice as long', 'Unchanged', 'Four times as long'], answer: 0, explanation: 'λ ∝ 1/v.' },
      { question: 'Electrons sent one at a time through two slits…', options: ['Still build up fringes', 'Make two stripes', 'Never reach the screen', 'Make a uniform glow'], answer: 0, explanation: 'Tonomura, 1989.' },
      { question: 'Each electron arrives at the screen…', options: ['At a single point', 'Spread across the screen', 'Split in two', 'As a fringe'], answer: 0, explanation: 'The pattern emerges statistically.' },
      { question: 'Detecting which slit each electron goes through…', options: ['Destroys the fringes', 'Sharpens the fringes', 'Has no effect', 'Doubles the fringes'], answer: 0, explanation: 'Which-path information kills interference.' },
      { question: 'The largest objects shown to interfere are…', options: ['Molecules of thousands of atoms', 'Viruses', 'Dust grains', 'Single electrons only'], answer: 0, explanation: 'Above 25,000 atomic units in 2019.' },
      { question: 'Electron microscopes see finer detail than light microscopes because…', options: ['Electron wavelengths are much shorter', 'Electrons are brighter', 'Electrons are coloured', 'They use bigger lenses'], answer: 0, explanation: 'Resolution scales with wavelength.' },
      { question: 'A crystal diffracts electrons when their wavelength is close to…', options: ['The spacing of its atoms', 'A millimetre', 'The size of the crystal', 'Zero'], answer: 0, explanation: 'Like a grating.' }
    ]);
  };
})();
