/* ==========================================================================
   RNLearn — The Chemistry of Everything | Redox and Electrochemistry, Part 9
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
  var SER_PART = 9;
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
    { name: 'Electric chemistry', color: '#b45309' },
    { name: 'Laws of the cell', color: '#2563eb' },
    { name: 'Portable power', color: '#0d9488' }
  ];
  var EVENTS = [
    { year: '1800', icon: '🔋', era: 0, sec: 4, title: 'Voltaic pile', text: 'Alessandro Volta stacks zinc and copper discs separated by brine-soaked cloth and makes the first battery.' },
    { year: '1807', icon: '⚡', era: 0, sec: 7, title: 'New metals', text: 'Humphry Davy uses electrolysis to isolate potassium and sodium for the first time.' },
    { year: '1834', icon: '⚖️', era: 1, sec: 7, title: 'Faraday’s laws', text: 'Michael Faraday shows that the amount of substance produced is proportional to the charge passed, and names electrodes, anodes and cathodes.' },
    { year: '1836', icon: '🧫', era: 1, sec: 4, title: 'Daniell cell', text: 'John Frederic Daniell makes a steady zinc–copper cell that powers early telegraphs.' },
    { year: '1859', icon: '🚗', era: 2, sec: 8, title: 'Rechargeable battery', text: 'Gaston Planté invents the lead–acid battery, still used to start cars.' },
    { year: '1889', icon: '📐', era: 1, sec: 6, title: 'Nernst equation', text: 'Walther Nernst relates a cell’s voltage to the concentrations of its ions.' },
    { year: '1980', icon: '📱', era: 2, sec: 8, title: 'Lithium cobalt oxide', text: 'John Goodenough’s group reports the cathode that made lithium-ion batteries practical.' },
    { year: '2019', icon: '🏅', era: 2, sec: 8, title: 'Nobel Prize', text: 'Goodenough, M. Stanley Whittingham and Akira Yoshino share the chemistry prize for lithium-ion batteries.' }
  ];
  FIG['fig-ch9-timeline'] = function (figEl) {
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

  var EPOT = [['Li⁺/Li', -3.04, 'Li'], ['K⁺/K', -2.93, 'K'], ['Na⁺/Na', -2.71, 'Na'], ['Mg²⁺/Mg', -2.37, 'Mg'], ['Al³⁺/Al', -1.66, 'Al'], ['Zn²⁺/Zn', -0.76, 'Zn'], ['Fe²⁺/Fe', -0.44, 'Fe'], ['Ni²⁺/Ni', -0.26, 'Ni'], ['Pb²⁺/Pb', -0.13, 'Pb'], ['H⁺/H₂', 0, 'H₂'], ['Cu²⁺/Cu', 0.34, 'Cu'], ['Ag⁺/Ag', 0.80, 'Ag'], ['Au³⁺/Au', 1.50, 'Au']];

  /* -----------------------------------------------------------------------
     Figure: build a galvanic cell
     ----------------------------------------------------------------------- */
  FIG['fig-ch9-cell'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var a = 5, b = 10;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch9-ce-a', label: 'Left electrode', min: 0, max: EPOT.length - 1, step: 1, value: a, unit: '', onChange: function (x) { a = x; draw(); } });
    FIG.slider(ctr, { id: 'ch9-ce-b', label: 'Right electrode', min: 0, max: EPOT.length - 1, step: 1, value: b, unit: '', onChange: function (x) { b = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'ch9-ce-a', EPOT[a][2]); setVal(container, 'ch9-ce-b', EPOT[b][2]);
      var c = C(), A = newSVG(svgWrap, container, 250, 'A galvanic cell with two electrodes, a salt bridge and a voltmeter, beside a ladder of standard electrode potentials'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var cw = nar ? W : W * 0.6, an = EPOT[a][1] <= EPOT[b][1] ? a : b, ca = an === a ? b : a, E = EPOT[ca][1] - EPOT[an][1];
      [[a, cw * 0.08], [b, cw * 0.58]].forEach(function (q) { var x = q[1], w = cw * 0.34, isA = q[0] === an && E > 0, isC = q[0] === ca && E > 0;
        el('rect', { x: x, y: 110, width: w, height: 110, rx: 6, fill: BLUE, 'fill-opacity': 0.12, stroke: c.ink2 }, svg);
        el('rect', { x: x + w * 0.42, y: 60, width: w * 0.16, height: 140, fill: '#9ca3af', stroke: c.ink2 }, svg);
        txt(svg, x + w / 2, 236, EPOT[q[0]][0], { size: fs(10), fill: c.ink }); txt(svg, x + w / 2, 54, isA ? 'anode (−), oxidised' : isC ? 'cathode (+), reduced' : '', { size: fs(nar ? 8 : 9), fill: isA ? RED : BLUE }); });
      el('path', { d: 'M' + (cw * 0.34) + ' 150 v-20 h' + (cw * 0.32) + ' v20', fill: 'none', stroke: AMBER, 'stroke-width': 8, 'stroke-opacity': 0.5 }, svg); txt(svg, cw / 2, 122, 'salt bridge', { size: fs(8), fill: c.ink2 });
      el('line', { x1: cw * 0.25, y1: 60, x2: cw * 0.25, y2: 24, stroke: c.ink2 }, svg); el('line', { x1: cw * 0.75, y1: 60, x2: cw * 0.75, y2: 24, stroke: c.ink2 }, svg); el('line', { x1: cw * 0.25, y1: 24, x2: cw * 0.42, y2: 24, stroke: c.ink2 }, svg); el('line', { x1: cw * 0.58, y1: 24, x2: cw * 0.75, y2: 24, stroke: c.ink2 }, svg);
      el('circle', { cx: cw / 2, cy: 24, r: 16, fill: c.surface, stroke: c.ink }, svg); txt(svg, cw / 2, 28, num(E, 2) + ' V', { size: fs(10), fill: c.ink, weight: 700 });
      if (E > 0) { var lx = an === a ? cw * 0.3 : cw * 0.7, rx = an === a ? cw * 0.38 : cw * 0.62; arrow(svg, lx, 12, rx, 12, RED, 1.4); txt(svg, (lx + rx) / 2, 8, 'e⁻', { size: fs(9), fill: RED }); }
      if (!nar) { var X0 = W * 0.68, Y = function (e) { var i = 0; while (i < EPOT.length && EPOT[i][1] !== e) i++; return 236 - i * 17.5; };
        el('line', { x1: X0 + 20, y1: Y(1.5) - 6, x2: X0 + 20, y2: Y(-3.04) + 6, stroke: c.ink2 }, svg);
        EPOT.forEach(function (p, i) { var hi = i === a || i === b; el('line', { x1: X0 + 14, y1: Y(p[1]), x2: X0 + 26, y2: Y(p[1]), stroke: hi ? AMBER : c.faint, 'stroke-width': hi ? 3 : 1 }, svg); txt(svg, X0 + 32, Y(p[1]) + 3, p[0] + '  ' + (p[1] > 0 ? '+' : '') + p[1].toFixed(2), { size: fs(8), fill: hi ? c.ink : c.muted, anchor: 'start', weight: hi ? 700 : 400 }); });
        txt(svg, X0 + 20, 14, 'E° (V), strongest reducers at the bottom', { size: fs(9), fill: c.ink2 }); }
      out.innerHTML = (E === 0 ? 'Both electrodes are the same, so there is no voltage.' : 'Electrons flow from the electrode with the lower <strong>standard potential</strong> (' + EPOT[an][2] + ', oxidised at the <strong>anode</strong>) to the higher one (' + EPOT[ca][0] + ', reduced at the <strong>cathode</strong>). The cell voltage is E°(cathode) − E°(anode) = ' + EPOT[ca][1].toFixed(2) + ' − (' + EPOT[an][1].toFixed(2) + ') = <strong>' + num(E, 2) + ' V</strong>, and ΔG° = −nFE°, so a positive voltage means a spontaneous reaction. The salt bridge lets ions move to keep both solutions neutral.') +
        NOTE + 'Standard reduction potentials at 25 °C, 1 mol/L solutions.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Nernst equation
     ----------------------------------------------------------------------- */
  FIG['fig-ch9-nern'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lz = 0, lc = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch9-ne-z', label: 'log₁₀[Zn²⁺]', min: -6, max: 1, step: 0.1, value: lz, unit: '', onChange: function (x) { lz = x; draw(); } });
    FIG.slider(ctr, { id: 'ch9-ne-c', label: 'log₁₀[Cu²⁺]', min: -6, max: 1, step: 0.1, value: lc, unit: '', onChange: function (x) { lc = x; draw(); } });
    var out = readout(container);
    function draw() {
      var s = RGAS * 298.15 / (2 * 96485) * Math.LN10, E = 1.10 - s * (lz - lc);
      var c = C(), A = newSVG(svgWrap, container, 220, 'Cell voltage of a Daniell cell against the log of the concentration ratio'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 50, R: W - 16, T: 14, B: 180, x0: -7, x1: 7, y0: 0.85, y1: 1.35, xl: 'log₁₀([Zn²⁺]/[Cu²⁺])', yl: 'cell voltage (V)', yt: [[0.9, '0.90'], [1.0, '1.00'], [1.1, '1.10'], [1.2, '1.20'], [1.3, '1.30']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(1.1), x2: o.R, y2: ax.Y(1.1), stroke: c.faint, 'stroke-dasharray': '3 3' }, svg); txt(svg, o.R - 4, ax.Y(1.1) - 4, 'E° = 1.10 V', { size: fs(9), fill: c.muted, anchor: 'end' });
      fplot(svg, ax, o, function (q) { return 1.10 - s * q; }, { stroke: TEAL, 'stroke-width': 2.4 }, 50);
      el('circle', { cx: ax.X(lz - lc), cy: ax.Y(E), r: 6, fill: AMBER, stroke: c.ink }, svg);
      out.innerHTML = 'In the Daniell cell, Zn + Cu²⁺ → Zn²⁺ + Cu. Walther Nernst showed that the voltage depends on the concentrations: <strong>E = E° − (RT/nF) ln Q</strong>, here E = 1.10 − 0.0296 log₁₀([Zn²⁺]/[Cu²⁺]) volts. With these concentrations E = <strong>' + num(E, 3) + ' V</strong>. As the cell discharges, Zn²⁺ builds up and Cu²⁺ is used up, so the voltage slowly falls; it reaches zero only at equilibrium, when Q = K ≈ 10³⁷. The same equation explains the voltage across nerve cell membranes.' +
        NOTE + 'n = 2, T = 298 K, ideal solutions.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Faraday's law of electrolysis
     ----------------------------------------------------------------------- */
  FIG['fig-ch9-far'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var I = 2, t = 60, m = 0;
    var MET = [['Copper (Cu²⁺)', 63.55, 2, '#b45309'], ['Silver (Ag⁺)', 107.87, 1, '#94a3b8'], ['Aluminium (Al³⁺)', 26.98, 3, '#64748b'], ['Hydrogen gas (H⁺)', 2.016, 2, BLUE]];
    var svgWrap = div('', container);
    var act = buttons(container, MET.map(function (q) { return q[0]; }), function (q) { m = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch9-fa-i', label: 'Current', min: 0.1, max: 10, step: 0.1, value: I, unit: ' A', onChange: function (x) { I = x; draw(); } });
    FIG.slider(ctr, { id: 'ch9-fa-t', label: 'Time', min: 1, max: 240, step: 1, value: t, unit: ' min', onChange: function (x) { t = x; draw(); } });
    var out = readout(container);
    function draw() {
      var M = MET[m], Q = I * t * 60, mol = Q / (96485 * M[2]), g = mol * M[1];
      var c = C(), A = newSVG(svgWrap, container, 200, 'Bars comparing the mass of each substance deposited by the same charge'), svg = A.svg, fs = A.fs, W = A.W;
      var L = W < 560 ? 110 : 160, R = W - 70, mx = 0; MET.forEach(function (q) { mx = Math.max(mx, Q / (96485 * q[2]) * q[1]); });
      MET.forEach(function (q, i) { var gg = Q / (96485 * q[2]) * q[1], y = 20 + i * 42; txt(svg, L - 8, y + 18, q[0], { size: fs(W < 560 ? 8 : 10), fill: i === m ? c.ink : c.ink2, anchor: 'end', weight: i === m ? 700 : 400 }); el('rect', { x: L, y: y + 4, width: Math.max(1, gg / mx * (R - L)), height: 22, fill: q[3], 'fill-opacity': i === m ? 0.9 : 0.4 }, svg); txt(svg, L + gg / mx * (R - L) + 6, y + 19, (gg < 1 ? num(gg, 3) : num(gg, 2)) + ' g', { size: fs(9), fill: c.ink2, anchor: 'start' }); });
      out.innerHTML = 'Faraday’s laws: the amount of substance produced at an electrode is proportional to the charge passed. ' + I + ' A for ' + t + ' min is Q = ' + Math.round(Q) + ' C, or ' + num(Q / 96485, 4) + ' mol of electrons (one mole of electrons carries the <strong>Faraday constant</strong>, 96 485 C). Each ' + M[0].split(' ')[0].toLowerCase() + ' ion needs ' + M[2] + ' electron' + (M[2] > 1 ? 's' : '') + ', so this deposits <strong>' + num(mol, 4) + ' mol = ' + (g < 1 ? num(g, 3) : num(g, 2)) + ' g</strong>. ' + (m === 2 ? 'Aluminium needs three electrons per atom, which is why aluminium smelting uses so much electricity.' : m === 3 ? 'At room conditions this is about ' + num(mol * 24.5, 2) + ' L of hydrogen, the basis of electrolysers for green hydrogen.' : 'Electroplating uses this to coat objects with a precise thickness of metal.') +
        NOTE + 'Assumes 100% current efficiency.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: batteries compared
     ----------------------------------------------------------------------- */
  FIG['fig-ch9-bat'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var B = [['Lead–acid', 35, 2.0, 1859, 'Pb + PbO₂ in sulfuric acid; heavy but cheap and reliable for starting cars.'], ['Nickel–metal hydride', 80, 1.2, 1989, 'Used in early hybrid cars and rechargeable AA cells.'], ['Lithium iron phosphate', 160, 3.2, 1997, 'Safer and longer-lived, now common in cars and grid storage.'], ['Lithium-ion (NMC)', 250, 3.7, 1991, 'Lithium ions shuttle between a graphite anode and a layered oxide cathode; powers phones and most electric cars.'], ['Petrol (for comparison)', 12000, 0, 0, 'Chemical energy content, though an engine converts only about a quarter to useful work.']];
    var k = 3, logs = false;
    var svgWrap = div('', container);
    var act = buttons(container, B.map(function (q) { return q[0]; }), function (q) { k = q; act(q); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Specific energy of battery types and petrol on a logarithmic scale'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var L = nar ? 120 : 190, R = W - 60, X = function (v) { return L + (Math.log10(v) - 1) / 3.2 * (R - L); };
      [10, 100, 1000, 10000].forEach(function (v) { el('line', { x1: X(v), y1: 14, x2: X(v), y2: 204, stroke: c.border }, svg); txt(svg, X(v), 220, String(v), { size: fs(9), fill: c.muted }); });
      txt(svg, (L + R) / 2, 244, 'specific energy (Wh/kg, log scale)', { size: fs(9), fill: c.muted });
      B.forEach(function (q, i) { var y = 18 + i * 37; txt(svg, L - 8, y + 18, q[0], { size: fs(nar ? 8 : 10), fill: i === k ? c.ink : c.ink2, anchor: 'end', weight: i === k ? 700 : 400 }); el('rect', { x: X(10), y: y + 4, width: X(q[1]) - X(10), height: 22, fill: i === 4 ? c.muted : TEAL, 'fill-opacity': i === k ? 0.9 : 0.4 }, svg); txt(svg, X(q[1]) + 5, y + 19, String(q[1]), { size: fs(9), fill: c.ink2, anchor: 'start' }); });
      var q = B[k];
      out.innerHTML = '<strong>' + q[0] + '</strong>' + (q[2] ? ' (about ' + q[2] + ' V per cell, from ' + q[3] + ')' : '') + ': roughly ' + q[1] + ' Wh/kg. ' + q[4] + ' A battery’s voltage comes from the difference in electrode potentials, and its energy from how many electrons each kilogram of material can store. Lithium is the lightest metal and has the most negative potential, which is why it dominates portable power.' +
        NOTE + 'Typical cell-level values; they vary between products.</span>';
    }
    act(3); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-ch9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Oxidation is…', options: ['Loss of electrons', 'Gain of electrons', 'Gain of protons', 'Loss of oxygen'], answer: 0, explanation: 'OIL RIG.' },
      { question: 'The oxidation state of S in SO₄²⁻ is…', options: ['+6', '+4', '−2', '+2'], answer: 0, explanation: 'x − 8 = −2.' },
      { question: 'In a galvanic cell, oxidation occurs at the…', options: ['Anode', 'Cathode', 'Salt bridge', 'Voltmeter'], answer: 0, explanation: 'An Ox, Red Cat.' },
      { question: 'A zinc–copper cell gives about…', options: ['1.1 V', '0.34 V', '3.7 V', '12 V'], answer: 0, explanation: '0.34 − (−0.76).' },
      { question: 'Who built the first battery?', options: ['Volta', 'Faraday', 'Davy', 'Nernst'], answer: 0, explanation: '1800.' },
      { question: 'The Faraday constant is the charge of…', options: ['One mole of electrons', 'One electron', 'One coulomb', 'One ampere'], answer: 0, explanation: '96 485 C/mol.' },
      { question: 'A positive cell voltage means ΔG is…', options: ['Negative', 'Positive', 'Zero', 'Undefined'], answer: 0, explanation: 'ΔG = −nFE.' },
      { question: 'Davy first isolated sodium and potassium using…', options: ['Electrolysis', 'Heating', 'Distillation', 'Magnets'], answer: 0, explanation: '1807.' },
      { question: 'Rusting of iron needs…', options: ['Water and oxygen', 'Only oxygen', 'Only water', 'Light'], answer: 0, explanation: 'An electrochemical cell.' },
      { question: 'Lithium-ion batteries were recognised with a Nobel Prize in…', options: ['2019', '1989', '2001', '2010'], answer: 0, explanation: 'Goodenough, Whittingham, Yoshino.' }
    ]);
  };
})();
