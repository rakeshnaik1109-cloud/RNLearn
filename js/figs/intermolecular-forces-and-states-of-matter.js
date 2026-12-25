/* ==========================================================================
   RNLearn — The Chemistry of Everything | Intermolecular Forces and States of Matter, Part 4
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
  var SER_PART = 4;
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
    { name: 'Gas laws', color: '#b45309' },
    { name: 'Molecules in motion', color: '#2563eb' },
    { name: 'Forces between molecules', color: '#0d9488' }
  ];
  var EVENTS = [
    { year: '1662', icon: '🎈', era: 0, sec: 5, title: 'Boyle’s law', text: 'Robert Boyle finds that the volume of a trapped gas is inversely proportional to its pressure.' },
    { year: '1834', icon: '📐', era: 0, sec: 5, title: 'Ideal gas law', text: 'Émile Clapeyron combines the gas laws of Boyle, Charles and Gay-Lussac into one equation.' },
    { year: '1860', icon: '💨', era: 1, sec: 6, title: 'Molecular speeds', text: 'James Clerk Maxwell derives the distribution of speeds of gas molecules.' },
    { year: '1869', icon: '🌡️', era: 1, sec: 7, title: 'Critical point', text: 'Thomas Andrews shows that above a critical temperature, carbon dioxide cannot be liquefied by pressure alone.' },
    { year: '1873', icon: '🧲', era: 2, sec: 5, title: 'Van der Waals', text: 'Johannes van der Waals’s thesis corrects the gas law for molecular size and attraction.' },
    { year: '1920', icon: '💧', era: 2, sec: 4, title: 'Hydrogen bond', text: 'Wendell Latimer and Worth Rodebush propose the hydrogen bond to explain water’s properties.' },
    { year: '1930', icon: '〰️', era: 2, sec: 3, title: 'Dispersion forces', text: 'Fritz London explains the attraction between non-polar molecules with quantum mechanics.' }
  ];
  FIG['fig-ch4-timeline'] = function (figEl) {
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
     Figure: boiling points of hydrides
     ----------------------------------------------------------------------- */
  FIG['fig-ch4-bp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var G = [
      { n: 'Group 14', col: '#64748b', d: [['CH4', -161.5], ['SiH4', -111.9], ['GeH4', -88.5], ['SnH4', -52]] },
      { n: 'Group 15', col: '#7c3aed', d: [['NH3', -33.3], ['PH3', -87.7], ['AsH3', -62.5], ['SbH3', -17]] },
      { n: 'Group 16', col: '#dc2626', d: [['H2O', 100], ['H2S', -60.3], ['H2Se', -41.3], ['H2Te', -2.2]] },
      { n: 'Group 17', col: '#0d9488', d: [['HF', 19.5], ['HCl', -85.1], ['HBr', -66.7], ['HI', -35.4]] }
    ], on = [true, true, true, true];
    var svgWrap = div('', container);
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bs = G.map(function (g, i) { var b = btn(g.n, row); b.addEventListener('click', function () { on[i] = !on[i]; b.classList.toggle('active', on[i]); draw(); }); b.classList.add('active'); return b; });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Boiling points of the hydrides of groups 14 to 17 against period'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 60, T: 14, B: 210, x0: 1.45, x1: 5.3, y0: -180, y1: 120, xl: 'period of the central atom', yl: 'boiling point (°C)', xt: [[2, '2'], [3, '3'], [4, '4'], [5, '5']], yt: [[-150, '−150'], [-100, '−100'], [-50, '−50'], [0, '0'], [50, '50'], [100, '100']] }, W);
      var ax = plotAxes(svg, c, fs, o), labs = [];
      G.forEach(function (g, i) {
        if (!on[i]) return;
        var d = ''; g.d.forEach(function (p, j) { d += (j ? ' L' : 'M') + ax.X(j + 2) + ' ' + ax.Y(p[1]); }); el('path', { d: d, fill: 'none', stroke: g.col, 'stroke-width': 2 }, svg);
        g.d.forEach(function (p, j) { el('circle', { cx: ax.X(j + 2), cy: ax.Y(p[1]), r: 4, fill: g.col }, svg); if (j === 0) txt(svg, ax.X(2) - 8, ax.Y(p[1]) + 4, fsub(p[0]), { size: fs(9), fill: g.col, anchor: 'end' }); if (j === 3) labs.push([ax.Y(p[1]), fsub(p[0]), g.col]); });
      });
      labs.sort(function (a, b) { return a[0] - b[0]; }); for (var q = 1; q < labs.length; q++) if (labs[q][0] < labs[q - 1][0] + 11) labs[q][0] = labs[q - 1][0] + 11;
      labs.forEach(function (l) { txt(svg, ax.X(5) + 8, l[0] + 4, l[1], { size: fs(9), fill: l[2], anchor: 'start' }); });
      var ext = Math.round(-2.2 - 25), real = 100;
      out.innerHTML = 'Down each group the molecules get bigger, with more electrons, so <strong>dispersion forces</strong> grow and boiling points rise. Group 14 follows this trend all the way. But the first members of groups 15, 16 and 17, NH₃, H₂O and HF, boil far higher than the trend predicts: extrapolating from H₂Te, water would boil at roughly −80 °C. The difference is <strong>hydrogen bonding</strong>, a strong attraction between a hydrogen on N, O or F and a lone pair on a neighbouring molecule. Without it, Earth would have no liquid water.' +
        NOTE + 'Boiling points at 1 atm from standard tables. Tap a group to hide or show it.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: molecular speeds
     ----------------------------------------------------------------------- */
  FIG['fig-ch4-mb'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = 300, GAS = [['H₂', 2.016, BLUE], ['He', 4.003, TEAL], ['N₂', 28.01, GREEN], ['CO₂', 44.01, RED]], on = [false, true, true, true];
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch4-mb-t', label: 'Temperature', min: 100, max: 1500, step: 10, value: T, unit: ' K', onChange: function (x) { T = x; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    GAS.forEach(function (g, i) { var b = btn(g[0], row); b.classList.toggle('active', on[i]); b.addEventListener('click', function () { on[i] = !on[i]; b.classList.toggle('active', on[i]); draw(); }); });
    var out = readout(container);
    function f(v, M) { var m = M / 1000, a = m / (2 * RGAS * T); return 4 * Math.PI * Math.pow(a / Math.PI, 1.5) * v * v * Math.exp(-a * v * v); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Distributions of molecular speeds for several gases at the chosen temperature'), svg = A.svg, fs = A.fs, W = A.W;
      var vmax = 4000, mx = 0; GAS.forEach(function (g, i) { if (on[i]) { var vp = Math.sqrt(2 * RGAS * T / (g[1] / 1000)); mx = Math.max(mx, f(vp, g[1])); } }); if (!mx) mx = 0.001;
      var o = wide({ L: 40, R: W - 16, T: 14, B: 190, x0: 0, x1: vmax, y0: 0, y1: mx * 1.15, xl: 'speed (m/s)', yl: 'fraction of molecules', yt: [] }, W);
      var ax = plotAxes(svg, c, fs, o), rows = [];
      GAS.forEach(function (g, i) { if (!on[i]) return; fplot(svg, ax, o, function (v) { return f(v, g[1]); }, { stroke: g[2], 'stroke-width': 2.2 }, 300); var vp = Math.sqrt(2 * RGAS * T / (g[1] / 1000)), vr = Math.sqrt(3 * RGAS * T / (g[1] / 1000)); rows.push(g[0] + ' ' + Math.round(vp) + ' m/s'); if (vp < vmax) txt(svg, ax.X(vp), ax.Y(f(vp, g[1])) - 6, g[0], { size: fs(9), fill: g[2] }); });
      out.innerHTML = 'Gas molecules fly around at a spread of speeds, described by James Clerk Maxwell in 1860. Most probable speeds at ' + T + ' K: <strong>' + rows.join(', ') + '</strong>. Speeds scale as √(T/M): heating spreads the curve to higher speeds, and light molecules move fastest. Temperature is simply a measure of the average kinetic energy of the molecules, which is the same for every gas at the same temperature. Earth’s gravity cannot hold hydrogen and helium for long, because the fastest of them escape to space.' +
        NOTE + 'Maxwell–Boltzmann distribution; most probable speed √(2RT/M).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: ideal and real gases
     ----------------------------------------------------------------------- */
  FIG['fig-ch4-gas'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = 280, a = 3.640, b = 0.04267;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch4-ga-t', label: 'Temperature', min: 260, max: 400, step: 1, value: T, unit: ' K', onChange: function (x) { T = x; draw(); } });
    var out = readout(container);
    function draw() {
      var R = 0.08314, c = C(), A = newSVG(svgWrap, container, 240, 'Pressure against volume for one mole of carbon dioxide, comparing the ideal gas law with the van der Waals equation'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 200, x0: 0.05, x1: 0.6, y0: 0, y1: 150, xl: 'volume of one mole (L)', yl: 'pressure (bar)' }, W);
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (V) { return Math.min(150, R * T / V); }, { stroke: c.muted, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, 300);
      fplot(svg, ax, o, function (V) { if (V <= b + 0.003) return 150; return Math.max(0, Math.min(150, R * T / (V - b) - a / (V * V))); }, { stroke: RED, 'stroke-width': 2.4 }, 400);
      vleg(svg, [[c.muted, 'ideal gas: PV = nRT', '6 4'], [RED, 'van der Waals (CO₂)']], o.R - 170, o.T + 10, fs, c.ink2);
      var Tc = 8 * a / (27 * R * b), Pc = a / (27 * b * b);
      var wig = T < Tc;
      out.innerHTML = 'The <strong>ideal gas law</strong> PV = nRT treats molecules as points that never attract. It works well at low pressure. Van der Waals corrected it for the volume of the molecules (b) and their attraction (a): (P + a/V²)(V − b) = RT. For carbon dioxide at ' + T + ' K, ' + (wig ? 'the curve wiggles: the real gas would condense into liquid over part of this range. Below the <strong>critical temperature</strong> (about ' + Math.round(Tc) + ' K by this model; 304 K measured) compression liquefies the gas.' : 'there is no wiggle: above the <strong>critical temperature</strong> (about ' + Math.round(Tc) + ' K by this model; 304 K measured) no pressure can liquefy it, as Thomas Andrews found in 1869.') +
        NOTE + 'Van der Waals constants for CO₂: a = 3.640 L²·bar/mol², b = 0.04267 L/mol.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: phase diagram of water
     ----------------------------------------------------------------------- */
  FIG['fig-ch4-ph'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var tC = 25, lp = 5;
    var Tt = 273.16, Pt = 611.657, Tb = 373.15, Pb = 101325, Tc = 647.1, Pc = 22.064e6;
    function pvap(T) { var x = 1 / T, x0 = 1 / Tt, x1 = 1 / Tb, x2 = 1 / Tc; if (x >= x1) return Math.exp(Math.log(Pt) + (Math.log(Pb) - Math.log(Pt)) * (x - x0) / (x1 - x0)); return Math.exp(Math.log(Pb) + (Math.log(Pc) - Math.log(Pb)) * (x - x1) / (x2 - x1)); }
    function psub(T) { return Pt * Math.exp(-51000 / RGAS * (1 / T - 1 / Tt)); }
    function tmelt(P) { return Tt - 7.4e-8 * (P - Pt); }
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch4-ph-t', label: 'Temperature', min: -60, max: 420, step: 1, value: tC, unit: ' °C', onChange: function (x) { tC = x; draw(); } });
    FIG.slider(ctr, { id: 'ch4-ph-p', label: 'Pressure (log₁₀ Pa)', min: 1, max: 8, step: 0.05, value: lp, unit: '', onChange: function (x) { lp = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'The phase diagram of water: pressure on a log scale against temperature, with solid, liquid and gas regions'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 60, R: W - 16, T: 14, B: 210, x0: -60, x1: 420, y0: 1, y1: 8, xl: 'temperature (°C)', yl: 'pressure', yt: [[1, '10 Pa'], [3, '1 kPa'], [5, '100 kPa'], [7, '10 MPa']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      function curve(fn, t0, t1) { var d = ''; for (var i = 0; i <= 120; i++) { var t = t0 + (t1 - t0) * i / 120, y = Math.log10(fn(t + 273.15)); d += (i ? ' L' : 'M') + ax.X(t).toFixed(1) + ' ' + ax.Y(Math.max(1, Math.min(8, y))).toFixed(1); } return d; }
      el('path', { d: curve(pvap, 0.01, 373.95), fill: 'none', stroke: BLUE, 'stroke-width': 2.2 }, svg);
      el('path', { d: curve(psub, -60, 0.01), fill: 'none', stroke: PURPLE, 'stroke-width': 2.2 }, svg);
      el('line', { x1: ax.X(0.01), y1: ax.Y(Math.log10(Pt)), x2: ax.X(tmelt(1e8) - 273.15), y2: ax.Y(8), stroke: TEAL, 'stroke-width': 2.2 }, svg);
      el('line', { x1: o.L, y1: ax.Y(Math.log10(Pb)), x2: o.R, y2: ax.Y(Math.log10(Pb)), stroke: c.border, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, o.R - 4, ax.Y(Math.log10(Pb)) - 4, '1 atm', { size: fs(8), fill: c.muted, anchor: 'end' });
      [[0.01, Pt, 'triple point'], [373.95, Pc, 'critical point']].forEach(function (q) { el('circle', { cx: ax.X(q[0]), cy: ax.Y(Math.log10(q[1])), r: 4, fill: c.ink }, svg); txt(svg, ax.X(q[0]) + 6, ax.Y(Math.log10(q[1])) + 12, q[2], { size: fs(8), fill: c.ink2, anchor: 'start' }); });
      txt(svg, ax.X(-35), ax.Y(6.5), 'solid', { size: fs(11), fill: PURPLE }); txt(svg, ax.X(150), ax.Y(7.2), 'liquid', { size: fs(11), fill: BLUE }); txt(svg, ax.X(250), ax.Y(2.5), 'gas', { size: fs(11), fill: GREEN });
      var T = tC + 273.15, P = Math.pow(10, lp), st;
      if (T > Tc && P > Pc) st = 'supercritical fluid'; else if (T < Tt) st = P > psub(T) ? 'solid (ice)' : 'gas (water vapour)'; else if (P > pvap(T) || (T > Tc && P <= Pc && false)) st = T < tmelt(P) ? 'solid (ice)' : 'liquid'; else st = 'gas (water vapour)';
      if (T >= Tc && P <= Pc) st = 'gas (water vapour)';
      el('circle', { cx: ax.X(tC), cy: ax.Y(lp), r: 6, fill: AMBER, stroke: c.ink }, svg);
      setVal(container, 'ch4-ph-p', (P >= 1e6 ? num(P / 1e6, 2) + ' MPa' : P >= 1e3 ? num(P / 1e3, 1) + ' kPa' : num(P, 0) + ' Pa'));
      out.innerHTML = 'At ' + tC + ' °C and ' + (P >= 1e6 ? num(P / 1e6, 2) + ' MPa' : P >= 1e3 ? num(P / 1e3, 1) + ' kPa' : num(P, 0) + ' Pa') + ', water is a <strong>' + st + '</strong>. The lines mark where two phases coexist. All three meet at the <strong>triple point</strong> (0.01 °C, 611.657 Pa). The liquid–gas line ends at the <strong>critical point</strong> (374 °C, 22.1 MPa), beyond which liquid and gas become indistinguishable. Water’s melting line leans slightly backwards, because ice is less dense than liquid water: squeezing ice can melt it. At low pressure, as on a mountain, water boils below 100 °C; below 611 Pa, as on Mars, ice turns straight to vapour.' +
        NOTE + 'Curves interpolated through the triple, normal boiling and critical points; melting line slope about −7.4 × 10⁻⁸ K/Pa.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-ch4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Dispersion forces grow with…', options: ['The number of electrons', 'Charge on ions only', 'Temperature', 'Colour'], answer: 0, explanation: 'Larger, more polarisable clouds.' },
      { question: 'Water boils unusually high because of…', options: ['Hydrogen bonds', 'Ionic bonds', 'Its mass', 'Dispersion only'], answer: 0, explanation: 'O–H···O.' },
      { question: 'Hydrogen bonds involve H bonded to…', options: ['N, O or F', 'C', 'Any metal', 'Noble gases'], answer: 0, explanation: 'Highly electronegative atoms.' },
      { question: 'The ideal gas law is…', options: ['PV = nRT', 'P = mg', 'E = mc²', 'PV = constant always'], answer: 0, explanation: 'Clapeyron, 1834.' },
      { question: 'Van der Waals corrected for…', options: ['Molecular size and attraction', 'Gravity', 'Light', 'Quantum effects'], answer: 0, explanation: 'Constants a and b.' },
      { question: 'Light gas molecules move…', options: ['Faster at the same temperature', 'Slower', 'At the same speed', 'Not at all'], answer: 0, explanation: 'Speed ∝ √(T/M).' },
      { question: 'At the triple point…', options: ['Solid, liquid and gas coexist', 'Only gas exists', 'Water is supercritical', 'Ice sinks'], answer: 0, explanation: '0.01 °C, 611.657 Pa.' },
      { question: 'Above the critical temperature a gas…', options: ['Cannot be liquefied by pressure', 'Freezes', 'Becomes ionic', 'Stops moving'], answer: 0, explanation: 'Andrews, 1869.' },
      { question: 'Ice floats because…', options: ['It is less dense than liquid water', 'It contains air', 'It is a gas', 'It is ionic'], answer: 0, explanation: 'Open hydrogen-bonded lattice.' },
      { question: 'Temperature measures…', options: ['Average molecular kinetic energy', 'Total heat', 'Pressure', 'Mass'], answer: 0, explanation: 'Kinetic theory.' }
    ]);
  };
})();
