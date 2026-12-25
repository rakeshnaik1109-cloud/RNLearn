/* ==========================================================================
   RNLearn — The Chemistry of Everything | Chemical Bonds and Molecular Shapes, Part 3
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
  /* The Chemistry of Everything shared helpers */
  // [Z, symbol, name, mass, first ionisation energy kJ/mol, Pauling electronegativity (0 = none), group, period]
  var ELEM = [[1,'H','hydrogen',1.008,1312,2.20,1,1],[2,'He','helium',4.003,2372,0,18,1],[3,'Li','lithium',6.94,520,0.98,1,2],[4,'Be','beryllium',9.012,900,1.57,2,2],[5,'B','boron',10.81,801,2.04,13,2],[6,'C','carbon',12.011,1086,2.55,14,2],[7,'N','nitrogen',14.007,1402,3.04,15,2],[8,'O','oxygen',15.999,1314,3.44,16,2],[9,'F','fluorine',18.998,1681,3.98,17,2],[10,'Ne','neon',20.180,2081,0,18,2],[11,'Na','sodium',22.990,496,0.93,1,3],[12,'Mg','magnesium',24.305,738,1.31,2,3],[13,'Al','aluminium',26.982,578,1.61,13,3],[14,'Si','silicon',28.085,787,1.90,14,3],[15,'P','phosphorus',30.974,1012,2.19,15,3],[16,'S','sulfur',32.06,1000,2.58,16,3],[17,'Cl','chlorine',35.45,1251,3.16,17,3],[18,'Ar','argon',39.95,1521,0,18,3],[19,'K','potassium',39.098,419,0.82,1,4],[20,'Ca','calcium',40.078,590,1.00,2,4]];
  var NA = 6.02214076e23, RGAS = 8.314;
  function fsub(s) { return String(s).replace(/(\D)(\d+)/g, function (m, a, d) { return a + d.split('').map(function (x) { return '₀₁₂₃₄₅₆₇₈₉'[+x]; }).join(''); }); }
  function vleg(svg, items, x, y, fs, col) { items.forEach(function (q, i) { var yy = y + i * 16; el('line', { x1: x, y1: yy, x2: x + 18, y2: yy, stroke: q[0], 'stroke-width': 2.4, 'stroke-dasharray': q[2] || 'none' }, svg); txt(svg, x + 24, yy + 4, q[1], { size: fs(9), fill: col, anchor: 'start' }); }); }
  function wide(o, W, pw, l) { if (W > 700) { pw = pw || 640; o.L = (W - pw) / 2 + (l || 50); o.R = o.L + pw - (l || 50) - 14; } return o; }
  function pct(x, d) { return (100 * x).toFixed(d === undefined ? 1 : d) + '%'; }
  function npdf(x, m, s) { return Math.exp(-0.5 * (x - m) * (x - m) / (s * s)) / (s * Math.sqrt(2 * Math.PI)); }

  /* Series map */
  var SER_PART = 3;
  var SER_SLUGS = ['atoms-elements-and-the-mole', 'the-periodic-table-and-electron-shells', 'chemical-bonds-and-molecular-shapes', 'intermolecular-forces-and-states-of-matter', 'energy-in-chemical-reactions', 'reaction-rates-and-catalysts', 'chemical-equilibrium', 'acids-bases-and-ph', 'redox-and-electrochemistry', 'carbon-chemistry-from-fuels-to-plastics'];
  var SER_PARTS = [
    ['Atoms, Elements and the Mole', 'Lavoisier, Dalton’s atoms, balancing equations, Avogadro and the mole, isotopes and mass spectrometry.'],
    ['The Periodic Table and Electron Shells', 'Mendeleev’s table, electron shells and orbitals, and trends in size and ionisation energy.'],
    ['Chemical Bonds and Molecular Shapes', 'Ionic and covalent bonds, electronegativity, Lewis structures and VSEPR shapes.'],
    ['Intermolecular Forces and States of Matter', 'Dispersion forces, hydrogen bonds, gases, liquids, solids and phase diagrams.'],
    ['Energy in Chemical Reactions', 'Enthalpy, bond energies, Hess’s law, entropy and Gibbs free energy.'],
    ['Reaction Rates and Catalysts', 'Rate laws, half-lives, the Arrhenius equation, mechanisms, catalysts and enzymes.'],
    ['Chemical Equilibrium', 'Dynamic equilibrium, the equilibrium constant, Le Chatelier and the Haber process.'],
    ['Acids, Bases and pH', 'Brønsted acids, the pH scale, weak acids, buffers and titrations.'],
    ['Redox and Electrochemistry', 'Oxidation states, cells and electrode potentials, batteries, electrolysis and corrosion.'],
    ['Carbon Chemistry: From Fuels to Plastics', 'Hydrocarbons, functional groups, isomers and chirality, polymers and drugs.']
  ];
  var SER_SHORT = ['Atoms', 'Periodic table', 'Bonds', 'States', 'Energy', 'Rates', 'Equilibrium', 'Acids', 'Redox', 'Carbon'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: atoms, bonds and matter (Parts 1–4).'], [4, '#b45309', 'Amber: energy and change (5–7).'], [7, '#0d9488', 'Teal: reactions in practice (8–10).']];
  FIG['fig-ch-map'] = function (figEl) {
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
    { name: 'Valence and structure', color: '#b45309' },
    { name: 'Electrons and bonds', color: '#2563eb' },
    { name: 'Shapes', color: '#0d9488' }
  ];
  var EVENTS = [
    { year: '1858', icon: '🔗', era: 0, sec: 3, title: 'Valence and chains', text: 'August Kekulé and Archibald Couper propose that carbon forms four bonds and can link into chains.' },
    { year: '1874', icon: '🔺', era: 0, sec: 7, title: 'Tetrahedral carbon', text: 'Jacobus van ’t Hoff and Joseph Le Bel propose that carbon’s four bonds point to the corners of a tetrahedron.' },
    { year: '1913', icon: '🧂', era: 1, sec: 4, title: 'Salt crystal solved', text: 'The Braggs use X-ray diffraction to show that salt is a lattice of ions, with no NaCl molecules.' },
    { year: '1916', icon: '⚫', era: 1, sec: 5, title: 'Shared electron pairs', text: 'Gilbert Lewis proposes that a covalent bond is a pair of electrons shared between two atoms.' },
    { year: '1927', icon: '⚛️', era: 1, sec: 5, title: 'Quantum bond', text: 'Walter Heitler and Fritz London explain the hydrogen molecule’s bond with quantum mechanics.' },
    { year: '1932', icon: '⚖️', era: 1, sec: 6, title: 'Electronegativity', text: 'Linus Pauling introduces a scale of electronegativity from bond energies.' },
    { year: '1957', icon: '🧊', era: 2, sec: 7, title: 'VSEPR', text: 'Ronald Gillespie and Ronald Nyholm develop rules predicting molecular shapes from electron-pair repulsion.' }
  ];
  FIG['fig-ch3-timeline'] = function (figEl) {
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
     Figure: bond type from electronegativity difference
     ----------------------------------------------------------------------- */
  FIG['fig-ch3-en'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var PAIRS = [['H', 'H', 2.20, 2.20], ['C', 'H', 2.55, 2.20], ['C', 'O', 2.55, 3.44], ['O', 'H', 3.44, 2.20], ['H', 'F', 2.20, 3.98], ['Mg', 'O', 1.31, 3.44], ['Na', 'Cl', 0.93, 3.16], ['K', 'F', 0.82, 3.98]], k = 6;
    var svgWrap = div('', container);
    var act = buttons(container, PAIRS.map(function (p) { return p[0] + '–' + p[1]; }), function (q) { k = q; act(q); draw(); });
    var out = readout(container);
    function draw() {
      var P = PAIRS[k], d = Math.abs(P[2] - P[3]), ion = 1 - Math.exp(-d * d / 4);
      var c = C(), A = newSVG(svgWrap, container, 200, 'Two atoms with their shared electron cloud shifted towards the more electronegative atom, and a scale of electronegativity difference'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = W / 2, cy = 60, sep = 90, shift = (P[3] - P[2]) / 3.2 * sep * 0.5;
      var g = el('radialGradient', { id: 'ch3g' }, el('defs', {}, svg)); el('stop', { offset: '0%', 'stop-color': PURPLE, 'stop-opacity': 0.55 }, g); el('stop', { offset: '100%', 'stop-color': PURPLE, 'stop-opacity': 0 }, g);
      el('ellipse', { cx: cx + shift, cy: cy, rx: sep * 0.9 - Math.abs(shift) * 0.4, ry: 34, fill: 'url(#ch3g)' }, svg);
      [[cx - sep / 2, P[0], P[2]], [cx + sep / 2, P[1], P[3]]].forEach(function (a, i) { el('circle', { cx: a[0], cy: cy, r: 18, fill: i ? RED : BLUE, 'fill-opacity': 0.85 }, svg); txt(svg, a[0], cy + 5, a[1], { size: fs(13), fill: '#fff', weight: 600 }); txt(svg, a[0], cy + 34, 'EN ' + num(a[2], 2), { size: fs(9), fill: c.ink2 }); });
      if (d > 0.05) { txt(svg, cx - sep / 2 + (P[3] > P[2] ? 0 : 0), cy - 26, P[3] > P[2] ? 'δ+' : 'δ−', { size: fs(11), fill: c.ink }); txt(svg, cx + sep / 2, cy - 26, P[3] > P[2] ? 'δ−' : 'δ+', { size: fs(11), fill: c.ink }); }
      var L = 30, R = W - 30, y = 140, X = function (v) { return L + (R - L) * v / 3.3; };
      [[0, 0.4, TEAL, 'non-polar covalent'], [0.4, 1.8, AMBER, 'polar covalent'], [1.8, 3.3, RED, 'mostly ionic']].forEach(function (z) { el('rect', { x: X(z[0]), y: y, width: X(z[1]) - X(z[0]), height: 14, fill: z[2], 'fill-opacity': 0.3 }, svg); txt(svg, (X(z[0]) + X(z[1])) / 2, y + 30, W < 560 ? z[3].split(' ')[z[3].indexOf('mostly') === 0 ? 1 : 0] : z[3], { size: fs(W < 560 ? 8 : 9), fill: c.ink2 }); });
      el('path', { d: 'M' + X(d) + ' ' + (y - 2) + ' l-6 -10 h12 z', fill: c.ink }, svg);
      txt(svg, X(d), y - 16, 'Δ = ' + num(d, 2), { size: fs(10), fill: c.ink });
      out.innerHTML = 'In a <strong>' + P[0] + '–' + P[1] + '</strong> bond the electronegativity difference is <strong>' + num(d, 2) + '</strong>. ' + (d < 0.4 ? 'The electrons are shared almost equally: a <strong>non-polar covalent</strong> bond.' : d < 1.8 ? 'The shared electrons are pulled towards ' + (P[3] > P[2] ? P[1] : P[0]) + ', giving partial charges δ+ and δ−: a <strong>polar covalent</strong> bond.' : 'The more electronegative atom effectively takes the electron: the bond is <strong>mostly ionic</strong>, an attraction between ions.') + ' Pauling estimated the ionic character as about <strong>' + pct(ion, 0) + '</strong>. Bonds form a continuum, not two separate kinds.' +
        NOTE + 'Pauling electronegativities; ionic character 1 − exp(−Δ²/4); zone boundaries are conventional.</span>';
    }
    act(6); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the energy of a bond
     ----------------------------------------------------------------------- */
  FIG['fig-ch3-pe'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r = 74, De = 436, re = 74, a = 0.0194;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch3-pe-r', label: 'Distance between the nuclei', min: 40, max: 300, step: 1, value: r, unit: ' pm', onChange: function (x) { r = x; draw(); } });
    var out = readout(container);
    function V(x) { var e = Math.exp(-a * (x - re)); return De * (1 - e) * (1 - e) - De; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Potential energy of two hydrogen atoms against the distance between them, with a minimum at the bond length'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 40, B: 200, x0: 40, x1: 300, y0: -500, y1: 300, xl: 'distance between nuclei (pm)', yl: 'energy (kJ/mol)', yt: [[-400, '−400'], [-200, '−200'], [0, '0'], [200, '200']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.border, 'stroke-dasharray': '4 4' }, svg);
      fplot(svg, ax, o, function (x) { return Math.min(300, V(x)); }, { stroke: BLUE, 'stroke-width': 2.4 }, 300);
      el('line', { x1: ax.X(re), y1: ax.Y(-De), x2: ax.X(re), y2: ax.Y(0), stroke: RED, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, ax.X(re) + 5, ax.Y(-De / 2), 'bond energy 436', { size: fs(9), fill: RED, anchor: 'start' });
      var v = V(r); el('circle', { cx: ax.X(r), cy: ax.Y(Math.min(300, v)), r: 6, fill: AMBER, stroke: c.ink }, svg);
      var sc = Math.min(1, 80 / Math.max(r, 60)), cx = W / 2, s = (r * 0.45);
      [-1, 1].forEach(function (sg) { el('circle', { cx: cx + sg * s / 2, cy: 18, r: 9, fill: BLUE, 'fill-opacity': 0.8 }, svg); });
      var dv = V(r + 0.5) - V(r - 0.5), lab = Math.abs(r - re) < 4 ? 'balanced: no net force' : dv > 0 ? 'attraction pulls atoms together' : 'repulsion pushes atoms apart';
      txt(svg, cx + s / 2 + 16, 22, lab, { size: fs(9), fill: c.ink2, anchor: 'start' });
      out.innerHTML = 'Two hydrogen atoms far apart do not interact (energy zero). As they approach, each electron is attracted to both nuclei and the energy falls. Too close, and the nuclei repel strongly. The minimum, at <strong>74 pm</strong>, is the <strong>bond length</strong>; the depth, <strong>436 kJ/mol</strong>, is the <strong>bond energy</strong> needed to pull the atoms apart. At ' + r + ' pm the energy is <strong>' + Math.round(v) + ' kJ/mol</strong>. Every chemical bond has a curve like this; stronger bonds have deeper wells.' +
        NOTE + 'Morse potential fitted to the H₂ bond length and dissociation energy.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: VSEPR shapes in 3D
     ----------------------------------------------------------------------- */
  FIG['fig-ch3-vsepr'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var t = 1 / Math.sqrt(3), s3 = Math.sqrt(3) / 2;
    var M = [
      { n: 'CO₂', c: 'C', a: 'O', shape: 'linear', ang: '180°', b: [[1, 0, 0], [-1, 0, 0]], lp: [] },
      { n: 'BF₃', c: 'B', a: 'F', shape: 'trigonal planar', ang: '120°', b: [[1, 0, 0], [-0.5, s3, 0], [-0.5, -s3, 0]], lp: [] },
      { n: 'CH₄', c: 'C', a: 'H', shape: 'tetrahedral', ang: '109.5°', b: [[t, t, t], [-t, -t, t], [-t, t, -t], [t, -t, -t]], lp: [] },
      { n: 'NH₃', c: 'N', a: 'H', shape: 'trigonal pyramidal', ang: '107°', b: [[-t, -t, t], [-t, t, -t], [t, -t, -t]], lp: [[t, t, t]] },
      { n: 'H₂O', c: 'O', a: 'H', shape: 'bent', ang: '104.5°', b: [[-t, t, -t], [t, -t, -t]], lp: [[t, t, t], [-t, -t, t]] },
      { n: 'SF₆', c: 'S', a: 'F', shape: 'octahedral', ang: '90°', b: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], lp: [] }
    ], k = 2, rot = 30;
    var svgWrap = div('', container);
    var act = buttons(container, M.map(function (m) { return m.n; }), function (q) { k = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch3-vs-r', label: 'Rotate', min: 0, max: 360, step: 1, value: rot, unit: '°', onChange: function (x) { rot = x; draw(); } });
    var out = readout(container);
    function draw() {
      var m = M[k], c = C(), A = newSVG(svgWrap, container, 230, 'A three-dimensional ball-and-stick model of a molecule that can be rotated'), svg = A.svg, fs = A.fs, W = A.W;
      var th = rot * Math.PI / 180, tl = 0.35, cx = W / 2, cy = 115, R = 80;
      function P(v) { var x = v[0] * Math.cos(th) + v[2] * Math.sin(th), z = -v[0] * Math.sin(th) + v[2] * Math.cos(th), y = v[1] * Math.cos(tl) - z * Math.sin(tl); z = v[1] * Math.sin(tl) + z * Math.cos(tl); return [cx + R * x, cy - R * y, z]; }
      var items = [];
      m.b.forEach(function (v) { items.push(['b', P(v)]); });
      m.lp.forEach(function (v) { items.push(['l', P(v.map(function (q) { return q * 0.7; }))]); });
      items.sort(function (a, b) { return a[1][2] - b[1][2]; });
      var cP = [cx, cy, 0], drawn = false;
      items.forEach(function (it) {
        if (!drawn && it[1][2] > 0) { el('circle', { cx: cx, cy: cy, r: 20, fill: c.ink2 }, svg); txt(svg, cx, cy + 5, m.c, { size: fs(13), fill: '#fff', weight: 600 }); drawn = true; }
        var p = it[1], sz = 1 + p[2] * 0.15;
        if (it[0] === 'b') { el('line', { x1: cx, y1: cy, x2: p[0], y2: p[1], stroke: c.muted, 'stroke-width': 6 }, svg); el('circle', { cx: p[0], cy: p[1], r: 14 * sz, fill: m.a === 'H' ? '#cbd5e1' : m.a === 'O' ? RED : GREEN, stroke: c.ink2 }, svg); txt(svg, p[0], p[1] + 4, m.a, { size: fs(11), fill: m.a === 'H' ? '#111' : '#fff', weight: 600 }); }
        else { el('ellipse', { cx: (cx + p[0]) / 2 + (p[0] - cx) * 0.2, cy: (cy + p[1]) / 2 + (p[1] - cy) * 0.2, rx: 16 * sz, ry: 11 * sz, fill: PURPLE, 'fill-opacity': 0.3, stroke: PURPLE, transform: 'rotate(' + (Math.atan2(p[1] - cy, p[0] - cx) * 180 / Math.PI) + ' ' + ((cx + p[0]) / 2 + (p[0] - cx) * 0.2) + ' ' + ((cy + p[1]) / 2 + (p[1] - cy) * 0.2) + ')' }, svg); txt(svg, (cx + p[0]) / 2 + (p[0] - cx) * 0.2, (cy + p[1]) / 2 + (p[1] - cy) * 0.2 + 4, '••', { size: fs(10), fill: PURPLE }); }
      });
      if (!drawn) { el('circle', { cx: cx, cy: cy, r: 20, fill: c.ink2 }, svg); txt(svg, cx, cy + 5, m.c, { size: fs(13), fill: '#fff', weight: 600 }); }
      var dom = m.b.length + m.lp.length;
      out.innerHTML = '<strong>' + m.n + '</strong>: ' + m.b.length + ' bonded atom' + (m.b.length > 1 ? 's' : '') + (m.lp.length ? ' and ' + m.lp.length + ' lone pair' + (m.lp.length > 1 ? 's' : '') + ' (purple)' : '') + ' around the central ' + m.c + ', so ' + dom + ' electron domains. Electron pairs repel and spread as far apart as possible: this is <strong>VSEPR</strong> theory. The shape is <strong>' + m.shape + '</strong>, bond angle about ' + m.ang + '. ' + (m.lp.length ? 'Lone pairs repel more strongly than bonding pairs, squeezing the bond angles below the tetrahedral 109.5°.' : 'With no lone pairs, the atoms sit at the most symmetric arrangement.') +
        NOTE + 'Lone-pair directions drawn at ideal tetrahedral positions; measured angles quoted.</span>';
    }
    act(2); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: polar bonds, polar molecules
     ----------------------------------------------------------------------- */
  FIG['fig-ch3-dip'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ang = 104.5;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch3-di-a', label: 'Bond angle', min: 60, max: 180, step: 0.5, value: ang, unit: '°', onChange: function (x) { ang = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 200, 'A three-atom molecule with two bond dipole arrows and their sum'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = W / 2, cy = 70, L = 90, h = ang * Math.PI / 360, net = 2 * Math.cos(h);
      var p1 = [cx - L * Math.sin(h), cy + L * Math.cos(h)], p2 = [cx + L * Math.sin(h), cy + L * Math.cos(h)];
      [p1, p2].forEach(function (p) { el('line', { x1: cx, y1: cy, x2: p[0], y2: p[1], stroke: c.muted, 'stroke-width': 6 }, svg); arrow(svg, p[0] + (cx - p[0]) * 0.25, p[1] + (cy - p[1]) * 0.25, p[0] + (cx - p[0]) * 0.75, p[1] + (cy - p[1]) * 0.75, BLUE, 2.4); el('circle', { cx: p[0], cy: p[1], r: 14, fill: '#cbd5e1', stroke: c.ink2 }, svg); txt(svg, p[0], p[1] + 4, 'H', { size: fs(11), fill: '#111', weight: 600 }); });
      el('circle', { cx: cx, cy: cy, r: 20, fill: RED }, svg); txt(svg, cx, cy + 5, 'O', { size: fs(13), fill: '#fff', weight: 600 });
      if (net > 0.03) arrow(svg, cx, cy + 40 + net * 30, cx, cy + 40, RED, 3);
      txt(svg, cx, cy + 56 + net * 30, net > 0.03 ? 'net dipole' : 'no net dipole', { size: fs(9), fill: RED });
      out.innerHTML = 'Each O–H bond is polar, with electrons pulled towards oxygen (blue arrows point to the negative end). Whether the <strong>molecule</strong> is polar depends on its shape: the bond dipoles add as vectors. At ' + ang + '° the net dipole is <strong>' + num(net, 2) + '</strong> times one bond dipole. ' + (ang >= 179.5 ? 'In a straight line they cancel exactly, as in carbon dioxide, which is non-polar despite its polar bonds.' : 'Water’s real angle of 104.5° leaves a large net dipole, which is why water dissolves salts, clings to surfaces and has a high boiling point (Part 4).') +
        NOTE + 'Net dipole = 2 cos(θ/2) times the bond dipole, ignoring lone-pair contributions.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-ch3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A covalent bond is…', options: ['A shared pair of electrons', 'A transferred electron', 'A sea of electrons', 'A nuclear force'], answer: 0, explanation: 'Lewis, 1916.' },
      { question: 'Sodium chloride is held together by…', options: ['Ionic attraction in a lattice', 'Shared pairs in NaCl molecules', 'Hydrogen bonds', 'Metallic bonds'], answer: 0, explanation: 'No discrete molecules.' },
      { question: 'Which bond is most polar?', options: ['H–F', 'C–H', 'H–H', 'C–C'], answer: 0, explanation: 'Δ ≈ 1.8.' },
      { question: 'The shape of methane is…', options: ['Tetrahedral', 'Square planar', 'Linear', 'Trigonal planar'], answer: 0, explanation: '109.5°.' },
      { question: 'Water is bent because oxygen has…', options: ['Two lone pairs', 'No lone pairs', 'Six bonds', 'A double bond'], answer: 0, explanation: 'Four electron domains.' },
      { question: 'CO₂ is non-polar because…', options: ['Its bond dipoles cancel', 'Its bonds are non-polar', 'It is a gas', 'It has lone pairs on C'], answer: 0, explanation: 'Linear shape.' },
      { question: 'Bond energy is…', options: ['The depth of the energy well', 'The bond length', 'The repulsion', 'The mass'], answer: 0, explanation: 'Energy to separate atoms.' },
      { question: 'The H–H bond length is about…', options: ['74 pm', '7.4 pm', '740 pm', '0.74 pm'], answer: 0, explanation: '0.74 Å.' },
      { question: 'VSEPR predicts shapes by…', options: ['Electron-pair repulsion', 'Nuclear attraction', 'Mass', 'Colour'], answer: 0, explanation: 'Pairs spread out.' },
      { question: 'NH₃ has bond angles of about…', options: ['107°', '120°', '90°', '180°'], answer: 0, explanation: 'One lone pair.' }
    ]);
  };
})();
