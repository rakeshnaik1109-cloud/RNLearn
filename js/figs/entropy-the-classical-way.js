/* ==========================================================================
   RNLearn — Heat, Chance and Entropy | Entropy, the Classical Way, Part 7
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
  var SER_PART = 7;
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
    { name: 'Dissipation', color: '#dc2626' },
    { name: 'Entropy defined', color: '#d97706' },
    { name: 'Meaning and use', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1852', icon: '🍂', era: 0, sec: 8, title: 'Dissipation', text: 'William Thomson writes of a universal tendency in nature to the dissipation of mechanical energy.' },
    { year: '1854', icon: '➗', era: 1, sec: 3, title: 'Equivalence-value', text: 'Rudolf Clausius shows that the sum of heat divided by temperature around any reversible cycle is zero.' },
    { year: '1865', icon: '🔤', era: 1, sec: 4, title: 'Entropy named', text: 'Clausius coins the word entropy, from the Greek for transformation, and states: the entropy of the universe tends to a maximum.' },
    { year: '1873', icon: '📊', era: 2, sec: 3, title: 'Gibbs’s diagrams', text: 'Josiah Willard Gibbs introduces temperature–entropy and other diagrams for thermodynamics.' },
    { year: '1876', icon: '🧪', era: 2, sec: 6, title: 'Mixing and the paradox', text: 'Gibbs analyses the entropy of mixing and the puzzle of mixing identical gases.' },
    { year: '1877', icon: '🎲', era: 2, sec: 8, title: 'Boltzmann’s entropy', text: 'Ludwig Boltzmann connects entropy to the number of microscopic arrangements, S = k log W.' },
    { year: '1889', icon: '⚙️', era: 2, sec: 7, title: 'Lost work', text: 'Louis Georges Gouy shows that the work lost in an irreversible process equals the ambient temperature times the entropy created.' }
  ];
  FIG['fig-hc7-timeline'] = function (figEl) {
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

  var R7 = 8.314;

  /* -----------------------------------------------------------------------
     Figure: temperature-entropy diagram
     ----------------------------------------------------------------------- */
  FIG['fig-hc7-ts'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, q = 6000, Cv = 2.5 * R7, T1 = 300, r = 8;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc7-ts-q', label: 'Heat taken in per mole', min: 1000, max: 12000, step: 100, value: q, unit: ' J', onChange: function (v) { q = v; draw(); } });
    var act = buttons(container, ['Carnot cycle (900 K / 300 K)', 'Otto cycle (ratio 8)'], function (k) { mode = k; act(k); draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc7-ts-q', q + ' J');
      var c = C(), A = newSVG(svgWrap, container, 280, 'A cycle drawn on a temperature–entropy diagram, where enclosed area is work and area under the top is heat in'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 14, T: 14, B: 236, x0: 0, x1: 16, y0: 0, y1: 1500, xl: 'entropy change per mole (J/K)', yl: 'temperature (K)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 54; o.R = o.L + pw - 68; }
      var ax = plotAxes(svg, c, fs, o), top = [], bot = [], Wn, eff, Tavg;
      if (mode === 0) { var dS = q / 900; top = [[0, 900], [dS, 900]]; bot = [[dS, 300], [0, 300]]; Wn = q * (1 - 300 / 900); eff = 1 - 300 / 900; Tavg = 900; }
      else {
        var T2 = T1 * Math.pow(r, 0.4), T3 = T2 + q / Cv, S3 = Cv * Math.log(T3 / T2), T4 = T3 / Math.pow(r, 0.4);
        for (var i = 0; i <= 40; i++) { var s = S3 * i / 40; top.push([s, T2 * Math.exp(s / Cv)]); }
        for (var j = 40; j >= 0; j--) { var s2 = S3 * j / 40; bot.push([s2, T1 * Math.exp(s2 / Cv)]); }
        eff = 1 - Math.pow(r, -0.4); Wn = q * eff; Tavg = q / S3;
      }
      var all = top.concat(bot);
      el('path', { d: 'M' + top.map(function (p) { return ax.X(p[0]) + ' ' + ax.Y(p[1]); }).join(' L') + ' L' + ax.X(top[top.length - 1][0]) + ' ' + ax.Y(0) + ' L' + ax.X(0) + ' ' + ax.Y(0) + ' Z', fill: RED, 'fill-opacity': 0.08 }, svg);
      el('path', { d: 'M' + all.map(function (p) { return ax.X(p[0]) + ' ' + ax.Y(p[1]); }).join(' L') + ' Z', fill: GREEN, 'fill-opacity': 0.22, stroke: c.ink2, 'stroke-width': 1.5 }, svg);
      el('path', { d: 'M' + top.map(function (p) { return ax.X(p[0]) + ' ' + ax.Y(p[1]); }).join(' L'), fill: 'none', stroke: RED, 'stroke-width': 3 }, svg);
      el('path', { d: 'M' + bot.map(function (p) { return ax.X(p[0]) + ' ' + ax.Y(p[1]); }).join(' L'), fill: 'none', stroke: BLUE, 'stroke-width': 3 }, svg);
      el('line', { x1: o.L, y1: ax.Y(Tavg), x2: o.R, y2: ax.Y(Tavg), stroke: AMBER, 'stroke-dasharray': '5 4' }, svg); txt(svg, o.R - 4, ax.Y(Tavg) - 5, 'average temperature of heat input', { size: fs(9), fill: AMBER, anchor: 'end' });
      out.innerHTML = 'Heat in = area under the red curve = <strong>' + q + ' J</strong>; work = enclosed green area = <strong>' + Math.round(Wn) + ' J</strong>; efficiency <strong>' + Math.round(100 * eff) + '%</strong>. ' + (mode === 0 ? 'The Carnot cycle is a rectangle: all heat is taken in at the top temperature.' : 'The Otto cycle takes heat in over a range of temperatures, averaging <strong>' + Math.round(Tavg) + ' K</strong>, so it is less efficient than a Carnot cycle reaching the same peak (' + Math.round(top[top.length - 1][1]) + ' K).') + ' On a T–S diagram, vertical lines are adiabatic (no heat, no entropy change).' +
        NOTE + 'Ideal diatomic gas, 1 mol. Since dQ = T dS for reversible steps, heat is an area on this diagram just as work is an area on the PV diagram. Entropy measured from the start of the cycle.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: entropy in heat flow
     ----------------------------------------------------------------------- */
  FIG['fig-hc7-flow'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var TA = 360, TB = 280, Cap = 1000;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc7-fl-a', label: 'Block A', min: 250, max: 400, step: 1, value: TA, unit: ' K', onChange: function (v) { TA = v; draw(); } });
    FIG.slider(ctr, { id: 'hc7-fl-b', label: 'Block B', min: 250, max: 400, step: 1, value: TB, unit: ' K', onChange: function (v) { TB = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc7-fl-a', TA + ' K'); setVal(container, 'hc7-fl-b', TB + ' K');
      var Tf = (TA + TB) / 2, Ta = function (t) { return Tf + (TA - Tf) * Math.exp(-t); }, Tb = function (t) { return Tf + (TB - Tf) * Math.exp(-t); };
      var sA = function (t) { return Cap * Math.log(Ta(t) / TA); }, sB = function (t) { return Cap * Math.log(Tb(t) / TB); };
      var lim = Math.max(30, Math.abs(Cap * Math.log(Tf / TA)), Math.abs(Cap * Math.log(Tf / TB))) * 1.15;
      var c = C(), A = newSVG(svgWrap, container, 270, 'Entropy changes of two blocks exchanging heat and the total entropy, which only rises'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 14, T: 14, B: 226, x0: 0, x1: 5, y0: -lim, y1: lim, xl: 'time (arbitrary units)', yl: 'entropy change (J/K)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 54; o.R = o.L + pw - 68; }
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.faint }, svg);
      fplot(svg, ax, o, sA, { stroke: TA >= TB ? RED : BLUE, 'stroke-width': 2 });
      fplot(svg, ax, o, sB, { stroke: TA >= TB ? BLUE : RED, 'stroke-width': 2 });
      fplot(svg, ax, o, function (t) { return sA(t) + sB(t); }, { stroke: PURPLE, 'stroke-width': 3 });
      legend(svg, [[TA >= TB ? RED : BLUE, 'block A'], [TA >= TB ? BLUE : RED, 'block B'], [PURPLE, 'total']], o.L + 12, o.T + fs(10), fs, c);
      var dSA = sA(50), dSB = sB(50), Q = Cap * Math.abs(TA - Tf);
      out.innerHTML = Math.round(Q) + ' J of heat passes from the ' + (TA >= TB ? 'A' : 'B') + ' block to the other. The hot block loses entropy (' + sg(Math.min(dSA, dSB), 1) + ' J/K) but the cold one gains more (+' + sg(Math.max(dSA, dSB), 1) + ' J/K), because the same heat divided by a lower temperature is larger. Total: <strong>+' + sg(dSA + dSB, 2) + ' J/K</strong>, never negative. The reverse, heat flowing from cold to hot by itself, would lower the total, and never happens.' +
        NOTE + 'Two blocks, each with heat capacity 1 kJ/K, insulated from everything else. ΔS = C ln(T<sub>final</sub>/T<sub>initial</sub>) for each.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: entropy of mixing
     ----------------------------------------------------------------------- */
  FIG['fig-hc7-mix'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var x = 0.5, same = false, mixed = true, R0 = rng(11), P = [];
    for (var i = 0; i < 80; i++) P.push([R0(), R0(), R0()]);
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc7-mx-x', label: 'Fraction of gas B', min: 0.01, max: 0.99, step: 0.01, value: x, unit: '', onChange: function (v) { x = v; draw(); } });
    var act = buttons(container, ['Different gases', 'Identical gases'], function (k) { same = k === 1; act(k); draw(); });
    var act2 = buttons(container, ['Partition in', 'Partition removed'], function (k) { mixed = k === 1; act2(k); draw(); });
    var out = readout(container);
    function smix(f) { return -R7 * (f * Math.log(f) + (1 - f) * Math.log(1 - f)); }
    function draw() {
      setVal(container, 'hc7-mx-x', sg(x, 2));
      var c = C(), A = newSVG(svgWrap, container, 250, 'Two gases separated by a partition and mixed, with the entropy of mixing against composition'), svg = A.svg, fs = A.fs, W = A.W, narrow = W < 560;
      var bw = narrow ? W - 40 : W * 0.36, bx = 20, by = 20, bh = narrow ? 90 : 190, xs = bx + bw * (1 - x);
      el('rect', { x: bx, y: by, width: bw, height: bh, fill: 'none', stroke: c.ink2, 'stroke-width': 2 }, svg);
      if (!mixed) el('line', { x1: xs, y1: by, x2: xs, y2: by + bh, stroke: c.ink2, 'stroke-width': 3 }, svg);
      P.forEach(function (p, k) { var isB = p[2] < x, px = mixed ? bx + 4 + p[0] * (bw - 8) : isB ? xs + 3 + p[0] * (bx + bw - xs - 6) : bx + 3 + p[0] * (xs - bx - 6), py = by + 4 + p[1] * (bh - 8); el('circle', { cx: px, cy: py, r: 3, fill: same ? BLUE : (isB ? RED : BLUE) }, svg); });
      var o = narrow ? { L: 54, R: W - 14, T: 130, B: 220 } : { L: W * 0.48, R: W - 14, T: 14, B: 210 };
      Object.assign(o, { x0: 0, x1: 1, y0: 0, y1: 6.5, xl: 'fraction of B', yl: 'ΔS (J/K per mol)' });
      var ax = plotAxes(svg, c, fs, o);
      if (!same) fplot(svg, ax, o, function (f) { return f <= 0 || f >= 1 ? 0 : smix(f); }, { stroke: PURPLE, 'stroke-width': 2.6 }, 200);
      else el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: PURPLE, 'stroke-width': 2.6 }, svg);
      var val = same ? 0 : smix(x);
      el('circle', { cx: ax.X(x), cy: ax.Y(mixed ? val : 0), r: 5.5, fill: AMBER }, svg);
      out.innerHTML = (mixed ? 'With the partition removed, ' : 'With the partition in, nothing has happened yet. Once it is removed, ') + (same ? 'identical gases simply spread out: nothing distinguishable has changed, and the entropy of mixing is <strong>zero</strong>. That a tiny difference between the gases gives a finite entropy, while none gives zero, is Gibbs’s paradox; it is resolved by treating identical molecules as truly indistinguishable.' : 'the two gases spread through each other and never spontaneously unmix. Entropy of mixing per mole of gas: <strong>' + sg(mixed ? val : 0, 2) + ' J/K</strong>' + (mixed ? '' : ' (' + sg(val, 2) + ' J/K after mixing)') + ', largest for a 50:50 mixture, R ln 2 = 5.76 J/K.') +
        NOTE + 'Ideal gases at the same temperature and pressure: ΔS = −R[x ln x + (1 − x) ln(1 − x)] per mole of mixture. Separating them again costs at least T ΔS of work.</span>';
    }
    act(0); act2(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: lost work
     ----------------------------------------------------------------------- */
  FIG['fig-hc7-lost'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Ts = 1900, Tu = 60, T0 = 10;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc7-lw-s', label: 'Source temperature', min: 40, max: 2000, step: 10, value: Ts, unit: ' °C', onChange: function (v) { Ts = v; if (Tu > Ts) { Tu = Ts; var s = container.querySelector('#hc7-lw-u'); if (s) s.value = Tu; } draw(); } });
    FIG.slider(ctr, { id: 'hc7-lw-u', label: 'Temperature where heat is used', min: 20, max: 1000, step: 5, value: Tu, unit: ' °C', onChange: function (v) { Tu = Math.min(v, Ts); draw(); } });
    var act = buttons(container, ['Gas boiler heating radiators', 'Wood stove warming a room', 'Steel furnace'], function (k) { Ts = [1900, 800, 1900][k]; Tu = [60, 20, 1500][k]; var a = container.querySelector('#hc7-lw-s'), b = container.querySelector('#hc7-lw-u'); if (a) a.value = Ts; if (b) b.value = Tu; act(k); draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc7-lw-s', Ts + ' °C'); setVal(container, 'hc7-lw-u', Tu + ' °C');
      var K = function (t) { return t + 273.15; }, Q = 1000, exS = Q * (1 - K(T0) / K(Ts)), exU = Q * (1 - K(T0) / K(Tu)), Sg = Q * (1 / K(Tu) - 1 / K(Ts)), lost = K(T0) * Sg;
      var c = C(), A = newSVG(svgWrap, container, 230, 'Work potential of heat at the source and where it is used, and the work lost by letting heat fall in temperature'), svg = A.svg, fs = A.fs, W = A.W, narrow = W < 560;
      var x0 = narrow ? 20 : W / 2 - 280, bw = narrow ? W - 40 : 560, sc = bw / Q, rows = [['heat delivered', Q, AMBER], ['work potential of the heat at the source', exS, RED], ['work potential where it is used', exU, GREEN], ['lost forever (T₀ × entropy created)', lost, c.muted]];
      rows.forEach(function (rw, i) { var y = 22 + i * 52; txt(svg, x0, y, rw[0], { size: fs(10), fill: c.ink2, anchor: 'start' }); el('rect', { x: x0, y: y + 6, width: Math.max(1, rw[1] * sc), height: 20, fill: rw[2], 'fill-opacity': 0.75 }, svg); txt(svg, x0 + Math.max(1, rw[1] * sc) + 6, y + 21, Math.round(rw[1]) + ' J', { size: fs(10), fill: c.ink, anchor: 'start', weight: 600 }); });
      out.innerHTML = 'Of every 1000 J of heat that falls from ' + Ts + ' °C to ' + Tu + ' °C, the ability to do <strong>' + Math.round(lost) + ' J</strong> of work is destroyed, because ' + sg(Sg, 2) + ' J/K of entropy is created. The energy is all still there, as the first law says; what is lost is its quality.' + (Tu < 150 && Ts - Tu > 300 ? ' Using a hot flame to do a lukewarm job wastes most of its potential, which is why heat pumps (Part 8) can do so much better.' : Ts - Tu < 500 ? ' When heat is used close to the temperature at which it is supplied, little is lost.' : '') +
        NOTE + 'Surroundings at T₀ = ' + T0 + ' °C. Work potential (exergy) of heat Q at temperature T is Q(1 − T₀/T). Lost work = T₀ × entropy generated: the Gouy–Stodola theorem.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-hc7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Clausius defined the change in entropy as…', options: ['Reversible heat divided by temperature', 'Heat times temperature', 'Work divided by pressure', 'Temperature change'], answer: 0, explanation: 'dS = dQ_rev/T.' },
      { question: 'Around any reversible cycle, the total of Q/T is…', options: ['Zero', 'Positive', 'Negative', 'Infinite'], answer: 0, explanation: 'Entropy is a state function.' },
      { question: 'When heat flows from a hot block to a cold block, total entropy…', options: ['Increases', 'Decreases', 'Stays the same', 'Becomes zero'], answer: 0, explanation: 'Q/T_cold > Q/T_hot.' },
      { question: 'On a T–S diagram, the area under a reversible path is…', options: ['Heat', 'Work', 'Pressure', 'Volume'], answer: 0, explanation: 'dQ = T dS.' },
      { question: 'An adiabatic reversible process has…', options: ['Constant entropy', 'Constant temperature', 'Constant pressure', 'Rising entropy'], answer: 0, explanation: 'Isentropic.' },
      { question: 'The entropy of mixing two different ideal gases 50:50 is…', options: ['R ln 2 per mole', 'Zero', 'Negative', 'R per mole'], answer: 0, explanation: 'About 5.76 J/K.' },
      { question: 'Gibbs’s paradox concerns…', options: ['Mixing identical gases', 'Perpetual motion', 'Absolute zero', 'Steam engines'], answer: 0, explanation: 'Resolved by indistinguishability.' },
      { question: 'Work lost in an irreversible process equals…', options: ['Ambient temperature × entropy created', 'Heat in', 'Zero', 'Internal energy'], answer: 0, explanation: 'Gouy–Stodola.' },
      { question: '“The entropy of the universe tends to a maximum” was said by…', options: ['Clausius', 'Newton', 'Galileo', 'Watt'], answer: 0, explanation: '1865.' },
      { question: 'Boltzmann connected entropy to…', options: ['The number of microscopic arrangements', 'The colour of heat', 'Pressure only', 'Engine size'], answer: 0, explanation: 'S = k log W.' }
    ]);
  };
})();
