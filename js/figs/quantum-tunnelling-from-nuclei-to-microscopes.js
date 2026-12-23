/* ==========================================================================
   RNLearn — The Quantum World | Quantum Tunnelling, Part 4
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
  var SER_PART = 4;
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
    { name: 'Puzzles', color: '#b45309' },
    { name: 'Tunnelling explained', color: '#7c3aed' },
    { name: 'Tunnelling put to work', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1911', icon: '☢️', era: 0, sec: 5, title: 'Geiger–Nuttall law', text: 'Hans Geiger and John Nuttall find that alpha emitters with slightly more energetic alphas have vastly shorter half-lives.' },
    { year: '1927', icon: '🧪', era: 1, sec: 3, title: 'Hund’s molecules', text: 'Friedrich Hund realises that molecules such as ammonia can flip between two shapes by tunnelling.' },
    { year: '1928', icon: '🚪', era: 1, sec: 5, title: 'Alpha decay explained', text: 'George Gamow, and independently Ronald Gurney and Edward Condon, explain alpha decay as tunnelling out of the nucleus.' },
    { year: '1928', icon: '⚡', era: 1, sec: 7, title: 'Field emission', text: 'Ralph Fowler and Lothar Nordheim explain how strong electric fields pull electrons out of cold metals by tunnelling.' },
    { year: '1929', icon: '☀️', era: 1, sec: 8, title: 'Starlight', text: 'Robert Atkinson and Fritz Houtermans show that tunnelling lets nuclei fuse in stars at the temperatures they actually have.' },
    { year: '1958', icon: '🔌', era: 2, sec: 7, title: 'The tunnel diode', text: 'Leo Esaki reports electrons tunnelling through a very thin p–n junction.' },
    { year: '1982', icon: '🔬', era: 2, sec: 6, title: 'The STM', text: 'Gerd Binnig and Heinrich Rohrer publish images from the scanning tunnelling microscope, seeing individual atoms on surfaces.' },
    { year: '1984', icon: '💾', era: 2, sec: 7, title: 'Flash memory', text: 'Fujio Masuoka and colleagues at Toshiba present flash memory, which stores bits as charge pushed through an insulator by tunnelling.' },
    { year: '1990', icon: '🔤', era: 2, sec: 6, title: 'Writing with atoms', text: 'Don Eigler and Erhard Schweizer use an STM to arrange 35 xenon atoms into the letters IBM.' }
  ];
  FIG['fig-qw4-timeline'] = function (figEl) {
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

  /* solve the 1D Schrödinger equation backwards from a transmitted wave; x in nm, energies in eV */
  function qw4solve(E, V, x0, x1, N) {
    var K = 26.247, h = (x1 - x0) / N, k = Math.sqrt(K * E), xs = [], ps = [];
    var pr = Math.cos(k * x1), pi = Math.sin(k * x1), dr = -k * Math.sin(k * x1), di = k * Math.cos(k * x1);
    function f(x, a) { var g = K * (V(x) - E); return [a[2], a[3], g * a[0], g * a[1]]; }
    var y = [pr, pi, dr, di], x = x1;
    for (var i = 0; i < N; i++) {
      xs.push(x); ps.push(y.slice());
      var s1 = f(x, y), y2 = y.map(function (v, j) { return v - h / 2 * s1[j]; }), s2 = f(x - h / 2, y2), y3 = y.map(function (v, j) { return v - h / 2 * s2[j]; }), s3 = f(x - h / 2, y3), y4 = y.map(function (v, j) { return v - h * s3[j]; }), s4 = f(x - h, y4);
      y = y.map(function (v, j) { return v - h / 6 * (s1[j] + 2 * s2[j] + 2 * s3[j] + s4[j]); }); x -= h;
    }
    xs.push(x); ps.push(y.slice());
    /* incident amplitude A = (psi + psi'/(ik)) e^{-ikx} / 2 */
    var qr = y[0] + y[3] / k, qi = y[1] - y[2] / k, cr = Math.cos(-k * x), ci = Math.sin(-k * x);
    var Ar = (qr * cr - qi * ci) / 2, Ai = (qr * ci + qi * cr) / 2, A2 = Ar * Ar + Ai * Ai;
    return { xs: xs, p2: ps.map(function (p) { return (p[0] * p[0] + p[1] * p[1]) / A2; }), T: 1 / A2 };
  }

  /* -----------------------------------------------------------------------
     Figure: tunnelling through a barrier
     ----------------------------------------------------------------------- */
  FIG['fig-qw4-bar'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var E = 0.5, a = 0.5, V0 = 1;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw4-br-e', label: 'Electron energy', min: 0.05, max: 1.6, step: 0.01, value: E, unit: ' eV', onChange: function (x) { E = x; draw(); } });
    FIG.slider(ctr, { id: 'qw4-br-a', label: 'Barrier width', min: 0.1, max: 1.5, step: 0.01, value: a, unit: ' nm', onChange: function (x) { a = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw4-br-e', E.toFixed(2) + ' eV'); setVal(container, 'qw4-br-a', a.toFixed(2) + ' nm');
      var c = C(), A = newSVG(svgWrap, container, 270, 'A rectangular energy barrier with the probability density of an electron: a standing wave on the left, decay inside the barrier, and a smaller flat transmitted part on the right'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = -2, x1 = 3.5, s = qw4solve(E, function (x) { return x >= 0 && x <= a ? V0 : 0; }, x0, x1, 1400);
      var L = 20, R = W - 20, T = 16, B = 250, X = function (x) { return L + (R - L) * (x - x0) / (x1 - x0); }, Ey = function (e) { return B - (B - T) * e / 2.2; };
      el('rect', { x: X(0), y: Ey(V0), width: X(a) - X(0), height: B - Ey(V0), fill: AMBER, 'fill-opacity': 0.3, stroke: AMBER }, svg);
      txt(svg, (X(0) + X(a)) / 2, Ey(V0) - 6, 'barrier 1 eV', { size: fs(9), fill: AMBER, weight: 600 });
      el('line', { x1: L, y1: B, x2: R, y2: B, stroke: c.ink2 }, svg);
      el('line', { x1: L, y1: Ey(E), x2: R, y2: Ey(E), stroke: c.muted, 'stroke-dasharray': '4 3' }, svg); txt(svg, L + 4, Ey(E) - 4, 'electron energy', { size: fs(9), fill: c.muted, anchor: 'start' });
      var mx = 4.2, sc = (B - T) * 0.32 / mx, pts = s.xs.map(function (x, i) { return X(x) + ' ' + (Ey(E) - sc * Math.min(mx * 1.2, s.p2[i])); });
      el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: PURPLE, 'stroke-width': 2 }, svg);
      txt(svg, X(-1), B + 14, 'incoming and reflected', { size: fs(9), fill: c.muted }); txt(svg, X(2.2), B + 14, 'transmitted', { size: fs(9), fill: c.muted });
      var Tp = Math.min(1, s.T), cls = E >= V0 ? 'would always pass' : 'could never pass';
      out.innerHTML = 'The purple curve is the probability density |ψ|² of the electron. On the left, incoming and reflected waves make a standing pattern; inside the barrier ' + (E < V0 ? 'the wave decays exponentially but does not reach zero' : 'the wave slows but continues') + '; on the right a flat transmitted wave emerges. The chance of getting through is <strong>' + (Tp < 0.001 ? sci(Tp, 2) : (100 * Tp).toFixed(Tp < 0.1 ? 2 : 1) + '%') + '</strong>, whereas a classical particle ' + cls + '. Below the barrier top, transmission falls roughly as e<sup>−2κa</sup>, where κ grows with the energy deficit, so making the barrier wider or higher cuts the current very steeply: ' + (E < V0 ? 'every extra 0.1 nm here divides it by about ' + Math.exp(2 * 0.1 * 5.123 * Math.sqrt(V0 - E)).toFixed(1) + '.' : 'above the barrier, notice that some electrons are still reflected.') +
        NOTE + 'Exact numerical solution of the Schrödinger equation for an electron and a 1 eV rectangular barrier; the curve is clipped at large values.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: alpha decay and the Geiger–Nuttall law
     ----------------------------------------------------------------------- */
  FIG['fig-qw4-alpha'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var D = [['Po-212', 8.785, 2.99e-7], ['Po-214', 7.687, 1.643e-4], ['Po-216', 6.778, 0.145], ['Po-218', 6.002, 185.9], ['Rn-222', 5.490, 3.30e5], ['Po-210', 5.304, 1.196e7], ['Ra-226', 4.784, 5.05e10], ['U-234', 4.775, 7.75e12], ['U-238', 4.198, 1.41e17], ['Th-232', 4.012, 4.43e17]];
    var xs = D.map(function (d) { return 1 / Math.sqrt(d[1]); }), ys = D.map(function (d) { return Math.log10(d[2]); }), n = xs.length;
    var mx = xs.reduce(function (s, v) { return s + v; }, 0) / n, my = ys.reduce(function (s, v) { return s + v; }, 0) / n;
    var b = xs.reduce(function (s, x, i) { return s + (x - mx) * (ys[i] - my); }, 0) / xs.reduce(function (s, x) { return s + (x - mx) * (x - mx); }, 0), a0 = my - b * mx;
    var Ea = 5.3;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw4-al-e', label: 'Alpha-particle energy', min: 4, max: 9, step: 0.01, value: Ea, unit: ' MeV', onChange: function (x) { Ea = x; draw(); } });
    var out = readout(container);
    function fmtT(t) { var y = t / 3.156e7; if (y > 1e6) return (y / 1e9 >= 1 ? (y / 1e9).toPrecision(2) + ' billion' : (y / 1e6).toPrecision(2) + ' million') + ' years'; if (y >= 1.5) return Math.round(y).toLocaleString('en-GB') + ' years'; if (y > 0.9) return 'a year'; if (t > 86400) return (t / 86400).toPrecision(2) + ' days'; if (t > 60) return (t / 60).toPrecision(2) + ' minutes'; if (t > 1) return t.toPrecision(2) + ' s'; if (t > 1e-3) return (t * 1e3).toPrecision(2) + ' ms'; return (t * 1e6).toPrecision(2) + ' µs'; }
    function draw() {
      setVal(container, 'qw4-al-e', Ea.toFixed(2) + ' MeV');
      var c = C(), A = newSVG(svgWrap, container, 280, 'Half-lives of alpha emitters against alpha energy on a logarithmic scale, spanning 24 orders of magnitude, with a fitted line'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 64, R: W - 14, T: 14, B: 236, x0: 4, x1: 9, y0: -8, y1: 19, xl: 'alpha-particle energy (MeV)', yl: 'half-life', xt: [[4, '4'], [5, '5'], [6, '6'], [7, '7'], [8, '8'], [9, '9']], yt: [[-6, '1 µs'], [0, '1 s'], [7.5, '1 year'], [16.5, '1 Gyr']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 64; o.R = o.L + pw - 78; }
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (e) { return a0 + b / Math.sqrt(e); }, { stroke: PURPLE, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
      D.forEach(function (d, i) { el('circle', { cx: ax.X(d[1]), cy: ax.Y(ys[i]), r: 5, fill: BLUE }, svg); if (W >= 560 || i % 2 === 0) txt(svg, ax.X(d[1]) + 7, ax.Y(ys[i]) + (i === 7 ? -6 : i === 9 ? 12 : 4), d[0], { size: fs(9), fill: c.ink2, anchor: 'start' }); });
      var yp = a0 + b / Math.sqrt(Ea); el('circle', { cx: ax.X(Ea), cy: ax.Y(yp), r: 7, fill: 'none', stroke: RED, 'stroke-width': 2.5 }, svg);
      out.innerHTML = 'An alpha particle rattling inside a nucleus meets a wall of electrical repulsion about 25–30 MeV high, yet it escapes with only 4–9 MeV. Classically it never could. Gamow, Gurney and Condon showed in 1928 that it tunnels out, and that the chance per attempt is extraordinarily sensitive to energy. Here, an alpha energy of ' + Ea.toFixed(2) + ' MeV corresponds to a half-life of about <strong>' + fmtT(Math.pow(10, yp)) + '</strong>. Doubling the energy from 4 to 8 MeV shortens the half-life by more than 20 powers of ten, explaining the puzzling Geiger–Nuttall law of 1911. Tunnelling theory predicts the straight line when log half-life is plotted against 1/√E.' +
        NOTE + 'Approximate measured values for ten nuclei; the dashed line is a least-squares fit of log t½ against 1/√E. Nuclear charge also matters, so points scatter about the line.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: scanning tunnelling microscope
     ----------------------------------------------------------------------- */
  FIG['fig-qw4-stm'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var d = 0.6, mode = 0;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw4-st-d', label: 'Gap between tip and surface', min: 0.3, max: 1.2, step: 0.01, value: d, unit: ' nm', onChange: function (x) { d = x; draw(); } });
    var act = buttons(container, ['Tip at rest', 'Scan at constant current'], function (k) { mode = k; act(k); draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw4-st-d', d.toFixed(2) + ' nm');
      var c = C(), A = newSVG(svgWrap, container, 260, 'A sharp metal tip above a row of surface atoms, with the tunnelling current shown on a logarithmic bar'), svg = A.svg, fs = A.fs, W = A.W;
      var nar = W < 560, pxn = nar ? 120 : 160, L = 20, R = nar ? W - 20 : W * 0.68, base = 210, ar = 0.13 * pxn;
      var na = Math.floor((R - L) / (2 * ar)), sx = L + ((R - L) - na * 2 * ar) / 2;
      function surf(x) { var u = (x - sx) / (2 * ar) - 0.5, f = u - Math.round(u); return base - ar - Math.sqrt(Math.max(0, 1 - 4 * f * f)) * ar * 0.6; }
      for (var i = 0; i < na; i++) el('circle', { cx: sx + ar + i * 2 * ar, cy: base - ar * 0.6, r: ar, fill: BLUE, 'fill-opacity': 0.55, stroke: BLUE }, svg);
      var tx = (L + R) / 2, ty = base - ar * 1.6 - d * pxn;
      if (mode === 1) { var pts = []; for (var x = L; x <= R; x += 2) pts.push(x + ' ' + (surf(x) - d * pxn)); el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: RED, 'stroke-width': 2 }, svg); txt(svg, L + 4, surf(L) - d * pxn - 10, 'tip path', { size: fs(9), fill: RED, anchor: 'start', weight: 600 }); ty = surf(tx) - d * pxn; }
      el('path', { d: 'M' + (tx - 22) + ' ' + (ty - 70) + ' L' + (tx + 22) + ' ' + (ty - 70) + ' L' + tx + ' ' + ty + ' Z', fill: c.muted, stroke: c.ink2 }, svg);
      for (var j = 0; j < 4; j++) el('line', { x1: tx - 2 + j * 1.3, y1: ty + 2, x2: tx - 2 + j * 1.3, y2: ty + d * pxn * 0.75, stroke: AMBER, 'stroke-width': 1, 'stroke-dasharray': '2 2' }, svg);
      var kap = 5.123 * Math.sqrt(4.5), I = 1 * Math.exp(-2 * kap * (d - 0.6));
      var gx = nar ? W - 0 : W * 0.78;
      if (!nar) {
        var bt = 30, bb = 220, Yl = function (v) { return bb - (bb - bt) * (v + 4) / 7; };
        el('rect', { x: gx, y: bt, width: 30, height: bb - bt, fill: 'none', stroke: c.ink2 }, svg);
        el('rect', { x: gx, y: Yl(Math.max(-4, Math.log10(I))), width: 30, height: bb - Yl(Math.max(-4, Math.log10(I))), fill: AMBER }, svg);
        [-3, -1, 1, 3].forEach(function (e) { txt(svg, gx + 36, Yl(e) + 4, (e >= 0 ? Math.pow(10, e) : '10' + supN(e)) + ' nA', { size: fs(9), fill: c.muted, anchor: 'start' }); });
        txt(svg, gx + 15, bt - 8, 'current', { size: fs(9), fill: c.ink2 });
      }
      out.innerHTML = 'With the tip ' + d.toFixed(2) + ' nm above the surface and a small voltage applied, electrons tunnel across the vacuum gap, giving a current of about <strong>' + (I >= 0.01 ? I.toPrecision(2) : sci(I, 1)) + ' nA</strong>. Because the current falls by a factor of about ' + Math.exp(2 * kap * 0.1).toFixed(0) + ' for every 0.1 nm of extra gap, it is overwhelmingly carried by the single atom at the very end of the tip, and it is exquisitely sensitive to height. ' + (mode ? 'In constant-current mode a feedback loop raises and lowers the tip to keep the current fixed; the tip then traces the bumps of individual atoms, and a computer turns many such lines into an image.' : 'Switch to scanning to see how this is turned into an image of atoms.') +
        NOTE + 'Current ∝ e<sup>−2κd</sup> with κ = 5.12√φ nm⁻¹ for a work function φ = 4.5 eV, set to 1 nA at 0.6 nm. Schematic sizes.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the Gamow peak in the Sun
     ----------------------------------------------------------------------- */
  FIG['fig-qw4-sun'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var TM = 15.7, EG = 493;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw4-sn-t', label: 'Core temperature', min: 5, max: 40, step: 0.1, value: TM, unit: ' million K', onChange: function (x) { TM = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw4-sn-t', TM.toFixed(1) + ' million K');
      var kT = 8.617e-5 * TM * 1e6 / 1000, E0 = Math.pow(EG * kT * kT / 4, 1 / 3);
      var c = C(), A = newSVG(svgWrap, container, 270, 'Three curves against collision energy: the falling number of fast protons, the rising chance of tunnelling, and their product, a narrow Gamow peak'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: 0, x1: 30, y0: 0, y1: 1.1, xl: 'collision energy (keV)', yl: 'relative value', yt: [[0, '0'], [0.5, '0.5'], [1, '1']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      function mb(e) { return Math.exp(-e / kT); } function tun(e) { return Math.exp(-Math.sqrt(EG / e)); }
      var pk = mb(E0) * tun(E0), tmax = tun(30);
      fplot(svg, ax, o, function (e) { return mb(e); }, { stroke: RED, 'stroke-width': 2 }, 300);
      fplot(svg, ax, o, function (e) { return e < 0.05 ? 0 : tun(e) / tmax; }, { stroke: BLUE, 'stroke-width': 2 }, 300);
      fplot(svg, ax, o, function (e) { return e < 0.05 ? 0 : mb(e) * tun(e) / pk; }, { stroke: PURPLE, 'stroke-width': 3 }, 300);
      if (W < 560) { legend(svg, [[RED, 'fast protons']], o.R - 120, o.T + 12, fs, c); legend(svg, [[BLUE, 'tunnelling']], o.R - 120, o.T + 28, fs, c); legend(svg, [[PURPLE, 'fusion rate']], o.R - 120, o.T + 44, fs, c); }
      else legend(svg, [[RED, 'share of protons this fast'], [BLUE, 'chance of tunnelling (scaled)'], [PURPLE, 'fusion rate (Gamow peak)']], Math.max(o.L + 10, o.R - 500), o.T + 12, fs, c);
      var rel = Math.exp(-3 * Math.pow(EG / (4 * kT), 1 / 3)) / Math.exp(-3 * Math.pow(EG / (4 * 8.617e-5 * 15.7e6 / 1000), 1 / 3)) * Math.pow(15.7 / TM, 2 / 3);
      out.innerHTML = 'At ' + TM.toFixed(1) + ' million K the typical thermal energy is only <strong>' + kT.toFixed(2) + ' keV</strong>, but two protons repel each other with a barrier of around 500 keV before the strong force can bind them. Classically, fusion would need temperatures thousands of times higher. Fast protons become rare at high energy (red), while the chance of tunnelling grows steeply (blue). Their product, the purple <strong>Gamow peak</strong>, shows that fusion happens at around ' + E0.toFixed(1) + ' keV, a few times the thermal energy.' + (Math.abs(rel - 1) < 0.05 ? ' This is the Sun’s own core; raise or lower the temperature to see how sensitive the rate is.' : ' The rate is very sensitive to temperature: this core would fuse about ' + (rel >= 10 ? Math.round(rel).toLocaleString('en-GB') : rel.toPrecision(2)) + ' times as fast as the Sun’s (15.7 million K), counting the tunnelling factor alone.') +
        NOTE + 'Proton–proton reaction, Gamow energy 493 keV. Curves scaled to a peak of 1; the tunnelling factor exp(−√(E<sub>G</sub>/E)) is scaled to its value at 30 keV. The full rate also depends on the weak-interaction step.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qw4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Inside a barrier higher than its energy, a quantum wavefunction…', options: ['Decays exponentially', 'Is exactly zero', 'Grows', 'Oscillates faster'], answer: 0, explanation: 'It leaks in.' },
      { question: 'Making a barrier wider makes tunnelling…', options: ['Much less likely', 'More likely', 'Unaffected', 'Certain'], answer: 0, explanation: 'Roughly e^(−2κa).' },
      { question: 'Who explained alpha decay as tunnelling in 1928?', options: ['Gamow, and Gurney and Condon', 'Rutherford', 'Curie', 'Fermi'], answer: 0, explanation: 'Independently.' },
      { question: 'The Geiger–Nuttall law links half-life to…', options: ['Alpha energy', 'Atomic mass only', 'Temperature', 'Colour'], answer: 0, explanation: 'Higher energy, much shorter life.' },
      { question: 'An STM image is made by…', options: ['Measuring tunnelling current while scanning a tip', 'Shining light on the surface', 'Weighing atoms', 'X-ray diffraction'], answer: 0, explanation: 'Binnig and Rohrer, 1982.' },
      { question: 'STM current changes by about what factor for 0.1 nm in gap?', options: ['About 10', 'About 1.01', 'About 1000', 'Not at all'], answer: 0, explanation: 'That is why it sees atoms.' },
      { question: 'Without tunnelling, the Sun’s core would be…', options: ['Far too cool for fusion', 'Hotter', 'Unchanged', 'Brighter'], answer: 0, explanation: 'Classical fusion needs billions of degrees.' },
      { question: 'The Gamow peak is where…', options: ['Most fusion reactions happen', 'The Sun is brightest', 'Protons stop', 'Neutrinos are made'], answer: 0, explanation: 'Product of two competing factors.' },
      { question: 'Flash memory stores bits by…', options: ['Tunnelling charge through an insulator', 'Magnetising grains', 'Burning holes', 'Light'], answer: 0, explanation: 'Onto a floating gate.' },
      { question: 'A classical ball with less energy than a hill…', options: ['Never gets over', 'Sometimes tunnels', 'Always gets over', 'Disappears'], answer: 0, explanation: 'Only quantum particles tunnel.' }
    ]);
  };
})();
