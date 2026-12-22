/* ==========================================================================
   RNLearn — Heat, Chance and Entropy | Heat Is Energy, Part 2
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
  var SER_PART = 2;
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
    { name: 'Heat as a substance', color: '#dc2626' },
    { name: 'Heat from motion', color: '#d97706' },
    { name: 'Energy is conserved', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: 'c. 1761', icon: '🧊', era: 0, sec: 3, title: 'Latent and specific heat', text: 'Joseph Black in Glasgow shows that melting ice absorbs heat without warming, and that equal masses of different substances need different amounts of heat to warm by the same amount.' },
    { year: '1789', icon: '⚗️', era: 0, sec: 3, title: 'Caloric', text: 'Antoine Lavoisier lists “caloric”, a weightless fluid of heat, among the chemical elements.' },
    { year: '1798', icon: '💥', era: 1, sec: 5, title: 'Boring cannon', text: 'Count Rumford notices that boring a cannon produces heat without limit, which he argues no conserved fluid could supply.' },
    { year: '1819', icon: '⚖️', era: 0, sec: 7, title: 'Dulong and Petit', text: 'Pierre Dulong and Alexis Petit find that specific heat times atomic weight is nearly the same for many solid elements.' },
    { year: '1842', icon: '🩺', era: 2, sec: 6, title: 'Mayer', text: 'The ship’s doctor Julius Robert Mayer argues that heat and work are interchangeable and estimates their exchange rate.' },
    { year: '1847', icon: '📘', era: 2, sec: 6, title: 'Conservation of energy', text: 'Hermann von Helmholtz sets out the conservation of “force”, what we now call energy, across mechanics, heat, electricity and life.' },
    { year: '1850', icon: '🌀', era: 1, sec: 6, title: 'Joule’s paddle wheel', text: 'James Prescott Joule publishes his most precise measurement of the mechanical equivalent of heat, from falling weights stirring water.' },
    { year: '1907', icon: '❄️', era: 2, sec: 7, title: 'Cold solids explained', text: 'Albert Einstein uses quantum ideas to explain why specific heats fall at low temperature.' }
  ];
  FIG['fig-hc2-timeline'] = function (figEl) {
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

  var MAT2 = [['water', 4.18, BLUE], ['olive oil', 1.97, AMBER], ['aluminium', 0.90, '#9ca3af'], ['sand', 0.83, '#b45309'], ['iron', 0.45, RED], ['copper', 0.385, '#ea580c'], ['lead', 0.129, PURPLE]];

  /* -----------------------------------------------------------------------
     Figure: heating different materials
     ----------------------------------------------------------------------- */
  FIG['fig-hc2-heat'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var P = 200, m = 1, t = 300, on = [true, true, false, true, true, false, false];
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc2-ht-p', label: 'Heater power', min: 50, max: 1000, step: 10, value: P, unit: ' W', onChange: function (v) { P = v; draw(); } });
    FIG.slider(ctr, { id: 'hc2-ht-t', label: 'Time', min: 0, max: 600, step: 5, value: t, unit: ' s', onChange: function (v) { t = v; draw(); } });
    var bb = div('', container); bb.style.cssText = ROW_CSS;
    MAT2.forEach(function (q, i) { var b = btn(q[0], bb); b.classList.toggle('active', on[i]); b.addEventListener('click', function () { on[i] = !on[i]; b.classList.toggle('active', on[i]); draw(); }); });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc2-ht-p', P + ' W'); setVal(container, 'hc2-ht-t', t + ' s');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Temperature rise against time for one kilogram of different materials heated at the same power'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 225, x0: 0, x1: 600, y0: 0, y1: 100, xl: 'time (s)', yl: 'temperature rise (K)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), rows = [];
      MAT2.forEach(function (q, i) { if (!on[i]) return; fplot(cl, ax, o, function (s) { return P * s / (m * q[1] * 1000); }, { stroke: q[2], 'stroke-width': 2.4 }); var dT = P * t / (q[1] * 1000); if (dT <= 100) el('circle', { cx: ax.X(t), cy: ax.Y(dT), r: 4.5, fill: q[2] }, svg); rows.push(q[0] + ' <strong>' + sg(dT, 1) + ' K</strong>'); });
      el('line', { x1: ax.X(t), y1: o.T, x2: ax.X(t), y2: o.B, stroke: c.faint, 'stroke-dasharray': '4 4' }, svg);
      out.innerHTML = 'After ' + t + ' s (' + sg(P * t / 1000, 1) + ' kJ of heat into 1 kg): ' + (rows.length ? rows.join(', ') : 'choose some materials') + '. Water needs the most heat per degree of almost any common substance, which is why the sea warms and cools slowly and why water is used in radiators and hot-water bottles.' +
        NOTE + 'Temperature rise ΔT = Q/(mc) with specific heats c in J/(g·K): water 4.18, olive oil 1.97, aluminium 0.90, sand 0.83, iron 0.45, copper 0.385, lead 0.129. No heat losses.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the method of mixtures
     ----------------------------------------------------------------------- */
  FIG['fig-hc2-mix'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var k = 4, mm = 200, mw = 200, Tm = 100, Tw = 20;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc2-mx-m', label: 'Mass of metal (at 100 °C)', min: 50, max: 1000, step: 10, value: mm, unit: ' g', onChange: function (v) { mm = v; draw(); } });
    FIG.slider(ctr, { id: 'hc2-mx-w', label: 'Mass of water (at 20 °C)', min: 50, max: 1000, step: 10, value: mw, unit: ' g', onChange: function (v) { mw = v; draw(); } });
    var act = buttons(container, ['aluminium', 'iron', 'copper', 'lead'], function (i) { k = [2, 4, 5, 6][i]; act(i); draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc2-mx-m', mm + ' g'); setVal(container, 'hc2-mx-w', mw + ' g');
      var q = MAT2[k], cm = q[1], Tf = (mm * cm * Tm + mw * 4.18 * Tw) / (mm * cm + mw * 4.18), Q = mw * 4.18 * (Tf - Tw);
      var c = C(), A = newSVG(svgWrap, container, 250, 'A hot metal block dropped into water, and the heat lost by the metal equal to the heat gained by the water'), svg = A.svg, fs = A.fs, W = A.W, narrow = W < 560;
      var bx = narrow ? W / 2 : W * 0.28, by = 60;
      el('path', { d: 'M' + (bx - 60) + ' 70 L' + (bx - 60) + ' 210 L' + (bx + 60) + ' 210 L' + (bx + 60) + ' 70', fill: 'none', stroke: c.ink2, 'stroke-width': 2 }, svg);
      var wl = 210 - 120 * Math.min(1, mw / 1000) - 10; el('rect', { x: bx - 58, y: wl, width: 116, height: 208 - wl, fill: heatCol((Tf - 15) / 90), 'fill-opacity': 0.5 }, svg);
      var s = 18 + 22 * Math.sqrt(mm / 1000); el('rect', { x: bx - s / 2, y: 200 - s, width: s, height: s, fill: q[2], stroke: c.ink2 }, svg);
      txt(svg, bx, 236, 'final: ' + sg(Tf, 1) + ' °C', { size: fs(12), fill: c.ink, weight: 700 });
      if (!narrow) {
        var o = { L: W * 0.52, R: W - 20, T: 20, B: 200, x0: 0, x1: 1, y0: 0, y1: 100, yl: '°C', xt: [[0, 'start'], [1, 'end']], xl: '' };
        var ax = plotAxes(svg, c, fs, o);
        el('line', { x1: ax.X(0), y1: ax.Y(Tm), x2: ax.X(1), y2: ax.Y(Tf), stroke: q[2], 'stroke-width': 3 }, svg); el('line', { x1: ax.X(0), y1: ax.Y(Tw), x2: ax.X(1), y2: ax.Y(Tf), stroke: BLUE, 'stroke-width': 3 }, svg);
        txt(svg, ax.X(0) + 8, ax.Y(Tm) - 6, q[0] + ' cools ' + sg(Tm - Tf, 1) + ' K', { size: fs(10), fill: q[2], anchor: 'start', weight: 600 }); txt(svg, ax.X(0) + 8, ax.Y(Tw) + 16, 'water warms ' + sg(Tf - Tw, 1) + ' K', { size: fs(10), fill: BLUE, anchor: 'start', weight: 600 });
      }
      out.innerHTML = 'Heat lost by the ' + q[0] + ' = heat gained by the water = <strong>' + sg(Q / 1000, 2) + ' kJ</strong>. The ' + q[0] + ' cools by ' + sg(Tm - Tf, 1) + ' K but the water warms only ' + sg(Tf - Tw, 1) + ' K. Working backwards from the temperatures gives the specific heat: c = m<sub>w</sub>c<sub>w</sub>(T<sub>f</sub> − T<sub>w</sub>) / m(T<sub>m</sub> − T<sub>f</sub>) = <strong>' + sg(cm, 3) + ' J/(g·K)</strong>.' +
        NOTE + 'The method of mixtures, used by Joseph Black and later by Dulong and Petit. Losses to the container and the air are ignored.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Joule's paddle wheel
     ----------------------------------------------------------------------- */
  FIG['fig-hc2-joule'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var M = 26, h = 1.6, n = 20, mw = 6;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc2-jo-m', label: 'Falling mass (both weights)', min: 1, max: 60, step: 1, value: M, unit: ' kg', onChange: function (v) { M = v; draw(); } });
    FIG.slider(ctr, { id: 'hc2-jo-n', label: 'Number of drops', min: 1, max: 40, step: 1, value: n, unit: '', onChange: function (v) { n = v; draw(); } });
    FIG.slider(ctr, { id: 'hc2-jo-w', label: 'Water in the vessel', min: 1, max: 20, step: 0.5, value: mw, unit: ' kg', onChange: function (v) { mw = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc2-jo-m', M + ' kg'); setVal(container, 'hc2-jo-n', n); setVal(container, 'hc2-jo-w', sg(mw, 1) + ' kg');
      var Wk = n * M * 9.81 * h, dT = Wk / (mw * 4186), cal = Wk / 4.186;
      var c = C(), A = newSVG(svgWrap, container, 260, 'Joule’s apparatus: falling weights turn a paddle wheel in insulated water, raising its temperature'), svg = A.svg, fs = A.fs, W = A.W, narrow = W < 560;
      var cx = narrow ? W / 2 : W * 0.3, vy = 130;
      el('rect', { x: cx - 55, y: vy, width: 110, height: 100, rx: 6, fill: BLUE, 'fill-opacity': 0.15 + 0.5 * Math.min(1, dT / 2), stroke: c.ink2, 'stroke-width': 2 }, svg);
      el('line', { x1: cx, y1: 40, x2: cx, y2: vy + 80, stroke: c.ink2, 'stroke-width': 3 }, svg);
      for (var k = 0; k < 4; k++) { var yy = vy + 25 + k * 16; el('rect', { x: cx - 35, y: yy, width: 70, height: 5, fill: c.ink2 }, svg); }
      el('circle', { cx: cx, cy: 40, r: 16, fill: 'none', stroke: c.ink2, 'stroke-width': 2 }, svg);
      [-1, 1].forEach(function (sd) { var px = cx + sd * 95; el('circle', { cx: px, cy: 30, r: 9, fill: 'none', stroke: c.ink2, 'stroke-width': 2 }, svg); el('line', { x1: cx + sd * 16, y1: 30, x2: px, y2: 21, stroke: c.muted }, svg); el('line', { x1: px + sd * 9, y1: 30, x2: px + sd * 9, y2: 120, stroke: c.muted }, svg); var s = 12 + 14 * Math.sqrt(M / 60); el('rect', { x: px + sd * 9 - s / 2, y: 120, width: s, height: s * 1.3, fill: '#6b7280' }, svg); arrow(svg, px + sd * 9 + sd * 22, 95, px + sd * 9 + sd * 22, 140, c.muted, 1.5, 6); });
      txt(svg, cx, vy + 118, 'insulated water', { size: fs(9), fill: c.muted });
      if (!narrow) { var tx = W * 0.62, t0 = 40, t1 = 220, tmax = Math.max(1, Math.ceil(dT * 1.25 * 10) / 10);
        el('rect', { x: tx - 6, y: t0, width: 12, height: t1 - t0, rx: 6, fill: 'none', stroke: c.ink2 }, svg); el('rect', { x: tx - 3, y: t1 - (t1 - t0) * Math.min(1, dT / tmax), width: 6, height: (t1 - t0) * Math.min(1, dT / tmax), fill: RED }, svg);
        for (var j = 0; j <= 4; j++) { var v = tmax * j / 4, y = t1 - (t1 - t0) * j / 4; el('line', { x1: tx + 6, y1: y, x2: tx + 12, y2: y, stroke: c.ink2 }, svg); txt(svg, tx + 16, y + 4, '+' + sg(v, 2) + ' K', { size: fs(9), fill: c.muted, anchor: 'start' }); }
        txt(svg, tx, t1 + 20, 'temperature rise', { size: fs(9), fill: c.muted }); }
      out.innerHTML = 'Work done: ' + n + ' × ' + M + ' kg × 9.81 m/s² × ' + h + ' m = <strong>' + Math.round(Wk).toLocaleString('en-GB') + ' J</strong>. The water warms by only <strong>' + sg(dT, 3) + ' K</strong>. Every 4.19 J of work makes the same heat as one calorie, whether it comes from paddles, friction or electric current.' +
        NOTE + 'Joule’s 1850 apparatus used two lead weights falling about 1.6 m some twenty times per run, with thermometers readable to about a two-hundredth of a degree Fahrenheit. Heat capacity of the vessel and losses are ignored here.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Dulong and Petit
     ----------------------------------------------------------------------- */
  FIG['fig-hc2-dp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var EL = [['Na', 22.99, 1.228], ['Mg', 24.31, 1.023], ['Al', 26.98, 0.897], ['Si', 28.09, 0.705], ['Fe', 55.85, 0.449], ['Ni', 58.69, 0.444], ['Cu', 63.55, 0.385], ['Zn', 65.38, 0.388], ['Ag', 107.87, 0.235], ['Sn', 118.71, 0.228], ['Pt', 195.08, 0.133], ['Au', 196.97, 0.129], ['Pb', 207.2, 0.129], ['C (diamond)', 12.01, 0.509]];
    var molar = false;
    var svgWrap = div('', container);
    var act = buttons(container, ['Specific heat per gram', 'Heat capacity per mole'], function (k) { molar = k === 1; act(k); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'Specific heat of solid elements against atomic mass, and the molar heat capacity close to 25 J per mole per kelvin'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 14, T: 14, B: 230, x0: 0, x1: 220, y0: 0, y1: molar ? 32 : 1.4, xl: 'atomic mass (g/mol)', yl: molar ? 'J/(mol·K)' : 'J/(g·K)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 54; o.R = o.L + pw - 68; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      if (molar) el('line', { x1: o.L, y1: ax.Y(24.9), x2: o.R, y2: ax.Y(24.9), stroke: GREEN, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, svg);
      else fplot(cl, ax, o, function (m) { return 24.9 / Math.max(m, 1); }, { stroke: GREEN, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
      EL.forEach(function (e, i) { var y = molar ? e[1] * e[2] : e[2], odd = e[0].length > 2 || e[0] === 'Si'; el('circle', { cx: ax.X(e[1]), cy: ax.Y(y), r: 5, fill: odd ? RED : BLUE }, svg); txt(svg, ax.X(e[1]) + (i % 2 ? 0 : 7), ax.Y(y) + (i % 2 ? 17 : -6), e[0], { size: fs(9), fill: c.ink2, anchor: 'start' }); });
      out.innerHTML = (molar ? 'Per mole of atoms, most solid elements need about <strong>25 J</strong> to warm by 1 K (dashed line, 3R): heat is shared equally among atoms, whatever their mass. ' : 'Light elements need more heat per gram, heavy ones less, roughly as 1/(atomic mass) (dashed line). ') + 'Diamond and silicon (red) fall well short at room temperature: their stiff bonds “freeze out” some vibrations, a puzzle solved only by quantum theory.' +
        NOTE + 'Room-temperature specific heats. Dulong and Petit (1819) found the product of specific heat and atomic weight nearly constant; 3R ≈ 24.9 J/(mol·K). Einstein (1907) explained the low values for diamond and the fall of all specific heats at low temperature.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-hc2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Joseph Black showed that melting ice…', options: ['Absorbs heat without getting warmer', 'Gets warmer as it melts', 'Releases heat', 'Needs no heat'], answer: 0, explanation: 'Latent heat.' },
      { question: 'Specific heat is the heat needed to warm…', options: ['1 g (or kg) of a substance by 1 K', 'Any object by 1 K', 'Water to boiling', '1 mole by 100 K'], answer: 0, explanation: 'Units J/(g·K) or J/(kg·K).' },
      { question: 'With the same heater, which warms fastest per kilogram?', options: ['Water', 'Olive oil', 'Iron', 'Lead'], answer: 3, explanation: 'Lowest specific heat.' },
      { question: 'Rumford argued against caloric because…', options: ['Friction produced heat without limit', 'Heat has weight', 'Cannons are cold', 'Water boiled'], answer: 0, explanation: 'A conserved fluid would run out.' },
      { question: 'Joule measured…', options: ['How much work makes a given amount of heat', 'The speed of light', 'The boiling point of water', 'The mass of heat'], answer: 0, explanation: 'About 4.19 J per calorie.' },
      { question: 'One calorie is about…', options: ['4.19 J', '1 J', '1000 J', '0.24 J'], answer: 0, explanation: 'Food “Calories” are kilocalories.' },
      { question: 'Who first stated conservation of energy in general form?', options: ['Mayer and Helmholtz', 'Galileo', 'Newton', 'Celsius'], answer: 0, explanation: '1842 and 1847.' },
      { question: 'The Dulong–Petit law says the heat capacity per mole of a solid element is about…', options: ['25 J/K', '4.18 J/K', '100 J/K', '0'], answer: 0, explanation: '3R.' },
      { question: 'Why does the sea change temperature slowly?', options: ['Water has a high specific heat', 'Salt blocks heat', 'Waves reflect sunlight', 'It is deep only'], answer: 0, explanation: 'And it mixes heat downward.' },
      { question: 'Heat is best described as…', options: ['Energy transferred because of a temperature difference', 'A fluid', 'Temperature', 'A kind of matter'], answer: 0, explanation: 'Not something a body “contains”.' }
    ]);
  };
})();
