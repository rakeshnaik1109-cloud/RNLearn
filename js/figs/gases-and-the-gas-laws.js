/* ==========================================================================
   RNLearn — Heat, Chance and Entropy | Gases and the Gas Laws, Part 3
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

  /* Heat, Chance and Entropy shared helpers */
  function sg(x, d) { return num(x, d === undefined ? 2 : d); }
  function supN(n) { return String(n).split('').map(function (d) { return d === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; }).join(''); }
  function heatCol(t) { t = Math.max(0, Math.min(1, t)); return 'rgb(' + Math.round(37 + 183 * t) + ',' + Math.round(99 - 61 * t) + ',' + Math.round(235 - 197 * t) + ')'; }
  function spreadLabels(ys, gap, lo, hi) { var idx = ys.map(function (y, i) { return i; }).sort(function (a, b) { return ys[a] - ys[b]; }), out = ys.slice(); for (var it = 0; it < 60; it++) { for (var k = 1; k < idx.length; k++) { var a = idx[k - 1], b = idx[k]; if (out[b] - out[a] < gap) { var m = (out[a] + out[b]) / 2; out[a] = m - gap / 2; out[b] = m + gap / 2; } } idx.forEach(function (i) { out[i] = Math.max(lo, Math.min(hi, out[i])); }); } return out; }

  /* Series map */
  var SER_PART = 3;
  var SER_SLUGS = ['what-is-temperature', 'heat-is-energy', 'gases-and-the-gas-laws', 'the-first-law-of-thermodynamics', 'heat-engines', 'carnot-and-the-limits-of-efficiency', 'entropy-the-classical-way', 'refrigerators-and-heat-pumps', 'how-heat-moves', 'melting-boiling-and-phase-changes', 'heat-weather-and-climate', 'energy-in-the-real-world'];
  var SER_PARTS = [
    ['What Is Temperature?', 'Thermometers and scales, thermal equilibrium, the zeroth law and what temperature measures.'],
    ['Heat Is Energy', 'From caloric to Joule’s paddle wheel: specific heat, calorimetry and the mechanical equivalent of heat.'],
    ['Gases and the Gas Laws', 'Boyle, Charles and absolute zero, the ideal gas law and the kinetic picture of pressure.'],
    ['The First Law of Thermodynamics', 'Work, heat and internal energy, pressure–volume diagrams, isothermal and adiabatic changes.'],
    ['Heat Engines', 'Steam from Newcomen to Watt, efficiency, and the cycles inside petrol and diesel engines.'],
    ['Carnot and the Limits of Efficiency', 'Reversible engines, the Carnot cycle and the absolute temperature scale.'],
    ['Entropy, the Classical Way', 'Clausius’s entropy, irreversibility, mixing and why heat flows from hot to cold.'],
    ['Refrigerators and Heat Pumps', 'Running engines backwards, coefficients of performance, and the road to absolute zero.'],
    ['How Heat Moves', 'Conduction, convection and radiation, Fourier’s law, Newton’s cooling and insulation.'],
    ['Melting, Boiling and Phase Changes', 'Latent heat, phase diagrams, boiling at altitude and the critical point.'],
    ['Heat, Weather and Climate', 'Humidity and clouds, rising air, the Earth’s energy balance and the greenhouse effect.'],
    ['Energy in the Real World', 'Power stations, combined cycles, waste heat, exergy and where our energy goes.']
  ];
  var SER_SHORT = ['Temperature', 'Heat', 'Gases', 'First law', 'Engines', 'Carnot', 'Entropy', 'Fridges', 'Transfer', 'Phases', 'Climate', 'Energy'];
  var SER_GROUPS = [[0, '#dc2626', 'Red: temperature, heat and gases (Parts 1–3).'], [3, '#d97706', 'Amber: the laws and engines (4–8).'], [8, '#0e7490', 'Teal: heat in the world (9–12).']];
  FIG['fig-hc-map'] = function (figEl) {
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
    { name: 'The weight of air', color: '#dc2626' },
    { name: 'The gas laws', color: '#d97706' },
    { name: 'Molecules in motion', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1643', icon: '🧪', era: 0, sec: 3, title: 'The barometer', text: 'Evangelista Torricelli’s circle balances the atmosphere against a column of mercury about 76 cm tall.' },
    { year: '1662', icon: '🎈', era: 1, sec: 4, title: 'Boyle’s law', text: 'Robert Boyle, with Robert Hooke, shows that the pressure of trapped air is inversely proportional to its volume.' },
    { year: '1738', icon: '🎱', era: 2, sec: 7, title: 'Bernoulli’s gas', text: 'Daniel Bernoulli explains pressure as the impacts of countless moving particles, a theory ignored for a century.' },
    { year: '1802', icon: '🌡️', era: 1, sec: 5, title: 'Charles and Gay-Lussac', text: 'Joseph Louis Gay-Lussac publishes that all gases expand by the same fraction when heated, crediting unpublished work by Jacques Charles.' },
    { year: '1811', icon: '⚛️', era: 1, sec: 6, title: 'Avogadro', text: 'Amedeo Avogadro proposes that equal volumes of gases at the same temperature and pressure contain equal numbers of molecules.' },
    { year: '1834', icon: '📐', era: 1, sec: 6, title: 'The ideal gas law', text: 'Émile Clapeyron combines the laws of Boyle and Gay-Lussac into a single equation of state.' },
    { year: '1860', icon: '📊', era: 2, sec: 7, title: 'Maxwell’s speeds', text: 'James Clerk Maxwell derives the distribution of molecular speeds in a gas.' },
    { year: '1873', icon: '💧', era: 2, sec: 8, title: 'Van der Waals', text: 'Johannes Diderik van der Waals adds molecular size and attraction to the gas law, explaining Thomas Andrews’s 1869 discovery of the critical point.' }
  ];
  FIG['fig-hc3-timeline'] = function (figEl) {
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

  var RG = 8.314;

  /* -----------------------------------------------------------------------
     Figure: Boyle's law with a piston
     ----------------------------------------------------------------------- */
  FIG['fig-hc3-boyle'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var V = 2.5, T = 300, n = 0.1, R0 = rng(7), DOTS = [];
    for (var i = 0; i < 40; i++) DOTS.push([R0(), R0()]);
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc3-by-v', label: 'Volume', min: 1, max: 10, step: 0.05, value: V, unit: ' L', onChange: function (v) { V = v; draw(); } });
    FIG.slider(ctr, { id: 'hc3-by-t', label: 'Temperature', min: 100, max: 600, step: 5, value: T, unit: ' K', onChange: function (v) { T = v; draw(); } });
    var out = readout(container);
    function draw() {
      var P = n * RG * T / (V / 1000) / 1000;
      setVal(container, 'hc3-by-v', sg(V, 2) + ' L'); setVal(container, 'hc3-by-t', T + ' K');
      var c = C(), A = newSVG(svgWrap, container, 340, 'A gas in a cylinder with a piston, and its pressure against volume along isotherms'), svg = A.svg, fs = A.fs, W = A.W;
      var cw = Math.min(W - 40, 520), cx0 = (W - cw) / 2, cy = 14, ch = 56, xv = function (v) { return cx0 + cw * v / 10.5; };
      el('rect', { x: cx0, y: cy, width: cw, height: ch, fill: 'none', stroke: c.ink2, 'stroke-width': 2 }, svg);
      el('rect', { x: cx0, y: cy, width: xv(V) - cx0, height: ch, fill: heatCol((T - 100) / 500), 'fill-opacity': 0.18 }, svg);
      DOTS.forEach(function (d) { el('circle', { cx: cx0 + 4 + d[0] * (xv(V) - cx0 - 8), cy: cy + 5 + d[1] * (ch - 10), r: 2.6, fill: heatCol((T - 100) / 500) }, svg); });
      el('rect', { x: xv(V), y: cy - 4, width: 9, height: ch + 8, fill: c.ink2 }, svg); el('line', { x1: xv(V) + 9, y1: cy + ch / 2, x2: Math.min(xv(V) + 60, cx0 + cw + 18), y2: cy + ch / 2, stroke: c.ink2, 'stroke-width': 4 }, svg);
      var o = { L: 56, R: W - 14, T: 96, B: 300, x0: 0, x1: 10, y0: 0, y1: 520, xl: 'volume (L)', yl: 'pressure (kPa)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 56; o.R = o.L + pw - 70; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      [100, 200, 300, 400, 500, 600].forEach(function (tt) { fplot(cl, ax, o, function (v) { return n * RG * tt / Math.max(v, 0.05); }, { stroke: c.faint, 'stroke-width': 1 }, 200); });
      fplot(cl, ax, o, function (v) { return n * RG * T / Math.max(v, 0.05); }, { stroke: heatCol((T - 100) / 500), 'stroke-width': 2.6 }, 300);
      el('circle', { cx: ax.X(V), cy: ax.Y(Math.min(P, 520)), r: 5.5, fill: PURPLE }, svg);
      out.innerHTML = '0.1 mol of gas at ' + T + ' K in ' + sg(V, 2) + ' L: pressure <strong>' + sg(P, 1) + ' kPa</strong> (' + sg(P / 101.325, 2) + ' atm). PV = <strong>' + sg(P * V, 1) + ' J</strong>, the same anywhere on this isotherm. Halve the volume and the pressure doubles; warm the gas and the whole curve moves up.' +
        NOTE + 'Ideal gas, PV = nRT with R = 8.314 J/(mol·K). The faint curves are isotherms at 100, 200 … 600 K. 1 kPa × 1 L = 1 J.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Charles, Gay-Lussac and absolute zero
     ----------------------------------------------------------------------- */
  FIG['fig-hc3-charles'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, tc = 50, ext = false;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc3-ch-t', label: 'Temperature', min: -273, max: 300, step: 1, value: tc, unit: ' °C', onChange: function (v) { tc = v; draw(); } });
    var act = buttons(container, ['Volume at fixed pressure (Charles)', 'Pressure at fixed volume (Gay-Lussac)'], function (k) { mode = k; act(k); draw(); });
    var act2 = buttons(container, ['Measured range only', 'Extend the lines'], function (k) { ext = k === 1; act2(k); draw(); });
    var out = readout(container);
    var S = [[1.0, BLUE], [0.7, GREEN], [0.4, AMBER]];
    function draw() {
      setVal(container, 'hc3-ch-t', tc + ' °C');
      var c = C(), A = newSVG(svgWrap, container, 280, 'Gas volume or pressure against temperature for three samples, extrapolating to zero at minus 273 degrees Celsius'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 14, T: 14, B: 236, x0: -300, x1: 300, y0: 0, y1: 2.2, xl: 'temperature (°C)', yl: mode ? 'pressure (atm)' : 'volume (L)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 54; o.R = o.L + pw - 68; }
      var ax = plotAxes(svg, c, fs, o), f = function (s, t) { return s[0] * (t + 273.15) / 273.15; };
      el('rect', { x: ax.X(0), y: o.T, width: ax.X(100) - ax.X(0), height: o.B - o.T, fill: c.faint, 'fill-opacity': 0.25 }, svg);
      txt(svg, ax.X(50), o.T + 12, 'easy to measure', { size: fs(9), fill: c.muted });
      S.forEach(function (s) {
        el('line', { x1: ax.X(0), y1: ax.Y(f(s, 0)), x2: ax.X(100), y2: ax.Y(f(s, 100)), stroke: s[1], 'stroke-width': 3 }, svg);
        for (var t = 0; t <= 100; t += 20) el('circle', { cx: ax.X(t), cy: ax.Y(f(s, t)), r: 3.5, fill: s[1] }, svg);
        if (ext) el('line', { x1: ax.X(-273.15), y1: ax.Y(0), x2: ax.X(300), y2: ax.Y(f(s, 300)), stroke: s[1], 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, svg);
        if (ext || (tc >= 0 && tc <= 100)) el('circle', { cx: ax.X(tc), cy: ax.Y(f(s, tc)), r: 5, fill: PURPLE }, svg);
      });
      if (ext) { el('circle', { cx: ax.X(-273.15), cy: ax.Y(0), r: 6, fill: 'none', stroke: RED, 'stroke-width': 2 }, svg); el('line', { x1: ax.X(-273.15), y1: ax.Y(0) - 6, x2: ax.X(-273.15) + 10, y2: ax.Y(0.75) + 4, stroke: RED }, svg); txt(svg, ax.X(-273.15) + 12, ax.Y(0.75), '−273.15 °C', { size: fs(10), fill: RED, anchor: 'start', weight: 700 }); }
      el('line', { x1: ax.X(tc), y1: o.T, x2: ax.X(tc), y2: o.B, stroke: c.faint, 'stroke-dasharray': '3 4' }, svg);
      var q = mode ? 'pressure' : 'volume';
      out.innerHTML = (ext ? 'Extended backwards, every line hits zero ' + q + ' at the same temperature, <strong>−273.15 °C</strong>, whatever the gas or the amount. ' : 'Over the range that can be measured, each sample’s ' + q + ' rises in a straight line. Try extending the lines. ') +
        'At ' + tc + ' °C (' + sg(tc + 273.15, 2) + ' K), the top sample has ' + q + ' <strong>' + sg(f(S[0], tc), 3) + (mode ? ' atm' : ' L') + '</strong>: proportional to the absolute temperature.' +
        NOTE + 'Ideal-gas lines. Real gases liquefy long before −273 °C, so the zero is reached only by extrapolation; it marks absolute zero.</span>';
    }
    act(0); act2(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Maxwell speed distribution
     ----------------------------------------------------------------------- */
  FIG['fig-hc3-speed'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var GS = [['H₂', 2.016, RED], ['He', 4.003, AMBER], ['N₂', 28.01, BLUE], ['O₂', 32.00, TEAL], ['CO₂', 44.01, GREEN], ['Xe', 131.3, PURPLE]], g = 2, T = 300;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc3-sp-t', label: 'Temperature', min: 50, max: 1500, step: 10, value: T, unit: ' K', onChange: function (v) { T = v; draw(); } });
    var act = buttons(container, GS.map(function (q) { return q[0]; }), function (k) { g = k; act(k); draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc3-sp-t', T + ' K');
      var M = GS[g][1] / 1000, a = M / (2 * RG * T), f = function (v) { return 4 * Math.PI * Math.pow(a / Math.PI, 1.5) * v * v * Math.exp(-a * v * v); };
      var vp = Math.sqrt(2 * RG * T / M), vm = Math.sqrt(8 * RG * T / (Math.PI * M)), vr = Math.sqrt(3 * RG * T / M);
      var c = C(), A = newSVG(svgWrap, container, 270, 'Distribution of molecular speeds in a gas at a chosen temperature'), svg = A.svg, fs = A.fs, W = A.W;
      var vmax = Math.max(2000, Math.ceil(vr * 2.4 / 500) * 500), ymax = f(vp) * 1.15;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: 0, x1: vmax, y0: 0, y1: ymax * 1000, xl: 'speed (m/s)', yl: 'fraction per m/s (×10⁻³)' };
      if (W < 560) { o.xt = []; for (var q0 = 0; q0 <= vmax; q0 += vmax / 4) o.xt.push([q0, String(Math.round(q0))]); }
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      var pts = []; for (var k = 0; k <= 200; k++) { var v = vmax * k / 200; pts.push([v, f(v) * 1000]); }
      el('path', { d: 'M' + ax.X(0) + ' ' + ax.Y(0) + pts.map(function (p) { return ' L' + ax.X(p[0]) + ' ' + ax.Y(p[1]); }).join('') + ' L' + ax.X(vmax) + ' ' + ax.Y(0) + ' Z', fill: GS[g][2], 'fill-opacity': 0.15, stroke: GS[g][2], 'stroke-width': 2.4 }, svg);
      [vp, vm, vr].forEach(function (q) { el('line', { x1: ax.X(q), y1: ax.Y(f(q) * 1000), x2: ax.X(q), y2: o.B, stroke: c.ink2, 'stroke-dasharray': '3 3' }, svg); });
      out.innerHTML = '<strong>' + GS[g][0] + '</strong> at ' + T + ' K: most probable speed <strong>' + Math.round(vp) + ' m/s</strong>, mean ' + Math.round(vm) + ' m/s, root-mean-square <strong>' + Math.round(vr) + ' m/s</strong>. Lighter molecules move faster at the same temperature; all have the same average kinetic energy, (3/2)kT = <strong>' + sg(1.5 * 1.380649e-23 * T / 1.602e-19 * 1000, 1) + ' meV</strong> per molecule.' +
        NOTE + 'Dashed lines, left to right: most probable, mean and root-mean-square speeds. Maxwell–Boltzmann distribution f(v) = 4πv²(m/2πkT)<sup>3/2</sup> exp(−mv²/2kT). The speed of sound in air (about 343 m/s at 293 K) is comparable to the molecular speeds.</span>';
    }
    act(2); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: real gas isotherms (van der Waals, CO2)
     ----------------------------------------------------------------------- */
  FIG['fig-hc3-vdw'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var a = 0.3640, b = 4.267e-5, T = 280, Tc = 8 * a / (27 * RG * b);
    function P(v, t) { return (RG * t / (v - b) - a / (v * v)) / 1e5; }
    function sat(t) {
      var vs = [], ps = []; for (var i = 0; i <= 2000; i++) { var v = b * 1.05 * Math.pow(0.002 / (b * 1.05), i / 2000); vs.push(v); ps.push(P(v, t)); }
      var mn = null, mx = null; for (var j = 1; j < 2000; j++) { if (ps[j] < ps[j - 1] && ps[j] < ps[j + 1] && mn === null) mn = j; if (ps[j] > ps[j - 1] && ps[j] > ps[j + 1] && mn !== null) { mx = j; break; } }
      if (mn === null || mx === null) return null;
      var lo = Math.max(ps[mn], 0.01), hi = ps[mx], res = null;
      for (var it = 0; it < 60; it++) { var p = (lo + hi) / 2, v1 = null, v3 = null;
        for (var k = 1; k <= mn; k++) if ((ps[k - 1] - p) * (ps[k] - p) <= 0) { v1 = vs[k]; break; }
        for (var k2 = 2000; k2 >= mx; k2--) if ((ps[k2 - 1] - p) * (ps[k2] - p) <= 0) { v3 = vs[k2]; break; }
        if (v1 === null || v3 === null) return null;
        var I = RG * t * Math.log((v3 - b) / (v1 - b)) + a * (1 / v3 - 1 / v1) - p * 1e5 * (v3 - v1);
        res = [p, v1, v3]; if (I > 0) lo = p; else hi = p; }
      return res;
    }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc3-vw-t', label: 'Temperature of CO₂', min: 250, max: 360, step: 1, value: T, unit: ' K', onChange: function (v) { T = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc3-vw-t', T + ' K (' + Math.round(T - 273.15) + ' °C)');
      var c = C(), A = newSVG(svgWrap, container, 280, 'Isotherms of carbon dioxide from the van der Waals equation compared with an ideal gas'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 14, T: 14, B: 236, x0: 0.04, x1: 0.6, y0: 0, y1: 150, xl: 'volume per mole (L)', yl: 'pressure (bar)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 54; o.R = o.L + pw - 68; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      fplot(cl, ax, o, function (L) { return RG * T / (L / 1000) / 1e5; }, { stroke: c.muted, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, 300);
      var s = T < Tc - 0.3 ? sat(T) : null;
      fplot(cl, ax, o, function (L) { return P(L / 1000, T); }, { stroke: s ? c.faint : BLUE, 'stroke-width': s ? 1.5 : 2.6 }, 400);
      if (s) {
        fplot(cl, ax, o, function (L) { var v = L / 1000; return (v < s[1] || v > s[2]) ? P(v, T) : s[0]; }, { stroke: BLUE, 'stroke-width': 2.6 }, 600);
        txt(svg, (ax.X(s[1] * 1000) + ax.X(s[2] * 1000)) / 2, ax.Y(s[0]) - 8, 'liquid + vapour', { size: fs(10), fill: BLUE, weight: 600 });
      }
      legend(svg, [[BLUE, 'van der Waals CO₂'], [c.muted, 'ideal gas', '5 4']], o.R - 170, o.T + fs(12), fs, c);
      out.innerHTML = (s ? 'Below the critical temperature, compressing the gas at <strong>' + sg(s[0], 1) + ' bar</strong> turns it into liquid at constant pressure (flat line); the wiggly vdW curve is replaced by the equal-area construction. ' : T < Tc + 3 ? 'Near the <strong>critical point</strong> (' + Math.round(Tc) + ' K, about 31 °C): the isotherm has a flat inflection, and gas and liquid become indistinguishable. ' : 'Above the critical temperature (' + Math.round(Tc) + ' K) no pressure can liquefy CO₂; at large volumes it behaves like an ideal gas. ') +
        'At low pressure and large volume the real and ideal curves agree.' +
        NOTE + 'Van der Waals equation (P + a/V²)(V − b) = RT with a = 0.364 Pa·m⁶/mol², b = 4.27 × 10⁻⁵ m³/mol for CO₂. The model’s critical temperature is close to the measured 304.1 K; its liquid-vapour pressures are only approximate.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-hc3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Boyle’s law says that at fixed temperature…', options: ['Pressure × volume is constant', 'Pressure ∝ volume', 'Volume ∝ temperature', 'Pressure is constant'], answer: 0, explanation: 'P ∝ 1/V.' },
      { question: 'Charles’s law says that at fixed pressure, volume is proportional to…', options: ['Absolute temperature', 'Celsius temperature', 'Pressure', 'Mass only'], answer: 0, explanation: 'V ∝ T in kelvin.' },
      { question: 'Extrapolating gas volume to zero gives…', options: ['About −273 °C', '0 °C', '−100 °C', '−40 °C'], answer: 0, explanation: 'Absolute zero.' },
      { question: 'In PV = nRT, n is…', options: ['The number of moles', 'Refractive index', 'The number of atoms per molecule', 'Density'], answer: 0, explanation: 'Amount of substance.' },
      { question: 'Avogadro proposed that equal volumes of gases (same T and P) contain…', options: ['Equal numbers of molecules', 'Equal masses', 'Equal energy', 'Equal densities'], answer: 0, explanation: 'Hence molar volume ≈ 24 L at room conditions.' },
      { question: 'In kinetic theory, gas pressure comes from…', options: ['Molecules hitting the walls', 'Molecules repelling at a distance', 'Caloric', 'Gravity'], answer: 0, explanation: 'Bernoulli’s idea.' },
      { question: 'At the same temperature, which moves fastest on average?', options: ['Hydrogen', 'Nitrogen', 'Carbon dioxide', 'Xenon'], answer: 0, explanation: 'Lightest molecule.' },
      { question: 'All gases at the same temperature have the same average…', options: ['Kinetic energy per molecule', 'Speed', 'Mass', 'Momentum'], answer: 0, explanation: '(3/2)kT.' },
      { question: 'Van der Waals added to the ideal gas law…', options: ['Molecular size and attraction', 'Quantum effects', 'Gravity', 'Electric charge'], answer: 0, explanation: 'The b and a terms.' },
      { question: 'Above its critical temperature a gas…', options: ['Cannot be liquefied by pressure alone', 'Always liquefies', 'Becomes a solid', 'Stops moving'], answer: 0, explanation: 'CO₂ above 31 °C.' }
    ]);
  };
})();
