/* ==========================================================================
   RNLearn — The Chemistry of Everything | Reaction Rates and Catalysts, Part 6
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
  var SER_PART = 6;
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
    { name: 'First measurements', color: '#b45309' },
    { name: 'Theory of rates', color: '#2563eb' },
    { name: 'Watching reactions', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1835', icon: '✨', era: 0, sec: 7, title: 'Catalysis named', text: 'Jöns Jacob Berzelius coins the word catalysis for substances that speed reactions without being used up.' },
    { year: '1850', icon: '🍬', era: 0, sec: 3, title: 'First rate law', text: 'Ludwig Wilhelmy measures how fast acid breaks down sucrose and finds a first-order law.' },
    { year: '1884', icon: '📘', era: 1, sec: 4, title: 'Chemical dynamics', text: 'Jacobus van ’t Hoff’s Études de dynamique chimique sets out reaction orders and the effect of temperature.' },
    { year: '1889', icon: '🌡️', era: 1, sec: 5, title: 'Arrhenius equation', text: 'Svante Arrhenius explains the steep rise of rates with temperature by an activation energy.' },
    { year: '1913', icon: '🧬', era: 1, sec: 8, title: 'Enzyme kinetics', text: 'Leonor Michaelis and Maud Menten describe how enzyme rates depend on substrate concentration.' },
    { year: '1935', icon: '⛰️', era: 1, sec: 6, title: 'Transition state', text: 'Henry Eyring, and independently Evans and Polanyi, develop transition state theory.' },
    { year: '1988', icon: '⏱️', era: 2, sec: 6, title: 'Femtochemistry', text: 'Ahmed Zewail uses femtosecond laser pulses to watch bonds break in real time.' }
  ];
  FIG['fig-ch6-timeline'] = function (figEl) {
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
     Figure: concentration against time
     ----------------------------------------------------------------------- */
  FIG['fig-ch6-ord'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ord = 1, k = 0.1;
    var svgWrap = div('', container);
    var act = buttons(container, ['Zero order', 'First order', 'Second order'], function (q) { ord = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch6-or-k', label: 'Rate constant k', min: 0.02, max: 0.4, step: 0.01, value: k, unit: '', onChange: function (x) { k = x; draw(); } });
    var out = readout(container);
    function A_(t) { return ord === 0 ? Math.max(0, 1 - k * t) : ord === 1 ? Math.exp(-k * t) : 1 / (1 + k * t); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Concentration of a reactant against time for the chosen reaction order'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 190, x0: 0, x1: 60, y0: 0, y1: 1.05, xl: 'time (s)', yl: 'concentration (mol/L)', yt: [[0, '0'], [0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, A_, { stroke: BLUE, 'stroke-width': 2.6 }, 300);
      var h = [], t = 0, lvl = 0.5; for (var i = 0; i < 4; i++) { var th = ord === 0 ? (1 - lvl) / k : ord === 1 ? -Math.log(lvl) / k : (1 / lvl - 1) / k; if (th > 60 || lvl < 0.06) break; h.push(th); el('line', { x1: ax.X(th), y1: ax.Y(lvl), x2: ax.X(th), y2: o.B, stroke: AMBER, 'stroke-dasharray': '3 3' }, svg); el('circle', { cx: ax.X(th), cy: ax.Y(lvl), r: 4, fill: AMBER }, svg); lvl /= 2; }
      var hl = h.map(function (v, i) { return num(i ? v - h[i - 1] : v, 1); });
      out.innerHTML = ['In a <strong>zero-order</strong> reaction the rate is constant, rate = k, as when a catalyst surface is saturated: concentration falls in a straight line.', 'In a <strong>first-order</strong> reaction the rate is proportional to concentration, rate = k[A], as in radioactive decay or many drug eliminations: the concentration halves in equal times.', 'In a <strong>second-order</strong> reaction, rate = k[A]², as when two molecules of A must collide: the reaction slows sharply as A is used up.'][ord] + ' Successive half-lives (amber): <strong>' + hl.join(' s, ') + ' s</strong>. ' + (ord === 1 ? 'Constant half-life, ln 2/k = ' + num(Math.LN2 / k, 1) + ' s, is the signature of first order.' : ord === 0 ? 'Each half-life is half the previous one.' : 'Each half-life is double the previous one.') + ' The <strong>rate law</strong> and order must be found by experiment, not from the balanced equation.' +
        NOTE + 'Starting concentration 1 mol/L.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: activation energy and temperature
     ----------------------------------------------------------------------- */
  FIG['fig-ch6-arr'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = 298, Ea = 50;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch6-ar-t', label: 'Temperature', min: 250, max: 450, step: 1, value: T, unit: ' K', onChange: function (x) { T = x; draw(); } });
    FIG.slider(ctr, { id: 'ch6-ar-e', label: 'Activation energy', min: 10, max: 120, step: 1, value: Ea, unit: ' kJ/mol', onChange: function (x) { Ea = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Distribution of collision energies at two temperatures with the activation energy marked and the area above it shaded'), svg = A.svg, fs = A.fs, W = A.W;
      function d(E, t) { var kt = RGAS * t / 1000; return Math.max(-26, Math.log10(Math.exp(-E / kt) / kt)); }
      var o = wide({ L: 54, R: W - 16, T: 14, B: 190, x0: 0, x1: 130, y0: -26, y1: 1, xl: 'collision energy (kJ/mol)', yl: 'share (log scale)', yt: [[0, '1'], [-5, '10⁻⁵'], [-10, '10⁻¹⁰'], [-15, '10⁻¹⁵'], [-20, '10⁻²⁰'], [-25, '10⁻²⁵']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      var p = 'M' + ax.X(Ea) + ' ' + ax.Y(-26); for (var E = Ea; E <= 130; E += 0.5) p += ' L' + ax.X(E).toFixed(1) + ' ' + ax.Y(d(E, T)).toFixed(1); p += ' L' + ax.X(130) + ' ' + ax.Y(-26) + ' Z'; el('path', { d: p, fill: RED, 'fill-opacity': 0.35 }, svg);
      fplot(svg, ax, o, function (E) { return d(E, 298); }, { stroke: c.muted, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, 300);
      fplot(svg, ax, o, function (E) { return d(E, T); }, { stroke: BLUE, 'stroke-width': 2.4 }, 300);
      el('line', { x1: ax.X(Ea), y1: o.T, x2: ax.X(Ea), y2: o.B, stroke: RED, 'stroke-width': 1.6 }, svg); txt(svg, ax.X(Ea) + 4, o.T + 10, 'Eₐ', { size: fs(10), fill: RED, anchor: 'start' });
      vleg(svg, [[BLUE, T + ' K'], [c.muted, '298 K', '5 4']], o.R - 80, o.T + 10, fs, c.ink2);
      var f = Math.exp(-Ea * 1000 / (RGAS * T)), r = Math.exp(-Ea * 1000 / RGAS * (1 / T - 1 / 298)), r10 = Math.exp(-Ea * 1000 / RGAS * (1 / 308 - 1 / 298));
      out.innerHTML = 'Molecules react only if they collide with at least the <strong>activation energy</strong> Eₐ. The fraction of collisions that energetic is about e<sup>−Eₐ/RT</sup> = <strong>' + sci(f, 2) + '</strong> at ' + T + ' K (red region; note the logarithmic scale). Compared with 298 K, the reaction runs <strong>' + (r >= 10 ? sci(r, 2) : num(r, 2)) + '</strong> times as fast. With Eₐ = ' + Ea + ' kJ/mol, warming from 25 to 35 °C speeds it up ' + num(r10, 1) + ' times. This is the <strong>Arrhenius equation</strong>, k = A e<sup>−Eₐ/RT</sup>: a small rise in temperature greatly increases the number of energetic collisions, which is why fridges slow food spoilage.' +
        NOTE + 'Energy distribution e^(−E/RT), a simplified two-dimensional collision model; vertical axis logarithmic.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: reaction profile and catalyst
     ----------------------------------------------------------------------- */
  FIG['fig-ch6-cat'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Ea = 100, low = 40, cat = true, dH = -40;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch6-ca-e', label: 'Activation energy without catalyst', min: 40, max: 180, step: 1, value: Ea, unit: ' kJ/mol', onChange: function (x) { Ea = x; draw(); } });
    FIG.slider(ctr, { id: 'ch6-ca-l', label: 'Lowering by catalyst', min: 0, max: 100, step: 1, value: low, unit: ' kJ/mol', onChange: function (x) { low = x; draw(); } });
    var out = readout(container);
    function draw() {
      var Ec = Math.max(5, Ea - low), c = C(), A = newSVG(svgWrap, container, 240, 'Energy profile along the reaction path, with and without a catalyst'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 200, x0: 0, x1: 1, y0: -70, y1: 200, xl: 'reaction progress', yl: 'energy (kJ/mol)', xt: [], yt: [[0, '0'], [100, '100'], [200, '200']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      function prof(E) { return function (x) { var s = x < 0.5 ? x / 0.5 : (1 - x) / 0.5, base = x < 0.5 ? 0 : dH; var b = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, x)) ), 2); return (x < 0.5 ? 0 : 0) + dH * (1 - Math.cos(Math.PI * x)) / 2 + (E - dH * 0.5) * b; }; }
      el('line', { x1: o.L, y1: ax.Y(0), x2: ax.X(0.2), y2: ax.Y(0), stroke: c.ink2, 'stroke-dasharray': '3 3' }, svg);
      fplot(svg, ax, o, prof(Ea), { stroke: RED, 'stroke-width': 2.4 }, 300);
      fplot(svg, ax, o, prof(Ec), { stroke: GREEN, 'stroke-width': 2.4, 'stroke-dasharray': '6 4' }, 300);
      arrow(svg, ax.X(0.5) - 14, ax.Y(0), ax.X(0.5) - 14, ax.Y(Ea), RED, 1.4); txt(svg, ax.X(0.5) - 18, ax.Y(Ea / 2), 'Eₐ', { size: fs(10), fill: RED, anchor: 'end' });
      arrow(svg, ax.X(0.5) + 14, ax.Y(0), ax.X(0.5) + 14, ax.Y(Ec), GREEN, 1.4); txt(svg, ax.X(0.5) + 18, ax.Y(Ec / 2), 'with catalyst', { size: fs(9), fill: GREEN, anchor: 'start' });
      txt(svg, ax.X(0.06), ax.Y(0) - 6, 'reactants', { size: fs(9), fill: c.ink2 }); txt(svg, ax.X(0.94), ax.Y(dH) + 14, 'products', { size: fs(9), fill: c.ink2 });
      var ratio = Math.exp((Ea - Ec) * 1000 / (RGAS * 298));
      out.innerHTML = 'Between reactants and products lies an energy barrier, the <strong>transition state</strong>. A <strong>catalyst</strong> provides a different route with a lower barrier, here ' + Ec + ' instead of ' + Ea + ' kJ/mol. At room temperature that speeds the reaction by a factor of about <strong>' + (ratio > 1000 ? sci(ratio, 2) : num(ratio, 1)) + '</strong>. The catalyst is not used up, and it does not change the energies of the reactants and products, so it speeds the forward and reverse reactions equally and does not shift the equilibrium (Part 7).' +
        NOTE + 'Rate ratio e^(ΔEₐ/RT) at 298 K, assuming the same pre-exponential factor.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: enzyme kinetics
     ----------------------------------------------------------------------- */
  FIG['fig-ch6-mm'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Km = 2, inh = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch6-mm-k', label: 'Michaelis constant Kₘ', min: 0.2, max: 10, step: 0.1, value: Km, unit: ' mM', onChange: function (x) { Km = x; draw(); } });
    var act = buttons(container, ['No inhibitor', 'Competitive inhibitor', 'Non-competitive inhibitor'], function (q) { inh = q; act(q); draw(); });
    var out = readout(container);
    function draw() {
      var Kapp = inh === 1 ? Km * 3 : Km, V = inh === 2 ? 0.5 : 1;
      var c = C(), A = newSVG(svgWrap, container, 230, 'Enzyme reaction rate against substrate concentration, rising and levelling off'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 190, x0: 0, x1: 30, y0: 0, y1: 1.1, xl: 'substrate concentration (mM)', yl: 'rate (fraction of Vmax)', yt: [[0, '0'], [0.5, '½'], [1, '1']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(1), x2: o.R, y2: ax.Y(1), stroke: c.muted, 'stroke-dasharray': '4 4' }, svg); txt(svg, o.R - 4, ax.Y(1) - 4, 'Vmax', { size: fs(9), fill: c.muted, anchor: 'end' });
      if (inh) fplot(svg, ax, o, function (s) { return s / (Km + s); }, { stroke: c.muted, 'stroke-width': 1.5 }, 300);
      fplot(svg, ax, o, function (s) { return V * s / (Kapp + s); }, { stroke: PURPLE, 'stroke-width': 2.6 }, 300);
      if (Kapp < 30) { el('line', { x1: ax.X(Kapp), y1: ax.Y(V / 2), x2: ax.X(Kapp), y2: o.B, stroke: AMBER, 'stroke-dasharray': '3 3' }, svg); el('line', { x1: o.L, y1: ax.Y(V / 2), x2: ax.X(Kapp), y2: ax.Y(V / 2), stroke: AMBER, 'stroke-dasharray': '3 3' }, svg); txt(svg, ax.X(Kapp) + 4, o.B - 6, 'Kₘ', { size: fs(9), fill: AMBER, anchor: 'start' }); }
      out.innerHTML = 'Enzymes are biological catalysts. Leonor Michaelis and Maud Menten found in 1913 that the rate rises with substrate concentration and levels off at a maximum, <strong>Vmax</strong>, when every enzyme molecule is busy: rate = Vmax[S]/(Kₘ + [S]). <strong>Kₘ</strong>, the concentration giving half the maximum rate, measures how readily the enzyme binds its substrate. ' + ['', 'A <strong>competitive inhibitor</strong> blocks the active site, raising the apparent Kₘ (here to ' + num(Kapp, 1) + ' mM); enough substrate can still outcompete it. Many drugs work this way.', 'A <strong>non-competitive inhibitor</strong> binds elsewhere and disables some enzyme molecules, lowering Vmax; adding substrate cannot overcome it.'][inh] +
        NOTE + 'Michaelis–Menten kinetics; inhibitor effects illustrative (Kₘ × 3 or Vmax × ½).</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-ch6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A first-order reaction has…', options: ['A constant half-life', 'A constant rate', 'No half-life', 'A rate ∝ [A]²'], answer: 0, explanation: 't½ = ln 2/k.' },
      { question: 'The rate law must be found…', options: ['By experiment', 'From the balanced equation', 'From ΔH', 'From ΔG'], answer: 0, explanation: 'Mechanisms differ.' },
      { question: 'Activation energy is…', options: ['The energy barrier to reaction', 'The heat released', 'The bond energy', 'The free energy'], answer: 0, explanation: 'Top of the hill.' },
      { question: 'Raising temperature speeds reactions mainly by…', options: ['Increasing energetic collisions', 'Lowering ΔH', 'Adding catalysts', 'Changing the products'], answer: 0, explanation: 'Arrhenius.' },
      { question: 'A catalyst…', options: ['Lowers the activation energy', 'Changes ΔG', 'Is used up', 'Shifts equilibrium'], answer: 0, explanation: 'Alternative route.' },
      { question: 'Who proposed the temperature dependence k = A e^(−Eₐ/RT)?', options: ['Svante Arrhenius', 'Michaelis', 'Hess', 'Gibbs'], answer: 0, explanation: '1889.' },
      { question: 'Kₘ is the substrate concentration at…', options: ['Half the maximum rate', 'The maximum rate', 'Zero rate', 'Equilibrium'], answer: 0, explanation: 'Michaelis–Menten.' },
      { question: 'A competitive inhibitor…', options: ['Raises the apparent Kₘ', 'Lowers Vmax only', 'Speeds the enzyme', 'Destroys the enzyme'], answer: 0, explanation: 'Competes for the site.' },
      { question: 'Femtochemistry, pioneered by Zewail, observes…', options: ['Bonds breaking in real time', 'Slow rusting', 'Nuclear decay', 'Protein folding over days'], answer: 0, explanation: '10⁻¹⁵ s pulses.' },
      { question: 'Diamond → graphite has ΔG < 0 but does not happen because…', options: ['The activation energy is huge', 'It is endothermic', 'Diamond is liquid', 'It needs light'], answer: 0, explanation: 'Kinetics, not thermodynamics.' }
    ]);
  };
})();
