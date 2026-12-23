/* ==========================================================================
   RNLearn — The Chemistry of Everything | Carbon Chemistry, Part 10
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
  var SER_PART = 10;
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
    { name: 'Organic chemistry born', color: '#b45309' },
    { name: 'Structure in three dimensions', color: '#2563eb' },
    { name: 'The age of plastics', color: '#0d9488' }
  ];
  var EVENTS = [
    { year: '1828', icon: '🧪', era: 0, sec: 3, title: 'Synthetic urea', text: 'Friedrich Wöhler makes urea, a substance from living things, from inorganic ammonium cyanate.' },
    { year: '1848', icon: '🪞', era: 1, sec: 6, title: 'Mirror-image crystals', text: 'Louis Pasteur separates left- and right-handed crystals of tartrate salts by hand.' },
    { year: '1858', icon: '🔗', era: 0, sec: 4, title: 'Carbon chains', text: 'August Kekulé and Archibald Scott Couper propose that carbon forms four bonds and links into chains.' },
    { year: '1865', icon: '💍', era: 0, sec: 4, title: 'Benzene ring', text: 'Kekulé proposes the six-membered ring structure of benzene.' },
    { year: '1874', icon: '🔺', era: 1, sec: 6, title: 'The tetrahedral carbon', text: 'Jacobus van ’t Hoff and Joseph Le Bel independently explain mirror-image molecules by a tetrahedral carbon atom.' },
    { year: '1920', icon: '⛓️', era: 2, sec: 7, title: 'Macromolecules', text: 'Hermann Staudinger argues that polymers are giant chain molecules held by ordinary bonds.' },
    { year: '1935', icon: '🧦', era: 2, sec: 7, title: 'Nylon', text: 'Wallace Carothers’s team at DuPont makes nylon, the first fully synthetic fibre.' },
    { year: '2017', icon: '🌍', era: 2, sec: 8, title: 'Counting plastics', text: 'Geyer, Jambeck and Law estimate that 8300 million tonnes of plastics had been made since 1950.' }
  ];
  FIG['fig-ch10-timeline'] = function (figEl) {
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
     Figure: the alkanes
     ----------------------------------------------------------------------- */
  FIG['fig-ch10-alk'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var BP = { 1: -162, 2: -89, 3: -42, 4: -0.5, 5: 36, 6: 69, 7: 98, 8: 126, 9: 151, 10: 174, 11: 196, 12: 216, 13: 235, 14: 254, 15: 271, 16: 287, 17: 302, 18: 316, 19: 330, 20: 343 };
    var NAME = ['methane', 'ethane', 'propane', 'butane', 'pentane', 'hexane', 'heptane', 'octane', 'nonane', 'decane', 'undecane', 'dodecane', 'tridecane', 'tetradecane', 'pentadecane', 'hexadecane', 'heptadecane', 'octadecane', 'nonadecane', 'icosane'];
    var n = 8;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch10-al-n', label: 'Carbon atoms', min: 1, max: 20, step: 1, value: n, unit: '', onChange: function (x) { n = x; draw(); } });
    var out = readout(container);
    function use(k) { return k <= 2 ? 'natural gas' : k <= 4 ? 'bottled gas (LPG)' : k <= 10 ? 'petrol' : k <= 15 ? 'kerosene and jet fuel' : k <= 20 ? 'diesel and heating oil' : 'wax'; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'A zigzag carbon chain above a plot of boiling point against number of carbon atoms'), svg = A.svg, fs = A.fs, W = A.W;
      var step = Math.min(30, (W - 60) / 20), x0 = (W - step * (n - 1)) / 2;
      for (var i = 0; i < n; i++) { var x = x0 + i * step, y = 30 + (i % 2 ? 10 : -6); if (i) el('line', { x1: x0 + (i - 1) * step, y1: 30 + ((i - 1) % 2 ? 10 : -6), x2: x, y2: y, stroke: c.ink2, 'stroke-width': 2 }, svg); el('circle', { cx: x, cy: y, r: 5, fill: c.ink }, svg); }
      txt(svg, W / 2, 62, NAME[n - 1] + ', ' + fsub('C' + n + 'H' + (2 * n + 2)), { size: fs(10), fill: c.ink, weight: 700 });
      var o = wide({ L: 54, R: W - 16, T: 76, B: 214, x0: 0, x1: 21, y0: -200, y1: 400, xl: 'carbon atoms', yl: 'boiling point (°C)', xt: [[1, '1'], [5, '5'], [10, '10'], [15, '15'], [20, '20']], yt: [[-200, '−200'], [0, '0'], [200, '200'], [400, '400']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(25), x2: o.R, y2: ax.Y(25), stroke: AMBER, 'stroke-dasharray': '4 3' }, svg); txt(svg, o.R - 4, ax.Y(25) - 4, 'room temperature', { size: fs(8), fill: AMBER, anchor: 'end' });
      for (var k = 1; k <= 20; k++) el('circle', { cx: ax.X(k), cy: ax.Y(BP[k]), r: k === n ? 6 : 3.5, fill: k === n ? RED : BLUE, stroke: k === n ? c.ink : 'none' }, svg);
      out.innerHTML = 'Alkanes are chains of carbon atoms surrounded by hydrogens, the simplest organic family. ' + NAME[n - 1].charAt(0).toUpperCase() + NAME[n - 1].slice(1) + ' boils at <strong>' + BP[n] + ' °C</strong>, so it is a <strong>' + (BP[n] < 25 ? 'gas' : n >= 18 ? 'waxy solid' : 'liquid') + '</strong> at room temperature, found in ' + use(n) + '. Each extra CH₂ adds more surface for London dispersion forces (Part 4), so boiling points rise steadily. Oil refineries separate crude oil into these fractions by distillation.' +
        NOTE + 'Boiling points at 1 atm for straight-chain alkanes; C₁₇ and above melt above about 20 °C and become waxy.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: functional groups
     ----------------------------------------------------------------------- */
  FIG['fig-ch10-fg'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var G = [
      ['Alcohol', '–OH', 'ethanol', [['C', 0, 0], ['C', 1, 0], ['O', 2, 0, RED], ['H', 3, 0, RED]], 'in alcoholic drinks and hand sanitiser; the O–H hydrogen-bonds, so alcohols mix with water.'],
      ['Carboxylic acid', '–COOH', 'acetic acid', [['C', 0, 0], ['C', 1, 0, RED], ['O', 1, -1, RED, 2], ['O', 2, 0, RED], ['H', 3, 0, RED]], 'gives vinegar its sourness; a weak acid (Part 8).'],
      ['Aldehyde', '–CHO', 'ethanal', [['C', 0, 0], ['C', 1, 0, RED], ['O', 1, -1, RED, 2], ['H', 2, 0, RED]], 'formed when the liver breaks down alcohol; aldehydes give many fruits and spices their smell.'],
      ['Ketone', 'C=O', 'acetone', [['C', 0, 0], ['C', 1, 0, RED], ['O', 1, -1, RED, 2], ['C', 2, 0]], 'nail-varnish remover; a polar solvent.'],
      ['Amine', '–NH₂', 'methylamine', [['C', 0, 0], ['N', 1, 0, BLUE], ['H', 2, 0, BLUE], ['H', 1, 1, BLUE]], 'weak bases; amines give rotting fish their smell and include many drugs and neurotransmitters.'],
      ['Ester', '–COO–', 'ethyl acetate', [['C', 0, 0], ['C', 1, 0, RED], ['O', 1, -1, RED, 2], ['O', 2, 0, RED], ['C', 3, 0], ['C', 4, 0]], 'fruity smells and flavours; fats are esters of glycerol and fatty acids.'],
      ['Alkene', 'C=C', 'ethene', [['C', 0, 0, GREEN], ['C', 1, 0, GREEN, 2]], 'the double bond makes alkenes reactive; ethene ripens fruit and is the building block of polyethylene.']
    ];
    var k = 0;
    var svgWrap = div('', container);
    var act = buttons(container, G.map(function (q) { return q[0]; }), function (q) { k = q; act(q); draw(); });
    var out = readout(container);
    function draw() {
      var g = G[k], c = C(), A = newSVG(svgWrap, container, 180, 'Structure of ' + g[2] + ' with the ' + g[0].toLowerCase() + ' group highlighted'), svg = A.svg, fs = A.fs, W = A.W;
      var s = Math.min(80, W / 6), mx = 0; g[3].forEach(function (a) { mx = Math.max(mx, a[1]); });
      var x0 = W / 2 - mx * s / 2, y0 = 110, P = function (a) { return [x0 + a[1] * s, y0 + a[2] * s * 0.75]; };
      g[3].forEach(function (a, i) { if (!i) return; var par = a[2] !== 0 ? g[3].filter(function (b) { return b[1] === a[1] && b[2] === 0; })[0] : g[3].filter(function (b, j) { return j < i && b[2] === 0; }).pop(); var p1 = P(par), p2 = P(a);
        if (a[4] === 2) { var dx = p2[1] - p1[1], dy = p1[0] - p2[0], L = Math.hypot(dx, dy) || 1; [-3, 3].forEach(function (o) { el('line', { x1: p1[0] + dx / L * o, y1: p1[1] + dy / L * o, x2: p2[0] + dx / L * o, y2: p2[1] + dy / L * o, stroke: a[3] || c.ink2, 'stroke-width': 2 }, svg); }); }
        else el('line', { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], stroke: a[3] || c.ink2, 'stroke-width': 2 }, svg); });
      g[3].forEach(function (a) { var p = P(a); el('circle', { cx: p[0], cy: p[1], r: 15, fill: c.surface, stroke: a[3] || c.ink2, 'stroke-width': a[3] ? 2 : 1 }, svg); var term = a[0] === 'C' && k !== 6 && (a === g[3][0] || a === g[3][g[3].length - 1]); txt(svg, p[0], p[1] + 5, term ? 'CH₃' : a[0], { size: fs(term ? 10 : 12), fill: a[3] || c.ink, weight: 700 }); });
      txt(svg, W / 2, 22, g[2] + ': the ' + g[0].toLowerCase() + ' group ' + g[1], { size: fs(11), fill: c.ink });
      out.innerHTML = 'A <strong>functional group</strong> is a cluster of atoms that gives a molecule its characteristic reactions, largely whatever carbon skeleton it is attached to. <strong>' + g[0] + 's</strong> (' + g[1] + ', highlighted): ' + g[4] + ' Learning a dozen functional groups lets chemists predict the behaviour of millions of compounds.' +
        NOTE + 'Simplified structures; most hydrogens on carbon omitted.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: counting isomers
     ----------------------------------------------------------------------- */
  FIG['fig-ch10-iso'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ISO = [1, 1, 1, 2, 3, 5, 9, 18, 35, 75, 159, 355, 802, 1858, 4347, 10359, 24894, 60523, 148284, 366319];
    var n = 5;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch10-is-n', label: 'Carbon atoms', min: 1, max: 20, step: 1, value: n, unit: '', onChange: function (x) { n = x; draw(); } });
    var out = readout(container);
    var PENT = [[[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], [[0, 0], [1, 0], [2, 0], [3, 0], [1, -1]], [[0, 0], [1, 0], [2, 0], [1, -1], [1, 1]]];
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Number of structural isomers of alkanes on a log scale against number of carbon atoms'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var o = ({ L: 60, R: nar ? W - 16 : W * 0.64, T: 14, B: 190, x0: 0, x1: 21, y0: 0, y1: 6, xl: 'carbon atoms', yl: 'isomers (log scale)', xt: [[1, '1'], [5, '5'], [10, '10'], [15, '15'], [20, '20']], yt: [[0, '1'], [1, '10'], [2, '100'], [3, '1000'], [4, '10⁴'], [5, '10⁵'], [6, '10⁶']] });
      var ax = plotAxes(svg, c, fs, o), bw = (ax.X(1) - ax.X(0)) * 0.7;
      ISO.forEach(function (v, i) { var y = Math.log10(v); el('rect', { x: ax.X(i + 1) - bw / 2, y: ax.Y(y), width: bw, height: Math.max(1, ax.Y(0) - ax.Y(y)), fill: i + 1 === n ? RED : PURPLE, 'fill-opacity': i + 1 === n ? 0.9 : 0.5 }, svg); });
      if (!nar) { var X0 = W * 0.69, s = 18;
        txt(svg, X0 + 60, 22, 'the 3 isomers of C₅H₁₂', { size: fs(9), fill: c.ink2 });
        PENT.forEach(function (m, j) { var oy = 52 + j * 56; m.forEach(function (a, i) { var par = i === 0 ? null : (a[1] !== 0 ? [1, 0] : m[i - 1]); if (par) el('line', { x1: X0 + par[0] * s * 1.6, y1: oy + par[1] * s, x2: X0 + a[0] * s * 1.6, y2: oy + a[1] * s, stroke: c.ink2, 'stroke-width': 2 }, svg); }); m.forEach(function (a) { el('circle', { cx: X0 + a[0] * s * 1.6, cy: oy + a[1] * s, r: 4.5, fill: c.ink }, svg); }); txt(svg, X0 + 126, oy + 4, ['pentane, 36 °C', 'isopentane, 28 °C', 'neopentane, 10 °C'][j], { size: fs(8), fill: c.ink2, anchor: 'start' }); }); }
      out.innerHTML = 'The same formula can describe different molecules: <strong>structural isomers</strong>, with atoms joined in different orders. ' + fsub('C' + n + 'H' + (2 * n + 2)) + ' has <strong>' + ISO[n - 1].toLocaleString('en-GB') + '</strong> structural isomer' + (ISO[n - 1] > 1 ? 's' : '') + '. Branching changes properties: the three pentanes boil at 36, 28 and 10 °C because compact molecules touch less. The count grows almost exponentially, and with other elements and functional groups the possibilities are effectively limitless.' +
        NOTE + 'Counts exclude stereoisomers.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: polymers
     ----------------------------------------------------------------------- */
  FIG['fig-ch10-poly'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ln = 2;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch10-po-n', label: 'Chain length (log₁₀ ethene units)', min: 0, max: 5, step: 0.1, value: ln, unit: '', onChange: function (x) { ln = x; draw(); } });
    var out = readout(container);
    var r = rng(7), path = []; (function () { var x = 0, y = 0, a = 0; for (var i = 0; i < 600; i++) { a += (r() - 0.5) * 1.3; x += Math.cos(a); y += Math.sin(a); path.push([x, y]); } })();
    function draw() {
      var N = Math.round(Math.pow(10, ln)), M = N * 28.05 + 2, c = C(), A = newSVG(svgWrap, container, (svgWrap.clientWidth || 700) < 560 ? 320 : 200, 'A tangled chain whose length grows with the number of repeat units'), svg = A.svg, fs = A.fs, W = A.W;
      var shown = Math.min(600, Math.max(2, Math.round(N / Math.max(1, N / 600)))), pts = path.slice(0, Math.min(shown, 600)), mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9;
      pts.forEach(function (p) { mnx = Math.min(mnx, p[0]); mxx = Math.max(mxx, p[0]); mny = Math.min(mny, p[1]); mxy = Math.max(mxy, p[1]); });
      var nar = W < 560, sc = Math.min((nar ? W * 0.8 : W * 0.5) / Math.max(20, mxx - mnx), (nar ? 140 : 170) / Math.max(20, mxy - mny)), cx = nar ? W / 2 : W * 0.3, cy = nar ? 80 : 100;
      var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + (cx + (p[0] - (mnx + mxx) / 2) * sc).toFixed(1) + ' ' + (cy + (p[1] - (mny + mxy) / 2) * sc).toFixed(1); }).join(' ');
      el('path', { d: d, fill: 'none', stroke: TEAL, 'stroke-width': 2, 'stroke-linejoin': 'round' }, svg);
      if (N <= 20) pts.forEach(function (p) { el('circle', { cx: cx + (p[0] - (mnx + mxx) / 2) * sc, cy: cy + (p[1] - (mny + mxy) / 2) * sc, r: 3, fill: c.ink }, svg); });
      var st = N < 2 ? ['ethene', 'a gas'] : N < 5 ? ['a short alkane', 'a gas or light liquid'] : N < 20 ? ['a liquid alkane', 'like petrol or oil'] : N < 100 ? ['paraffin wax', 'soft and waxy'] : N < 1000 ? ['a low-molecular-weight polyethylene', 'brittle and weak'] : N < 20000 ? ['polyethylene plastic', 'tough and flexible: bags and bottles'] : ['ultra-high-molecular-weight polyethylene', 'strong enough for bulletproof vests and hip joints'];
      var tx = W * 0.62; [['repeat units', N.toLocaleString('en-GB')], ['molar mass', (M < 10000 ? Math.round(M) : sci(M, 2)) + ' g/mol'], ['what it is', st[0]], ['properties', st[1]]].forEach(function (q, i) { var qx = nar ? [10, W / 2, 10, 10][i] : tx, qy = nar ? [176, 176, 226, 276][i] : 40 + i * 38; txt(svg, qx, qy, q[0], { size: fs(9), fill: c.muted, anchor: 'start' }); txt(svg, qx, qy + 16, q[1], { size: fs(nar ? 9 : 11), fill: c.ink, anchor: 'start', weight: 700 }); });
      out.innerHTML = 'Ethene molecules (CH₂=CH₂) can open their double bonds and link into chains: n CH₂=CH₂ → –(CH₂–CH₂)ₙ–. Hermann Staudinger argued in 1920 that such <strong>polymers</strong> are single giant molecules. As the chain grows from a few units to tens of thousands, the same –CH₂– repeat changes from gas to liquid to wax to tough plastic, because long chains tangle and attract each other along their whole length.' +
        NOTE + 'Idealised straight chains; real plastics have a spread of chain lengths and some branching. Drawing shows at most 600 segments.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-ch10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Wöhler’s 1828 synthesis of urea showed that…', options: ['Organic compounds can be made from inorganic ones', 'Urea is an element', 'Life is chemical-free', 'Carbon has two bonds'], answer: 0, explanation: 'From ammonium cyanate.' },
      { question: 'Carbon usually forms how many bonds?', options: ['4', '2', '3', '6'], answer: 0, explanation: 'Kekulé and Couper, 1858.' },
      { question: 'Why do longer alkanes boil at higher temperatures?', options: ['More London dispersion forces', 'Hydrogen bonds', 'Ionic bonds', 'They are polar'], answer: 0, explanation: 'Larger contact area.' },
      { question: 'Which functional group is in vinegar?', options: ['Carboxylic acid', 'Alcohol', 'Amine', 'Ester'], answer: 0, explanation: 'Acetic acid.' },
      { question: 'Fruity smells are often due to…', options: ['Esters', 'Alkanes', 'Amines', 'Ketones'], answer: 0, explanation: 'e.g. isoamyl acetate.' },
      { question: 'How many structural isomers does C₄H₁₀ have?', options: ['2', '1', '3', '4'], answer: 0, explanation: 'Butane and isobutane.' },
      { question: 'A chiral molecule…', options: ['Is not superimposable on its mirror image', 'Has a double bond', 'Is always toxic', 'Is a polymer'], answer: 0, explanation: 'Handedness.' },
      { question: 'Who first separated mirror-image crystals?', options: ['Pasteur', 'Kekulé', 'Wöhler', 'Staudinger'], answer: 0, explanation: '1848, tartrates.' },
      { question: 'Polyethylene is made from…', options: ['Ethene', 'Benzene', 'Ethanol', 'Methane'], answer: 0, explanation: 'Addition polymerisation.' },
      { question: 'Roughly how much plastic had been made by 2015?', options: ['8300 million tonnes', '83 million tonnes', '830 tonnes', '8.3 billion billion tonnes'], answer: 0, explanation: 'Geyer, Jambeck and Law, 2017.' }
    ]);
  };
})();
