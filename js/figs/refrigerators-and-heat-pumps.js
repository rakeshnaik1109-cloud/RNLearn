/* ==========================================================================
   RNLearn — Heat, Chance and Entropy | Refrigerators and Heat Pumps, Part 8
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
  var SER_PART = 8;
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
    { name: 'Making cold', color: '#dc2626' },
    { name: 'Refrigeration industry', color: '#d97706' },
    { name: 'Towards absolute zero', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1756', icon: '💨', era: 0, sec: 3, title: 'Cold from evaporation', text: 'William Cullen in Glasgow describes cooling by evaporating ether under reduced pressure, making a little ice.' },
    { year: '1834', icon: '🧊', era: 0, sec: 5, title: 'Vapour compression', text: 'Jacob Perkins patents a closed-cycle vapour-compression ice machine.' },
    { year: '1852', icon: '🏠', era: 1, sec: 6, title: 'The heat pump', text: 'William Thomson proposes warming buildings by pumping heat from outside air with an engine run in reverse.' },
    { year: '1895', icon: '🌬️', era: 2, sec: 7, title: 'Liquid air', text: 'Carl von Linde liquefies air on an industrial scale using the Joule–Thomson effect with counter-current heat exchange.' },
    { year: '1906', icon: '📏', era: 2, sec: 8, title: 'The third law', text: 'Walther Nernst proposes his heat theorem: entropy changes vanish as temperature approaches absolute zero.' },
    { year: '1908', icon: '🎈', era: 2, sec: 7, title: 'Liquid helium', text: 'Heike Kamerlingh Onnes liquefies helium at about 4 K in Leiden.' },
    { year: '1933', icon: '🧲', era: 2, sec: 8, title: 'Magnetic cooling', text: 'William Giauque and Duncan MacDougall cool a paramagnetic salt below 1 K by adiabatic demagnetisation.' },
    { year: '1987', icon: '🌍', era: 1, sec: 5, title: 'Montreal Protocol', text: 'Nations agree to phase out ozone-destroying CFC refrigerants.' }
  ];
  FIG['fig-hc8-timeline'] = function (figEl) {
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
     Figure: coefficient of performance
     ----------------------------------------------------------------------- */
  FIG['fig-hc8-cop'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var tc = 5, th = 35, mode = 0;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc8-cp-c', label: 'Cold side', min: -40, max: 20, step: 1, value: tc, unit: ' °C', onChange: function (v) { tc = v; draw(); } });
    FIG.slider(ctr, { id: 'hc8-cp-h', label: 'Hot side', min: 25, max: 80, step: 1, value: th, unit: ' °C', onChange: function (v) { th = v; draw(); } });
    var act = buttons(container, ['Refrigerator (heat removed)', 'Heat pump (heat delivered)'], function (k) { mode = k; act(k); draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc8-cp-c', tc + ' °C'); setVal(container, 'hc8-cp-h', th + ' °C');
      var Tc = tc + 273.15, Th = th + 273.15, lift = Th - Tc, cop = mode ? Th / lift : Tc / lift;
      var c = C(), A = newSVG(svgWrap, container, 280, 'Coefficient of performance of an ideal refrigerator or heat pump against temperature lift'), svg = A.svg, fs = A.fs, W = A.W, narrow = W < 560;
      var o = { L: 50, R: narrow ? W - 14 : W * 0.6, T: 14, B: 236, x0: 0, x1: 120, y0: 0, y1: 20, xl: 'temperature lift (K)', yl: 'COP' };
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      fplot(cl, ax, o, function (d) { return (mode ? Th : Tc) / Math.max(d, 0.5); }, { stroke: mode ? RED : BLUE, 'stroke-width': 2.6 }, 300);
      fplot(cl, ax, o, function (d) { return 0.5 * (mode ? Th : Tc) / Math.max(d, 0.5); }, { stroke: mode ? RED : BLUE, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, 300);
      el('circle', { cx: ax.X(lift), cy: ax.Y(Math.min(cop, 20)), r: 5.5, fill: PURPLE }, svg);
      legend(svg, [[mode ? RED : BLUE, 'Carnot limit'], [mode ? RED : BLUE, 'typical real (about half)', '5 4']], o.R - 190, o.T + fs(10), fs, c);
      if (!narrow) {
        var bx = W * 0.68, bw = W - 24 - bx, ex = bx + bw / 2, Wk = 100, Qc = Wk * (Tc / lift), Qh = Qc + Wk, sc = 60 / Qh;
        el('rect', { x: bx, y: 14, width: bw, height: 28, rx: 4, fill: RED, 'fill-opacity': 0.2, stroke: RED }, svg); txt(svg, ex, 33, 'hot side ' + th + ' °C', { size: fs(10), fill: RED, weight: 700 });
        el('rect', { x: bx, y: 214, width: bw, height: 28, rx: 4, fill: BLUE, 'fill-opacity': 0.2, stroke: BLUE }, svg); txt(svg, ex, 233, 'cold side ' + tc + ' °C', { size: fs(10), fill: BLUE, weight: 700 });
        el('circle', { cx: ex, cy: 128, r: 26, fill: 'none', stroke: c.ink2, 'stroke-width': 2 }, svg); txt(svg, ex, 132, 'pump', { size: fs(10), fill: c.ink });
        arrow(svg, ex, 212, ex, 156, BLUE, Math.max(2, Qc * sc / 4), 9); txt(svg, ex + 10, 190, Math.round(Qc) + ' J', { size: fs(10), fill: BLUE, anchor: 'start' });
        arrow(svg, ex, 100, ex, 44, RED, Math.max(2, Qh * sc / 4), 9); txt(svg, ex + 10, 76, Math.round(Qh) + ' J', { size: fs(10), fill: RED, anchor: 'start' });
        arrow(svg, Math.max(bx - 10, ex - 90), 128, ex - 28, 128, GREEN, 3, 9); txt(svg, ex - 30, 118, 'work 100 J', { size: fs(10), fill: GREEN, anchor: 'end', weight: 700 });
      }
      out.innerHTML = 'Lifting heat from ' + tc + ' °C to ' + th + ' °C (a lift of ' + Math.round(lift) + ' K): ideal ' + (mode ? 'heat-pump' : 'refrigerator') + ' COP <strong>' + sg(cop, 1) + '</strong>, typical real about ' + sg(cop / 2, 1) + '. ' + (mode ? 'Each joule of work delivers ' + sg(cop, 1) + ' J of heat: the work plus heat taken from outside.' : 'Each joule of work removes ' + sg(cop, 1) + ' J of heat from the cold side.') + ' The smaller the lift, the better.' +
        NOTE + 'Carnot COPs: refrigerator T<sub>C</sub>/(T<sub>H</sub> − T<sub>C</sub>), heat pump T<sub>H</sub>/(T<sub>H</sub> − T<sub>C</sub>), temperatures in kelvin. Real machines need extra temperature differences in their heat exchangers and have compressor losses.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: heating a house
     ----------------------------------------------------------------------- */
  FIG['fig-hc8-hp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var tout = 2, eg = 0.45;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc8-hp-t', label: 'Outdoor temperature', min: -20, max: 15, step: 1, value: tout, unit: ' °C', onChange: function (v) { tout = v; draw(); } });
    FIG.slider(ctr, { id: 'hc8-hp-e', label: 'Power-station efficiency', min: 0.3, max: 1, step: 0.01, value: eg, unit: '', onChange: function (v) { eg = v; draw(); } });
    var out = readout(container);
    function cop(t, flow) { var Th = flow + 5 + 273.15, Tc = t - 5 + 273.15; return 0.5 * Th / (Th - Tc); }
    function draw() {
      setVal(container, 'hc8-hp-t', tout + ' °C'); setVal(container, 'hc8-hp-e', Math.round(100 * eg) + '%');
      var c = C(), A = newSVG(svgWrap, container, 280, 'Heat delivered per unit of fuel energy for a gas boiler, electric heater and heat pumps against outdoor temperature'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 236, x0: -20, x1: 15, y0: 0, y1: 3, xl: 'outdoor temperature (°C)', yl: 'heat per unit of fuel' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      var L = [[function () { return 0.9; }, AMBER, 'gas boiler'], [function () { return eg; }, c.muted, 'electric heater'], [function (t) { return eg * cop(t, 55); }, RED, 'heat pump, radiators at 55 °C'], [function (t) { return eg * cop(t, 35); }, GREEN, 'heat pump, underfloor at 35 °C']];
      L.forEach(function (q) { fplot(svg, ax, o, q[0], { stroke: q[1], 'stroke-width': 2.4 }); el('circle', { cx: ax.X(tout), cy: ax.Y(Math.min(3, q[0](tout))), r: 4.5, fill: q[1] }, svg); });
      legend(svg, L.map(function (q) { return [q[1], q[2]]; }), o.L + 12, o.T + fs(10), fs, c);
      var h55 = cop(tout, 55), h35 = cop(tout, 35);
      out.innerHTML = 'At ' + tout + ' °C outside, a heat pump feeding radiators has COP about <strong>' + sg(h55, 1) + '</strong> and one feeding underfloor heating about <strong>' + sg(h35, 1) + '</strong>. With electricity generated at ' + Math.round(100 * eg) + '% efficiency, each unit of fuel burned in the power station gives ' + sg(eg * h55, 2) + '–' + sg(eg * h35, 2) + ' units of heat in the house, against 0.9 from a gas boiler and ' + sg(eg, 2) + ' from an electric heater. With wind or solar electricity (set 100%) the advantage is larger still.' +
        NOTE + 'Illustrative model: COP = half the Carnot value, with 5 K temperature differences in each heat exchanger. Real heat pumps vary; seasonal averages of about 3 are common.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Joule-Thomson cooling
     ----------------------------------------------------------------------- */
  FIG['fig-hc8-jt'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var GS = [['nitrogen', 0.137, 3.87e-5, 29.1, BLUE, 621], ['carbon dioxide', 0.364, 4.27e-5, 37.1, GREEN, null], ['hydrogen', 0.0248, 2.66e-5, 28.8, RED, 202], ['helium', 0.00346, 2.38e-5, 20.8, PURPLE, 45]], g = 0, T = 300;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc8-jt-t', label: 'Gas temperature', min: 10, max: 900, step: 1, value: T, unit: ' K', onChange: function (v) { T = v; draw(); } });
    var act = buttons(container, GS.map(function (q) { return q[0]; }), function (k) { g = k; act(k); draw(); });
    var out = readout(container);
    function mu(q, t) { return (2 * q[1] / (8.314 * t) - q[2]) / q[3] * 1e5; }
    function draw() {
      setVal(container, 'hc8-jt-t', T + ' K');
      var q = GS[g], Tinv = 2 * q[1] / (8.314 * q[2]), m = mu(q, T);
      var c = C(), A = newSVG(svgWrap, container, 270, 'Joule–Thomson cooling per bar of pressure drop against temperature for several gases'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 14, T: 14, B: 226, x0: 10, x1: 900, y0: -0.3, y1: 1.5, xl: 'temperature (K)', yl: 'cooling per bar (K)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 54; o.R = o.L + pw - 68; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.faint }, svg);
      txt(svg, o.R - 6, ax.Y(-0.22), 'below zero: gas warms', { size: fs(9), fill: c.muted, anchor: 'end' });
      GS.forEach(function (gg, i) { fplot(cl, ax, o, function (t) { return mu(gg, t); }, { stroke: gg[4], 'stroke-width': i === g ? 2.8 : 1.2, 'stroke-opacity': i === g ? 1 : 0.45 }, 300); });
      el('circle', { cx: ax.X(T), cy: ax.Y(Math.max(-0.3, Math.min(1.5, m))), r: 5.5, fill: q[4] }, svg);
      out.innerHTML = '<strong>' + q[0] + '</strong> at ' + T + ' K: forcing it through a valve from high to low pressure ' + (m > 0 ? 'cools' : 'warms') + ' it by about <strong>' + sg(Math.abs(m), 2) + ' K per bar</strong>; a 200-bar drop ' + (m > 0 ? 'cools' : 'warms') + ' it by about ' + Math.round(Math.abs(m) * 200) + ' K. It cools only below its <strong>inversion temperature</strong>, about ' + Math.round(Tinv) + ' K in this model' + (q[5] ? ' (measured about ' + q[5] + ' K)' : '') + '. ' + (g === 3 ? 'Helium must be precooled with liquid hydrogen or by an expansion engine before throttling works, which is why it was the last gas to be liquefied.' : g === 2 ? 'Hydrogen warms at room temperature and must be precooled, for example with liquid nitrogen.' : 'Linde repeated the cooling with a counter-current heat exchanger until the gas liquefied.') +
        NOTE + 'Van der Waals estimate at low pressure: μ = (2a/RT − b)/C<sub>P</sub>; inversion temperature 2a/(Rb). The model gets the trend right but overestimates nitrogen’s inversion temperature.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the unattainability of absolute zero
     ----------------------------------------------------------------------- */
  FIG['fig-hc8-third'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ratio = 0.4, n = 4;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc8-th-n', label: 'Number of cooling steps', min: 0, max: 12, step: 1, value: n, unit: '', onChange: function (v) { n = v; draw(); } });
    FIG.slider(ctr, { id: 'hc8-th-r', label: 'Field strength ratio (weak ÷ strong)', min: 0.15, max: 0.8, step: 0.01, value: ratio, unit: '', onChange: function (v) { ratio = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc8-th-n', n); setVal(container, 'hc8-th-r', sg(ratio, 2));
      var thL = 0.3 * ratio, thH = 0.3, SL = function (t) { return Math.log(1 + t / thL); }, SH = function (t) { return Math.log(1 + t / thH); };
      var c = C(), A = newSVG(svgWrap, container, 280, 'Entropy against temperature for a magnetic salt in weak and strong fields, with a staircase of cooling steps approaching absolute zero'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 236, x0: 0, x1: 1.05, y0: 0, y1: SL(1.05) * 1.05, xl: 'temperature (K)', yl: 'entropy (arbitrary)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, SL, { stroke: BLUE, 'stroke-width': 2.4 }); fplot(svg, ax, o, SH, { stroke: RED, 'stroke-width': 2.4 });
      legend(svg, [[BLUE, 'weak field'], [RED, 'strong field']], o.L + 12, o.T + fs(10), fs, c);
      var t = 1, path = [[t, SL(t)]];
      for (var i = 0; i < n; i++) { path.push([t, SH(t)]); var t2 = t * ratio; path.push([t2, SL(t2)]); t = t2; }
      el('path', { d: 'M' + path.map(function (p) { return ax.X(p[0]) + ' ' + ax.Y(p[1]); }).join(' L'), fill: 'none', stroke: PURPLE, 'stroke-width': 2.2 }, svg);
      path.forEach(function (p) { el('circle', { cx: ax.X(p[0]), cy: ax.Y(p[1]), r: 3, fill: PURPLE }, svg); });
      out.innerHTML = 'Starting at 1 K: each step magnetises the salt at constant temperature (vertical drop in entropy), then demagnetises it with no heat flow (horizontal move to lower temperature). After ' + n + ' step' + (n === 1 ? '' : 's') + ': <strong>' + (t < 0.001 ? t.toExponential(2) : sg(t, 4)) + ' K</strong>. Because both curves meet at zero entropy at absolute zero, each step achieves a smaller drop: you can approach 0 K as closely as you like, but never reach it in a finite number of steps.' +
        NOTE + 'Toy entropy curves S = ln(1 + T/θ), with θ proportional to the field, so each step multiplies the temperature by the field ratio. Real adiabatic demagnetisation of paramagnetic salts reaches millikelvin; of nuclear spins, microkelvin and below.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-hc8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A refrigerator moves heat…', options: ['From cold to hot, using work', 'From hot to cold by itself', 'Without any energy input', 'Only by evaporation'], answer: 0, explanation: 'Clausius: work is needed.' },
      { question: 'The ideal COP of a refrigerator is…', options: ['T_C/(T_H − T_C)', 'T_H/T_C', '1 − T_C/T_H', 'Always 1'], answer: 0, explanation: 'Kelvin temperatures.' },
      { question: 'A heat pump’s COP is greater than 1 because…', options: ['It delivers the work plus heat taken from outside', 'It creates energy', 'It burns fuel', 'It stores heat'], answer: 0, explanation: 'Energy is conserved.' },
      { question: 'A heat pump works best when…', options: ['The temperature lift is small', 'It is very cold outside', 'Radiators are very hot', 'It runs on gas'], answer: 0, explanation: 'Small lift, high COP.' },
      { question: 'In a vapour-compression fridge, heat is absorbed when…', options: ['The refrigerant evaporates', 'The refrigerant condenses', 'The compressor runs', 'The door opens'], answer: 0, explanation: 'In the evaporator inside the fridge.' },
      { question: 'CFC refrigerants were phased out because…', options: ['They destroy stratospheric ozone', 'They were too expensive', 'They do not cool', 'They are radioactive'], answer: 0, explanation: 'Montreal Protocol, 1987.' },
      { question: 'A real gas cools on throttling only…', options: ['Below its inversion temperature', 'Above its boiling point', 'At any temperature', 'If it is ideal'], answer: 0, explanation: 'Joule–Thomson effect.' },
      { question: 'Helium was the hardest gas to liquefy because…', options: ['Its inversion temperature is very low', 'It is radioactive', 'It is heavy', 'It reacts'], answer: 0, explanation: 'About 45 K; Kamerlingh Onnes, 1908.' },
      { question: 'The third law implies…', options: ['Absolute zero cannot be reached in a finite number of steps', 'Absolute zero is easy to reach', 'Entropy is infinite at 0 K', 'Heat flows uphill'], answer: 0, explanation: 'Unattainability.' },
      { question: 'Adiabatic demagnetisation cools by…', options: ['Letting magnetic spins disorder with no heat input', 'Evaporating helium', 'Compressing gas', 'Burning fuel'], answer: 0, explanation: 'Entropy moves from lattice to spins.' }
    ]);
  };
})();
