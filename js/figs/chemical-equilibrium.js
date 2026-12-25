/* ==========================================================================
   RNLearn — The Chemistry of Everything | Chemical Equilibrium, Part 7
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
  var SER_PART = 7;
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
    { name: 'Reactions that stop', color: '#b45309' },
    { name: 'Laws of equilibrium', color: '#2563eb' },
    { name: 'Bread from air', color: '#0d9488' }
  ];
  var EVENTS = [
    { year: '1803', icon: '🏜️', era: 0, sec: 3, title: 'Berthollet’s salt lakes', text: 'Claude-Louis Berthollet, after seeing soda form on Egyptian lake shores, argues that reactions can run backwards when products are in excess.' },
    { year: '1864', icon: '⚖️', era: 1, sec: 4, title: 'Law of mass action', text: 'Cato Guldberg and Peter Waage propose that the forward and backward rates depend on concentrations, leading to the equilibrium constant.' },
    { year: '1884', icon: '↩️', era: 1, sec: 6, title: 'Le Chatelier’s principle', text: 'Henry Le Chatelier states that a system at equilibrium shifts to counteract a change imposed on it.' },
    { year: '1909', icon: '🧪', era: 2, sec: 7, title: 'Haber’s ammonia', text: 'Fritz Haber demonstrates continuous synthesis of ammonia from nitrogen and hydrogen at high pressure.' },
    { year: '1913', icon: '🏭', era: 2, sec: 7, title: 'Industrial scale', text: 'Carl Bosch’s team at BASF opens the first industrial ammonia plant at Oppau.' },
    { year: '2008', icon: '🌾', era: 2, sec: 8, title: 'Feeding billions', text: 'Erisman and colleagues estimate that nearly half the world’s people are fed thanks to synthetic nitrogen fertiliser.' }
  ];
  FIG['fig-ch7-timeline'] = function (figEl) {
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
     Figure: approaching equilibrium
     ----------------------------------------------------------------------- */
  FIG['fig-ch7-app'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var kf = 0.3, kr = 0.1, start = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch7-ap-f', label: 'Forward rate constant', min: 0.02, max: 0.5, step: 0.01, value: kf, unit: '', onChange: function (x) { kf = x; draw(); } });
    FIG.slider(ctr, { id: 'ch7-ap-r', label: 'Backward rate constant', min: 0.02, max: 0.5, step: 0.01, value: kr, unit: '', onChange: function (x) { kr = x; draw(); } });
    var act = buttons(container, ['Start with pure A', 'Start with pure B'], function (q) { start = q; act(q); draw(); });
    var out = readout(container);
    function draw() {
      var Beq = kf / (kf + kr), B0 = start, Bt = function (t) { return Beq + (B0 - Beq) * Math.exp(-(kf + kr) * t); };
      var c = C(), A = newSVG(svgWrap, container, 230, 'Concentrations of A and B against time approaching constant equilibrium values'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 190, x0: 0, x1: 30, y0: 0, y1: 1.05, xl: 'time', yl: 'concentration', yt: [[0, '0'], [0.5, '0.5'], [1, '1']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (t) { return 1 - Bt(t); }, { stroke: BLUE, 'stroke-width': 2.4 }, 200);
      fplot(svg, ax, o, Bt, { stroke: RED, 'stroke-width': 2.4 }, 200);
      el('line', { x1: o.L, y1: ax.Y(Beq), x2: o.R, y2: ax.Y(Beq), stroke: RED, 'stroke-dasharray': '3 4', 'stroke-opacity': 0.6 }, svg);
      vleg(svg, [[BLUE, '[A]'], [RED, '[B]']], o.R - 60, o.T + 10, fs, c.ink2);
      out.innerHTML = 'For A ⇌ B, the forward rate is k<sub>f</sub>[A] and the backward rate k<sub>b</sub>[B]. As A turns into B the forward rate falls and the backward rate rises until they are equal. Then the concentrations stop changing, though molecules keep converting both ways: a <strong>dynamic equilibrium</strong>. Here [B]/[A] settles at <strong>K = k<sub>f</sub>/k<sub>b</sub> = ' + num(kf / kr, 2) + '</strong>, with ' + pct(Beq, 0) + ' B, <em>whichever side you start from</em>.' +
        NOTE + 'First-order forward and backward reactions; total concentration 1.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: disturbing an equilibrium (N2O4 / NO2)
     ----------------------------------------------------------------------- */
  FIG['fig-ch7-lc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Kc = 4.61e-3, st, hist;
    function eq(a, b) { var n = a + b / 2; // total N2O4 equivalents; solve (2x)^2 / (n - x) = Kc  with x = N2O4 dissociated
      var x = (-Kc + Math.sqrt(Kc * Kc + 16 * Kc * n)) / 8; return [n - x, 2 * x]; }
    function reset() { st = eq(0.05, 0); hist = [['start', st[0], st[1]]]; }
    reset();
    var svgWrap = div('', container);
    var row = div('', container); row.style.cssText = ROW_CSS;
    [['Add N₂O₄', function () { st = eq(st[0] + 0.03, st[1]); return 'add N₂O₄'; }], ['Add NO₂', function () { st = eq(st[0], st[1] + 0.03); return 'add NO₂'; }], ['Halve the volume', function () { st = eq(st[0] * 2, st[1] * 2); return 'compress'; }], ['Double the volume', function () { st = eq(st[0] / 2, st[1] / 2); return 'expand'; }]].forEach(function (q) { btn(q[0], row).addEventListener('click', function () { var before = [st[0], st[1]], lab = q[1](); hist.push([lab, st[0], st[1], before]); if (hist.length > 6) hist.splice(1, 1); draw(); }); });
    btn('Reset', row).addEventListener('click', function () { reset(); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 220, 'Bars of N2O4 and NO2 concentrations after each change, with the gas colour shown'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var mx = 0; hist.forEach(function (h) { mx = Math.max(mx, h[1], h[2]); }); mx *= 1.15;
      var n = hist.length, gw = (W - 30) / n, H = 140, base = 170;
      hist.forEach(function (h, i) {
        var x = 15 + i * gw; [[h[1], '#94a3b8'], [h[2], '#b45309']].forEach(function (v, j) { var hh = v[0] / mx * H; el('rect', { x: x + gw * 0.12 + j * gw * 0.36, y: base - hh, width: gw * 0.34, height: hh, fill: v[1], 'fill-opacity': 0.85 }, svg); });
        var b = Math.min(1, h[2] / 0.06); el('rect', { x: x + gw * 0.2, y: 8, width: gw * 0.6, height: 14, rx: 3, fill: 'rgb(' + Math.round(250 - 70 * b) + ',' + Math.round(240 - 150 * b) + ',' + Math.round(230 - 200 * b) + ')', stroke: c.border }, svg);
        txt(svg, x + gw / 2, base + 14, h[0], { size: fs(nar ? 8 : 9), fill: c.ink2 });
      });
      vleg(svg, [['#94a3b8', 'N₂O₄ (colourless)'], ['#b45309', 'NO₂ (brown)']], 16, base + 28, fs, c.ink2);
      var L = hist[hist.length - 1], Q = L[3] ? L[3][1] * L[3][1] / L[3][0] : null;
      out.innerHTML = 'Dinitrogen tetroxide splits into brown nitrogen dioxide: N₂O₄ ⇌ 2 NO₂, with K<sub>c</sub> = [NO₂]²/[N₂O₄] = 0.0046 mol/L at 25 °C. ' + (L[3] ? 'Straight after the change, the reaction quotient Q = ' + sci(Q, 2) + ' ' + (Q > Kc ? 'exceeds K, so some NO₂ recombines' : 'is below K, so more N₂O₄ splits') + ' until Q = K again. ' : '') + '<strong>Le Chatelier’s principle</strong>: the equilibrium shifts to partly undo any change. Adding a substance shifts it away from that substance; squeezing the gas favours the side with fewer molecules (N₂O₄). The colour bars show the brown intensity.' +
        NOTE + 'Equilibrium solved exactly at constant temperature after each change; concentrations in mol/L.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: free energy and the equilibrium constant
     ----------------------------------------------------------------------- */
  FIG['fig-ch7-k'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dg = -10, T = 298;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch7-k-g', label: 'Standard free energy change ΔG°', min: -60, max: 60, step: 1, value: dg, unit: ' kJ/mol', onChange: function (x) { dg = x; draw(); } });
    var out = readout(container);
    function draw() {
      var K = Math.exp(-dg * 1000 / (RGAS * T)), fB = K / (1 + K);
      var c = C(), A = newSVG(svgWrap, container, 200, 'The equilibrium constant on a log scale against standard free energy change, and the share of product at equilibrium'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 150, x0: -60, x1: 60, y0: -11, y1: 11, xl: 'ΔG° (kJ/mol)', yl: 'log₁₀ K', yt: [[-10, '−10'], [-5, '−5'], [0, '0'], [5, '5'], [10, '10']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.border }, svg);
      fplot(svg, ax, o, function (g) { return -g * 1000 / (RGAS * T) / Math.LN10; }, { stroke: PURPLE, 'stroke-width': 2.4 }, 100);
      el('circle', { cx: ax.X(dg), cy: ax.Y(Math.log10(K)), r: 6, fill: AMBER, stroke: c.ink }, svg);
      var bx = o.L, bw = o.R - o.L, by = 172;
      el('rect', { x: bx, y: by, width: bw * (1 - fB), height: 14, fill: BLUE, 'fill-opacity': 0.7 }, svg); el('rect', { x: bx + bw * (1 - fB), y: by, width: bw * fB, height: 14, fill: RED, 'fill-opacity': 0.7 }, svg);
      txt(svg, bx, by + 28, 'A ' + pct(1 - fB, 1), { size: fs(9), fill: BLUE, anchor: 'start' }); txt(svg, bx + bw, by + 28, 'B ' + pct(fB, 1), { size: fs(9), fill: RED, anchor: 'end' });
      out.innerHTML = 'The equilibrium constant is set by the standard free energy change: <strong>ΔG° = −RT ln K</strong>. At 25 °C, every 5.7 kJ/mol makes K ten times bigger or smaller. With ΔG° = ' + dg + ' kJ/mol, K = <strong>' + (Math.abs(Math.log10(K)) > 3 ? sci(K, 2) : num(K, 3)) + '</strong>, so a simple A ⇌ B mixture ends up ' + pct(fB, 1) + ' B. ' + (Math.abs(dg) > 40 ? 'With |ΔG°| this large the reaction is effectively complete in one direction.' : 'When ΔG° is small, both sides are present in comparable amounts.') +
        NOTE + 'T = 298 K; A ⇌ B with no change in molecule number.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the Haber process
     ----------------------------------------------------------------------- */
  FIG['fig-ch7-hab'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = 450, P = 200;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch7-ha-t', label: 'Temperature', min: 250, max: 700, step: 5, value: T, unit: ' °C', onChange: function (x) { T = x; draw(); } });
    FIG.slider(ctr, { id: 'ch7-ha-p', label: 'Pressure', min: 10, max: 400, step: 5, value: P, unit: ' bar', onChange: function (x) { P = x; draw(); } });
    var out = readout(container);
    function Kp(tc) { var t = tc + 273.15; return Math.exp(-(-91800 - t * -198.1) / (RGAS * t)); }
    function yNH3(tc, p) { var K = Kp(tc), lo = 0, hi = 0.9999; for (var i = 0; i < 60; i++) { var x = (lo + hi) / 2, n = 4 - 2 * x, y = 2 * x / n, yn = (1 - x) / n, yh = 3 * (1 - x) / n, q = y * y / (yn * yh * yh * yh * p * p); if (q < K) lo = x; else hi = x; } var x2 = (lo + hi) / 2; return 2 * x2 / (4 - 2 * x2); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Equilibrium percentage of ammonia against temperature at several pressures'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 195, x0: 250, x1: 700, y0: 0, y1: 100, xl: 'temperature (°C)', yl: 'ammonia at equilibrium (%)' }, W);
      var ax = plotAxes(svg, c, fs, o);
      el('rect', { x: ax.X(400), y: o.T, width: ax.X(500) - ax.X(400), height: o.B - o.T, fill: GREEN, 'fill-opacity': 0.08 }, svg);
      txt(svg, ax.X(450), o.T + 10, 'industrial', { size: fs(8), fill: GREEN });
      [[50, c.faint], [100, c.muted], [300, c.ink2]].forEach(function (q) { fplot(svg, ax, o, function (t) { return 100 * yNH3(t, q[0]); }, { stroke: q[1], 'stroke-width': 1.4 }, 100); txt(svg, ax.X(690), ax.Y(100 * yNH3(690, q[0])) - 4, q[0] + ' bar', { size: fs(8), fill: q[1], anchor: 'end' }); });
      fplot(svg, ax, o, function (t) { return 100 * yNH3(t, P); }, { stroke: TEAL, 'stroke-width': 2.6 }, 150);
      var y = yNH3(T, P); el('circle', { cx: ax.X(T), cy: ax.Y(100 * y), r: 6, fill: AMBER, stroke: c.ink }, svg);
      var rate = Math.exp(-160000 / RGAS * (1 / (T + 273.15) - 1 / 723.15));
      out.innerHTML = 'N₂ + 3 H₂ ⇌ 2 NH₃ releases heat and turns four gas molecules into two. By Le Chatelier, <strong>low temperature and high pressure</strong> favour ammonia. At ' + T + ' °C and ' + P + ' bar the equilibrium mixture is <strong>' + pct(y, 0) + ' ammonia</strong>. But at low temperature the reaction is far too slow, even with an iron catalyst: relative to 450 °C, the rate here is roughly ×' + (rate < 0.01 ? sci(rate, 1) : num(rate, 2)) + '. The industrial compromise, about 400–500 °C and 150–300 bar, gives a modest yield quickly, and unreacted gas is recycled.' +
        NOTE + 'Equilibrium from ΔH° = −91.8 kJ/mol and ΔS° = −198.1 J/(K·mol), taken as constant, ideal gases, 1 : 3 feed. Rate factor assumes an illustrative 160 kJ/mol barrier.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-ch7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'At equilibrium…', options: ['Forward and backward rates are equal', 'All reactions stop', 'Only products remain', 'Concentrations are equal'], answer: 0, explanation: 'Dynamic balance.' },
      { question: 'K for N₂O₄ ⇌ 2 NO₂ is…', options: ['[NO₂]²/[N₂O₄]', '[N₂O₄]/[NO₂]', '2[NO₂]/[N₂O₄]', '[NO₂][N₂O₄]'], answer: 0, explanation: 'Mass action.' },
      { question: 'If Q < K, the reaction…', options: ['Moves forward', 'Moves backward', 'Is at equilibrium', 'Stops'], answer: 0, explanation: 'Towards products.' },
      { question: 'Compressing N₂O₄ ⇌ 2 NO₂ favours…', options: ['N₂O₄', 'NO₂', 'Neither', 'Both equally'], answer: 0, explanation: 'Fewer gas molecules.' },
      { question: 'Adding a catalyst…', options: ['Reaches equilibrium faster without shifting it', 'Increases K', 'Decreases K', 'Shifts towards products'], answer: 0, explanation: 'Both directions sped.' },
      { question: 'ΔG° = −RT ln K. If ΔG° < 0 then…', options: ['K > 1', 'K < 1', 'K = 0', 'K = 1'], answer: 0, explanation: 'Products favoured.' },
      { question: 'Heating an exothermic equilibrium…', options: ['Shifts it backwards', 'Shifts it forwards', 'Has no effect', 'Stops it'], answer: 0, explanation: 'K decreases.' },
      { question: 'Who stated the principle of shifting equilibria in 1884?', options: ['Le Chatelier', 'Haber', 'Gibbs', 'Arrhenius'], answer: 0, explanation: 'Henry Le Chatelier.' },
      { question: 'The Haber process makes…', options: ['Ammonia', 'Sulfuric acid', 'Nitric acid', 'Methanol'], answer: 0, explanation: 'From N₂ and H₂.' },
      { question: 'Why is the Haber process not run at room temperature?', options: ['Too slow', 'Yield too low', 'Ammonia decomposes', 'Catalyst melts'], answer: 0, explanation: 'Kinetics.' }
    ]);
  };
})();
