/* ==========================================================================
   RNLearn — Heat, Chance and Entropy | Carnot and the Limits of Efficiency, Part 6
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
  var SER_PART = 6;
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
    { name: 'Carnot’s question', color: '#dc2626' },
    { name: 'The second law', color: '#d97706' },
    { name: 'Real engines', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1824', icon: '📖', era: 0, sec: 3, title: 'Réflexions', text: 'Sadi Carnot, a 28-year-old French engineer, publishes a short book on the motive power of fire. It is almost ignored.' },
    { year: '1834', icon: '📐', era: 0, sec: 5, title: 'Clapeyron’s diagram', text: 'Émile Clapeyron restates Carnot’s argument with a pressure–volume diagram of the cycle, rescuing it from obscurity.' },
    { year: '1848', icon: '🌡️', era: 1, sec: 7, title: 'Absolute temperature', text: 'William Thomson uses Carnot’s theory to define a temperature scale independent of any substance.' },
    { year: '1850', icon: '🤝', era: 1, sec: 6, title: 'Carnot meets Joule', text: 'Rudolf Clausius shows that Carnot’s conclusion survives when heat is energy rather than caloric, and states a second principle.' },
    { year: '1851', icon: '🚫', era: 1, sec: 6, title: 'Kelvin’s statement', text: 'Thomson states that no engine can produce work by cooling a single body below the coldest of its surroundings.' },
    { year: '1854', icon: '↗️', era: 1, sec: 6, title: 'Clausius’s statement', text: 'Clausius formulates the second law as: heat cannot by itself pass from a colder body to a hotter one.' },
    { year: '1975', icon: '⚡', era: 2, sec: 8, title: 'Efficiency at maximum power', text: 'Frank Curzon and Boye Ahlborn show that an engine run for maximum power has efficiency 1 − √(T_C/T_H), close to many real power stations.' }
  ];
  FIG['fig-hc6-timeline'] = function (figEl) {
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
     Figure: the Carnot cycle
     ----------------------------------------------------------------------- */
  FIG['fig-hc6-cycle'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Th = 600, Tc = 300, r = 2, g = 1.4, R = 8.314;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc6-cy-h', label: 'Hot reservoir', min: 350, max: 1000, step: 10, value: Th, unit: ' K', onChange: function (v) { Th = v; if (Tc > Th - 30) { Tc = Th - 30; var s = container.querySelector('#hc6-cy-c'); if (s) s.value = Tc; } draw(); } });
    FIG.slider(ctr, { id: 'hc6-cy-c', label: 'Cold reservoir', min: 200, max: 600, step: 10, value: Tc, unit: ' K', onChange: function (v) { Tc = Math.min(v, Th - 30); draw(); } });
    FIG.slider(ctr, { id: 'hc6-cy-r', label: 'Isothermal expansion ratio', min: 1.2, max: 4, step: 0.05, value: r, unit: '', onChange: function (v) { r = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc6-cy-h', Th + ' K'); setVal(container, 'hc6-cy-c', Tc + ' K'); setVal(container, 'hc6-cy-r', sg(r, 2));
      var k = Math.pow(Th / Tc, 1 / (g - 1)), VA = 1, VB = r, VC = r * k, VD = k, P = function (v, t) { return t / v; };
      var Qh = R * Th * Math.log(r), Qc = R * Tc * Math.log(r), Wn = Qh - Qc, eta = 1 - Tc / Th;
      var c = C(), A = newSVG(svgWrap, container, 290, 'The Carnot cycle on a pressure–volume diagram with two isotherms and two adiabats'), svg = A.svg, fs = A.fs, W = A.W, narrow = W < 560;
      var o = { L: 54, R: narrow ? W - 14 : W * 0.6, T: 14, B: 246, x0: 0, x1: Math.max(VC * 1.08, 4), y0: 0, y1: Th * 1.08, xl: 'volume (arbitrary units)', yl: 'pressure (arbitrary)' };
      var ax = plotAxes(svg, c, fs, o), seg = [], legs = [[VA, VB, function (v) { return P(v, Th); }, RED], [VB, VC, function (v) { return P(VB, Th) * Math.pow(VB / v, g); }, c.muted], [VC, VD, function (v) { return P(v, Tc); }, BLUE], [VD, VA, function (v) { return P(VD, Tc) * Math.pow(VD / v, g); }, c.muted]];
      legs.forEach(function (L) { for (var i = 0; i <= 40; i++) { var v = L[0] + (L[1] - L[0]) * i / 40; seg.push([v, L[2](v)]); } });
      el('path', { d: 'M' + seg.map(function (p) { return ax.X(p[0]) + ' ' + ax.Y(p[1]); }).join(' L') + ' Z', fill: GREEN, 'fill-opacity': 0.16 }, svg);
      legs.forEach(function (L) { var pts = []; for (var i = 0; i <= 40; i++) { var v = L[0] + (L[1] - L[0]) * i / 40; pts.push(ax.X(v) + ' ' + ax.Y(L[2](v))); } el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: L[3], 'stroke-width': L[3] === c.muted ? 2 : 3 }, svg); });
      [['A', VA, Th], ['B', VB, Th], ['C', VC, Tc], ['D', VD, Tc]].forEach(function (q) { el('circle', { cx: ax.X(q[1]), cy: ax.Y(P(q[1], q[2])), r: 4, fill: c.ink }, svg); txt(svg, ax.X(q[1]) + 6, ax.Y(P(q[1], q[2])) - 6, q[0], { size: fs(11), fill: c.ink, weight: 700, anchor: 'start' }); });
      if (!narrow) {
        var bx = W * 0.66, bw = W - 24 - bx, sc = 140 / Qh;
        el('rect', { x: bx, y: 20, width: bw, height: 30, rx: 4, fill: RED, 'fill-opacity': 0.2, stroke: RED }, svg); txt(svg, bx + bw / 2, 40, 'hot reservoir ' + Th + ' K', { size: fs(10), fill: RED, weight: 700 });
        el('rect', { x: bx, y: 232, width: bw, height: 30, rx: 4, fill: BLUE, 'fill-opacity': 0.2, stroke: BLUE }, svg); txt(svg, bx + bw / 2, 252, 'cold reservoir ' + Tc + ' K', { size: fs(10), fill: BLUE, weight: 700 });
        var ex = bx + bw / 2; el('circle', { cx: ex, cy: 140, r: 26, fill: 'none', stroke: c.ink2, 'stroke-width': 2 }, svg); txt(svg, ex, 145, 'engine', { size: fs(10), fill: c.ink });
        el('line', { x1: ex, y1: 52, x2: ex, y2: 112, stroke: RED, 'stroke-width': Math.max(2, Qh * sc / 8) }, svg); txt(svg, ex + 10, 84, 'heat in ' + Math.round(Qh) + ' J', { size: fs(10), fill: RED, anchor: 'start' });
        el('line', { x1: ex, y1: 168, x2: ex, y2: 230, stroke: BLUE, 'stroke-width': Math.max(2, Qc * sc / 8) }, svg); txt(svg, ex + 10, 204, 'heat out ' + Math.round(Qc) + ' J', { size: fs(10), fill: BLUE, anchor: 'start' });
        arrow(svg, ex + 26, 140, Math.min(ex + 90, W - 10), 140, GREEN, Math.max(2, Wn * sc / 8), 10); txt(svg, ex + 30, 130, 'W ' + Math.round(Wn) + ' J', { size: fs(10), fill: GREEN, anchor: 'start', weight: 700 });
      }
      out.innerHTML = 'A→B: isothermal expansion at ' + Th + ' K, taking in <strong>Q<sub>H</sub> = ' + Math.round(Qh) + ' J</strong> per mole. B→C: adiabatic expansion, cooling to ' + Tc + ' K. C→D: isothermal compression, rejecting <strong>Q<sub>C</sub> = ' + Math.round(Qc) + ' J</strong>. D→A: adiabatic compression back to the start. Net work <strong>' + Math.round(Wn) + ' J</strong>; efficiency <strong>' + sg(100 * eta, 1) + '%</strong> = 1 − T<sub>C</sub>/T<sub>H</sub>, whatever the expansion ratio.' +
        NOTE + 'Ideal diatomic gas. Q<sub>C</sub>/Q<sub>H</sub> = T<sub>C</sub>/T<sub>H</sub> exactly, which is how Kelvin defined absolute temperature.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: beating Carnot is impossible
     ----------------------------------------------------------------------- */
  FIG['fig-hc6-imp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Th = 600, Tc = 300, ex = 0.6;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc6-im-e', label: 'Claimed efficiency of engine X', min: 0.1, max: 0.9, step: 0.01, value: ex, unit: '', onChange: function (v) { ex = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc6-im-e', Math.round(100 * ex) + '%');
      var ec = 1 - Tc / Th, Qh = 100, Wk = ex * Qh, Qcx = Qh - Wk, Qhf = Wk / ec, Qcf = Qhf - Wk, netH = Qhf - Qh, netC = Qcx - Qcf;
      var c = C(), A = newSVG(svgWrap, container, 270, 'An engine claimed to beat Carnot driving a Carnot refrigerator, and the net heat flow that results'), svg = A.svg, fs = A.fs, W = A.W;
      var bx = 20, bw = W - 40, e1 = W * (W < 560 ? 0.24 : 0.32), e2 = W * (W < 560 ? 0.76 : 0.68);
      el('rect', { x: bx, y: 12, width: bw, height: 34, rx: 5, fill: RED, 'fill-opacity': 0.18, stroke: RED }, svg); txt(svg, W / 2, 34, 'hot reservoir, ' + Th + ' K', { size: fs(11), fill: RED, weight: 700 });
      el('rect', { x: bx, y: 220, width: bw, height: 34, rx: 5, fill: BLUE, 'fill-opacity': 0.18, stroke: BLUE }, svg); txt(svg, W / 2, 242, 'cold reservoir, ' + Tc + ' K', { size: fs(11), fill: BLUE, weight: 700 });
      el('circle', { cx: e1, cy: 133, r: 28, fill: 'none', stroke: c.ink2, 'stroke-width': 2 }, svg); txt(svg, e1, 138, 'X', { size: fs(13), fill: c.ink, weight: 700 });
      el('circle', { cx: e2, cy: 133, r: 28, fill: 'none', stroke: c.ink2, 'stroke-width': 2 }, svg); txt(svg, e2, 131, 'Carnot', { size: fs(9), fill: c.ink, weight: 700 }); txt(svg, e2, 143, 'reversed', { size: fs(8.5), fill: c.muted });
      function lab(x, y, s, col, an) { txt(svg, x, y, s, { size: fs(10), fill: col, anchor: an || 'start', weight: 600 }); }
      arrow(svg, e1, 48, e1, 103, RED, 2.5, 8); lab(e1 - 8, 80, Math.round(Qh) + ' J', RED, 'end');
      arrow(svg, e1, 163, e1, 218, BLUE, 2.5, 8); lab(e1 - 8, 196, Math.round(Qcx) + ' J', BLUE, 'end');
      arrow(svg, e2, 218, e2, 163, BLUE, 2.5, 8); lab(e2 + 8, 196, Math.round(Qcf) + ' J', BLUE);
      arrow(svg, e2, 103, e2, 48, RED, 2.5, 8); lab(e2 + 8, 80, Math.round(Qhf) + ' J', RED);
      arrow(svg, e1 + 30, 133, e2 - 30, 133, GREEN, 3, 9); txt(svg, W / 2, 124, 'work ' + Math.round(Wk) + ' J', { size: fs(10), fill: GREEN, weight: 700 });
      var bad = ex > ec + 1e-9;
      out.innerHTML = 'Engine X takes 100 J from the hot reservoir and gives ' + Math.round(Wk) + ' J of work. That work drives a reversed Carnot engine (Carnot limit ' + Math.round(100 * ec) + '%), which pumps heat from cold to hot. ' +
        (bad ? '<strong>Net result: ' + sg(netH, 1) + ' J flows from the cold reservoir to the hot one, with nothing else changing.</strong> Heat would flow uphill by itself, which never happens. So no engine can beat the Carnot efficiency.' : Math.abs(ex - ec) < 0.005 ? 'Exactly at the Carnot efficiency, the two engines cancel: no net effect. A reversible engine can run either way.' : 'Net result: ' + sg(-netH, 1) + ' J flows from hot to cold, as heat naturally does. Nothing is violated: X is a worse engine than Carnot’s.') +
        NOTE + 'Carnot’s argument (1824), restated by Clausius (1850) in terms of energy conservation.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Carnot limit and real plants
     ----------------------------------------------------------------------- */
  FIG['fig-hc6-limit'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var tc = 25, th = 565;
    var PL = [['West Thurrock coal plant (UK)', 565, 25, 36], ['CANDU nuclear reactor (Canada)', 300, 25, 30], ['Larderello geothermal (Italy)', 250, 80, 16], ['Modern combined-cycle gas plant', 1500, 25, 60]];
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc6-li-h', label: 'Hot temperature', min: 30, max: 1600, step: 5, value: th, unit: ' °C', onChange: function (v) { th = v; draw(); } });
    FIG.slider(ctr, { id: 'hc6-li-c', label: 'Cold temperature', min: 0, max: 100, step: 1, value: tc, unit: ' °C', onChange: function (v) { tc = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc6-li-h', th + ' °C'); setVal(container, 'hc6-li-c', tc + ' °C');
      var Tk = function (t) { return t + 273.15; }, car = function (h, cc) { return 100 * Math.max(0, 1 - Tk(cc) / Tk(h)); }, ca = function (h, cc) { return 100 * Math.max(0, 1 - Math.sqrt(Tk(cc) / Tk(h))); };
      var c = C(), A = newSVG(svgWrap, container, 280, 'Carnot efficiency and efficiency at maximum power against hot temperature, with real power plants'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 236, x0: 0, x1: 1600, y0: 0, y1: 100, xl: 'hot temperature (°C)', yl: 'efficiency (%)' };
      if (W < 560) o.xt = [[0, '0'], [400, '400'], [800, '800'], [1200, '1200'], [1600, '1600']];
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (h) { return car(h, tc); }, { stroke: RED, 'stroke-width': 2.6 });
      fplot(svg, ax, o, function (h) { return ca(h, tc); }, { stroke: AMBER, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
      PL.forEach(function (p) { el('rect', { x: ax.X(p[1]) - 5, y: ax.Y(p[3]) - 5, width: 10, height: 10, fill: TEAL }, svg); });
      el('circle', { cx: ax.X(th), cy: ax.Y(car(th, tc)), r: 5.5, fill: PURPLE }, svg);
      legend(svg, [[RED, 'Carnot limit'], [AMBER, 'at maximum power', '6 4'], [TEAL, 'real plants']], o.L + 14, o.T + fs(10), fs, c);
      var near = PL.reduce(function (a, b) { return Math.abs(b[1] - th) < Math.abs(a[1] - th) ? b : a; });
      out.innerHTML = 'Between ' + th + ' °C and ' + tc + ' °C: Carnot limit <strong>' + sg(car(th, tc), 1) + '%</strong>; efficiency at maximum power <strong>' + sg(ca(th, tc), 1) + '%</strong>. Nearest example: <strong>' + near[0] + '</strong>, hot side about ' + near[1] + ' °C, cold side about ' + near[2] + ' °C, actual efficiency about ' + near[3] + '% (Carnot ' + Math.round(car(near[1], near[2])) + '%, maximum-power estimate ' + Math.round(ca(near[1], near[2])) + '%). Only a hotter hot side or a colder cold side raises the limit.' +
        NOTE + 'The first three plants are from Curzon and Ahlborn (1975); the combined-cycle point is a typical modern figure (gas-turbine inlet about 1500 °C, best plants just over 60%). Curves use the cold temperature set on the slider.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: power versus efficiency
     ----------------------------------------------------------------------- */
  FIG['fig-hc6-power'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Th = 800, Tc = 300, eta = 0.3;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc6-pw-h', label: 'Hot reservoir', min: 400, max: 1500, step: 10, value: Th, unit: ' K', onChange: function (v) { Th = v; draw(); } });
    FIG.slider(ctr, { id: 'hc6-pw-e', label: 'Chosen efficiency', min: 0, max: 0.8, step: 0.005, value: eta, unit: '', onChange: function (v) { eta = v; draw(); } });
    var out = readout(container);
    function draw() {
      var ec = 1 - Tc / Th, e = Math.min(eta, ec), em = 1 - Math.sqrt(Tc / Th), Pf = function (x) { return x >= ec ? 0 : x * (Th - Tc / (1 - x)) / 2; }, Pm = Pf(em);
      setVal(container, 'hc6-pw-e', sg(100 * e, 1) + '%'); setVal(container, 'hc6-pw-h', Th + ' K');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Power output of a heat engine with finite heat transfer against its efficiency'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: 0, x1: 0.85, y0: 0, y1: 1.15, xl: 'efficiency', yl: 'power (relative to maximum)', xt: [[0, '0'], [0.2, '20%'], [0.4, '40%'], [0.6, '60%'], [0.8, '80%']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (x) { return x >= ec ? 0 : Pf(x) / Pm; }, { stroke: GREEN, 'stroke-width': 2.6 }, 300);
      el('line', { x1: ax.X(em), y1: ax.Y(1), x2: ax.X(em), y2: o.B, stroke: AMBER, 'stroke-dasharray': '5 4' }, svg); txt(svg, ax.X(em), ax.Y(1) - 8, 'maximum power', { size: fs(9.5), fill: AMBER });
      el('line', { x1: ax.X(ec), y1: o.T + 20, x2: ax.X(ec), y2: o.B, stroke: RED, 'stroke-dasharray': '5 4' }, svg); txt(svg, ax.X(ec), o.T + 14, 'Carnot', { size: fs(9.5), fill: RED });
      el('circle', { cx: ax.X(e), cy: ax.Y(Pf(e) / Pm), r: 5.5, fill: PURPLE }, svg);
      out.innerHTML = 'Running at ' + sg(100 * e, 1) + '% efficiency gives <strong>' + Math.round(100 * Pf(e) / Pm) + '%</strong> of the maximum power. A Carnot engine (' + sg(100 * ec, 1) + '%) must run infinitely slowly, so its power is zero. Maximum power comes at <strong>1 − √(T<sub>C</sub>/T<sub>H</sub>) = ' + sg(100 * em, 1) + '%</strong>. Real power stations, built to deliver power, run near this point.' +
        NOTE + 'Endoreversible engine of Curzon and Ahlborn (1975): heat flows to and from the reservoirs through equal finite conductances; the engine itself is reversible. Cold reservoir 300 K.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-hc6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Carnot compared a heat engine to…', options: ['A water wheel driven by falling water', 'A windmill', 'A battery', 'A pendulum'], answer: 0, explanation: 'Heat “falling” from hot to cold.' },
      { question: 'The maximum efficiency of a heat engine between T_H and T_C is…', options: ['1 − T_C/T_H (kelvin)', 'T_C/T_H', '100%', '1 − T_H/T_C'], answer: 0, explanation: 'The Carnot efficiency.' },
      { question: 'The Carnot efficiency depends on…', options: ['Only the two reservoir temperatures', 'The working substance', 'The engine size', 'The fuel'], answer: 0, explanation: 'Carnot’s theorem.' },
      { question: 'The Carnot cycle consists of…', options: ['Two isotherms and two adiabats', 'Two isobars and two isochores', 'Four adiabats', 'One isotherm only'], answer: 0, explanation: 'All reversible steps.' },
      { question: 'Clausius’s statement of the second law:', options: ['Heat cannot by itself flow from colder to hotter', 'Energy is conserved', 'Entropy is zero at 0 K', 'All heat becomes work'], answer: 0, explanation: 'Needs work to pump heat uphill.' },
      { question: 'Kelvin’s statement says no engine can…', options: ['Turn heat from a single reservoir entirely into work', 'Run on coal', 'Be reversible', 'Do work'], answer: 0, explanation: 'There must be a cold reservoir.' },
      { question: 'An engine that beat Carnot could be used to…', options: ['Make heat flow from cold to hot unaided', 'Save fuel only', 'Lower pressure', 'Nothing special'], answer: 0, explanation: 'Violating the second law.' },
      { question: 'Why do real engines not run at Carnot efficiency?', options: ['A reversible engine runs infinitely slowly and gives no power', 'Carnot was wrong', 'Fuel is impure', 'They do'], answer: 0, explanation: 'Plus friction and losses.' },
      { question: 'Efficiency at maximum power (Curzon–Ahlborn) is…', options: ['1 − √(T_C/T_H)', '1 − T_C/T_H', '50%', 'T_C/T_H'], answer: 0, explanation: 'Close to many real plants.' },
      { question: 'How can a power station’s Carnot limit be raised?', options: ['Hotter steam or a colder condenser', 'A bigger building', 'More turbines', 'Brighter lights'], answer: 0, explanation: 'Only the temperatures matter.' }
    ]);
  };
})();
