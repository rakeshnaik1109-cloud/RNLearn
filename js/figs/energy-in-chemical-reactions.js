/* ==========================================================================
   RNLearn — The Chemistry of Everything | Energy in Chemical Reactions, Part 5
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
  var SER_PART = 5;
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
    { name: 'Measuring heat', color: '#b45309' },
    { name: 'Thermochemistry', color: '#dc2626' },
    { name: 'Free energy', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1784', icon: '🧊', era: 0, sec: 3, title: 'Ice calorimeter', text: 'Lavoisier and Laplace measure heat from reactions and from a guinea pig by the ice it melts.' },
    { year: '1840', icon: '🔄', era: 1, sec: 5, title: 'Hess’s law', text: 'Germain Hess finds that the heat of a reaction is the same whatever route is taken.' },
    { year: '1850', icon: '⚙️', era: 0, sec: 3, title: 'Heat is energy', text: 'James Joule publishes his measurement of the mechanical equivalent of heat.' },
    { year: '1865', icon: '🎲', era: 2, sec: 6, title: 'Entropy', text: 'Rudolf Clausius names entropy and states that the entropy of the universe tends to a maximum.' },
    { year: '1876', icon: '🧮', era: 2, sec: 7, title: 'Gibbs free energy', text: 'Josiah Willard Gibbs publishes the theory of chemical equilibrium and free energy.' },
    { year: '1923', icon: '📘', era: 2, sec: 8, title: 'Thermodynamics for chemists', text: 'Gilbert Lewis and Merle Randall’s textbook makes free energy a standard tool in chemistry.' }
  ];
  FIG['fig-ch5-timeline'] = function (figEl) {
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
     Figure: energy level diagrams
     ----------------------------------------------------------------------- */
  FIG['fig-ch5-lev'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var RX = [
      { n: 'Burning methane', r: 'CH₄ + 2 O₂', p: 'CO₂ + 2 H₂O(l)', dh: -890, t: 'Combustion releases a lot of heat: this is why natural gas is a fuel.' },
      { n: 'Making water', r: 'H₂ + ½ O₂', p: 'H₂O(l)', dh: -286, t: 'Hydrogen burns to water, releasing heat; fuel cells release the same energy as electricity.' },
      { n: 'Cold pack', r: 'NH₄NO₃(s) + water', p: 'NH₄⁺(aq) + NO₃⁻(aq)', dh: 25.7, t: 'Dissolving ammonium nitrate absorbs heat from the surroundings, so the pack gets cold.' },
      { n: 'Photosynthesis', r: '6 CO₂ + 6 H₂O', p: 'C₆H₁₂O₆ + 6 O₂', dh: 2803, t: 'Plants store energy from sunlight in glucose. Respiration releases it again.' }
    ], k = 0;
    var svgWrap = div('', container);
    var act = buttons(container, RX.map(function (r) { return r.n; }), function (q) { k = q; act(q); draw(); });
    var out = readout(container);
    function draw() {
      var R = RX[k], exo = R.dh < 0, c = C(), A = newSVG(svgWrap, container, 220, 'Energy level diagram showing reactants and products and the enthalpy change between them'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var top = 30, bot = 180, yR = exo ? top : bot, yP = exo ? bot : top, x0 = nar ? 20 : W * 0.2, x1 = nar ? W - 20 : W * 0.8, mid = (x0 + x1) / 2;
      el('line', { x1: x0 - 10, y1: bot + 20, x2: x0 - 10, y2: top - 20, stroke: c.ink2, 'marker-end': '' }, svg); txt(svg, x0 - 14, top - 8, 'H', { size: fs(10), fill: c.ink2, anchor: 'end' });
      el('line', { x1: x0, y1: yR, x2: mid - 30, y2: yR, stroke: BLUE, 'stroke-width': 4 }, svg); txt(svg, (x0 + mid - 30) / 2, yR - 8, R.r, { size: fs(nar ? 9 : 11), fill: BLUE });
      el('line', { x1: mid + 30, y1: yP, x2: x1, y2: yP, stroke: exo ? RED : TEAL, 'stroke-width': 4 }, svg); txt(svg, (mid + 30 + x1) / 2, yP - 8, R.p, { size: fs(nar ? 9 : 11), fill: exo ? RED : TEAL });
      arrow(svg, mid, yR, mid, yP, exo ? RED : TEAL, 2.4);
      txt(svg, mid + 8, (top + bot) / 2 + 4, 'ΔH = ' + (R.dh > 0 ? '+' : '−') + Math.abs(R.dh) + ' kJ/mol', { size: fs(10), fill: c.ink, anchor: 'start' });
      out.innerHTML = 'The <strong>enthalpy change</strong> ΔH is the heat taken in at constant pressure. ' + (exo ? 'Here the products are lower in energy than the reactants: the reaction is <strong>exothermic</strong> and gives out ' + Math.abs(R.dh) + ' kJ per mole.' : 'Here the products are higher in energy: the reaction is <strong>endothermic</strong> and absorbs ' + R.dh + ' kJ per mole.') + ' ' + R.t +
        NOTE + 'Standard enthalpy changes at 25 °C; photosynthesis per mole of glucose.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: bond energies
     ----------------------------------------------------------------------- */
  FIG['fig-ch5-bond'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var RX = [
      { n: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O(g)', br: [['C–H', 4, 413], ['O=O', 2, 498]], fo: [['C=O', 2, 799], ['O–H', 4, 463]], act: -802 },
      { n: 'H₂ + Cl₂ → 2 HCl', br: [['H–H', 1, 436], ['Cl–Cl', 1, 243]], fo: [['H–Cl', 2, 432]], act: -185 },
      { n: 'N₂ + 3 H₂ → 2 NH₃', br: [['N≡N', 1, 945], ['H–H', 3, 436]], fo: [['N–H', 6, 391]], act: -92 }
    ], k = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['Methane', 'Hydrogen chloride', 'Ammonia'], function (q) { k = q; act(q); draw(); });
    var out = readout(container);
    function draw() {
      var R = RX[k], c = C(), A = newSVG(svgWrap, container, 230, 'Stacked bars of energy needed to break bonds and energy released forming bonds'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var inn = R.br.reduce(function (s, b) { return s + b[1] * b[2]; }, 0), outE = R.fo.reduce(function (s, b) { return s + b[1] * b[2]; }, 0), mx = Math.max(inn, outE) * 1.1;
      txt(svg, W / 2, 18, R.n, { size: fs(nar ? 10 : 12), fill: c.ink, weight: 600 });
      var bw = nar ? 90 : 130, xs = [W / 2 - bw - 20, W / 2 + 20], base = 205, H = 160;
      [[R.br, BLUE, 'bonds broken (in)'], [R.fo, RED, 'bonds formed (out)']].forEach(function (g, gi) {
        var y = base, cols = gi ? [RED, AMBER] : [BLUE, TEAL];
        g[0].forEach(function (b, j) { var h = b[1] * b[2] / mx * H; el('rect', { x: xs[gi], y: y - h, width: bw, height: h, fill: cols[j % 2], 'fill-opacity': 0.75, stroke: '#fff' }, svg); if (h > 14) txt(svg, xs[gi] + bw / 2, y - h / 2 + 4, b[1] + ' × ' + b[0] + ' (' + b[2] + ')', { size: fs(nar ? 8 : 9), fill: '#fff' }); y -= h; });
        txt(svg, xs[gi] + bw / 2, y - 6, (gi ? outE : inn) + ' kJ', { size: fs(10), fill: c.ink, weight: 600 });
        txt(svg, xs[gi] + bw / 2, base + 14, g[2], { size: fs(9), fill: c.ink2 });
      });
      var est = inn - outE;
      out.innerHTML = 'Breaking bonds takes energy; forming bonds releases it. ΔH ≈ (energy to break bonds) − (energy released forming bonds) = ' + inn + ' − ' + outE + ' = <strong>' + est + ' kJ/mol</strong>. The measured value is <strong>' + R.act + ' kJ/mol</strong>. ' + (est < 0 ? 'The new bonds are stronger than the old ones, so the reaction is exothermic.' : 'The new bonds are weaker, so the reaction is endothermic.') + ' Estimates from average bond energies are usually within a few per cent, since a given bond’s strength varies slightly between molecules.' +
        NOTE + 'Average bond enthalpies in kJ/mol; gas-phase reactions.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Hess's law
     ----------------------------------------------------------------------- */
  FIG['fig-ch5-hess'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var path = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['Direct route', 'Via carbon monoxide', 'Both'], function (q) { path = q; act(q); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Enthalpy levels of carbon and oxygen, carbon monoxide, and carbon dioxide with two routes between them'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var Y = function (h) { return 30 + (-h) / 393.5 * 170; }, x0 = nar ? 15 : W * 0.15, x1 = nar ? W - 15 : W * 0.85;
      [[0, 'C + O₂', x0, x1, c.ink], [-110.5, 'CO + ½ O₂', (x0 + x1) / 2, x1, AMBER], [-393.5, 'CO₂', x0, x1, RED]].forEach(function (L) { el('line', { x1: L[2], y1: Y(L[0]), x2: L[3], y2: Y(L[0]), stroke: L[4], 'stroke-width': 3 }, svg); txt(svg, L[3] - 4, Y(L[0]) - 6, L[1], { size: fs(10), fill: L[4], anchor: 'end' }); });
      if (path !== 1) { var xa = x0 + (x1 - x0) * 0.18; arrow(svg, xa, Y(0), xa, Y(-393.5), BLUE, 2.6); txt(svg, xa + 6, Y(-200), '−393.5 kJ', { size: fs(10), fill: BLUE, anchor: 'start' }); }
      if (path !== 0) { var xb = x0 + (x1 - x0) * 0.6; arrow(svg, xb, Y(0), xb, Y(-110.5), AMBER, 2.6); txt(svg, xb + 6, Y(-55), '−110.5 kJ', { size: fs(10), fill: AMBER, anchor: 'start' }); arrow(svg, xb, Y(-110.5), xb, Y(-393.5), PURPLE, 2.6); txt(svg, xb + 6, Y(-250), '−283.0 kJ', { size: fs(10), fill: PURPLE, anchor: 'start' }); }
      out.innerHTML = 'Burning carbon to carbon dioxide releases 393.5 kJ per mole. The same change can happen in two steps, via carbon monoxide: −110.5 kJ then −283.0 kJ, totalling <strong>−393.5 kJ</strong>. In 1840 Germain Hess found that the total heat is the same whatever the route, because enthalpy depends only on the start and end states. <strong>Hess’s law</strong> lets chemists find heats of reactions that are hard to measure directly, such as C → CO, by combining reactions that are easy to measure.' +
        NOTE + 'Standard enthalpies of formation of CO and CO₂ at 25 °C.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Gibbs free energy
     ----------------------------------------------------------------------- */
  FIG['fig-ch5-g'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var RX = [
      { n: 'Ice melting', dh: 6.01, ds: 22.0 },
      { n: 'Limestone → lime', dh: 178.3, ds: 160.6 },
      { n: 'Making ammonia', dh: -91.8, ds: -198.1 },
      { n: 'Burning methane', dh: -890.3, ds: -242.8 }
    ], k = 0, T = 298;
    var svgWrap = div('', container);
    var act = buttons(container, RX.map(function (r) { return r.n; }), function (q) { k = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch5-g-t', label: 'Temperature', min: 100, max: 1500, step: 1, value: T, unit: ' K', onChange: function (x) { T = x; draw(); } });
    var out = readout(container);
    function draw() {
      var R = RX[k], G = function (t) { return R.dh - t * R.ds / 1000; }, g0 = G(100), g1 = G(1500), lo = Math.min(g0, g1, 0), hi = Math.max(g0, g1, 0), pad = (hi - lo) * 0.12 + 1;
      var c = C(), A = newSVG(svgWrap, container, 230, 'Gibbs free energy change against temperature for the chosen reaction'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 60, R: W - 16, T: 14, B: 190, x0: 100, x1: 1500, y0: lo - pad, y1: hi + pad, xl: 'temperature (K)', yl: 'ΔG (kJ/mol)' }, W);
      var ax = plotAxes(svg, c, fs, o);
      el('rect', { x: o.L, y: ax.Y(0), width: o.R - o.L, height: ax.Y(o.y0) - ax.Y(0), fill: GREEN, 'fill-opacity': 0.08 }, svg);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.ink2 }, svg);
      txt(svg, o.R - 4, ax.Y(0) + 14, 'ΔG < 0: spontaneous', { size: fs(9), fill: GREEN, anchor: 'end' });
      fplot(svg, ax, o, G, { stroke: PURPLE, 'stroke-width': 2.4 }, 100);
      el('circle', { cx: ax.X(T), cy: ax.Y(G(T)), r: 6, fill: AMBER, stroke: c.ink }, svg);
      var Tx = R.dh / (R.ds / 1000), g = G(T);
      out.innerHTML = 'Whether a reaction can go on its own depends on the <strong>Gibbs free energy</strong> change, ΔG = ΔH − TΔS. ' + R.n + ': ΔH = ' + num(R.dh, 1) + ' kJ/mol, ΔS = ' + num(R.ds, 1) + ' J/(K·mol). At ' + T + ' K, ΔG = <strong>' + num(g, 1) + ' kJ/mol</strong>: ' + (g < 0 ? 'the reaction is <strong>spontaneous</strong>.' : 'the reaction does <strong>not</strong> go on its own.') + ' ' + (R.dh > 0 && R.ds > 0 ? 'Here an endothermic reaction becomes spontaneous above ' + Math.round(Tx) + ' K, because the entropy gain wins at high temperature.' : R.dh < 0 && R.ds < 0 ? 'Here an exothermic reaction that reduces entropy is spontaneous only below about ' + Math.round(Tx) + ' K.' : '') +
        NOTE + 'Standard values at 25 °C, treated as constant with temperature.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-ch5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'An exothermic reaction has ΔH…', options: ['Negative', 'Positive', 'Zero', 'Undefined'], answer: 0, explanation: 'Heat released.' },
      { question: 'Breaking bonds…', options: ['Always takes energy', 'Always releases energy', 'Has no energy change', 'Depends on colour'], answer: 0, explanation: 'Forming releases.' },
      { question: 'Hess’s law says reaction enthalpy is…', options: ['Independent of route', 'Path-dependent', 'Always negative', 'Zero for elements'], answer: 0, explanation: 'State function.' },
      { question: 'ΔG = ΔH − TΔS. A reaction is spontaneous when…', options: ['ΔG < 0', 'ΔG > 0', 'ΔH > 0', 'ΔS < 0'], answer: 0, explanation: 'Free energy falls.' },
      { question: 'Ice melts above 0 °C because…', options: ['The entropy term wins', 'ΔH is negative', 'Bonds form', 'Pressure drops'], answer: 0, explanation: 'TΔS > ΔH.' },
      { question: 'A cold pack works by an…', options: ['Endothermic process', 'Exothermic process', 'Nuclear reaction', 'Electrical current'], answer: 0, explanation: 'Dissolving NH₄NO₃.' },
      { question: 'Entropy measures…', options: ['The number of ways energy and matter can be arranged', 'Heat content', 'Speed of reaction', 'Bond strength'], answer: 0, explanation: 'Disorder, loosely.' },
      { question: 'Who developed free energy theory in 1876?', options: ['Josiah Willard Gibbs', 'Hess', 'Lavoisier', 'Joule'], answer: 0, explanation: 'On the Equilibrium of Heterogeneous Substances.' },
      { question: 'ΔG < 0 tells you a reaction…', options: ['Can happen, but not how fast', 'Will happen instantly', 'Needs a catalyst', 'Is endothermic'], answer: 0, explanation: 'Thermodynamics, not kinetics.' },
      { question: 'C → CO₂ releases 393.5 kJ; CO → CO₂ releases 283.0. C → CO releases…', options: ['110.5 kJ', '676.5 kJ', '283.0 kJ', '393.5 kJ'], answer: 0, explanation: 'Hess’s law.' }
    ]);
  };
})();
