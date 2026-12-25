/* ==========================================================================
   RNLearn — The Chemistry of Everything | The Periodic Table and Electron Shells, Part 2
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
  var SER_PART = 2;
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
    { name: 'Patterns', color: '#b45309' },
    { name: 'Predictions confirmed', color: '#2563eb' },
    { name: 'Electrons explain', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1869', icon: '📋', era: 0, sec: 3, title: 'Mendeleev’s table', text: 'Dmitri Mendeleev arranges the elements by atomic weight and chemical family, leaving gaps for undiscovered elements.' },
    { year: '1870', icon: '📈', era: 0, sec: 3, title: 'Meyer’s curve', text: 'Lothar Meyer plots atomic volume against atomic weight, showing periodic waves.' },
    { year: '1875', icon: '🥄', era: 1, sec: 4, title: 'Gallium', text: 'Paul-Émile Lecoq de Boisbaudran discovers gallium, matching Mendeleev’s eka-aluminium.' },
    { year: '1886', icon: '💎', era: 1, sec: 4, title: 'Germanium', text: 'Clemens Winkler discovers germanium, a close match to Mendeleev’s eka-silicon.' },
    { year: '1894', icon: '🎈', era: 1, sec: 4, title: 'Argon', text: 'Rayleigh and Ramsay discover argon, the first of a whole new group: the noble gases.' },
    { year: '1913', icon: '☢️', era: 2, sec: 5, title: 'Atomic number', text: 'Henry Moseley’s X-ray spectra show that the true order is by nuclear charge, the atomic number.' },
    { year: '1925', icon: '🚫', era: 2, sec: 6, title: 'Exclusion principle', text: 'Wolfgang Pauli states that no two electrons in an atom can share all their quantum numbers, explaining shell structure.' },
    { year: '2016', icon: '🏁', era: 2, sec: 8, title: 'Period 7 complete', text: 'IUPAC names elements 113, 115, 117 and 118, completing the seventh row of the table.' }
  ];
  FIG['fig-ch2-timeline'] = function (figEl) {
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
     Figure: the table coloured by a property
     ----------------------------------------------------------------------- */
  FIG['fig-ch2-pt'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var prop = 0, PR = [['First ionisation energy', 4, 'kJ/mol'], ['Electronegativity', 5, ''], ['Atomic mass', 3, '']];
    var svgWrap = div('', container);
    var act = buttons(container, PR.map(function (p) { return p[0]; }), function (q) { prop = q; act(q); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 190, 'The first four rows of the periodic table, each element shaded by the chosen property'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var cols = nar ? 9 : 18, cw = Math.min(46, (W - 20) / cols), ch = Math.min(40, cw * 0.9), x0 = (W - cols * cw) / 2, y0 = 10;
      var pi = PR[prop][1], vals = ELEM.map(function (e) { return e[pi]; }).filter(function (v) { return v > 0; }), lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
      function colOf(g) { if (!nar) return g - 1; return g <= 2 ? g - 1 : g >= 13 ? g - 10 : -1; }
      ELEM.forEach(function (e) {
        var cx = colOf(e[6]), x = x0 + cx * cw, y = y0 + (e[7] - 1) * ch, v = e[pi], f = v > 0 ? (v - lo) / (hi - lo) : -1;
        el('rect', { x: x + 1, y: y + 1, width: cw - 2, height: ch - 2, rx: 4, fill: f < 0 ? c.faint : 'rgb(' + Math.round(37 + 183 * f) + ',' + Math.round(99 - 60 * f) + ',' + Math.round(235 - 197 * f) + ')', 'fill-opacity': f < 0 ? 0.4 : 0.85 }, svg);
        txt(svg, x + cw / 2, y + ch / 2 + 1, e[1], { size: fs(nar ? 10 : 11), fill: f > 0.25 && f < 0.75 || f < 0 ? c.ink : '#fff', weight: 600 });
        txt(svg, x + cw / 2, y + ch - 4, v > 0 ? (pi === 5 ? num(v, 2) : Math.round(v)) : '–', { size: fs(nar ? 7 : 8), fill: f > 0.25 && f < 0.75 || f < 0 ? c.ink2 : '#fff' });
      });
      txt(svg, W / 2, y0 + 4 * ch + 18, nar ? 'groups 1, 2 and 13–18 (no transition metals in rows 1–4 shown)' : 'blue = low, red = high; grey = not defined', { size: fs(8), fill: c.muted });
      var notes = ['Ionisation energy, the energy to remove an outer electron, <strong>rises across each row</strong> as nuclear charge grows and <strong>falls down each group</strong> as the outer electron sits farther out. Noble gases (He, Ne, Ar) hold their electrons most tightly; alkali metals (Li, Na, K) least.',
        'Electronegativity, Linus Pauling’s measure of how strongly an atom attracts electrons in a bond, follows the same pattern: fluorine is the most electronegative element, the alkali metals the least. Noble gases form almost no bonds, so values are usually not given.',
        'Atomic mass rises steadily with atomic number, with one famous exception here: argon (39.95) is heavier than potassium (39.10). Mendeleev’s ordering by mass would put them the wrong way round; ordering by <strong>atomic number</strong> fixes it.'];
      out.innerHTML = notes[prop] + NOTE + 'First 20 elements; values from standard tables.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: ionisation energy against atomic number
     ----------------------------------------------------------------------- */
  FIG['fig-ch2-ie'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var z = 11;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch2-ie-z', label: 'Element', min: 1, max: 20, step: 1, value: z, unit: '', onChange: function (x) { z = x; draw(); } });
    var out = readout(container);
    function draw() {
      var e = ELEM[z - 1]; setVal(container, 'ch2-ie-z', e[1] + ' (' + z + ')');
      var c = C(), A = newSVG(svgWrap, container, 230, 'First ionisation energy against atomic number for the first 20 elements'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 16, B: 195, x0: 0.5, x1: 20.5, y0: 0, y1: 2600, xl: 'atomic number', yl: 'kJ/mol', xt: [[1, '1'], [5, '5'], [10, '10'], [15, '15'], [20, '20']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      [[2.5, 10.5], [10.5, 18.5]].forEach(function (b, i) { el('rect', { x: ax.X(b[0]), y: o.T, width: ax.X(b[1]) - ax.X(b[0]), height: o.B - o.T, fill: i ? TEAL : BLUE, 'fill-opacity': 0.06 }, svg); });
      var d = ''; ELEM.forEach(function (q, i) { d += (i ? ' L' : 'M') + ax.X(q[0]) + ' ' + ax.Y(q[4]); }); el('path', { d: d, fill: 'none', stroke: c.ink2, 'stroke-width': 1.5 }, svg);
      ELEM.forEach(function (q) { var g = q[6], col = g === 18 ? PURPLE : g === 1 ? RED : BLUE; el('circle', { cx: ax.X(q[0]), cy: ax.Y(q[4]), r: q[0] === z ? 6 : 3.5, fill: col, stroke: q[0] === z ? c.ink : 'none' }, svg); if (g === 18 || g === 1) txt(svg, ax.X(q[0]), ax.Y(q[4]) + (g === 18 ? -9 : 14), q[1], { size: fs(9), fill: col }); });
      var shell = z <= 2 ? 1 : z <= 10 ? 2 : z <= 18 ? 3 : 4, notes = { 5: 'Boron is lower than beryllium: its outer electron is the first in a 2p orbital, slightly higher in energy than 2s.', 8: 'Oxygen is lower than nitrogen: its fourth 2p electron must share an orbital, and the repulsion makes it easier to remove.', 13: 'Aluminium dips below magnesium: the first 3p electron.', 16: 'Sulfur dips below phosphorus: the first paired 3p electron.' };
      out.innerHTML = '<strong>' + e[2].charAt(0).toUpperCase() + e[2].slice(1) + '</strong>: first ionisation energy <strong>' + e[4] + ' kJ/mol</strong>, outer electron in shell ' + shell + '. The graph is a saw-tooth: a big drop after each noble gas (purple) to the next alkali metal (red), as a new shell starts farther from the nucleus, then a general rise across the row as nuclear charge grows. ' + (notes[z] || 'Small dips at boron, oxygen, aluminium and sulfur reveal subshells within each shell.') +
        NOTE + 'First ionisation energies from standard tables.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: electron configurations
     ----------------------------------------------------------------------- */
  FIG['fig-ch2-conf'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var z = 8;
    var SUB = [['1s', 1, 1], ['2s', 1, 2], ['2p', 3, 2], ['3s', 1, 3], ['3p', 3, 3], ['4s', 1, 4]];
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ch2-co-z', label: 'Atomic number', min: 1, max: 20, step: 1, value: z, unit: '', onChange: function (x) { z = x; draw(); } });
    var out = readout(container);
    function draw() {
      var e = ELEM[z - 1]; setVal(container, 'ch2-co-z', z + ' (' + e[1] + ')');
      var left = z, fill = SUB.map(function (s) { var n = Math.min(left, 2 * s[1]); left -= n; return n; });
      var c = C(), nar = (svgWrap.clientWidth || container.clientWidth || 700) < 560, A = newSVG(svgWrap, container, nar ? 330 : 230, 'Electron shell diagram and orbital box diagram for the chosen element'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = nar ? W / 2 : W * 0.27, cy = nar ? 95 : 115, shells = [0, 0, 0, 0];
      SUB.forEach(function (s, i) { shells[s[2] - 1] += fill[i]; });
      el('circle', { cx: cx, cy: cy, r: 12, fill: RED, 'fill-opacity': 0.8 }, svg); txt(svg, cx, cy + 4, '+' + z, { size: fs(8), fill: '#fff' });
      shells.forEach(function (n, i) { if (!n && i > 0 && !shells[i]) return; var R = 26 + i * (nar ? 18 : 22); el('circle', { cx: cx, cy: cy, r: R, fill: 'none', stroke: c.border }, svg); for (var j = 0; j < n; j++) { var a = -Math.PI / 2 + 2 * Math.PI * j / n; el('circle', { cx: cx + R * Math.cos(a), cy: cy + R * Math.sin(a), r: 3.5, fill: BLUE }, svg); } });
      var bx = nar ? (W - 230) / 2 : W * 0.52, by = nar ? 200 : 30, bw = 26, rh = nar ? 22 : 30;
      SUB.slice().reverse().forEach(function (s, ri) {
        var i = SUB.length - 1 - ri, y = by + ri * rh * (nar ? 1 : 1);
        txt(svg, bx, y + 16, s[0], { size: fs(10), fill: c.ink, anchor: 'start' });
        for (var b = 0; b < s[1]; b++) {
          var x = bx + 34 + b * (bw + 4); el('rect', { x: x, y: y, width: bw, height: 22, fill: 'none', stroke: c.ink2 }, svg);
          var n = fill[i], up = n > b ? 1 : 0, dn = n > s[1] + b ? 1 : 0;
          if (up) txt(svg, x + bw / 2 - 5, y + 17, '↑', { size: fs(13), fill: BLUE }); if (dn) txt(svg, x + bw / 2 + 5, y + 17, '↓', { size: fs(13), fill: RED });
        }
      });
      var cfg = SUB.map(function (s, i) { return fill[i] ? s[0] + sup(fill[i]) : ''; }).filter(Boolean).join(' '), val = shells.filter(function (n) { return n; }), outer = val[val.length - 1];
      out.innerHTML = '<strong>' + e[2].charAt(0).toUpperCase() + e[2].slice(1) + '</strong>: configuration <strong>' + cfg + '</strong>, shells ' + val.join(', ') + '. Electrons fill the lowest-energy orbitals first; each orbital holds at most two electrons of opposite spin (Pauli’s exclusion principle), and within a subshell they spread out before pairing (Hund’s rule). ' + (e[6] === 18 ? 'A full outer shell makes this element very unreactive.' : 'Its ' + outer + ' outer (valence) electron' + (outer === 1 ? '' : 's') + ' largely set its chemistry and its group in the table.') +
        NOTE + 'Filling order 1s, 2s, 2p, 3s, 3p, 4s, valid up to calcium.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Mendeleev's prediction of germanium
     ----------------------------------------------------------------------- */
  FIG['fig-ch2-ge'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Q = [['Atomic weight', 72, 72.6, ''], ['Density (g/cm³)', 5.5, 5.35, ''], ['Oxide density (g/cm³)', 4.7, 4.70, ''], ['Chloride boiling point (°C)', 100, 86, 'predicted below 100']];
    var svgWrap = div('', container);
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 210, 'Paired bars comparing Mendeleev’s predicted properties of eka-silicon with measured properties of germanium'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var rh = 44, L = nar ? 10 : W * 0.25, R = W - 16, top = 14;
      Q.forEach(function (q, i) {
        var y = top + i * rh, mx = Math.max(q[1], q[2]) * 1.15, sc = function (v) { return (R - (nar ? L : L + 150)) * v / mx; }, x0 = nar ? L : L + 150;
        txt(svg, nar ? L : L + 140, y + (nar ? 4 : 18), q[0], { size: fs(9), fill: c.ink, anchor: nar ? 'start' : 'end' });
        var yy = y + (nar ? 8 : 4);
        el('rect', { x: x0, y: yy, width: sc(q[1]), height: 12, fill: AMBER, 'fill-opacity': 0.85 }, svg); txt(svg, x0 + sc(q[1]) + 4, yy + 10, (q[3] ? '< ' : '') + q[1], { size: fs(9), fill: c.ink2, anchor: 'start' });
        el('rect', { x: x0, y: yy + 15, width: sc(q[2]), height: 12, fill: BLUE, 'fill-opacity': 0.85 }, svg); txt(svg, x0 + sc(q[2]) + 4, yy + 25, q[2], { size: fs(9), fill: c.ink2, anchor: 'start' });
      });
      vleg(svg, [[AMBER, 'predicted for eka-silicon, 1871'], [BLUE, 'measured for germanium, 1886']], nar ? L : L + 150, top + 4 * rh + 6, fs, c.ink2);
    }
    out.innerHTML = 'Mendeleev left a gap below silicon and predicted the properties of the missing element, “eka-silicon”, from its neighbours. When Clemens Winkler isolated germanium in 1886, it matched closely. Such successful predictions, along with gallium and scandium, persuaded chemists that the periodic table reflected something real.' + NOTE + 'Predicted values as commonly quoted from Mendeleev’s 1871 paper; measured values for germanium.</span>';
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-ch2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Mendeleev ordered elements mainly by…', options: ['Atomic weight and chemical family', 'Colour', 'Date of discovery', 'Density'], answer: 0, explanation: 'Leaving gaps where needed.' },
      { question: 'Moseley showed the true order is by…', options: ['Atomic number', 'Atomic mass', 'Electronegativity', 'Valency'], answer: 0, explanation: 'Nuclear charge.' },
      { question: 'Which element did Mendeleev call eka-silicon?', options: ['Germanium', 'Gallium', 'Tin', 'Scandium'], answer: 0, explanation: 'Discovered 1886.' },
      { question: 'Ionisation energy generally… across a row', options: ['Increases', 'Decreases', 'Stays the same', 'Oscillates randomly'], answer: 0, explanation: 'Growing nuclear charge.' },
      { question: 'The most electronegative element is…', options: ['Fluorine', 'Oxygen', 'Chlorine', 'Helium'], answer: 0, explanation: '3.98 on Pauling’s scale.' },
      { question: 'The configuration of sodium is…', options: ['1s² 2s² 2p⁶ 3s¹', '1s² 2s² 2p⁷', '1s² 2s² 2p⁶', '1s² 2s¹'], answer: 0, explanation: '11 electrons.' },
      { question: 'Each orbital holds at most…', options: ['2 electrons', '8 electrons', '1 electron', '18 electrons'], answer: 0, explanation: 'Pauli exclusion.' },
      { question: 'Why does ionisation energy drop from Ne to Na?', options: ['A new shell starts farther out', 'Na has fewer protons', 'Na is a gas', 'Ne is radioactive'], answer: 0, explanation: 'Shielded outer electron.' },
      { question: 'Which pair is out of order by mass?', options: ['Argon and potassium', 'Carbon and nitrogen', 'Sodium and magnesium', 'Oxygen and fluorine'], answer: 0, explanation: 'Ar 39.95 > K 39.10.' },
      { question: 'Noble gases are unreactive because they have…', options: ['Full outer shells', 'No electrons', 'Large nuclei', 'High mass'], answer: 0, explanation: 'Stable configurations.' }
    ]);
  };
})();
