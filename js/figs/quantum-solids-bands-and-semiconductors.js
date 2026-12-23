/* ==========================================================================
   RNLearn — The Quantum World | Quantum Solids, Part 9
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
  var SER_PART = 9;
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
    { name: 'Electrons in metals', color: '#b45309' },
    { name: 'Band theory', color: '#7c3aed' },
    { name: 'Semiconductor devices', color: '#dc2626' }
  ];
  var EVENTS = [
    { year: '1900', icon: '🔌', era: 0, sec: 3, title: 'Drude’s electron gas', text: 'Paul Drude models a metal as a gas of free electrons bouncing off the ions, explaining Ohm’s law but failing on heat capacity.' },
    { year: '1928', icon: '🌊', era: 0, sec: 3, title: 'Sommerfeld’s quantum gas', text: 'Arnold Sommerfeld applies Fermi–Dirac statistics to the electrons in a metal, resolving the heat-capacity puzzle.' },
    { year: '1929', icon: '🧱', era: 1, sec: 4, title: 'Bloch waves', text: 'Felix Bloch shows that electron waves travel through a perfect crystal without scattering, in bands of allowed energy.' },
    { year: '1931', icon: '🔋', era: 1, sec: 5, title: 'Wilson’s semiconductors', text: 'Alan Wilson explains metals, insulators and semiconductors as filled and empty bands separated by gaps.' },
    { year: '1947', icon: '📻', era: 2, sec: 6, title: 'The transistor', text: 'John Bardeen and Walter Brattain, at Bell Labs, make the first transistor from germanium; William Shockley soon devises the junction transistor.' },
    { year: '1954', icon: '☀️', era: 2, sec: 8, title: 'Silicon solar cell', text: 'Daryl Chapin, Calvin Fuller and Gerald Pearson at Bell Labs make a practical silicon solar cell.' },
    { year: '1959', icon: '💾', era: 2, sec: 6, title: 'Integrated circuits', text: 'Jack Kilby and Robert Noyce independently put many transistors on a single chip.' },
    { year: '1962', icon: '🔴', era: 2, sec: 7, title: 'Visible LED', text: 'Nick Holonyak makes the first visible-light (red) light-emitting diode.' },
    { year: '1993', icon: '🔵', era: 2, sec: 7, title: 'Bright blue LED', text: 'Shuji Nakamura makes bright blue LEDs from gallium nitride, opening the way to white LED lighting.' }
  ];
  FIG['fig-qw9-timeline'] = function (figEl) {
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
     Figure: from atomic levels to bands
     ----------------------------------------------------------------------- */
  FIG['fig-qw9-band'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NS = [1, 2, 3, 4, 6, 10, 20, 50], ni = 4, fill = 0;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw9-bd-n', label: 'Atoms in a row', min: 0, max: NS.length - 1, step: 1, value: ni, unit: '', onChange: function (x) { ni = x; draw(); } });
    var act = buttons(container, ['Metal', 'Insulator', 'Semiconductor'], function (k) { fill = k; act(k); draw(); });
    var out = readout(container);
    function draw() {
      var N = NS[ni]; setVal(container, 'qw9-bd-n', N + (N === 1 ? ' atom' : ' atoms'));
      var c = C(), A = newSVG(svgWrap, container, 270, 'Energy levels of a row of atoms: each atomic level splits into as many levels as there are atoms, merging into bands separated by a gap'), svg = A.svg, fs = A.fs, W = A.W;
      var nar = W < 560, T = 20, B = 250, x0 = nar ? 70 : W * 0.3, x1 = nar ? W - 100 : W * 0.7;
      var gapE = fill === 2 ? 1.1 : 3, lo = [-1, 1], up = [1 + gapE, 3 + gapE], Emin = -1.5, Emax = up[1] + 0.5, Y = function (e) { return B - (B - T) * (e - Emin) / (Emax - Emin); };
      var bands = [[lo, BLUE], [up, RED]];
      bands.forEach(function (b, bi) {
        var mid = (b[0][0] + b[0][1]) / 2, hw = (b[0][1] - b[0][0]) / 2;
        for (var j = 1; j <= N; j++) {
          var e = N === 1 ? mid : mid - hw * Math.cos(j * Math.PI / (N + 1)), y = Y(e);
          var occ = bi === 0 ? (fill === 0 ? j <= Math.ceil(N / 2) : true) : false;
          el('line', { x1: x0, y1: y, x2: x1, y2: y, stroke: occ ? b[1] : c.muted, 'stroke-width': N > 20 ? 1 : 2, 'stroke-opacity': occ ? 0.9 : 0.6 }, svg);
        }
        if (N >= 10) { el('rect', { x: x1 + 8, y: Y(b[0][1]), width: 8, height: Y(b[0][0]) - Y(b[0][1]), fill: b[1], 'fill-opacity': 0.3 }, svg); txt(svg, x1 + 20, Y(mid) + 4, bi ? (nar ? 'conduction' : 'conduction band') : (fill === 0 ? (nar ? 'half-filled' : 'half-filled band') : (nar ? 'valence' : 'valence band')), { size: fs(9), fill: b[1], anchor: 'start' }); }
      });
      if (N >= 10) { arrow(svg, x0 - 14, Y(lo[1]), x0 - 14, Y(up[0]), AMBER, 1.6, 5); arrow(svg, x0 - 14, Y(up[0]), x0 - 14, Y(lo[1]), AMBER, 1.6, 5); txt(svg, x0 - 18, (Y(lo[1]) + Y(up[0])) / 2 + 4, 'gap ' + gapE.toFixed(1) + ' eV', { size: fs(9), fill: AMBER, anchor: 'end', weight: 600 }); }
      for (var a = 0; a < Math.min(N, 12); a++) el('circle', { cx: x0 + (x1 - x0) * (a + 0.5) / Math.min(N, 12), cy: B + 10, r: 4, fill: c.ink2 }, svg);
      var msg = ['In a <strong>metal</strong> such as sodium, each atom contributes one electron to a band that can hold two per atom, so the band is only half full. Electrons at the top have empty states just above them and can be nudged into motion by the smallest voltage: the metal conducts.', 'In an <strong>insulator</strong> such as diamond, the electrons exactly fill the lower band, and the next band lies several electronvolts above. A filled band carries no net current, because every state moving one way is matched by one moving the other, and heat cannot lift electrons across the gap.', 'A <strong>semiconductor</strong> such as silicon is an insulator with a small gap, 1.1 eV. At room temperature heat lifts a few electrons into the empty band, leaving “holes” behind, and both can carry current. Adding impurities controls how many.'];
      out.innerHTML = 'With ' + N + (N === 1 ? ' atom, each level is a single sharp line.' : ' atoms, each atomic level splits into ' + N + ' closely spaced levels as neighbouring electron waves overlap, just as two atoms make a bonding and an antibonding orbital (Part 8). ') + (N >= 10 ? 'A real crystal has about 10²³ atoms, so the levels merge into continuous <strong>bands</strong>, separated by forbidden gaps. ' : '') + msg[fill] +
        NOTE + 'Simple tight-binding model; filled levels are coloured, empty levels grey.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the Fermi–Dirac distribution
     ----------------------------------------------------------------------- */
  FIG['fig-qw9-fd'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = 300, EF = 3.24;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw9-fd-t', label: 'Temperature of sodium', min: 0, max: 6000, step: 50, value: T, unit: ' K', onChange: function (x) { T = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw9-fd-t', T + ' K');
      var kT = 8.617e-5 * Math.max(T, 1e-3), c = C(), A = newSVG(svgWrap, container, 260, 'Probability that a state is occupied against energy for electrons in sodium, a sharp step at zero temperature that softens as it warms; dashed curve shows the classical prediction'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 216, x0: 0, x1: 5, y0: 0, y1: 1.1, xl: 'electron energy (eV)', yl: 'occupation', xt: [[0, '0'], [1, '1'], [2, '2'], [3.24, 'E(F)'], [4, '4'], [5, '5']], yt: [[0, '0'], [0.5, '½'], [1, '1']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      var f = function (e) { return 1 / (Math.exp((e - EF) / kT) + 1); };
      var g = function (e) { return Math.sqrt(e / EF) * f(e); };
      var d = 'M' + ax.X(0) + ' ' + ax.Y(0); for (var i = 0; i <= 300; i++) { var e = 5 * i / 300; d += ' L' + ax.X(e).toFixed(1) + ' ' + ax.Y(g(e) * 0.9).toFixed(1); } d += ' L' + ax.X(5) + ' ' + ax.Y(0) + ' Z';
      el('path', { d: d, fill: BLUE, 'fill-opacity': 0.15, stroke: 'none' }, svg);
      fplot(svg, ax, o, f, { stroke: PURPLE, 'stroke-width': 2.6 }, 400);
      el('line', { x1: ax.X(EF), y1: o.T, x2: ax.X(EF), y2: o.B, stroke: c.muted, 'stroke-dasharray': '4 4' }, svg);
      if (T > 0) { var lab = ax.X(EF) + 8; txt(svg, lab, ax.Y(0.75), 'width ≈ kT = ' + (kT * 1000).toFixed(0) + ' meV', { size: fs(9), fill: PURPLE, anchor: 'start' }); }
      txt(svg, ax.X(1.2), ax.Y(0.25), 'filled states', { size: fs(9), fill: BLUE });
      var frac = Math.min(1, 1.5 * kT / EF);
      out.innerHTML = 'Sodium’s conduction electrons fill every state up to the <strong>Fermi energy, 3.24 eV</strong>, two per state, because of the exclusion principle. At ' + T + ' K thermal energy kT is ' + (kT * 1000).toFixed(1) + ' meV, so only electrons within about kT of the top, roughly <strong>' + (100 * frac).toFixed(1) + '%</strong> of them, can be excited into empty states above. The rest are locked deep in the “Fermi sea” with nowhere to go. This solved a puzzle of classical physics: a free electron gas should absorb heat like any gas, yet metals’ electrons barely contribute to their heat capacity. It also means the fastest electrons move at about 1000 km/s even at absolute zero.' +
        NOTE + 'Fermi–Dirac occupation f(E) = 1/[e<sup>(E−E<sub>F</sub>)/kT</sup> + 1]; the shaded area sketches the filled states in a free-electron metal. Sodium melts at 371 K; higher temperatures are shown to widen the step.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: carriers in semiconductors
     ----------------------------------------------------------------------- */
  FIG['fig-qw9-semi'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var M = [['Germanium', 0.66, 1.04e19, 6.0e18, GREEN], ['Silicon', 1.12, 2.8e19, 1.04e19, BLUE], ['Gallium arsenide', 1.42, 4.7e17, 7.0e18, RED]], T = 300;
    function ni(m, t) { var s = Math.pow(t / 300, 1.5); return Math.sqrt(m[2] * m[3]) * s * Math.exp(-m[1] / (2 * 8.617e-5 * t)); }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw9-se-t', label: 'Temperature', min: 200, max: 600, step: 5, value: T, unit: ' K', onChange: function (x) { T = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw9-se-t', T + ' K (' + (T - 273) + ' °C)');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Number of free electrons per cubic centimetre in pure germanium, silicon and gallium arsenide against temperature, on a logarithmic scale, compared with a typical doping level'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 56, R: W - 14, T: 14, B: 226, x0: 200, x1: 600, y0: 0, y1: 20, xl: 'temperature (K)', yl: 'free electrons per cm³', xt: [[200, '200'], [300, '300'], [400, '400'], [500, '500'], [600, '600']], yt: [[0, '1'], [5, '10⁵'], [10, '10¹⁰'], [15, '10¹⁵'], [20, '10²⁰']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 56; o.R = o.L + pw - 70; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      el('line', { x1: o.L, y1: ax.Y(16), x2: o.R, y2: ax.Y(16), stroke: AMBER, 'stroke-dasharray': '6 4', 'stroke-width': 2 }, svg);
      txt(svg, o.L + 6, ax.Y(16) - 6, 'doped silicon: 10¹⁶ phosphorus atoms per cm³', { size: fs(9), fill: AMBER, anchor: 'start' });
      M.forEach(function (m, i) { fplot(cl, ax, o, function (t) { return Math.log10(ni(m, t)); }, { stroke: m[4], 'stroke-width': 2.2 }, 200); var v = Math.log10(ni(m, T)); el('circle', { cx: ax.X(T), cy: ax.Y(v), r: 5, fill: m[4] }, svg); });
      var nar = W < 560;
      M.forEach(function (m, i) { legend(svg, [[m[4], m[0] + ' (' + m[1] + ' eV)']], o.R - (nar ? 150 : 190), o.B - 58 + i * 16, fs, c); });
      var s = ni(M[1], T);
      out.innerHTML = 'At ' + T + ' K pure silicon has about <strong>' + sci(s, 1) + '</strong> free electrons per cm³, germanium ' + sci(ni(M[0], T), 1) + ' and gallium arsenide ' + sci(ni(M[2], T), 1) + '. For comparison, silicon has 5 × 10²² atoms per cm³, so only about one atom in ' + sci(5e22 / s, 0) + ' gives up an electron. The number rises steeply with temperature, because heat must lift electrons across the band gap, and falls steeply with the size of the gap. Pure silicon is therefore a poor conductor. Adding one phosphorus atom per few million silicon atoms, each with one spare electron, gives a million times more carriers and makes them independent of temperature: <strong>doping</strong> is what makes semiconductors useful.' +
        NOTE + 'Intrinsic carrier density n<sub>i</sub> = √(N<sub>c</sub>N<sub>v</sub>) e<sup>−E<sub>g</sub>/2kT</sup> with standard 300 K effective densities of states scaled as T<sup>3/2</sup>; the small temperature dependence of the gap is ignored.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: band gap and LED colour
     ----------------------------------------------------------------------- */
  FIG['fig-qw9-led'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MAT = [['Silicon', 1.12, 'Silicon’s gap is “indirect”: an electron and hole cannot recombine without also making a lattice vibration, so silicon emits light very poorly. That is why LEDs are made of other materials.'], ['Gallium arsenide', 1.42, 'Infrared emission at about 870 nm, used in remote controls and optical-fibre links.'], ['AlGaInP', 1.91, 'Aluminium gallium indium phosphide gives red and amber, used in traffic lights and brake lights.'], ['InGaN (green)', 2.3, 'Indium gallium nitride with more indium gives green.'], ['InGaN (blue)', 2.7, 'Indium gallium nitride gives bright blue. Coated with a yellow phosphor, it makes white LEDs.'], ['Gallium nitride', 3.4, 'Pure gallium nitride emits in the ultraviolet, used for curing and disinfection.']], k = 4, Eg = 2.7;
    var svgWrap = div('', container);
    var act = buttons(container, MAT.map(function (m) { return m[0]; }), function (i) { k = i; Eg = MAT[i][1]; container.querySelector('#qw9-le-e').value = Eg; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw9-le-e', label: 'Band gap', min: 1.0, max: 3.6, step: 0.01, value: Eg, unit: ' eV', onChange: function (x) { Eg = x; k = -1; act(-1); draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw9-le-e', Eg.toFixed(2) + ' eV');
      var lam = HC / Eg, col = lam >= 380 && lam <= 750 ? wlCol(lam) : (lam > 750 ? '#7f1d1d' : '#4c1d95');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Energy diagram of an LED: electrons in the conduction band fall across the gap into holes in the valence band, each emitting a photon whose colour is set by the gap'), svg = A.svg, fs = A.fs, W = A.W;
      var nar = W < 560, x0 = nar ? 20 : W * 0.1, x1 = nar ? W * 0.55 : W * 0.5, Tt = 30, gapPx = 20 + 36 * Eg;
      var yc = Tt + 40, yv = yc + gapPx;
      el('rect', { x: x0, y: Tt, width: x1 - x0, height: 40, fill: RED, 'fill-opacity': 0.15, stroke: RED }, svg); txt(svg, x0 + 6, Tt + 14, 'conduction band', { size: fs(9), fill: RED, anchor: 'start' });
      el('rect', { x: x0, y: yv, width: x1 - x0, height: 40, fill: BLUE, 'fill-opacity': 0.15, stroke: BLUE }, svg); txt(svg, x0 + 6, yv + 34, 'valence band', { size: fs(9), fill: BLUE, anchor: 'start' });
      for (var i = 0; i < 5; i++) { var x = x0 + (x1 - x0) * (i + 0.5) / 5; el('circle', { cx: x, cy: yc - 8, r: 4, fill: c.ink }, svg); el('circle', { cx: x, cy: yv + 8, r: 4, fill: 'none', stroke: c.ink, 'stroke-width': 1.5 }, svg); }
      var mx = (x0 + x1) / 2; arrow(svg, mx, yc - 2, mx, yv + 2, c.ink2, 1.8, 6);
      var wx = mx + 10, wy = (yc + yv) / 2, d = 'M' + wx + ' ' + wy; for (var j = 1; j <= 60; j++) d += ' L' + (wx + j * 1.6) + ' ' + (wy + 6 * Math.sin(j * 0.6)); el('path', { d: d, fill: 'none', stroke: col, 'stroke-width': 2.5 }, svg);
      var sx = nar ? x1 + 16 : W * 0.62, sw = nar ? W - sx - 10 : W * 0.3;
      el('circle', { cx: sx + sw / 2, cy: 90, r: Math.min(46, sw / 2.4), fill: col, 'fill-opacity': 0.9, stroke: c.ink2 }, svg);
      txt(svg, sx + sw / 2, 160, Math.round(lam) + ' nm', { size: fs(18), fill: c.ink, weight: 700 }); txt(svg, sx + sw / 2, 180, lam > 750 ? 'infrared' : lam < 380 ? 'ultraviolet' : 'visible', { size: fs(10), fill: c.muted });
      out.innerHTML = 'An LED is a p–n junction in which electrons from the n side fall into holes on the p side. Each drop releases about the band-gap energy as a photon: with a gap of ' + Eg.toFixed(2) + ' eV the light has wavelength 1240/' + Eg.toFixed(2) + ' ≈ <strong>' + Math.round(lam) + ' nm</strong>. ' + (k >= 0 ? MAT[k][2] + ' ' : '') + 'Engineers tune the colour by mixing elements to adjust the gap. Blue was the hardest: gallium nitride crystals were full of defects and could not easily be made p-type, until Isamu Akasaki, Hiroshi Amano and Shuji Nakamura solved the problems around 1990.' +
        NOTE + 'Photon energy ≈ band gap; real LEDs emit a band about 20–40 nm wide.</span>';
    }
    act(4); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qw9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In a crystal, atomic energy levels…', options: ['Spread into bands', 'Stay sharp', 'Disappear', 'All merge into one'], answer: 0, explanation: 'N atoms give N levels per band.' },
      { question: 'A metal conducts because…', options: ['Its top band is partly filled', 'It has no electrons', 'Its gap is large', 'It is shiny'], answer: 0, explanation: 'Empty states lie just above the filled ones.' },
      { question: 'A filled band…', options: ['Carries no net current', 'Carries the most current', 'Is always empty', 'Emits light'], answer: 0, explanation: 'Every state is matched by its opposite.' },
      { question: 'Silicon’s band gap is about…', options: ['1.1 eV', '11 eV', '0.01 eV', '110 eV'], answer: 0, explanation: 'At 300 K, 1.12 eV.' },
      { question: 'The Fermi energy is…', options: ['The top of the filled states at absolute zero', 'The band gap', 'The ionisation energy', 'The work function'], answer: 0, explanation: '3.24 eV in sodium.' },
      { question: 'Doping with phosphorus adds…', options: ['Extra electrons', 'Holes', 'Photons', 'Protons'], answer: 0, explanation: 'n-type.' },
      { question: 'Raising temperature in a pure semiconductor…', options: ['Increases free carriers steeply', 'Removes all carriers', 'Has no effect', 'Makes it a metal'], answer: 0, explanation: 'Exponential in −Eg/2kT.' },
      { question: 'An LED’s colour is set mainly by…', options: ['Its band gap', 'Its size', 'Its voltage alone', 'Its temperature'], answer: 0, explanation: 'λ ≈ 1240/Eg nm.' },
      { question: 'Silicon is poor at emitting light because…', options: ['Its gap is indirect', 'It has no gap', 'It is a metal', 'It absorbs all light'], answer: 0, explanation: 'Momentum must be supplied by vibrations.' },
      { question: 'The first transistor was made in…', options: ['1947', '1900', '1980', '1929'], answer: 0, explanation: 'Bardeen and Brattain at Bell Labs.' }
    ]);
  };
})();
