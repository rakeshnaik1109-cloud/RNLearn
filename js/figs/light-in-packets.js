/* ==========================================================================
   RNLearn — The Quantum World | Light in Packets, Part 1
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
  var SER_PART = 1;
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
    { name: 'The puzzle of glowing bodies', color: '#b45309' },
    { name: 'Light as particles', color: '#7c3aed' },
    { name: 'Confirmations', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1860', icon: '🔥', era: 0, sec: 3, title: 'Kirchhoff’s black body', text: 'Gustav Kirchhoff shows that a perfect absorber glows with a spectrum that depends only on its temperature, setting a puzzle for forty years.' },
    { year: '1887', icon: '⚡', era: 1, sec: 5, title: 'Hertz’s sparks', text: 'Heinrich Hertz notices that ultraviolet light makes sparks jump more easily: the first sign of the photoelectric effect.' },
    { year: '1896', icon: '📈', era: 0, sec: 3, title: 'Wien’s law', text: 'Wilhelm Wien proposes a formula that fits black-body spectra at short wavelengths but fails at long ones.' },
    { year: '1900', icon: '💡', era: 0, sec: 4, title: 'Planck’s quanta', text: 'Max Planck finds a formula that fits the whole spectrum, by assuming that energy is exchanged in packets E = hf.' },
    { year: '1902', icon: '🔬', era: 1, sec: 5, title: 'Lenard’s puzzle', text: 'Philipp Lenard finds that the energy of ejected electrons depends on the colour of the light, not its brightness.' },
    { year: '1905', icon: '✨', era: 1, sec: 5, title: 'Einstein’s light quanta', text: 'Albert Einstein proposes that light itself comes in quanta, explaining the photoelectric effect.' },
    { year: '1916', icon: '📏', era: 2, sec: 6, title: 'Millikan’s test', text: 'Robert Millikan, who doubted Einstein, confirms his equation and measures Planck’s constant.' },
    { year: '1923', icon: '🎱', era: 2, sec: 7, title: 'Compton scattering', text: 'Arthur Compton shows that X-rays bounce off electrons like billiard balls, carrying momentum h/λ.' },
    { year: '1990', icon: '🛰️', era: 2, sec: 3, title: 'The perfect black body', text: 'The COBE satellite measures the cosmic microwave background: a black-body spectrum at 2.725 K, the most perfect ever seen.' },
    { year: '2019', icon: '⚖️', era: 2, sec: 8, title: 'h becomes exact', text: 'The SI fixes Planck’s constant at exactly 6.62607015 × 10⁻³⁴ J s, and defines the kilogram from it.' }
  ];
  FIG['fig-qw1-timeline'] = function (figEl) {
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
     Figure: black-body spectrum and the ultraviolet catastrophe
     ----------------------------------------------------------------------- */
  FIG['fig-qw1-bb'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = 5800, showRJ = true;
    function planck(l, T) { var x = 1.4388e7 / (l * T); return x > 700 ? 0 : 1 / (Math.pow(l, 5) * (Math.exp(x) - 1)); }
    function rj(l, T) { return T / 1.4388e7 / Math.pow(l, 4); }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw1-bb-t', label: 'Temperature', min: 1000, max: 10000, step: 100, value: T, unit: ' K', onChange: function (x) { T = x; draw(); } });
    var act = buttons(container, ['Show classical prediction', 'Hide it'], function (k) { showRJ = !k; act(k); draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw1-bb-t', T + ' K');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Black-body spectrum: brightness against wavelength at the chosen temperature, with the classical prediction rising without limit at short wavelengths'), svg = A.svg, fs = A.fs, W = A.W;
      var lp = 2.8978e6 / T, pk = planck(lp, T);
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: 0, x1: 3000, y0: 0, y1: 1.25, xl: 'wavelength (nm)', yl: 'brightness (relative)', yt: [[0, '0'], [0.5, '0.5'], [1, '1']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      for (var nm = 380; nm < 750; nm += 5) el('rect', { x: ax.X(nm), y: o.T, width: ax.X(nm + 5) - ax.X(nm) + 0.5, height: o.B - o.T, fill: wlCol(nm), 'fill-opacity': 0.16 }, svg);
      var cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      if (showRJ) fplot(cl, ax, o, function (l) { return l < 5 ? 99 : rj(l, T) / pk; }, { stroke: RED, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, 400);
      fplot(cl, ax, o, function (l) { return l < 5 ? 0 : planck(l, T) / pk; }, { stroke: PURPLE, 'stroke-width': 2.6 }, 400);
      el('line', { x1: ax.X(lp), y1: ax.Y(1), x2: ax.X(lp), y2: o.B, stroke: c.muted, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, ax.X(lp) + 4, ax.Y(1) - 6, 'peak ' + Math.round(lp) + ' nm', { size: fs(9), fill: c.ink2, anchor: 'start', weight: 600 });
      if (W < 560) { legend(svg, [[PURPLE, 'Planck (measured)']], o.R - 130, o.T + 12, fs, c); if (showRJ) legend(svg, [[RED, 'classical']], o.R - 130, o.T + 28, fs, c); }
      else legend(svg, showRJ ? [[PURPLE, 'Planck’s law (matches experiment)'], [RED, 'classical Rayleigh–Jeans law']] : [[PURPLE, 'Planck’s law (matches experiment)']], o.R - (showRJ ? 380 : 190), o.T + 12, fs, c);
      var rel = Math.pow(T / 5800, 4), col = T < 1600 ? 'dull red' : T < 3000 ? 'orange-red' : T < 4500 ? 'yellowish' : T < 7000 ? 'white' : 'bluish white';
      out.innerHTML = 'At ' + T + ' K the glow peaks at <strong>' + Math.round(lp) + ' nm</strong> (Wien’s displacement law, λ<sub>peak</sub> = 2.898 mm·K / T) and looks <strong>' + col + '</strong>. Each square metre radiates ' + (rel >= 0.1 ? rel.toFixed(rel < 10 ? 2 : 0) : rel.toFixed(3)) + ' times as much power as the Sun’s surface (5800 K), since total power grows as T⁴. Classical physics shares energy equally among all wave patterns in the cavity; because there are ever more short-wavelength patterns, it predicts the red dashed curve, which grows without limit towards the ultraviolet. Planck’s quanta cure this: a pattern of frequency f can only hold energy in lumps of hf, and at high frequency the lumps are too big to be afforded, so those modes stay nearly empty.' +
        NOTE + 'Both curves are scaled so that the Planck peak is 1. Planck: B ∝ λ⁻⁵ / (e<sup>hc/λkT</sup> − 1); Rayleigh–Jeans: B ∝ kT/λ⁴.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the photoelectric effect
     ----------------------------------------------------------------------- */
  FIG['fig-qw1-pe'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MET = [['Caesium', 2.1, TEAL], ['Sodium', 2.3, AMBER], ['Zinc', 4.3, BLUE], ['Platinum', 5.6, c0()]];
    function c0() { return '#64748b'; }
    var lam = 400, I = 50, m = 1;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw1-pe-l', label: 'Wavelength of the light', min: 180, max: 700, step: 2, value: lam, unit: ' nm', onChange: function (x) { lam = x; draw(); } });
    FIG.slider(ctr, { id: 'qw1-pe-i', label: 'Brightness', min: 0, max: 100, step: 1, value: I, unit: '%', onChange: function (x) { I = x; draw(); } });
    var act = buttons(container, MET.map(function (q) { return q[0]; }), function (k) { m = k; act(k); draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw1-pe-l', lam + ' nm'); setVal(container, 'qw1-pe-i', I + '%');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Maximum energy of ejected electrons against light frequency for four metals: straight lines with the same slope, Planck’s constant'), svg = A.svg, fs = A.fs, W = A.W;
      var nar = W < 560, E = HC / lam, f = 2.998e17 / lam / 1e15, phi = MET[m][1], K = E - phi;
      var pr = nar ? W - 14 : W * 0.66;
      var o = { L: 50, R: pr, T: 14, B: 226, x0: 0, x1: 1.7, y0: 0, y1: 4.6, xl: 'frequency (10¹⁵ Hz)', yl: 'max electron energy (eV)' };
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      for (var nm = 380; nm < 750; nm += 5) { var fv = 299.8 / nm; el('rect', { x: ax.X(299.8 / (nm + 5)), y: o.B - 6, width: Math.abs(ax.X(fv) - ax.X(299.8 / (nm + 5))) + 0.5, height: 6, fill: wlCol(nm) }, svg); }
      MET.forEach(function (q, i) { var f0 = q[1] / 4.1357; fplot(cl, ax, o, function (x) { return x < f0 ? NaN : 4.1357 * x - q[1]; }, { stroke: q[2], 'stroke-width': i === m ? 3 : 1.4, 'stroke-opacity': i === m ? 1 : 0.55 }, 200); txt(svg, ax.X(f0), o.B + (nar ? 0 : 0) - 10, '', {}); });
      el('circle', { cx: ax.X(f), cy: ax.Y(Math.max(0, K)), r: 6, fill: K > 0 ? MET[m][2] : '#fff', stroke: MET[m][2], 'stroke-width': 2 }, svg);
      if (!nar) {
        var x0 = W * 0.72, y0 = 60, h = 140;
        el('rect', { x: x0 + 70, y: y0, width: 14, height: h, fill: c.muted, rx: 2 }, svg);
        txt(svg, x0 + 77, y0 + h + 16, MET[m][0], { size: fs(9), fill: c.ink2 });
        var col = lam < 380 ? PURPLE : lam > 750 ? RED : wlCol(lam), nph = Math.round(I / 12);
        for (var i = 0; i < nph; i++) { var yy = y0 + 12 + i * (h - 24) / Math.max(1, nph - 1); var d = 'M' + (x0) + ' ' + yy; for (var s = 0; s <= 60; s += 3) d += ' L' + (x0 + s) + ' ' + (yy + 4 * Math.sin(s / 60 * 2 * Math.PI * 70 / (lam / 40))); el('path', { d: d, fill: 'none', stroke: col, 'stroke-width': 1.6 }, svg); }
        if (K > 0) for (var j = 0; j < nph; j++) { var ye = y0 + 18 + j * (h - 36) / Math.max(1, nph - 1), Lr = 12 + 14 * Math.sqrt(K); arrow(svg, x0 + 88, ye, x0 + 88 + Lr, ye - Lr * 0.4, BLUE, 1.6, 5); el('circle', { cx: x0 + 88 + Lr, cy: ye - Lr * 0.4, r: 3, fill: BLUE }, svg); }
        txt(svg, x0 + 30, y0 - 10, 'light', { size: fs(9), fill: c.muted }); if (K > 0) txt(svg, x0 + 120, y0 - 10, 'electrons', { size: fs(9), fill: BLUE });
      }
      out.innerHTML = 'Each photon of ' + lam + ' nm light carries <strong>E = hf = ' + E.toFixed(2) + ' eV</strong>. ' + MET[m][0] + ' needs <strong>' + phi + ' eV</strong> (its work function) to free an electron, so ' + (K > 0 ? 'electrons fly out with up to <strong>' + K.toFixed(2) + ' eV</strong> of kinetic energy' + (I > 0 ? ', and brighter light frees more of them (' + I + '%) without making any of them faster.' : ', but at zero brightness there are no photons and so no electrons.') : 'no electrons escape at all, however bright the light: one photon must do the whole job, and these are too weak. The threshold for ' + MET[m][0] + ' is ' + Math.round(HC / phi) + ' nm.') + ' This is what puzzled Lenard and what Einstein explained in 1905: K<sub>max</sub> = hf − φ. Every line has the same slope, Planck’s constant h, as Millikan confirmed in 1916.' +
        NOTE + 'Typical work functions; measured values vary with the surface. 1 eV = 1.602 × 10⁻¹⁹ J; h = 4.136 × 10⁻¹⁵ eV s.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Compton scattering
     ----------------------------------------------------------------------- */
  FIG['fig-qw1-comp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var th = 90, L0 = 71.1, LC = 2.426;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qw1-co-t', label: 'Scattering angle', min: 0, max: 180, step: 1, value: th, unit: '°', onChange: function (x) { th = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'qw1-co-t', th + '°');
      var c = C(), A = newSVG(svgWrap, container, 260, 'An X-ray photon scattering off an electron, and the wavelength shift against scattering angle'), svg = A.svg, fs = A.fs, W = A.W;
      var nar = W < 560, t = th * Math.PI / 180, dl = LC * (1 - Math.cos(t)), L1 = L0 + dl;
      var phi = th === 0 ? 90 : Math.atan(1 / ((1 + LC / L0) * Math.tan(t / 2))) * 180 / Math.PI;
      var cx = nar ? W * 0.5 : W * 0.25, cy = 120, R = nar ? 0 : Math.min(110, W * 0.18);
      var dw = nar ? W - 20 : W * 0.46;
      if (!nar || true) {
        var dx = nar ? W / 2 : cx, dy = nar ? 70 : cy, rr = nar ? Math.min(90, W * 0.3) : R;
        function wave(x1, y1, ang, len, lam, col) { var d = '', ca = Math.cos(ang), sa = Math.sin(ang); for (var s = 0; s <= len; s += 1.5) { var a = 5 * Math.sin(2 * Math.PI * s / lam), x = x1 + s * ca - a * sa, y = y1 + s * sa + a * ca; d += (s ? ' L' : 'M') + x + ' ' + y; } el('path', { d: d, fill: 'none', stroke: col, 'stroke-width': 1.8 }, svg); }
        wave(dx - rr - 20, dy, 0, rr + 12, 11, PURPLE);
        el('circle', { cx: dx, cy: dy, r: 7, fill: BLUE }, svg); txt(svg, dx, dy + 22, 'electron', { size: fs(9), fill: BLUE });
        wave(dx + 10 * Math.cos(-t), dy + 10 * Math.sin(-t), -t, rr, 11 * L1 / L0, AMBER);
        var pr = phi * Math.PI / 180; arrow(svg, dx, dy, dx + rr * 0.7 * Math.cos(pr), dy + rr * 0.7 * Math.sin(pr), BLUE, 2, 7);
        txt(svg, dx + (rr + 14) * Math.cos(-t), dy + (rr + 14) * Math.sin(-t) + 4, 'θ = ' + th + '°', { size: fs(9), fill: AMBER, weight: 700 });
      }
      if (!nar) {
        var o = { L: W * 0.55, R: W - 14, T: 14, B: 216, x0: 0, x1: 180, y0: 0, y1: 5.2, xl: 'scattering angle θ (°)', yl: 'shift Δλ (pm)', xt: [[0, '0'], [90, '90'], [180, '180']] };
        var ax = plotAxes(svg, c, fs, o);
        fplot(svg, ax, o, function (a) { return LC * (1 - Math.cos(a * Math.PI / 180)); }, { stroke: AMBER, 'stroke-width': 2.4 });
        el('circle', { cx: ax.X(th), cy: ax.Y(dl), r: 5.5, fill: AMBER }, svg);
      }
      out.innerHTML = 'An X-ray photon of wavelength ' + L0 + ' pm hits a nearly free electron and leaves at ' + th + '°. Its wavelength grows by <strong>Δλ = ' + dl.toFixed(2) + ' pm</strong> to ' + L1.toFixed(2) + ' pm: it has handed ' + (100 * dl / L1).toFixed(1) + '% of its energy to the electron, which recoils at ' + phi.toFixed(0) + '° below the beam. Compton derived Δλ = (h/m<sub>e</sub>c)(1 − cos θ) in 1923 by treating light as a particle with momentum p = h/λ and applying the conservation of energy and momentum, exactly as for colliding billiard balls. A classical wave would come out with the same wavelength. The constant h/m<sub>e</sub>c = 2.43 pm, the Compton wavelength, is so small that the shift is only noticeable for X-rays and gamma rays.' +
        NOTE + 'Incident wavelength 71.1 pm, the molybdenum Kα line Compton used.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: an image built from photons
     ----------------------------------------------------------------------- */
  FIG['fig-qw1-grain'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NS = [30, 300, 3000, 30000, 300000], k = 2, r = rng(11), pts = [];
    function I(x, y) { var v = 0.08; v += Math.exp(-((x - 0.3) * (x - 0.3) + (y - 0.45) * (y - 0.45)) / 0.012); v += Math.exp(-((x - 0.7) * (x - 0.7) + (y - 0.45) * (y - 0.45)) / 0.012); var d = Math.sqrt((x - 0.5) * (x - 0.5) + (y - 0.5) * (y - 0.5)); if (y > 0.55 && Math.abs(d - 0.3) < 0.04) v += 0.9; if (Math.abs(d - 0.45) < 0.025) v += 0.6; return v; }
    while (pts.length < 300000) { var x = r(), y = r(); if (r() * 1.7 < I(x, y)) pts.push([x, y]); }
    var cv = document.createElement('canvas'); cv.style.cssText = 'display:block;margin:0 auto;border-radius:6px;max-width:100%'; container.appendChild(cv);
    var act = buttons(container, NS.map(function (n) { return n.toLocaleString('en-GB') + ' photons'; }), function (i) { k = i; act(i); draw(); });
    var out = readout(container);
    function draw() {
      var w = Math.min(320, (container.clientWidth || 600) - 20), dpr = window.devicePixelRatio || 1;
      cv.width = w * dpr; cv.height = w * dpr; cv.style.width = w + 'px'; cv.style.height = w + 'px';
      var g = cv.getContext('2d'); g.scale(dpr, dpr); g.fillStyle = '#05060a'; g.fillRect(0, 0, w, w);
      var n = NS[k], a = Math.max(0.06, Math.min(1, 300 / n * 2));
      g.fillStyle = 'rgba(255,230,120,' + a + ')';
      var s = n > 30000 ? 1 : n > 3000 ? 1.4 : 2.4;
      for (var i = 0; i < n; i++) g.fillRect(pts[i][0] * w - s / 2, pts[i][1] * w - s / 2, s, s);
      var t550 = 1e-12 * 550e-9 / (6.626e-34 * 2.998e8);
      out.innerHTML = 'With <strong>' + n.toLocaleString('en-GB') + '</strong> photons the picture is ' + (n < 1000 ? 'just scattered dots: each photon lands at one random spot, more likely where the light is bright.' : n < 30000 ? 'starting to appear out of the grain.' : 'smooth, and the graininess is hidden.') + ' Light is always detected in whole photons. The relative noise in a pixel that collects N photons is about 1/√N, so dim images look grainy: this “shot noise” limits night photography, astronomy and medical X-ray imaging. A green 1-picowatt beam still delivers about ' + (t550 / 1e6).toFixed(1) + ' million photons a second; a 1-watt lamp delivers about 10¹⁸.' +
        NOTE + 'Synthetic image; each photon is placed at random with probability proportional to the brightness of the picture at that point.</span>';
    }
    act(2); draw();
    onResize(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qw1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Classical physics predicted that a hot cavity would radiate…', options: ['Unlimited energy at short wavelengths', 'No ultraviolet at all', 'Only visible light', 'The Planck spectrum'], answer: 0, explanation: 'The ultraviolet catastrophe.' },
      { question: 'Planck’s quantum of energy for frequency f is…', options: ['hf', 'h/f', 'f/h', 'hf²'], answer: 0, explanation: 'E = hf.' },
      { question: 'As a body gets hotter, the peak of its glow…', options: ['Moves to shorter wavelengths', 'Moves to longer wavelengths', 'Stays fixed', 'Disappears'], answer: 0, explanation: 'Wien’s law, λ ∝ 1/T.' },
      { question: 'In the photoelectric effect, brighter light gives…', options: ['More electrons, not faster ones', 'Faster electrons', 'No change', 'Slower electrons'], answer: 0, explanation: 'Each photon frees at most one electron.' },
      { question: 'Light below the threshold frequency…', options: ['Frees no electrons, however bright', 'Frees slow electrons', 'Frees electrons after a delay', 'Melts the metal'], answer: 0, explanation: 'One photon must supply the work function.' },
      { question: 'The slope of K<sub>max</sub> against frequency is…', options: ['Planck’s constant', 'The work function', 'The speed of light', 'The electron charge'], answer: 0, explanation: 'Millikan measured h this way.' },
      { question: 'Compton scattering showed that photons carry…', options: ['Momentum h/λ', 'Electric charge', 'Mass', 'Spin 2'], answer: 0, explanation: 'Billiard-ball kinematics.' },
      { question: 'The Compton shift is largest at a scattering angle of…', options: ['180°', '0°', '45°', '90°'], answer: 0, explanation: 'Δλ = 2h/m<sub>e</sub>c when backscattered.' },
      { question: 'Who first proposed that light itself is made of quanta?', options: ['Einstein, 1905', 'Planck, 1900', 'Newton, 1704', 'Compton, 1923'], answer: 0, explanation: 'Planck quantised only the exchange of energy.' },
      { question: 'The most perfect black-body spectrum measured is…', options: ['The cosmic microwave background', 'The Sun', 'A light bulb', 'A laser'], answer: 0, explanation: 'COBE, 2.725 K.' }
    ]);
  };
})();
