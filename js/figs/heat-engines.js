/* ==========================================================================
   RNLearn — Heat, Chance and Entropy | Heat Engines, Part 5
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
  var SER_PART = 5;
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
    { name: 'Atmospheric engines', color: '#dc2626' },
    { name: 'Watt and high pressure', color: '#d97706' },
    { name: 'New engines', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1698', icon: '⛏️', era: 0, sec: 3, title: 'Savery’s pump', text: 'Thomas Savery patents a steam pump with no piston for raising water from mines.' },
    { year: '1712', icon: '🏭', era: 0, sec: 3, title: 'Newcomen’s engine', text: 'Thomas Newcomen’s atmospheric engine starts pumping water near Dudley Castle: steam is condensed under a piston and the atmosphere pushes it down.' },
    { year: '1769', icon: '💡', era: 1, sec: 4, title: 'The separate condenser', text: 'James Watt patents his separate condenser, keeping the cylinder hot and cutting fuel use dramatically.' },
    { year: '1782', icon: '📈', era: 1, sec: 5, title: 'Expansive working', text: 'Watt patents cutting off the steam early in the stroke and letting it expand, getting more work from each charge.' },
    { year: '1816', icon: '🔥', era: 2, sec: 7, title: 'Stirling’s engine', text: 'The Scottish minister Robert Stirling patents a hot-air engine with an “economiser” that stores and returns heat.' },
    { year: '1876', icon: '🚗', era: 2, sec: 6, title: 'The four-stroke engine', text: 'Nicolaus Otto builds the first practical four-stroke engine, compressing its fuel–air mixture before ignition.' },
    { year: '1884', icon: '🌀', era: 2, sec: 8, title: 'The steam turbine', text: 'Charles Parsons builds a practical steam turbine; turbines still generate most of the world’s electricity.' },
    { year: '1893', icon: '🛢️', era: 2, sec: 6, title: 'Diesel’s engine', text: 'Rudolf Diesel publishes his theory of an engine that ignites fuel by the heat of compression.' }
  ];
  FIG['fig-hc5-timeline'] = function (figEl) {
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

  function psatW(t) { return 0.61094 * Math.exp(17.625 * t / (t + 243.04)); }

  /* -----------------------------------------------------------------------
     Figure: Newcomen versus Watt
     ----------------------------------------------------------------------- */
  FIG['fig-hc5-watt'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Tc = 40, watt = false, Cw = 60, fill = 0.598, L = 2257;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc5-wt-t', label: 'Condensing temperature', min: 20, max: 90, step: 1, value: Tc, unit: ' °C', onChange: function (v) { Tc = v; draw(); } });
    var act = buttons(container, ['Newcomen: condense in the cylinder', 'Watt: separate condenser'], function (k) { watt = k === 1; act(k); draw(); });
    var out = readout(container);
    function calc(t, w) { var Wk = 101.3 - psatW(t), waste = w ? 0 : Cw * (100 - t) / L, steam = fill + waste; return { W: Wk, waste: waste, steam: steam, eff: Wk / (steam * 2600) }; }
    function draw() {
      setVal(container, 'hc5-wt-t', Tc + ' °C');
      var r = calc(Tc, watt);
      var c = C(), A = newSVG(svgWrap, container, (svgWrap.clientWidth || container.clientWidth || 700) < 560 ? 215 : 290, 'Steam used per stroke and engine efficiency for Newcomen’s and Watt’s engines against condensing temperature'), svg = A.svg, fs = A.fs, W = A.W, narrow = W < 560;
      var cx = narrow ? 60 : W * 0.16, cw = 56;
      el('rect', { x: cx - cw / 2, y: 30, width: cw, height: 120, fill: watt ? RED : heatCol((Tc - 20) / 80), 'fill-opacity': 0.25, stroke: c.ink2, 'stroke-width': 2 }, svg);
      txt(svg, cx, 22, 'cylinder', { size: fs(9), fill: c.muted });
      txt(svg, cx, 165, watt ? 'stays at 100 °C' : 'cooled to ' + Tc + ' °C', { size: fs(9), fill: c.ink2, weight: 600 });
      if (watt) { el('line', { x1: cx + cw / 2, y1: 130, x2: cx + cw / 2 + 24, y2: 130, stroke: c.ink2, 'stroke-width': 3 }, svg); el('rect', { x: cx + cw / 2 + 24, y: 110, width: 26, height: 40, fill: BLUE, 'fill-opacity': 0.3, stroke: c.ink2, 'stroke-width': 1.5 }, svg); txt(svg, cx + cw / 2 + 37, 190, 'condenser', { size: fs(9), fill: BLUE }); txt(svg, cx + cw / 2 + 37, 202, Tc + ' °C', { size: fs(9), fill: BLUE }); }
      var o = { L: narrow ? 44 : W * 0.38, R: W - 14, T: 20, B: narrow ? 270 : 250, x0: 20, x1: 90, y0: 0, y1: 8, xl: 'condensing temperature (°C)', yl: 'efficiency (%)' };
      if (narrow) { o.T = 220; o.B = 270; o.y1 = 8; o.L = 44; }
      if (!narrow) {
        var ax = plotAxes(svg, c, fs, o);
        fplot(svg, ax, o, function (t) { return 100 * calc(t, false).eff; }, { stroke: AMBER, 'stroke-width': watt ? 1.5 : 2.8 });
        fplot(svg, ax, o, function (t) { return 100 * calc(t, true).eff; }, { stroke: RED, 'stroke-width': watt ? 2.8 : 1.5 });
        el('circle', { cx: ax.X(Tc), cy: ax.Y(100 * r.eff), r: 5.5, fill: PURPLE }, svg);
        legend(svg, [[RED, 'Watt'], [AMBER, 'Newcomen']], o.R - 110, o.T + fs(12), fs, c);
      } else {
        var bx = 150, bw = W - 170, sc = bw / 3; txt(svg, bx, 44, 'steam per stroke (kg)', { size: fs(9), fill: c.muted, anchor: 'start' });
        el('rect', { x: bx, y: 54, width: fill * sc, height: 18, fill: BLUE }, svg); el('rect', { x: bx + fill * sc, y: 54, width: r.waste * sc, height: 18, fill: AMBER }, svg);
        txt(svg, bx, 92, 'efficiency ' + sg(100 * r.eff, 1) + '%', { size: fs(12), fill: c.ink, weight: 700, anchor: 'start' });
      }
      out.innerHTML = (watt ? 'Watt keeps the cylinder at 100 °C and condenses the steam in a separate cold vessel. Each stroke needs only the <strong>' + sg(fill, 2) + ' kg</strong> of steam that fills the cylinder.' : 'Newcomen sprays cold water into the cylinder itself. Each stroke needs ' + sg(fill, 2) + ' kg of steam to fill it, plus <strong>' + sg(r.waste, 2) + ' kg</strong> just to reheat the cylinder walls from ' + Tc + ' °C. Colder condensing gives a better vacuum but wastes more steam.') +
        ' Work per stroke ' + Math.round(r.W) + ' kJ; efficiency about <strong>' + sg(100 * r.eff, 1) + '%</strong>.' +
        NOTE + 'Toy model for a 1 m³ cylinder at atmospheric pressure: work = (atmospheric − vapour pressure at the condensing temperature) × volume; walls modelled as an effective heat capacity of 60 kJ/K; 2.6 MJ of fuel heat per kg of steam. Other losses are ignored, so real engines did worse.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: indicator diagram and expansive working
     ----------------------------------------------------------------------- */
  FIG['fig-hc5-cut'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Pb = 300, Pc = 15, f = 0.4;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc5-ct-f', label: 'Cut-off (fraction of stroke)', min: 0.05, max: 1, step: 0.01, value: f, unit: '', onChange: function (v) { f = v; draw(); } });
    FIG.slider(ctr, { id: 'hc5-ct-p', label: 'Boiler pressure', min: 120, max: 1500, step: 10, value: Pb, unit: ' kPa', onChange: function (v) { Pb = v; draw(); } });
    var out = readout(container);
    function per(ff) { return (Pb * ff * (1 + Math.log(1 / ff)) - Pc) / (Pb * ff); }
    function draw() {
      setVal(container, 'hc5-ct-f', Math.round(100 * f) + '%'); setVal(container, 'hc5-ct-p', Pb + ' kPa');
      var c = C(), A = newSVG(svgWrap, container, 280, 'Indicator diagram of a steam engine with early cut-off and expansion'), svg = A.svg, fs = A.fs, W = A.W;
      var ymax = Math.max(350, Math.ceil(Pb * 1.15 / 100) * 100);
      var o = { L: 56, R: W - 14, T: 14, B: 236, x0: 0, x1: 1.05, y0: 0, y1: ymax, xl: 'piston position (fraction of stroke)', yl: 'pressure (kPa)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 56; o.R = o.L + pw - 70; }
      var ax = plotAxes(svg, c, fs, o), pts = [[0, Pc], [0, Pb], [f, Pb]];
      for (var k = 1; k <= 60; k++) { var x = f + (1 - f) * k / 60; pts.push([x, Pb * f / x]); }
      pts.push([1, Pc]);
      el('path', { d: 'M' + pts.map(function (p) { return ax.X(p[0]) + ' ' + ax.Y(p[1]); }).join(' L') + ' Z', fill: GREEN, 'fill-opacity': 0.18, stroke: GREEN, 'stroke-width': 2.6 }, svg);
      el('circle', { cx: ax.X(f), cy: ax.Y(Pb), r: 5.5, fill: PURPLE }, svg); txt(svg, ax.X(f) + 8, ax.Y(Pb) - 8, 'cut-off', { size: fs(10), fill: PURPLE, anchor: 'start', weight: 600 });
      txt(svg, ax.X(0.5), ax.Y(Pc) - 6, 'exhaust to condenser (' + Pc + ' kPa)', { size: fs(9), fill: c.muted });
      var wk = Pb * f * (1 + Math.log(1 / f)) - Pc, full = per(1), now = per(f);
      out.innerHTML = 'Steam at ' + Pb + ' kPa enters for the first ' + Math.round(100 * f) + '% of the stroke, then expands. Work per stroke <strong>' + Math.round(wk) + ' kJ</strong> per m³ of cylinder (green area). Work from each unit of steam is <strong>' + sg(now / full, 2) + ' times</strong> what you get with steam admitted for the whole stroke. Higher pressure and earlier cut-off both make better use of steam.' +
        NOTE + 'Idealised: expansion follows PV = constant (Watt’s and later engineers’ rule of thumb); steam use ∝ boiler pressure × cut-off volume. Watt and his assistant John Southern recorded such diagrams with their indicator from the 1790s.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Otto and Diesel cycles
     ----------------------------------------------------------------------- */
  FIG['fig-hc5-otto'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, r = 10, rc = 2, g = 1.4;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc5-ot-r', label: 'Compression ratio', min: 4, max: 22, step: 0.1, value: r, unit: '', onChange: function (v) { r = v; draw(); } });
    FIG.slider(ctr, { id: 'hc5-ot-c', label: 'Diesel cut-off ratio', min: 1.1, max: 3.5, step: 0.05, value: rc, unit: '', onChange: function (v) { rc = v; draw(); } });
    var act = buttons(container, ['Otto (petrol)', 'Diesel'], function (k) { mode = k; act(k); draw(); });
    var out = readout(container);
    function eta(m, rr) { return m === 0 ? 1 - Math.pow(rr, 1 - g) : 1 - Math.pow(rr, 1 - g) * (Math.pow(rc, g) - 1) / (g * (rc - 1)); }
    function draw() {
      setVal(container, 'hc5-ot-r', sg(r, 1)); setVal(container, 'hc5-ot-c', sg(rc, 2));
      var c = C(), A = newSVG(svgWrap, container, (svgWrap.clientWidth || container.clientWidth || 700) < 560 ? 390 : 290, 'Pressure–volume diagram of an Otto or Diesel cycle and efficiency against compression ratio'), svg = A.svg, fs = A.fs, W = A.W, narrow = W < 560;
      var V1 = 1, V2 = 1 / r, P1 = 1, P2 = Math.pow(r, g), pts = [];
      for (var k = 0; k <= 40; k++) { var v = V1 + (V2 - V1) * k / 40; pts.push([v, P1 * Math.pow(V1 / v, g)]); }
      var P3, V3; if (mode === 0) { P3 = P2 * 2.2; V3 = V2; pts.push([V2, P3]); } else { P3 = P2; V3 = V2 * rc; pts.push([V3, P3]); }
      for (var j = 0; j <= 40; j++) { var v2 = V3 + (V1 - V3) * j / 40; pts.push([v2, P3 * Math.pow(V3 / v2, g)]); }
      var o = { L: 50, R: narrow ? W - 14 : W * 0.56, T: 14, B: narrow ? 186 : 246, x0: 0, x1: 1.05, y0: 0, y1: 110, xl: 'volume', yl: 'pressure (× intake)' };
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      el('path', { d: 'M' + pts.map(function (p) { return ax.X(p[0]) + ' ' + ax.Y(p[1]); }).join(' L') + ' Z', fill: mode ? GREEN : BLUE, 'fill-opacity': 0.18, stroke: mode ? GREEN : BLUE, 'stroke-width': 2.4 }, cl);
      var o2 = narrow ? { L: 50, R: W - 14, T: 236, B: 350 } : { L: W * 0.64, R: W - 14, T: 14, B: 246 };
      Object.assign(o2, { x0: 4, x1: 22, y0: 0, y1: 80, xl: 'compression ratio', yl: 'efficiency (%)' });
      var ax2 = plotAxes(svg, c, fs, o2);
      fplot(svg, ax2, o2, function (x) { return 100 * eta(0, x); }, { stroke: BLUE, 'stroke-width': mode ? 1.4 : 2.6 });
      fplot(svg, ax2, o2, function (x) { return 100 * eta(1, x); }, { stroke: GREEN, 'stroke-width': mode ? 2.6 : 1.4 });
      el('circle', { cx: ax2.X(r), cy: ax2.Y(100 * eta(mode, r)), r: 5, fill: PURPLE }, svg);
      out.innerHTML = (mode ? 'Diesel cycle: air is compressed alone, then fuel burns as the piston moves out, at roughly constant pressure. ' : 'Otto cycle: fuel–air mixture is compressed, burns almost instantly at the top of the stroke, then expands. ') +
        'Ideal efficiency at compression ratio ' + sg(r, 1) + ': <strong>' + Math.round(100 * eta(mode, r)) + '%</strong>. Higher compression means higher efficiency. Petrol engines are limited to ratios of about 8–13 by “knock”, premature ignition; diesels, which compress only air, use about 14–22, so they are more efficient despite the Diesel cycle being slightly worse at equal ratio.' +
        NOTE + 'Air-standard cycles with γ = 1.4. Otto: η = 1 − r<sup>1−γ</sup>. Diesel: η = 1 − r<sup>1−γ</sup>(r<sub>c</sub><sup>γ</sup> − 1)/[γ(r<sub>c</sub> − 1)]. Real engines reach roughly half to two-thirds of these values.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Stirling engine and the regenerator
     ----------------------------------------------------------------------- */
  FIG['fig-hc5-stir'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Th = 600, Tc = 300, r = 2, reg = true;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc5-st-h', label: 'Hot-end temperature', min: 350, max: 1000, step: 10, value: Th, unit: ' K', onChange: function (v) { Th = v; draw(); } });
    FIG.slider(ctr, { id: 'hc5-st-r', label: 'Volume ratio', min: 1.2, max: 4, step: 0.05, value: r, unit: '', onChange: function (v) { r = v; draw(); } });
    var act = buttons(container, ['With regenerator', 'Without regenerator'], function (k) { reg = k === 0; act(k); draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc5-st-h', Th + ' K'); setVal(container, 'hc5-st-r', sg(r, 2));
      var R = 8.314, cv = 2.5 * R, lr = Math.log(r), Wn = R * (Th - Tc) * lr, Qh = R * Th * lr, Qreg = cv * (Th - Tc), eff = Wn / (Qh + (reg ? 0 : Qreg)), carnot = 1 - Tc / Th;
      var c = C(), A = newSVG(svgWrap, container, 280, 'Stirling cycle on a pressure–volume diagram and the heat flows with and without a regenerator'), svg = A.svg, fs = A.fs, W = A.W, narrow = W < 560;
      var V1 = 1, V2 = r, Pmax = R * Th / V1;
      var o = { L: 54, R: narrow ? W - 14 : W * 0.6, T: 14, B: 236, x0: 0, x1: 4.2, y0: 0, y1: 8.314 * 1000 / 1 * 1.05, xl: 'volume (per mole, arbitrary)', yl: 'pressure (arbitrary)' };
      o.y1 = Pmax * 1.1 || 1;
      var ax = plotAxes(svg, c, fs, o), pts = [];
      for (var k = 0; k <= 40; k++) { var v = V1 + (V2 - V1) * k / 40; pts.push([v, R * Th / v]); }
      for (var j = 0; j <= 40; j++) { var v2 = V2 + (V1 - V2) * j / 40; pts.push([v2, R * Tc / v2]); }
      el('path', { d: 'M' + pts.map(function (p) { return ax.X(p[0]) + ' ' + ax.Y(p[1]); }).join(' L') + ' Z', fill: GREEN, 'fill-opacity': 0.16, stroke: c.ink2, 'stroke-width': 1.5 }, svg);
      el('path', { d: 'M' + pts.slice(0, 41).map(function (p) { return ax.X(p[0]) + ' ' + ax.Y(p[1]); }).join(' L'), fill: 'none', stroke: RED, 'stroke-width': 3 }, svg);
      el('path', { d: 'M' + pts.slice(41).map(function (p) { return ax.X(p[0]) + ' ' + ax.Y(p[1]); }).join(' L'), fill: 'none', stroke: BLUE, 'stroke-width': 3 }, svg);
      [[V2, R * Th / V2, V2, R * Tc / V2], [V1, R * Tc / V1, V1, R * Th / V1]].forEach(function (q) { el('line', { x1: ax.X(q[0]), y1: ax.Y(q[1]), x2: ax.X(q[2]), y2: ax.Y(q[3]), stroke: reg ? AMBER : c.muted, 'stroke-width': 3, 'stroke-dasharray': reg ? '' : '5 4' }, svg); });
      if (!narrow) {
        var bx = W * 0.68, y = 40, sc = 150 / (Qh + Qreg);
        [['heat from hot end', Qh + (reg ? 0 : Qreg), RED], ['net work', Wn, GREEN], ['stored and returned by regenerator', reg ? Qreg : 0, AMBER]].forEach(function (q, i) { var yy = y + i * 60; txt(svg, bx, yy, q[0], { size: fs(9.5), fill: c.muted, anchor: 'start' }); el('rect', { x: bx, y: yy + 6, width: Math.max(1, q[1] * sc), height: 18, fill: q[2], 'fill-opacity': 0.75 }, svg); txt(svg, bx + q[1] * sc + 6, yy + 20, Math.round(q[1]) + ' J/mol', { size: fs(9.5), fill: c.ink2, anchor: 'start' }); });
      }
      out.innerHTML = 'Between ' + Th + ' K and ' + Tc + ' K: net work <strong>' + Math.round(Wn) + ' J</strong> per mole of gas per cycle. ' + (reg ? 'The <strong>regenerator</strong>, a mesh that the gas passes through, absorbs heat as hot gas flows to the cold side and gives it back on the return, so the engine needs heat only at the hot end. Efficiency <strong>' + Math.round(100 * eff) + '%</strong>, equal to the Carnot limit 1 − T<sub>C</sub>/T<sub>H</sub>.' : 'Without a regenerator, the gas must be reheated from ' + Tc + ' K at every cycle, wasting heat. Efficiency only <strong>' + Math.round(100 * eff) + '%</strong>, against the Carnot limit of ' + Math.round(100 * carnot) + '%.') +
        NOTE + 'Ideal Stirling cycle with a diatomic ideal gas: two isotherms (red, blue) joined by two constant-volume steps (amber). Real Stirling engines fall well short because of imperfect heat exchange and friction.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-hc5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In Newcomen’s engine, what pushed the piston down?', options: ['The atmosphere, after steam was condensed below it', 'High-pressure steam', 'A spring', 'Gravity on the beam only'], answer: 0, explanation: 'An “atmospheric” engine.' },
      { question: 'Watt’s separate condenser saved fuel because…', options: ['The cylinder no longer had to be reheated every stroke', 'It made steam hotter', 'It used less water', 'It removed friction'], answer: 0, explanation: 'Cylinder stays hot, condenser stays cold.' },
      { question: 'Cutting off the steam early and letting it expand…', options: ['Gets more work from each unit of steam', 'Wastes steam', 'Reduces efficiency', 'Has no effect'], answer: 0, explanation: 'Expansive working.' },
      { question: 'An indicator diagram shows…', options: ['Pressure against volume in the cylinder', 'Speed against time', 'Temperature against fuel', 'Torque against speed'], answer: 0, explanation: 'Its area is the work per stroke.' },
      { question: 'The ideal Otto-cycle efficiency depends mainly on…', options: ['Compression ratio', 'Fuel colour', 'Engine size', 'Number of cylinders'], answer: 0, explanation: 'η = 1 − r^(1−γ).' },
      { question: 'Why are diesel engines usually more efficient than petrol engines?', options: ['They run at higher compression ratios', 'Diesel fuel has infinite energy', 'They have no exhaust', 'They run cold'], answer: 0, explanation: 'They compress only air, so no knock.' },
      { question: 'Knock in a petrol engine is…', options: ['Premature self-ignition of the mixture', 'A loose bearing', 'Too little fuel', 'Exhaust leakage'], answer: 0, explanation: 'Limits compression ratio.' },
      { question: 'A Stirling engine’s regenerator…', options: ['Stores heat from the gas and gives it back', 'Generates electricity', 'Ignites fuel', 'Pumps water'], answer: 0, explanation: 'Lets it approach Carnot efficiency.' },
      { question: 'Most electricity today is generated by…', options: ['Turbines', 'Newcomen engines', 'Stirling engines', 'Piston steam engines'], answer: 0, explanation: 'Steam, gas, water and wind turbines.' },
      { question: 'Every heat engine…', options: ['Rejects some heat to a colder place', 'Turns all heat into work', 'Needs no cold side', 'Runs on steam'], answer: 0, explanation: 'The subject of Part 6.' }
    ]);
  };
})();
