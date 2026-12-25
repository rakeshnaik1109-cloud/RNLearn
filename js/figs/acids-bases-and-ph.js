/* ==========================================================================
   RNLearn — The Chemistry of Everything | Acids, Bases and pH, Part 8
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
  var SER_PART = 8;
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
    { name: 'Sour and soapy', color: '#b45309' },
    { name: 'Ions and protons', color: '#2563eb' },
    { name: 'Measuring acidity', color: '#0d9488' }
  ];
  var EVENTS = [
    { year: '1664', icon: '🌸', era: 0, sec: 3, title: 'Colour tests', text: 'Robert Boyle describes how plant extracts such as syrup of violets change colour with acids and alkalis.' },
    { year: '1887', icon: '⚡', era: 1, sec: 3, title: 'Ionic dissociation', text: 'Svante Arrhenius proposes that acids release hydrogen ions and bases hydroxide ions in water.' },
    { year: '1908', icon: '🩸', era: 2, sec: 6, title: 'Buffer equation', text: 'Lawrence Henderson relates the acidity of a buffer to the ratio of acid and base.' },
    { year: '1909', icon: '🍺', era: 2, sec: 4, title: 'The pH scale', text: 'Søren Sørensen, at the Carlsberg Laboratory, introduces pH to express hydrogen ion concentration.' },
    { year: '1923', icon: '🔁', era: 1, sec: 3, title: 'Proton donors', text: 'Johannes Brønsted and Thomas Lowry independently define acids as proton donors and bases as proton acceptors.' },
    { year: '1934', icon: '📟', era: 2, sec: 7, title: 'The pH meter', text: 'Arnold Beckman builds a practical electronic pH meter, first to test the acidity of lemon juice.' },
    { year: '2003', icon: '🌊', era: 2, sec: 8, title: 'Ocean acidification', text: 'Caldeira and Wickett warn that absorbed carbon dioxide could lower ocean pH more than in hundreds of millions of years.' }
  ];
  FIG['fig-ch8-timeline'] = function (figEl) {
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
     Figure: the pH scale
     ----------------------------------------------------------------------- */
  FIG['fig-ch8-ph'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var pH = 3;
    var items = [[0.5, 'battery acid'], [1.5, 'stomach acid'], [2.3, 'lemon juice'], [3, 'cola'], [4.5, 'tomato'], [5.6, 'clean rain'], [7, 'pure water'], [7.4, 'blood'], [8.1, 'seawater'], [9, 'baking soda'], [11, 'ammonia'], [12.5, 'bleach'], [13.5, 'drain cleaner']];
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch8-ph-p', label: 'pH', min: 0, max: 14, step: 0.1, value: pH, unit: '', onChange: function (x) { pH = x; draw(); } });
    var out = readout(container);
    function col(p) { var h = p < 7 ? 0 + p / 7 * 120 : 120 + (p - 7) / 7 * 160; return 'hsl(' + h + ',70%,50%)'; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 210, 'A coloured pH scale from 0 to 14 with everyday substances marked'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var L = 20, R = W - 20, y = 90, X = function (p) { return L + p / 14 * (R - L); };
      for (var p = 0; p < 14; p += 0.25) el('rect', { x: X(p), y: y, width: X(0.25) - X(0) + 0.5, height: 22, fill: col(p + 0.125) }, svg);
      for (p = 0; p <= 14; p += (nar ? 2 : 1)) txt(svg, X(p), y + 36, String(p), { size: fs(9), fill: c.ink2 });
      items.forEach(function (it, i) { if (nar && i % 2) return; var up = i % 2 === 0, yy = up ? y - 8 - (i % 4 === 0 ? 0 : 18) : y + 52 + (i % 4 === 1 ? 0 : 16); el('line', { x1: X(it[0]), y1: up ? y : y + 22, x2: X(it[0]), y2: up ? yy + 3 : yy - 10, stroke: c.faint }, svg); txt(svg, X(it[0]), yy, it[1], { size: fs(nar ? 8 : 9), fill: c.ink2 }); });
      el('path', { d: 'M' + X(pH) + ' ' + (y - 2) + ' l-7 -12 h14 z', fill: c.ink }, svg);
      txt(svg, L, 16, '← acidic', { size: fs(10), fill: RED, anchor: 'start' }); txt(svg, R, 16, 'basic →', { size: fs(10), fill: PURPLE, anchor: 'end' });
      var h = Math.pow(10, -pH), oh = Math.pow(10, pH - 14);
      out.innerHTML = 'pH = −log₁₀[H⁺]. At pH ' + num(pH, 1) + ', [H⁺] = <strong>' + sci(h, 2) + ' mol/L</strong> and [OH⁻] = ' + sci(oh, 2) + ' mol/L. Their product is always 10⁻¹⁴ at 25 °C, because water itself ionises slightly. Each pH unit is a <strong>factor of ten</strong>: this solution is ' + (pH < 7 ? sci(Math.pow(10, 7 - pH), 2) + ' times more acidic than pure water.' : pH > 7 ? sci(Math.pow(10, pH - 7), 2) + ' times less acidic than pure water.' : 'neutral.') +
        NOTE + 'Typical values; real substances vary.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: strong and weak acids
     ----------------------------------------------------------------------- */
  FIG['fig-ch8-weak'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var pKa = 4.76, lc = -1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch8-wk-k', label: 'Acid strength pKₐ', min: -2, max: 10, step: 0.01, value: pKa, unit: '', onChange: function (x) { pKa = x; draw(); } });
    FIG.slider(ctr, { id: 'ch8-wk-c', label: 'Concentration (log₁₀ mol/L)', min: -4, max: 0, step: 0.1, value: lc, unit: '', onChange: function (x) { lc = x; draw(); } });
    var out = readout(container);
    function solve(Ka, C0) { // charge balance [H+] = [A-] + [OH-]
      var lo = -14, hi = 1; for (var i = 0; i < 80; i++) { var m = (lo + hi) / 2, h = Math.pow(10, m), f = h - C0 * Ka / (Ka + h) - 1e-14 / h; if (f > 0) hi = m; else lo = m; } return Math.pow(10, (lo + hi) / 2); }
    function draw() {
      var Ka = Math.pow(10, -pKa), C0 = Math.pow(10, lc), h = solve(Ka, C0), alpha = Ka / (Ka + h), pH = -Math.log10(h);
      var c = C(), A = newSVG(svgWrap, container, 190, 'Molecules of acid in solution, showing the share that have given up their proton'), svg = A.svg, fs = A.fs, W = A.W;
      var n = 100, cols = W < 560 ? 20 : 25, rows = n / cols, cw = Math.min(26, (W - 40) / cols), x0 = (W - cw * cols) / 2, nd = Math.round(alpha * n);
      for (var i = 0; i < n; i++) { var x = x0 + (i % cols) * cw + cw / 2, y = 20 + Math.floor(i / cols) * cw + cw / 2, d = i < nd; el('circle', { cx: x, cy: y, r: cw * 0.34, fill: d ? AMBER : BLUE, 'fill-opacity': 0.85 }, svg); if (!d) el('circle', { cx: x + cw * 0.28, cy: y - cw * 0.22, r: cw * 0.12, fill: c.surface, stroke: c.ink2 }, svg); }
      vleg(svg, [[BLUE, 'HA (proton still attached)'], [AMBER, 'A⁻ (proton given to water)']], x0, 32 + rows * cw, fs, c.ink2);
      var name = pKa < 0 ? 'a strong acid like hydrochloric acid' : Math.abs(pKa - 4.76) < 0.3 ? 'acetic acid (vinegar)' : Math.abs(pKa - 3.86) < 0.3 ? 'lactic acid' : Math.abs(pKa - 9.2) < 0.4 ? 'hydrogen cyanide or boric acid' : 'a weak acid';
      out.innerHTML = 'HA + H₂O ⇌ H₃O⁺ + A⁻, with Kₐ = 10<sup>−pKₐ</sup>. With pKₐ = ' + num(pKa, 2) + ' (' + name + ') at ' + sci(C0, 2) + ' mol/L, <strong>' + pct(alpha, alpha < 0.01 ? 2 : 1) + '</strong> of the molecules give up their proton and the pH is <strong>' + num(pH, 2) + '</strong>. A <strong>strong acid</strong> (negative pKₐ) ionises completely. A <strong>weak acid</strong> ionises only partly; diluting it raises the fraction ionised, as Le Chatelier predicts. Strength (how readily the proton leaves) is different from concentration (how much acid there is).' +
        NOTE + 'Exact solution of the charge balance including water; 100 molecules shown, rounded.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: titration curve
     ----------------------------------------------------------------------- */
  FIG['fig-ch8-tit'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 1, vb = 12.5;
    var svgWrap = div('', container);
    var act = buttons(container, ['Strong acid (HCl)', 'Weak acid (acetic)'], function (q) { mode = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch8-ti-v', label: 'NaOH added', min: 0, max: 50, step: 0.1, value: vb, unit: ' mL', onChange: function (x) { vb = x; draw(); } });
    var out = readout(container);
    var Ca = 0.1, Va = 25, Cb = 0.1;
    function pHat(v, md) { var Ka = md ? 1.75e-5 : 1e3, tot = (Va + v) / 1000, CA = Ca * Va / 1000 / tot, Na = Cb * v / 1000 / tot, lo = -14, hi = 1;
      for (var i = 0; i < 80; i++) { var m = (lo + hi) / 2, h = Math.pow(10, m), f = h + Na - CA * Ka / (Ka + h) - 1e-14 / h; if (f > 0) hi = m; else lo = m; } return -(lo + hi) / 2; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'pH against volume of sodium hydroxide added, showing the steep rise at the equivalence point'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 44, R: W - 16, T: 14, B: 200, x0: 0, x1: 50, y0: 0, y1: 14, xl: 'NaOH added (mL)', yl: 'pH', yt: [[0, '0'], [2, '2'], [4, '4'], [6, '6'], [7, '7'], [8, '8'], [10, '10'], [12, '12'], [14, '14']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      el('rect', { x: o.L, y: ax.Y(10), width: o.R - o.L, height: ax.Y(8.2) - ax.Y(10), fill: '#db2777', 'fill-opacity': 0.08 }, svg);
      txt(svg, o.L + 4, ax.Y(10) + 10, 'phenolphthalein turns pink', { size: fs(8), fill: '#db2777', anchor: 'start' });
      el('line', { x1: ax.X(25), y1: o.T, x2: ax.X(25), y2: o.B, stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      if (mode) { el('line', { x1: ax.X(12.5), y1: o.T, x2: ax.X(12.5), y2: o.B, stroke: TEAL, 'stroke-dasharray': '3 3' }, svg); txt(svg, ax.X(12.5) + 3, o.B - 6, 'pH = pKₐ', { size: fs(8), fill: TEAL, anchor: 'start' }); }
      fplot(svg, ax, o, function (v) { return pHat(v, 1 - mode); }, { stroke: c.faint, 'stroke-width': 1.3 }, 300);
      fplot(svg, ax, o, function (v) { return pHat(v, mode); }, { stroke: BLUE, 'stroke-width': 2.6 }, 400);
      var p = pHat(vb, mode); el('circle', { cx: ax.X(vb), cy: ax.Y(p), r: 6, fill: AMBER, stroke: c.ink }, svg);
      var stage = vb < 0.5 ? 'Before any base is added.' : vb < 24 ? (mode ? 'In the <strong>buffer region</strong>, acetic acid and acetate ions together resist pH change; at half-way (12.5 mL) pH = pKₐ = 4.76.' : 'Excess strong acid keeps the pH low.') : vb <= 26 ? 'Near the <strong>equivalence point</strong> (25 mL), one drop changes the pH by several units. ' + (mode ? 'For a weak acid it lies above 7 (about 8.7), because acetate is a weak base.' : 'For a strong acid it is at pH 7.') : 'Past equivalence, excess hydroxide sets the pH.';
      out.innerHTML = '25 mL of 0.1 mol/L ' + (mode ? 'acetic acid' : 'hydrochloric acid') + ' titrated with 0.1 mol/L sodium hydroxide. At ' + num(vb, 1) + ' mL the pH is <strong>' + num(p, 2) + '</strong>. ' + stage + ' The grey curve shows the other acid.' +
        NOTE + 'Calculated from the exact charge balance; Kₐ(acetic) = 1.75 × 10⁻⁵ at 25 °C.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: buffers
     ----------------------------------------------------------------------- */
  FIG['fig-ch8-buf'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var add = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch8-bf-a', label: 'Acid (−) or base (+) added', min: -20, max: 20, step: 0.5, value: add, unit: ' mmol/L', onChange: function (x) { add = x; draw(); } });
    var out = readout(container);
    function blood(a) { // CO2/HCO3- open system: pCO2 fixed (lungs) gives H2CO3 1.2 mM; closed: let it vary
      var hco3 = 24 + a; return hco3 <= 0.1 ? 4 : 6.1 + Math.log10(hco3 / 1.2); }
    function closed(a) { var hco3 = 24 + a, co2 = 1.2 - a; if (hco3 <= 0.05) return 3; if (co2 <= 0.05) return 9; return 6.1 + Math.log10(hco3 / co2); }
    function water(a) { var x = a / 1000; if (Math.abs(x) < 1e-9) return 7; var h = x < 0 ? (-x + Math.sqrt(x * x + 4e-14)) / 2 : 1e-14 / ((x + Math.sqrt(x * x + 4e-14)) / 2); return -Math.log10(h); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'pH against acid or base added for pure water, a closed bicarbonate buffer and blood with breathing'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 44, R: W - 16, T: 14, B: 190, x0: -20, x1: 20, y0: 2, y1: 12, xl: '← acid added    base added → (mmol/L)', yl: 'pH', yt: [[2, '2'], [4, '4'], [6, '6'], [7, '7'], [7.4, ''], [8, '8'], [10, '10'], [12, '12']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      el('rect', { x: o.L, y: ax.Y(7.45), width: o.R - o.L, height: ax.Y(7.35) - ax.Y(7.45), fill: RED, 'fill-opacity': 0.15 }, svg);
      fplot(svg, ax, o, water, { stroke: c.muted, 'stroke-width': 1.8 }, 400);
      fplot(svg, ax, o, closed, { stroke: AMBER, 'stroke-width': 2.2 }, 300);
      fplot(svg, ax, o, blood, { stroke: RED, 'stroke-width': 2.6 }, 300);
      [[water, c.muted], [closed, AMBER], [blood, RED]].forEach(function (q) { el('circle', { cx: ax.X(add), cy: ax.Y(Math.max(2, Math.min(12, q[0](add)))), r: 5, fill: q[1], stroke: c.ink }, svg); });
      vleg(svg, [[c.muted, 'pure water'], [AMBER, 'bicarbonate buffer (sealed)'], [RED, 'blood (lungs adjust CO₂)']], o.L + 8, o.T + 10, fs, c.ink2);
      out.innerHTML = 'Adding ' + Math.abs(add) + ' mmol/L of ' + (add < 0 ? 'acid' : 'base') + ' changes pure water to pH <strong>' + num(water(add), 2) + '</strong>, but blood only to <strong>' + num(blood(add), 2) + '</strong>. A <strong>buffer</strong> is a weak acid with its partner base: added H⁺ is mopped up by the base, added OH⁻ by the acid. The Henderson–Hasselbalch equation gives pH = pKₐ + log([base]/[acid]). Blood uses carbonic acid and bicarbonate (pKₐ 6.1, ratio about 20 : 1, so pH 7.4), and the lungs breathe off extra CO₂, which makes it far stronger than a sealed buffer. Life requires blood pH to stay within 7.35–7.45 (shaded).' +
        NOTE + 'Simplified bicarbonate model, 24 mM HCO₃⁻ and 1.2 mM dissolved CO₂; other blood buffers (proteins, phosphate) ignored.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-ch8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A Brønsted acid is a…', options: ['Proton donor', 'Proton acceptor', 'Electron donor', 'Hydroxide source only'], answer: 0, explanation: 'Brønsted–Lowry, 1923.' },
      { question: 'pH 3 is how many times more acidic than pH 5?', options: ['100', '2', '10', '1000'], answer: 0, explanation: 'Two factors of ten.' },
      { question: 'The pH of pure water at 25 °C is…', options: ['7', '0', '14', '5.6'], answer: 0, explanation: 'Neutral.' },
      { question: 'Who introduced pH?', options: ['Sørensen', 'Arrhenius', 'Boyle', 'Lewis'], answer: 0, explanation: '1909, Carlsberg Laboratory.' },
      { question: 'A weak acid…', options: ['Only partly ionises', 'Is always dilute', 'Has pH 7', 'Fully ionises'], answer: 0, explanation: 'Strength ≠ concentration.' },
      { question: 'At the half-equivalence point of a weak acid titration…', options: ['pH = pKₐ', 'pH = 7', 'pH = 14', 'pH = 0'], answer: 0, explanation: '[HA] = [A⁻].' },
      { question: 'A buffer contains…', options: ['A weak acid and its conjugate base', 'A strong acid only', 'Pure water', 'A strong base only'], answer: 0, explanation: 'Neutralises both ways.' },
      { question: 'Normal blood pH is about…', options: ['7.4', '6.0', '8.5', '2'], answer: 0, explanation: '7.35–7.45.' },
      { question: 'The conjugate base of acetic acid is…', options: ['Acetate', 'Hydroxide', 'Water', 'Hydronium'], answer: 0, explanation: 'CH₃COO⁻.' },
      { question: 'Ocean acidification is caused by…', options: ['Absorbed CO₂ forming carbonic acid', 'Acid rain only', 'Salt', 'Plastic'], answer: 0, explanation: 'pH has fallen about 0.1.' }
    ]);
  };
})();
