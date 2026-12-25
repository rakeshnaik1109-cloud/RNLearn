/* ==========================================================================
   RNLearn — The Chemistry of Everything | Atoms, Elements and the Mole, Part 1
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
  var SER_PART = 1;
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
    { name: 'Chemical revolution', color: '#b45309' },
    { name: 'Atoms and molecules', color: '#2563eb' },
    { name: 'Counting atoms', color: '#0d9488' }
  ];
  var EVENTS = [
    { year: '1789', icon: '⚖️', era: 0, sec: 3, title: 'Lavoisier’s Traité', text: 'Antoine Lavoisier’s textbook states the conservation of mass and lists the elements known to him.' },
    { year: '1808', icon: '⚫', era: 1, sec: 4, title: 'Dalton’s atoms', text: 'John Dalton proposes that each element consists of identical atoms with a characteristic weight.' },
    { year: '1809', icon: '🎈', era: 1, sec: 5, title: 'Combining volumes', text: 'Joseph Gay-Lussac finds that gases react in simple whole-number ratios by volume.' },
    { year: '1811', icon: '🧪', era: 1, sec: 5, title: 'Avogadro’s hypothesis', text: 'Amedeo Avogadro proposes that equal volumes of gases contain equal numbers of molecules.' },
    { year: '1860', icon: '🇩🇪', era: 1, sec: 5, title: 'Karlsruhe congress', text: 'Stanislao Cannizzaro’s pamphlet, circulated at the first international chemistry congress, settles atomic weights using Avogadro’s idea.' },
    { year: '1909', icon: '🔬', era: 2, sec: 6, title: 'Perrin counts molecules', text: 'Jean Perrin’s measurements of Brownian motion give Avogadro’s number and convince sceptics that atoms are real.' },
    { year: '1919', icon: '🧲', era: 2, sec: 7, title: 'Mass spectrograph', text: 'Francis Aston’s mass spectrograph separates isotopes of many elements.' },
    { year: '2019', icon: '📏', era: 2, sec: 6, title: 'The mole redefined', text: 'The mole is redefined by fixing the Avogadro constant at exactly 6.022 140 76 × 10²³ per mole.' }
  ];
  FIG['fig-ch1-timeline'] = function (figEl) {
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
     Figure: balancing equations
     ----------------------------------------------------------------------- */
  FIG['fig-ch1-bal'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var RX = [
      { name: 'Water', l: [['H2', { H: 2 }], ['O2', { O: 2 }]], r: [['H2O', { H: 2, O: 1 }]], ans: [2, 1, 2] },
      { name: 'Methane burning', l: [['CH4', { C: 1, H: 4 }], ['O2', { O: 2 }]], r: [['CO2', { C: 1, O: 2 }], ['H2O', { H: 2, O: 1 }]], ans: [1, 2, 1, 2] },
      { name: 'Rusting', l: [['Fe', { Fe: 1 }], ['O2', { O: 2 }]], r: [['Fe2O3', { Fe: 2, O: 3 }]], ans: [4, 3, 2] },
      { name: 'Photosynthesis', l: [['CO2', { C: 1, O: 2 }], ['H2O', { H: 2, O: 1 }]], r: [['C6H12O6', { C: 6, H: 12, O: 6 }], ['O2', { O: 2 }]], ans: [6, 6, 1, 6] }
    ];
    var MASS = { H: 1.008, C: 12.011, O: 15.999, Fe: 55.845 }, COL = { H: '#94a3b8', C: '#334155', O: '#dc2626', Fe: '#b45309' };
    var k = 0, co = [1, 1, 1, 1];
    var svgWrap = div('', container);
    var act = buttons(container, RX.map(function (r) { return r.name; }), function (q) { k = q; co = [1, 1, 1, 1]; act(q); build(); });
    var ctr = div('fig-controls', container), out = readout(container);
    function build() {
      ctr.innerHTML = ''; var R = RX[k], sp = R.l.concat(R.r);
      sp.forEach(function (s, i) { FIG.slider(ctr, { id: 'ch1-b-' + i, label: 'Coefficient of ' + fsub(s[0]), min: 1, max: 8, step: 1, value: co[i], unit: '', onChange: function (x) { co[i] = x; draw(); } }); });
      draw();
    }
    function draw() {
      var R = RX[k], sp = R.l.concat(R.r), nl = R.l.length, cnt = [{}, {}], mass = [0, 0];
      sp.forEach(function (s, i) { var side = i < nl ? 0 : 1; for (var e in s[1]) { cnt[side][e] = (cnt[side][e] || 0) + co[i] * s[1][e]; mass[side] += co[i] * s[1][e] * MASS[e]; } });
      var els = Object.keys(Object.assign({}, cnt[0], cnt[1])), ok = els.every(function (e) { return cnt[0][e] === cnt[1][e]; });
      var c = C(), nar = (svgWrap.clientWidth || container.clientWidth || 700) < 560, A = newSVG(svgWrap, container, 200, 'Atom counts of each element on the two sides of a chemical equation'), svg = A.svg, fs = A.fs, W = A.W;
      var eq = sp.map(function (s, i) { return (co[i] > 1 ? co[i] + ' ' : '') + fsub(s[0]); });
      txt(svg, W / 2, 22, eq.slice(0, nl).join(' + ') + '  →  ' + eq.slice(nl).join(' + '), { size: fs(nar ? 12 : 15), fill: ok ? GREEN : c.ink, weight: 600 });
      var mx = 0; els.forEach(function (e) { mx = Math.max(mx, cnt[0][e] || 0, cnt[1][e] || 0); });
      var bw = Math.min(110, (W - 40) / els.length), x0 = (W - bw * els.length) / 2, H = 110, y0 = 165;
      els.forEach(function (e, i) {
        [0, 1].forEach(function (s) { var v = cnt[s][e] || 0, h = v / mx * H, x = x0 + i * bw + 10 + s * (bw - 20) / 2; el('rect', { x: x, y: y0 - h, width: (bw - 20) / 2 - 3, height: h, fill: COL[e], 'fill-opacity': s ? 0.55 : 0.9 }, svg); txt(svg, x + (bw - 20) / 4, y0 - h - 4, v, { size: fs(9), fill: c.ink2 }); });
        txt(svg, x0 + i * bw + bw / 2, y0 + 15, e + (cnt[0][e] === cnt[1][e] ? ' ✓' : ' ✗'), { size: fs(10), fill: cnt[0][e] === cnt[1][e] ? GREEN : RED });
      });
      txt(svg, W / 2, y0 + 30, 'solid: reactants   pale: products', { size: fs(8), fill: c.muted });
      out.innerHTML = 'Atoms are neither created nor destroyed in a reaction, only rearranged, so a balanced equation has the same number of each kind of atom on both sides. ' + (ok ? '<strong>Balanced!</strong> The mass of reactants (' + num(mass[0], 2) + ' g per mole of reaction) equals the mass of products (' + num(mass[1], 2) + ' g), as Lavoisier found.' : 'Not balanced yet: adjust the coefficients until each element matches. Reactants weigh ' + num(mass[0], 1) + ' g and products ' + num(mass[1], 1) + ' g per “mole of reaction”.') +
        NOTE + 'Change only the coefficients, never the formulas: that would change the substances.</span>';
    }
    act(0); build();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: multiple proportions
     ----------------------------------------------------------------------- */
  FIG['fig-ch1-mult'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var SET = [
      { name: 'Oxides of carbon', a: 'C', b: 'O', ma: 12.011, mb: 15.999, f: [['CO', 1, 1], ['CO2', 1, 2]] },
      { name: 'Oxides of nitrogen', a: 'N', b: 'O', ma: 14.007, mb: 15.999, f: [['N2O', 2, 1], ['NO', 1, 1], ['N2O3', 2, 3], ['NO2', 1, 2], ['N2O5', 2, 5]] },
      { name: 'Oxides of iron', a: 'Fe', b: 'O', ma: 55.845, mb: 15.999, f: [['FeO', 1, 1], ['Fe3O4', 3, 4], ['Fe2O3', 2, 3]] }
    ], k = 1;
    var svgWrap = div('', container);
    var act = buttons(container, SET.map(function (s) { return s.name; }), function (q) { k = q; act(q); draw(); });
    var out = readout(container);
    function draw() {
      var S = SET[k], c = C(), A = newSVG(svgWrap, container, 220, 'Bar chart of the mass of oxygen combining with a fixed mass of another element in several compounds'), svg = A.svg, fs = A.fs, W = A.W;
      var v = S.f.map(function (f) { return f[2] * S.mb / (f[1] * S.ma) * 100; }), base = v[0], mx = Math.max.apply(null, v) * 1.15;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 180, x0: 0, x1: S.f.length, y0: 0, y1: mx, xl: '', yl: 'g of O per 100 g of ' + S.a, xt: [] }, W, 560);
      var ax = plotAxes(svg, c, fs, o);
      v.forEach(function (y, i) { var x0 = ax.X(i + 0.18), x1 = ax.X(i + 0.82); el('rect', { x: x0, y: ax.Y(y), width: x1 - x0, height: ax.Y(0) - ax.Y(y), fill: RED, 'fill-opacity': 0.75 }, svg); txt(svg, (x0 + x1) / 2, ax.Y(y) - 4, num(y, 1) + ' g', { size: fs(9), fill: c.ink }); txt(svg, (x0 + x1) / 2, o.B + 14, fsub(S.f[i][0]), { size: fs(10), fill: c.ink }); txt(svg, (x0 + x1) / 2, o.B + 28, '× ' + num(y / base, 2), { size: fs(9), fill: PURPLE }); });
      out.innerHTML = 'Weigh how much oxygen combines with a fixed 100 g of ' + S.a + ' in each compound. The amounts are in <strong>simple whole-number ratios</strong> (purple: ' + v.map(function (y) { return num(y / base, 2); }).join(' : ') + '). Dalton saw this <strong>law of multiple proportions</strong> as strong evidence for atoms: compounds differ by whole atoms of oxygen, never by fractions of one.' +
        NOTE + 'Computed from modern atomic masses.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: how big is a mole?
     ----------------------------------------------------------------------- */
  FIG['fig-ch1-mole'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var S = [['water', 'H2O', 18.015, '💧'], ['table salt', 'NaCl', 58.44, '🧂'], ['sugar (sucrose)', 'C12H22O11', 342.30, '🍬'], ['carbon (graphite)', 'C', 12.011, '✏️'], ['gold', 'Au', 196.97, '🥇']];
    var k = 0, g = 18;
    var svgWrap = div('', container);
    var act = buttons(container, S.map(function (s) { return s[0]; }), function (q) { k = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch1-mo-g', label: 'Mass', min: 1, max: 500, step: 1, value: g, unit: ' g', onChange: function (x) { g = x; draw(); } });
    var out = readout(container);
    function draw() {
      var s = S[k], mol = g / s[2], N = mol * NA, c = C(), A = newSVG(svgWrap, container, 150, 'A chain of conversions from grams to moles to number of particles'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var boxes = [[g + ' g', 'mass'], [num(mol, 3) + ' mol', '÷ ' + num(s[2], 2) + ' g/mol'], [sci(N, 3), '× 6.022 × 10²³']], bw = Math.min(170, (W - 60) / 3), gap = (W - 3 * bw) / 4;
      boxes.forEach(function (b, i) { var x = gap + i * (bw + gap); el('rect', { x: x, y: 40, width: bw, height: 50, rx: 8, fill: [BLUE, AMBER, GREEN][i], 'fill-opacity': 0.15, stroke: [BLUE, AMBER, GREEN][i] }, svg); txt(svg, x + bw / 2, 70, b[0], { size: fs(nar ? 11 : 13), fill: c.ink, weight: 600 }); txt(svg, x + bw / 2, 108, b[1], { size: fs(9), fill: c.ink2 }); if (i < 2) arrow(svg, x + bw + 4, 65, x + bw + gap - 4, 65, c.ink2); });
      txt(svg, W / 2, 24, s[3] + ' ' + s[0] + ' (' + fsub(s[1]) + ')', { size: fs(11), fill: c.ink });
      txt(svg, gap + 2.5 * bw + 2 * gap, 132, s[1].length > 2 && s[1] !== 'NaCl' ? 'molecules' : s[1] === 'NaCl' ? 'formula units' : 'atoms', { size: fs(9), fill: c.ink2 });
      var yrs = N / 1e9 / 3.156e7;
      out.innerHTML = 'Chemists count particles by weighing them. One <strong>mole</strong> is 6.022 140 76 × 10²³ particles, the <strong>Avogadro constant</strong>, chosen so that a mole of a substance weighs its formula mass in grams. ' + g + ' g of ' + s[0] + ' is ' + num(mol, 3) + ' mol, or <strong>' + sci(N, 3) + '</strong> particles. If every one of the 8 billion people on Earth counted one particle per second, the count would take about <strong>' + (yrs > 1e6 ? sci(yrs / 8, 2) : num(yrs / 8, 0)) + ' years</strong>; the universe is 1.4 × 10¹⁰ years old.' +
        NOTE + 'Molar masses in g/mol from standard atomic weights.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: mass spectrum and isotopes
     ----------------------------------------------------------------------- */
  FIG['fig-ch1-ms'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var SET = [
      { name: 'Chlorine atoms', iso: [[34.969, 75.76, '³⁵Cl'], [36.966, 24.24, '³⁷Cl']] },
      { name: 'Bromine atoms', iso: [[78.918, 50.69, '⁷⁹Br'], [80.916, 49.31, '⁸¹Br']] },
      { name: 'Magnesium atoms', iso: [[23.985, 78.99, '²⁴Mg'], [24.986, 10.00, '²⁵Mg'], [25.983, 11.01, '²⁶Mg']] },
      { name: 'Cl₂ molecules', iso: 'cl2' }
    ], k = 0;
    var svgWrap = div('', container);
    var act = buttons(container, SET.map(function (s) { return s.name; }), function (q) { k = q; act(q); draw(); });
    var out = readout(container);
    function draw() {
      var S = SET[k], P = S.iso;
      if (P === 'cl2') { var a = 0.7576, b = 0.2424; P = [[69.938, a * a * 100, '³⁵Cl³⁵Cl'], [71.935, 2 * a * b * 100, '³⁵Cl³⁷Cl'], [73.932, b * b * 100, '³⁷Cl³⁷Cl']]; }
      var tot = P.reduce(function (s, p) { return s + p[1]; }, 0), avg = P.reduce(function (s, p) { return s + p[0] * p[1]; }, 0) / tot, mx = Math.max.apply(null, P.map(function (p) { return p[1]; }));
      var lo = Math.floor(P[0][0]) - 2, hi = Math.ceil(P[P.length - 1][0]) + 2;
      var c = C(), A = newSVG(svgWrap, container, 220, 'A mass spectrum: relative abundance against mass for the isotopes of an element'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 20, B: 180, x0: lo, x1: hi, y0: 0, y1: mx * 1.2, xl: 'mass (atomic mass units)', yl: 'relative abundance (%)' }, W);
      var ax = plotAxes(svg, c, fs, o);
      P.forEach(function (p) { el('line', { x1: ax.X(p[0]), y1: ax.Y(0), x2: ax.X(p[0]), y2: ax.Y(p[1]), stroke: BLUE, 'stroke-width': 5 }, svg); txt(svg, ax.X(p[0]), ax.Y(p[1]) - 14, p[2], { size: fs(9), fill: c.ink }); txt(svg, ax.X(p[0]), ax.Y(p[1]) - 3, num(p[1], 1) + '%', { size: fs(8), fill: c.ink2 }); });
      el('line', { x1: ax.X(avg), y1: o.T, x2: ax.X(avg), y2: o.B, stroke: RED, 'stroke-dasharray': '4 3' }, svg);
      txt(svg, ax.X(avg) + 4, o.T + 8, 'average ' + num(avg, 2), { size: fs(9), fill: RED, anchor: 'start' });
      out.innerHTML = 'A mass spectrometer turns atoms into ions, accelerates them, and sorts them by mass in a magnetic or electric field. Most elements turn out to be mixtures of <strong>isotopes</strong>: atoms with the same number of protons but different numbers of neutrons. The atomic mass on the periodic table is the abundance-weighted average, here <strong>' + num(avg, 2) + '</strong>' + (S.iso === 'cl2' ? '. For Cl₂ molecules, the two atoms combine at random, giving three peaks in the ratio about 9 : 6 : 1.' : ', which is why chlorine’s is 35.45 rather than a whole number.') +
        NOTE + 'Isotope masses and natural abundances from IUPAC tables.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-ch1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Lavoisier showed that in a reaction, total mass…', options: ['Is conserved', 'Always increases', 'Always decreases', 'Depends on temperature'], answer: 0, explanation: 'Conservation of mass.' },
      { question: 'Balance: _Fe + _O₂ → _Fe₂O₃', options: ['4, 3, 2', '2, 3, 1', '1, 1, 1', '3, 2, 1'], answer: 0, explanation: '4 Fe and 6 O on each side.' },
      { question: 'The law of multiple proportions supports…', options: ['Atoms combining in whole numbers', 'Continuous matter', 'Alchemy', 'Conservation of energy'], answer: 0, explanation: 'Dalton’s argument.' },
      { question: 'A mole contains about…', options: ['6.022 × 10²³ particles', '1000 particles', '6.022 × 10¹⁰', '12 particles'], answer: 0, explanation: 'The Avogadro constant.' },
      { question: 'The molar mass of water is about…', options: ['18 g/mol', '10 g/mol', '16 g/mol', '32 g/mol'], answer: 0, explanation: '2 × 1 + 16.' },
      { question: 'How many moles in 36 g of water?', options: ['2', '1', '0.5', '18'], answer: 0, explanation: '36/18.' },
      { question: 'Avogadro proposed that equal volumes of gases…', options: ['Contain equal numbers of molecules', 'Have equal masses', 'Are always elements', 'Contain atoms only'], answer: 0, explanation: '1811.' },
      { question: 'Isotopes differ in their number of…', options: ['Neutrons', 'Protons', 'Electrons in neutral atoms', 'Shells'], answer: 0, explanation: 'Same element, different mass.' },
      { question: 'Chlorine’s atomic mass 35.45 reflects…', options: ['A mix of ³⁵Cl and ³⁷Cl', 'Half-neutrons', 'Measurement error', 'Electron mass'], answer: 0, explanation: 'Weighted average.' },
      { question: 'Who measured Avogadro’s number from Brownian motion?', options: ['Jean Perrin', 'Dalton', 'Aston', 'Lavoisier'], answer: 0, explanation: '1909.' }
    ]);
  };
})();
