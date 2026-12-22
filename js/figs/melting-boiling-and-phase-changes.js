/* ==========================================================================
   RNLearn — Heat, Chance and Entropy | Melting, Boiling and Phase Changes, Part 10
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
  var SER_PART = 10;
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
    { name: 'Hidden heat', color: '#dc2626' },
    { name: 'Pressure and phase', color: '#d97706' },
    { name: 'Theory of phases', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1724', icon: '❄️', era: 0, sec: 7, title: 'Supercooled water', text: 'Daniel Gabriel Fahrenheit finds that water sealed in an evacuated glass stays liquid well below its freezing point, then freezes suddenly when shaken.' },
    { year: 'c. 1761', icon: '🧊', era: 0, sec: 3, title: 'Latent heat', text: 'Joseph Black shows that melting ice and boiling water absorb heat without changing temperature.' },
    { year: '1822', icon: '🔥', era: 1, sec: 6, title: 'The critical state', text: 'Charles Cagniard de la Tour heats liquids in sealed gun barrels and glass tubes and finds that above a certain temperature the liquid surface vanishes.' },
    { year: '1834', icon: '📐', era: 1, sec: 5, title: 'Clapeyron’s equation', text: 'Émile Clapeyron relates the slope of the boiling curve to latent heat and volume change.' },
    { year: '1849', icon: '⛸️', era: 1, sec: 4, title: 'Pressure melts ice', text: 'James Thomson predicts that pressure lowers the melting point of ice; his brother William confirms it the next year.' },
    { year: '1869', icon: '💧', era: 1, sec: 6, title: 'Andrews’s critical point', text: 'Thomas Andrews maps carbon dioxide’s isotherms and names the critical point.' },
    { year: '1876', icon: '🧮', era: 2, sec: 4, title: 'The phase rule', text: 'Josiah Willard Gibbs derives the phase rule: how many phases can coexist and how many variables are free.' },
    { year: '1926', icon: '🫧', era: 2, sec: 7, title: 'Nucleation theory', text: 'Max Volmer and A. Weber develop the theory of how new phases form from tiny nuclei.' }
  ];
  FIG['fig-hc10-timeline'] = function (figEl) {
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

  var TTR = 273.16, PTR = 611.657, TCR = 647.096, PCR = 22.064e6;
  var VP = (function () {
    var T = [TTR, 373.124, TCR], P = [PTR, 101325, PCR], M = T.map(function (t) { return [1, -1 / t, -Math.log(t)]; }), y = P.map(Math.log);
    function det(a) { return a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1]) - a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0]) + a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0]); }
    var D = det(M), r = [0, 1, 2].map(function (j) { var Mj = M.map(function (row, i) { var q = row.slice(); q[j] = y[i]; return q; }); return det(Mj) / D; });
    return function (t) { return Math.exp(r[0] - r[1] / t - r[2] * Math.log(t)); };
  })();
  function psub(t) { return PTR * Math.exp(-6141 * (1 / t - 1 / TTR)); }
  function tmelt(p) { return TTR + (p - PTR) / (-1.35e7); }
  function tboil(p) { var lo = TTR, hi = TCR; for (var i = 0; i < 60; i++) { var m = (lo + hi) / 2; if (VP(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }

  /* -----------------------------------------------------------------------
     Figure: heating curve of water
     ----------------------------------------------------------------------- */
  FIG['fig-hc10-curve'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var P = 500, t = 0.25, m = 0.5;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc10-cv-p', label: 'Heater power', min: 200, max: 2000, step: 50, value: P, unit: ' W', onChange: function (v) { P = v; draw(); } });
    FIG.slider(ctr, { id: 'hc10-cv-t', label: 'Time', min: 0, max: 1, step: 0.001, value: 0.25, unit: '', onChange: function (v) { t = v; draw(); } });
    var out = readout(container);
    var seg = [[2.09e3 * 20, 'warming ice', -20, 0], [334e3, 'melting', 0, 0], [4.186e3 * 100, 'warming water', 0, 100], [2257e3, 'boiling', 100, 100], [2.01e3 * 20, 'warming steam', 100, 120]];
    function draw() {
      var E = seg.map(function (s) { return s[0] * m; }), Et = E.reduce(function (a, b) { return a + b; }, 0), tot = Et / P, now = t * tot;
      setVal(container, 'hc10-cv-p', P + ' W'); setVal(container, 'hc10-cv-t', sg(now / 60, 1) + ' min');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Temperature of half a kilogram of water heated steadily from ice at minus 20 degrees to steam'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: 0, x1: tot / 60, y0: -30, y1: 130, xl: 'time (minutes)', yl: 'temperature (°C)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), cum = 0, pts = [], cols = [BLUE, TEAL, GREEN, AMBER, RED], cur = 0;
      seg.forEach(function (s, i) { var t0 = cum / P / 60, t1 = (cum + E[i]) / P / 60; el('line', { x1: ax.X(t0), y1: ax.Y(s[2]), x2: ax.X(t1), y2: ax.Y(s[3]), stroke: cols[i], 'stroke-width': 3 }, svg); if (s[2] === s[3] && ax.X(t1) - ax.X(t0) > 60) txt(svg, (ax.X(t0) + ax.X(t1)) / 2, ax.Y(s[2]) - 8, s[1], { size: fs(10), fill: cols[i], weight: 600 }); if (now * P >= cum) cur = i; cum += E[i]; });
      var c0 = 0; for (var k = 0; k < cur; k++) c0 += E[k]; var f = Math.min(1, (now * P - c0) / E[cur]), Tn = seg[cur][2] + (seg[cur][3] - seg[cur][2]) * f;
      el('circle', { cx: ax.X(now / 60), cy: ax.Y(Tn), r: 6, fill: PURPLE }, svg);
      out.innerHTML = 'After ' + sg(now / 60, 1) + ' min: <strong>' + seg[cur][1] + '</strong> at ' + sg(Tn, 1) + ' °C. Melting takes <strong>' + sg(E[1] / P / 60, 1) + ' min</strong> at constant temperature; boiling it all away takes <strong>' + sg(E[3] / P / 60, 1) + ' min</strong>, more than five times as long as heating the water from 0 to 100 °C (' + sg(E[2] / P / 60, 1) + ' min). The heat that goes in without raising the temperature is latent heat.' +
        NOTE + '0.5 kg of water. Specific heats in J/(kg·K): ice 2090, water 4186, steam 2010. Latent heats: melting 334 kJ/kg, boiling 2257 kJ/kg. No heat losses.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: phase diagram of water
     ----------------------------------------------------------------------- */
  FIG['fig-hc10-pd'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var tc = 20, lp = Math.log10(101325);
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc10-pd-t', label: 'Temperature', min: -60, max: 450, step: 1, value: tc, unit: ' °C', onChange: function (v) { tc = v; draw(); } });
    FIG.slider(ctr, { id: 'hc10-pd-p', label: 'Pressure (logarithmic)', min: 1, max: 8.5, step: 0.01, value: lp, unit: '', onChange: function (v) { lp = v; draw(); } });
    var out = readout(container);
    function phase(T, p) {
      if (T < TTR) return p > psub(T) ? (p > 2e8 ? 'ice (other forms at very high pressure)' : 'solid ice') : 'water vapour';
      if (T < tmelt(p)) return 'solid ice';
      if (T < TCR) return p > VP(T) ? 'liquid water' : 'water vapour';
      return p > PCR ? 'supercritical fluid' : 'water vapour (gas)';
    }
    function fmtP(p) { return p >= 1e6 ? sg(p / 1e6, 2) + ' MPa' : p >= 1e3 ? sg(p / 1e3, 1) + ' kPa' : Math.round(p) + ' Pa'; }
    function draw() {
      var T = tc + 273.15, p = Math.pow(10, lp);
      setVal(container, 'hc10-pd-t', tc + ' °C'); setVal(container, 'hc10-pd-p', fmtP(p));
      var c = C(), A = newSVG(svgWrap, container, 290, 'Phase diagram of water: pressure on a logarithmic scale against temperature, with solid, liquid, vapour and supercritical regions'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 70, R: W - 14, T: 14, B: 246, x0: -60, x1: 450, y0: 1, y1: 8.5, xl: 'temperature (°C)', yt: [[2, '100 Pa'], [3, '1 kPa'], [4, '10 kPa'], [5, '100 kPa'], [6, '1 MPa'], [7, '10 MPa'], [8, '100 MPa']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 70; o.R = o.L + pw - 84; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      var sub = [], vap = [], mel = [];
      for (var i = 0; i <= 60; i++) { var t1 = 213 + (TTR - 213) * i / 60; sub.push([t1 - 273.15, Math.log10(psub(t1))]); }
      for (var j = 0; j <= 80; j++) { var t2 = TTR + (TCR - TTR) * j / 80; vap.push([t2 - 273.15, Math.log10(VP(t2))]); }
      for (var k = 0; k <= 40; k++) { var lpp = Math.log10(PTR) + (8.5 - Math.log10(PTR)) * k / 40, pp = Math.pow(10, lpp); mel.push([tmelt(pp) - 273.15, lpp]); }
      var P_ = function (a) { return a.map(function (q) { return ax.X(q[0]) + ' ' + ax.Y(q[1]); }).join(' L'); };
      el('path', { d: 'M' + ax.X(-60) + ' ' + ax.Y(8.5) + ' L' + P_(mel.slice().reverse()) + ' L' + P_(sub.slice().reverse()) + ' L' + ax.X(-60) + ' ' + ax.Y(sub[0][1]) + ' Z', fill: BLUE, 'fill-opacity': 0.12 }, cl);
      el('path', { d: 'M' + P_(mel) + ' L' + ax.X(450) + ' ' + ax.Y(8.5) + ' L' + ax.X(TCR - 273.15) + ' ' + ax.Y(8.5) + ' L' + ax.X(TCR - 273.15) + ' ' + ax.Y(Math.log10(PCR)) + ' L' + P_(vap.slice().reverse()) + ' Z', fill: TEAL, 'fill-opacity': 0.12 }, cl);
      [[sub, BLUE], [vap, RED], [mel, PURPLE]].forEach(function (q) { el('path', { d: 'M' + P_(q[0]), fill: 'none', stroke: q[1], 'stroke-width': 2.4 }, cl); });
      el('circle', { cx: ax.X(0.01), cy: ax.Y(Math.log10(PTR)), r: 4.5, fill: c.ink }, svg); txt(svg, ax.X(0.01) + 8, ax.Y(Math.log10(PTR)) + 14, 'triple point', { size: fs(9), fill: c.ink, anchor: 'start' });
      el('circle', { cx: ax.X(TCR - 273.15), cy: ax.Y(Math.log10(PCR)), r: 4.5, fill: c.ink }, svg); txt(svg, ax.X(TCR - 273.15) - 6, ax.Y(Math.log10(PCR)) - 8, 'critical point', { size: fs(9), fill: c.ink, anchor: 'end' });
      txt(svg, ax.X(-35), ax.Y(6.5), 'ice', { size: fs(12), fill: BLUE, weight: 700 }); txt(svg, ax.X(150), ax.Y(7.3), 'liquid', { size: fs(12), fill: TEAL, weight: 700 }); txt(svg, ax.X(250), ax.Y(3), 'vapour', { size: fs(12), fill: RED, weight: 700 });
      el('line', { x1: o.L, y1: ax.Y(Math.log10(101325)), x2: o.R, y2: ax.Y(Math.log10(101325)), stroke: c.faint, 'stroke-dasharray': '4 4' }, svg); txt(svg, o.R - 4, ax.Y(Math.log10(101325)) - 4, '1 atm', { size: fs(9), fill: c.muted, anchor: 'end' });
      el('circle', { cx: ax.X(tc), cy: ax.Y(lp), r: 6, fill: AMBER, stroke: c.ink, 'stroke-width': 1.5 }, svg);
      var Tb = tboil(Math.min(Math.max(p, PTR), PCR)) - 273.15;
      out.innerHTML = 'At ' + tc + ' °C and ' + fmtP(p) + ': <strong>' + phase(T, p) + '</strong>. ' + (p > PTR && p < PCR ? 'At this pressure water boils at <strong>' + sg(Tb, 1) + ' °C</strong>. ' : p <= PTR ? 'Below the triple-point pressure (611 Pa), ice turns straight to vapour: it sublimes, as in freeze-drying. ' : 'Above the critical pressure, liquid and vapour cannot be told apart once the temperature passes 374 °C. ') + 'The melting line leans left: pressure lowers the melting point of ice, slightly, because ice is less dense than water.' +
        NOTE + 'Triple point 0.01 °C, 611.657 Pa; critical point 373.95 °C, 22.06 MPa. Boiling curve fitted through the triple point, 1 atm and the critical point; sublimation and melting lines from the Clausius–Clapeyron equation. Approximate; the many high-pressure forms of ice are not shown.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: boiling point with altitude
     ----------------------------------------------------------------------- */
  FIG['fig-hc10-alt'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var h = 1600;
    var PL = [['Sea level', 0], ['Denver', 1609], ['Mexico City', 2240], ['La Paz', 3640], ['Everest summit', 8849]];
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc10-al-h', label: 'Altitude', min: 0, max: 9000, step: 10, value: h, unit: ' m', onChange: function (v) { h = v; draw(); } });
    var act = buttons(container, PL.map(function (q) { return q[0]; }), function (k) { h = PL[k][1]; var s = container.querySelector('#hc10-al-h'); if (s) s.value = h; act(k); draw(); });
    var out = readout(container);
    function pres(z) { return 101325 * Math.pow(1 - 2.25577e-5 * z, 5.25588); }
    function draw() {
      setVal(container, 'hc10-al-h', h + ' m');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Boiling point of water against altitude'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: 0, x1: 9000, y0: 65, y1: 104, xl: 'altitude (m)', yl: 'boiling point (°C)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      if (W < 560) o.xt = [[0, '0'], [3000, '3000'], [6000, '6000'], [9000, '9000']];
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (z) { return tboil(pres(z)) - 273.15; }, { stroke: RED, 'stroke-width': 2.6 });
      PL.forEach(function (q, i) { var y = tboil(pres(q[1])) - 273.15; el('circle', { cx: ax.X(q[1]), cy: ax.Y(y), r: 3.5, fill: c.ink2 }, svg); if (W >= 560 || i % 2 === 0) txt(svg, ax.X(q[1]) + (i === 4 ? -6 : 6), ax.Y(y) - 7, q[0], { size: fs(9), fill: c.muted, anchor: i === 4 ? 'end' : 'start' }); });
      var p = pres(h), Tb = tboil(p) - 273.15;
      el('circle', { cx: ax.X(h), cy: ax.Y(Tb), r: 6, fill: PURPLE }, svg);
      out.innerHTML = 'At ' + h.toLocaleString('en-GB') + ' m the air pressure is about <strong>' + sg(p / 1000, 1) + ' kPa</strong> (' + Math.round(100 * p / 101325) + '% of sea level), and water boils at <strong>' + sg(Tb, 1) + ' °C</strong>. ' + (Tb < 90 ? 'Pasta and eggs take much longer to cook; climbers use pressure cookers.' : 'Roughly 1 °C lower for every 300 m of altitude.') + ' A domestic pressure cooker, adding about 1 atmosphere, raises the boiling point to about ' + sg(tboil(202650) - 273.15, 0) + ' °C.' +
        NOTE + 'Standard atmosphere for pressure against altitude; boiling point from the water vapour-pressure curve (Clausius–Clapeyron). Weather changes the pressure by a few per cent.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: nucleation of ice
     ----------------------------------------------------------------------- */
  FIG['fig-hc10-nuc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dT = 20, gam = 0.029, L = 334e3, rho = 917, Tm = 273.15, kT = 1.381e-23 * 250;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc10-nu-t', label: 'Supercooling below 0 °C', min: 5, max: 45, step: 0.5, value: dT, unit: ' K', onChange: function (v) { dT = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc10-nu-t', sg(dT, 1) + ' K');
      var gv = L * rho * dT / Tm, G = function (rn) { var r = rn * 1e-9; return (4 * Math.PI * r * r * gam - 4 / 3 * Math.PI * r * r * r * gv) / kT; }, rs = 2 * gam / gv * 1e9, Gs = G(rs);
      var c = C(), A = newSVG(svgWrap, container, 270, 'Free energy of a small ice nucleus against its radius, with a barrier at the critical radius'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 14, T: 14, B: 226, x0: 0, x1: 10, y0: -200, y1: 600, xl: 'radius of ice nucleus (nm)', yl: 'free energy (units of kT)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 54; o.R = o.L + pw - 68; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.faint }, svg);
      fplot(cl, ax, o, function (r) { return 4 * Math.PI * Math.pow(r * 1e-9, 2) * gam / kT; }, { stroke: c.muted, 'stroke-width': 1.2, 'stroke-dasharray': '4 4' }, 200);
      fplot(cl, ax, o, G, { stroke: BLUE, 'stroke-width': 2.8 }, 300);
      if (rs < 10 && Gs < 600) { el('circle', { cx: ax.X(rs), cy: ax.Y(Gs), r: 5.5, fill: PURPLE }, svg); txt(svg, ax.X(rs) + 8, ax.Y(Gs) - 6, 'barrier ' + Math.round(Gs) + ' kT', { size: fs(10), fill: PURPLE, anchor: 'start', weight: 600 }); }
      var rate = Gs < 70 ? 'Fluctuations can now cross the barrier quickly: small droplets of pure water freeze spontaneously near this point, observed around −38 °C.' : Gs < 300 ? 'The barrier is still too high for random fluctuations to cross in pure water; a dust particle or rough surface, which lowers the barrier, is needed.' : 'The barrier is enormous: pure water stays liquid indefinitely, unless something seeds the ice.';
      out.innerHTML = 'At ' + sg(dT, 1) + ' K below freezing, an ice nucleus must reach a critical radius of <strong>' + sg(rs, 2) + ' nm</strong> before it grows on its own; the free-energy barrier is <strong>' + (Gs > 1e4 ? 'over 10,000' : Math.round(Gs)) + ' kT</strong>. Smaller clusters, whose surface cost outweighs the gain from freezing, melt away. ' + rate +
        NOTE + 'Classical nucleation theory for a spherical nucleus: ΔG = 4πr²γ − (4/3)πr³Δg<sub>v</sub>, with ice–water surface energy γ ≈ 0.029 J/m² and Δg<sub>v</sub> = Lρ ΔT/T<sub>m</sub>. Dashed: surface cost alone. Order-of-magnitude model.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-hc10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'While ice melts at 0 °C, added heat…', options: ['Breaks bonds without raising the temperature', 'Raises the temperature', 'Is lost', 'Turns into work'], answer: 0, explanation: 'Latent heat.' },
      { question: 'Which takes more energy for 1 kg of water?', options: ['Boiling it away at 100 °C', 'Heating it from 0 to 100 °C', 'Melting it', 'They are equal'], answer: 0, explanation: '2257 kJ versus 419 kJ.' },
      { question: 'At the triple point…', options: ['Solid, liquid and vapour coexist', 'Water boils at 100 °C', 'Only gas exists', 'Ice is densest'], answer: 0, explanation: '0.01 °C, 611 Pa for water.' },
      { question: 'Water boils at a lower temperature on a mountain because…', options: ['The air pressure is lower', 'It is colder', 'The water is purer', 'Gravity is weaker'], answer: 0, explanation: 'Clausius–Clapeyron.' },
      { question: 'A pressure cooker cooks faster because…', options: ['Higher pressure raises the boiling point', 'It uses more heat', 'Steam is denser', 'It seals in flavour'], answer: 0, explanation: 'About 120 °C.' },
      { question: 'Pressure lowers the melting point of ice because…', options: ['Ice is less dense than water', 'Ice is harder', 'Pressure heats it', 'It does not'], answer: 0, explanation: 'Predicted by James Thomson, 1849.' },
      { question: 'Above the critical point…', options: ['Liquid and gas are indistinguishable', 'Only solid exists', 'Water freezes', 'Boiling is violent'], answer: 0, explanation: 'Supercritical fluid.' },
      { question: 'Pure water can stay liquid below 0 °C because…', options: ['Forming a tiny ice nucleus costs surface energy', 'It is too warm', 'Ice cannot exist', 'Pressure is low'], answer: 0, explanation: 'Nucleation barrier.' },
      { question: 'Clouds of tiny water droplets can stay liquid down to about…', options: ['−38 °C', '0 °C', '−5 °C', '−100 °C'], answer: 0, explanation: 'Homogeneous freezing.' },
      { question: 'Ice is slippery mainly because…', options: ['A thin liquid-like surface layer and frictional melting', 'Pressure from the skate alone', 'Ice is oily', 'Cold makes things smooth'], answer: 0, explanation: 'Pressure melting is too small.' }
    ]);
  };
})();
