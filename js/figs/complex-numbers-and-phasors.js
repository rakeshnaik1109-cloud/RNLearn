/* ==========================================================================
   RNLearn — The Language of Change | Complex Numbers and Phasors, Part 8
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

  /* Series map */
  var SER_PART = 8;
  var SER_SLUGS = ['rates-of-change', 'the-derivative', 'derivatives-at-work', 'the-integral', 'integrals-at-work', 'differential-equations', 'oscillations-and-the-phase-plane', 'complex-numbers-and-phasors', 'fourier-series', 'fourier-transform-and-fft'];
  var SER_PARTS = [
    ['Rates of Change', 'Speed, slope and the idea of a limit: how to measure change at a single instant.'],
    ['The Derivative', 'The rules of differentiation: powers, products, the chain rule, exponentials, logarithms and sines.'],
    ['Derivatives at Work', 'Maxima and minima, linear approximation, Newton’s method and Taylor series.'],
    ['The Integral', 'Area as a limit of sums, the fundamental theorem of calculus and antiderivatives.'],
    ['Integrals at Work', 'Accumulation, averages, volumes, work and probability, and computing integrals numerically.'],
    ['Differential Equations', 'Equations for change: growth and decay, the logistic curve, and Euler’s method.'],
    ['Oscillations and the Phase Plane', 'Second-order equations, springs, damping and resonance, and pictures of motion in the phase plane.'],
    ['Complex Numbers and Phasors', 'Imaginary numbers, Euler’s formula and the rotating arrows that make oscillations simple.'],
    ['Fourier Series', 'Building any periodic signal from sines and cosines, and the Gibbs phenomenon.'],
    ['The Fourier Transform and the FFT', 'Spectra of signals, the fast Fourier transform, convolution and filtering.']
  ];
  var SER_SHORT = ['Rates', 'Derivative', 'Uses', 'Integral', 'Uses', 'Diff. eqns', 'Oscillations', 'Complex', 'Fourier', 'FFT'];
  var SER_GROUPS = [[0, '#d97706', 'Amber: derivatives (Parts 1–3).'], [3, '#0e7490', 'Teal: integrals (4–5).'], [5, '#7c3aed', 'Purple: differential equations (6–7).'], [7, '#16a34a', 'Green: complex numbers and Fourier (8–10).']];
  FIG['fig-cf-map'] = function (figEl) {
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
    { name: 'An algebraic puzzle', color: '#d97706' },
    { name: 'Geometry and analysis', color: '#dc2626' },
    { name: 'Engineering and physics', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1545', icon: '📕', era: 0, sec: 3, title: 'Cardano’s <em>Ars magna</em>', text: 'Gerolamo Cardano publishes the formula for cubic equations and meets square roots of negative numbers, whose arithmetic he calls “as refined as it is useless”.' },
    { year: '1572', icon: '🧾', era: 0, sec: 3, title: 'Bombelli’s rules', text: 'Rafael Bombelli shows how to calculate with such roots, and uses them to find real solutions of cubics that Cardano’s formula expresses through them.' },
    { year: '1637', icon: '👻', era: 0, sec: 3, title: '“Imaginary”', text: 'René Descartes calls these numbers imaginary, a name meant dismissively that stuck.' },
    { year: '1748', icon: 'ℯ', era: 1, sec: 5, title: 'Euler’s formula', text: 'In his <em>Introductio</em>, Euler shows that e<sup>ix</sup> = cos x + i sin x, linking exponentials and trigonometry.' },
    { year: '1797', icon: '📐', era: 1, sec: 4, title: 'Wessel’s plane', text: 'The Norwegian–Danish surveyor Caspar Wessel presents complex numbers as directed line segments in a plane. His paper, published in Danish in 1799, went unnoticed for a century.' },
    { year: '1799', icon: '🎓', era: 1, sec: 8, title: 'The fundamental theorem of algebra', text: 'In his doctoral thesis, the 22-year-old Gauss proves that every polynomial equation has a root among the complex numbers.' },
    { year: '1806', icon: '🧭', era: 1, sec: 4, title: 'The Argand diagram', text: 'Jean-Robert Argand independently publishes the geometric picture; the complex plane is still often called the Argand diagram.' },
    { year: '1893', icon: '⚡', era: 2, sec: 7, title: 'Steinmetz’s phasors', text: 'Charles Proteus Steinmetz shows engineers how to analyse alternating-current circuits with complex numbers, turning differential equations into algebra.' },
    { year: '1926', icon: '⚛️', era: 2, sec: 6, title: 'Schrödinger’s equation', text: 'Erwin Schrödinger’s wave equation for quantum mechanics has i built into it: complex numbers become part of the description of nature itself.' }
  ];
  FIG['fig-cf8-timeline'] = function (figEl) {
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

  function cplane(svg, c, fs, o) {
    o.xt = o.xt || niceTicks(o.x0, o.x1, 6); o.yt = o.yt || niceTicks(o.y0, o.y1, 6);
    o.yt = o.yt.map(function (t) { return [t[0], t[0] === 0 ? '0' : t[1] + 'i']; });
    var ax = axes(svg, c, fs, o);
    el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.muted }, svg);
    el('line', { x1: ax.X(0), y1: o.T, x2: ax.X(0), y2: o.B, stroke: c.muted }, svg);
    return ax;
  }
  function square(o, W, H) { var h = o.B - o.T; if (o.R - o.L > 1.4 * h) { var mid = (o.L + o.R) / 2; o.L = mid - 0.7 * h; o.R = mid + 0.7 * h; } var w = o.R - o.L, span = Math.max((o.x1 - o.x0) / w, (o.y1 - o.y0) / h); var cx = (o.x0 + o.x1) / 2, cy = (o.y0 + o.y1) / 2; o.x0 = cx - span * w / 2; o.x1 = cx + span * w / 2; o.y0 = cy - span * h / 2; o.y1 = cy + span * h / 2; return o; }

  /* -----------------------------------------------------------------------
     Figure: multiplication as rotation and scaling
     ----------------------------------------------------------------------- */
  FIG['fig-cf8-mult'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r1 = 1.5, a1 = 30, r2 = 1.2, a2 = 60;
    var svgWrap = div('', container);
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('Multiply by i', row).addEventListener('click', function () { r2 = 1; a2 = 90; sync(); draw(); });
    btn('Square a number', row).addEventListener('click', function () { r2 = r1; a2 = a1; sync(); draw(); });
    btn('Conjugate pair', row).addEventListener('click', function () { r2 = r1; a2 = -a1; sync(); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf8-mu-r1', label: 'Size of z', min: 0.2, max: 2, step: 0.01, value: r1, unit: '', onChange: function (v) { r1 = v; draw(); } });
    FIG.slider(ctr, { id: 'cf8-mu-a1', label: 'Angle of z', min: -180, max: 180, step: 1, value: a1, unit: '', onChange: function (v) { a1 = v; draw(); } });
    FIG.slider(ctr, { id: 'cf8-mu-r2', label: 'Size of w', min: 0.2, max: 2, step: 0.01, value: r2, unit: '', onChange: function (v) { r2 = v; draw(); } });
    FIG.slider(ctr, { id: 'cf8-mu-a2', label: 'Angle of w', min: -180, max: 180, step: 1, value: a2, unit: '', onChange: function (v) { a2 = v; draw(); } });
    var out = readout(container);
    function sync() { setR(container, 'cf8-mu-r2', r2); setR(container, 'cf8-mu-a2', a2); }
    function cs(r, a) { return [r * Math.cos(rad(a)), r * Math.sin(rad(a))]; }
    function fmtc(z) { return z[0].toFixed(2) + (z[1] < 0 ? ' − ' : ' + ') + Math.abs(z[1]).toFixed(2) + 'i'; }
    function draw() {
      setVal(container, 'cf8-mu-r1', r1.toFixed(2)); setVal(container, 'cf8-mu-a1', a1 + '°'); setVal(container, 'cf8-mu-r2', r2.toFixed(2)); setVal(container, 'cf8-mu-a2', a2 + '°');
      var z = cs(r1, a1), w = cs(r2, a2), p = [z[0] * w[0] - z[1] * w[1], z[0] * w[1] + z[1] * w[0]], s = [z[0] + w[0], z[1] + w[1]];
      var c = C(), A = newSVG(svgWrap, container, 320, 'The complex plane with two numbers z and w, their sum and their product'), W = A.W, svg = A.svg, fs = A.fs;
      var o = square({ L: 44, R: W - 14, T: 14, B: 290, x0: -4.2, x1: 4.2, y0: -4.2, y1: 4.2 });
      var ax = cplane(svg, c, fs, o);
      el('circle', { cx: ax.X(0), cy: ax.Y(0), r: ax.X(1) - ax.X(0), fill: 'none', stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      el('line', { x1: ax.X(z[0]), y1: ax.Y(z[1]), x2: ax.X(s[0]), y2: ax.Y(s[1]), stroke: c.faint, 'stroke-dasharray': '4 3' }, svg);
      el('line', { x1: ax.X(w[0]), y1: ax.Y(w[1]), x2: ax.X(s[0]), y2: ax.Y(s[1]), stroke: c.faint, 'stroke-dasharray': '4 3' }, svg);
      [[s, c.muted, 'z + w', 1.4], [z, BLUE, 'z', 2.4], [w, GREEN, 'w', 2.4], [p, RED, 'zw', 2.8]].forEach(function (q) {
        arrow(svg, ax.X(0), ax.Y(0), ax.X(q[0][0]), ax.Y(q[0][1]), q[1], q[3], 8);
        txt(svg, ax.X(q[0][0]) + 8 * Math.sign(q[0][0] || 1), ax.Y(q[0][1]) - 6, q[2], { anchor: q[0][0] >= 0 ? 'start' : 'end', size: fs(11), fill: q[1], weight: 600 });
      });
      var ra = Math.min(r1, r2, 1) * 0.5 * (ax.X(1) - ax.X(0));
      function arc(a0, a, col) { var p0 = [ax.X(0) + ra * Math.cos(rad(a0)), ax.Y(0) - ra * Math.sin(rad(a0))], p1 = [ax.X(0) + ra * Math.cos(rad(a0 + a)), ax.Y(0) - ra * Math.sin(rad(a0 + a))]; el('path', { d: 'M' + p0 + ' A' + ra + ',' + ra + ' 0 0,' + (a > 0 ? 0 : 1) + ' ' + p1, fill: 'none', stroke: col, 'stroke-width': 2 }, svg); }
      arc(0, a1, BLUE); var ra0 = ra; ra = ra0 * 1.35; arc(a1, a2, GREEN); ra = ra0;
      var ap = ((a1 + a2 + 540) % 360) - 180;
      out.innerHTML = 'z = <span style="color:' + BLUE + '">' + fmtc(z) + '</span>, w = <span style="color:' + GREEN + '">' + fmtc(w) + '</span>. ' +
        'Sum z + w = ' + fmtc(s) + ' (add like arrows). Product zw = <strong style="color:' + RED + '">' + fmtc(p) + '</strong>: size ' + r1.toFixed(2) + ' × ' + r2.toFixed(2) + ' = <strong>' + (r1 * r2).toFixed(3) + '</strong>, angle ' + a1 + '° + ' + a2 + '° = <strong>' + ap + '°</strong>.' +
        NOTE + 'Multiplying by w scales by |w| and rotates by the angle of w. Multiplying by i is a quarter-turn, so i × i = −1 is a half-turn. The dashed circle has radius 1.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Euler's formula by compounding
     ----------------------------------------------------------------------- */
  FIG['fig-cf8-euler'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var th = Math.PI, n = 4;
    var svgWrap = div('', container);
    var row = div('', container); row.style.cssText = ROW_CSS;
    [['θ = π/2', Math.PI / 2], ['θ = π', Math.PI], ['θ = 2π', 2 * Math.PI]].forEach(function (p) { btn(p[0], row).addEventListener('click', function () { th = p[1]; setR(container, 'cf8-eu-t', th); draw(); }); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf8-eu-t', label: 'Angle θ', min: 0, max: 6.6, step: 0.01, value: th, unit: '', onChange: function (v) { th = v; draw(); } });
    FIG.slider(ctr, { id: 'cf8-eu-n', label: 'Number of steps n', min: 1, max: 100, step: 1, value: n, unit: '', onChange: function (v) { n = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'cf8-eu-t', 'θ = ' + th.toFixed(2)); setVal(container, 'cf8-eu-n', 'n = ' + n);
      var c = C(), A = newSVG(svgWrap, container, 310, 'Repeated multiplication by 1 + iθ/n spirals towards a point on the unit circle'), W = A.W, svg = A.svg, fs = A.fs;
      var o = square({ L: 44, R: W - 14, T: 14, B: 284, x0: -2.4, x1: 2.4, y0: -1.9, y1: 1.9 });
      var ax = cplane(svg, c, fs, o);
      el('circle', { cx: ax.X(0), cy: ax.Y(0), r: ax.X(1) - ax.X(0), fill: 'none', stroke: c.muted, 'stroke-width': 1.4 }, svg);
      var z = [1, 0], P = [[1, 0]], st = th / n;
      for (var k = 0; k < n; k++) { z = [z[0] - st * z[1], z[1] + st * z[0]]; P.push(z.slice()); }
      var g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      P.forEach(function (p, i) { if (i < P.length - 1 && n <= 40) el('line', { x1: ax.X(0), y1: ax.Y(0), x2: ax.X(p[0]), y2: ax.Y(p[1]), stroke: c.faint, 'stroke-width': 0.8 }, g); });
      poly(g, P, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2, fill: 'none' });
      if (n <= 40) P.forEach(function (p) { el('circle', { cx: ax.X(p[0]), cy: ax.Y(p[1]), r: 2.5, fill: BLUE }, g); });
      var e = [Math.cos(th), Math.sin(th)];
      el('circle', { cx: ax.X(e[0]), cy: ax.Y(e[1]), r: 6, fill: 'none', stroke: RED, 'stroke-width': 2.5 }, svg);
      el('circle', { cx: ax.X(z[0]), cy: ax.Y(z[1]), r: 4.5, fill: BLUE }, g);
      var err = Math.hypot(z[0] - e[0], z[1] - e[1]);
      out.innerHTML = '(1 + iθ/n)<sup>n</sup> with n = ' + n + ': <strong>' + z[0].toFixed(4) + (z[1] < 0 ? ' − ' : ' + ') + Math.abs(z[1]).toFixed(4) + 'i</strong>. Each step multiplies by 1 + iθ/n: a tiny rotation by about θ/n, with a tiny stretch. ' +
        'The limit is e<sup>iθ</sup> = cos θ + i sin θ = <strong style="color:' + RED + '">' + e[0].toFixed(4) + (e[1] < 0 ? ' − ' : ' + ') + Math.abs(e[1]).toFixed(4) + 'i</strong> (red circle); distance ' + err.toFixed(4) + '. ' +
        (Math.abs(th - Math.PI) < 0.01 ? '<strong>At θ = π the limit is −1: e<sup>iπ</sup> + 1 = 0.</strong>' : '') +
        NOTE + 'This is compound interest with an imaginary rate: growth at right angles to the current value is rotation, so e<sup>iθ</sup> walks round the unit circle.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: phasors — adding waves as rotating arrows
     ----------------------------------------------------------------------- */
  FIG['fig-cf8-phasor'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var A2 = 0.8, ph2 = 90, t = 0.3;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf8-ph-a', label: 'Amplitude of wave 2', min: 0, max: 1.5, step: 0.01, value: A2, unit: '', onChange: function (v) { A2 = v; draw(); } });
    FIG.slider(ctr, { id: 'cf8-ph-p', label: 'Phase of wave 2', min: -180, max: 180, step: 1, value: ph2, unit: '', onChange: function (v) { ph2 = v; draw(); } });
    FIG.slider(ctr, { id: 'cf8-ph-t', label: 'Time (fraction of a cycle)', min: 0, max: 2, step: 0.005, value: t, unit: '', onChange: function (v) { t = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'cf8-ph-a', A2.toFixed(2)); setVal(container, 'cf8-ph-p', ph2 + '°'); setVal(container, 'cf8-ph-t', t.toFixed(3));
      var p2 = rad(ph2), S = [1 + A2 * Math.cos(p2), A2 * Math.sin(p2)], As = Math.hypot(S[0], S[1]), ps = Math.atan2(S[1], S[0]);
      var c = C(), A = newSVG(svgWrap, container, 290, 'Left: two rotating arrows and their sum. Right: their horizontal projections as waves'), W = A.W, svg = A.svg, fs = A.fs;
      var narrow = W < 560, R = narrow ? 52 : 90, cx = narrow ? W / 2 : 20 + R * 1.35 + 10, cy = narrow ? 70 : 145;
      var o = narrow ? { L: 40, R: W - 14, T: 150, B: 270 } : { L: cx + R * 1.35 + 50, R: W - 14, T: 20, B: 260 };
      var wt = 2 * Math.PI * t;
      function rot(v, a) { return [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)]; }
      var v1 = rot([1, 0], wt), v2 = rot([A2 * Math.cos(p2), A2 * Math.sin(p2)], wt), vs = [v1[0] + v2[0], v1[1] + v2[1]];
      el('circle', { cx: cx, cy: cy, r: R, fill: 'none', stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      el('line', { x1: cx - R * 1.3, y1: cy, x2: cx + R * 1.3, y2: cy, stroke: c.muted }, svg);
      el('line', { x1: cx, y1: cy - R * 1.3, x2: cx, y2: cy + R * 1.3, stroke: c.muted }, svg);
      var k = R / 1.0 / Math.max(1.3, As) * 1.0;
      function P(v) { return [cx + v[0] * k, cy - v[1] * k]; }
      var a = P(v1), b = P(vs);
      arrow(svg, cx, cy, a[0], a[1], BLUE, 2.4, 7);
      arrow(svg, a[0], a[1], b[0], b[1], GREEN, 2.4, 7);
      arrow(svg, cx, cy, b[0], b[1], RED, 2.8, 8);
      el('line', { x1: b[0], y1: b[1], x2: b[0], y2: cy, stroke: RED, 'stroke-dasharray': '2 2' }, svg);
      o.x0 = 0; o.x1 = 2; o.y0 = -2.6; o.y1 = 2.6; o.xl = 'time (cycles)'; o.yl = 'signal';
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (s) { return Math.cos(2 * Math.PI * s); }, { stroke: BLUE, 'stroke-width': 1.6 });
      fplot(svg, ax, o, function (s) { return A2 * Math.cos(2 * Math.PI * s + p2); }, { stroke: GREEN, 'stroke-width': 1.6 });
      fplot(svg, ax, o, function (s) { return As * Math.cos(2 * Math.PI * s + ps); }, { stroke: RED, 'stroke-width': 2.6 });
      el('line', { x1: ax.X(t), y1: o.T, x2: ax.X(t), y2: o.B, stroke: c.muted, 'stroke-dasharray': '3 3' }, svg);
      el('circle', { cx: ax.X(t), cy: ax.Y(vs[0]), r: 4.5, fill: RED }, svg);
      out.innerHTML = 'Wave 1: cos ωt, the phasor 1 (blue). Wave 2: ' + A2.toFixed(2) + ' cos(ωt ' + (ph2 < 0 ? '− ' : '+ ') + Math.abs(ph2) + '°), the phasor ' + A2.toFixed(2) + 'e<sup>i' + ph2 + '°</sup> (green). ' +
        'Adding the arrows tip to tail gives the sum (red): amplitude <strong>' + As.toFixed(3) + '</strong>, phase <strong>' + (ps * 180 / Math.PI).toFixed(1) + '°</strong>. ' +
        (As < 0.05 ? '<strong>The waves cancel completely.</strong>' : Math.abs(ph2) < 2 ? 'In phase: the amplitudes simply add.' : Math.abs(Math.abs(ph2) - 180) < 2 ? 'Out of phase: they subtract.' : '') +
        NOTE + 'All the arrows rotate together at the same rate, so the sum keeps its shape: adding waves of one frequency is just adding complex numbers. The real signal is the horizontal shadow of each arrow.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: roots of complex numbers
     ----------------------------------------------------------------------- */
  FIG['fig-cf8-roots'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 5, R = 1, A0 = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf8-ro-n', label: 'Which root: n', min: 2, max: 12, step: 1, value: n, unit: '', onChange: function (v) { n = v; draw(); } });
    FIG.slider(ctr, { id: 'cf8-ro-r', label: 'Size of w', min: 0.2, max: 3, step: 0.01, value: R, unit: '', onChange: function (v) { R = v; draw(); } });
    FIG.slider(ctr, { id: 'cf8-ro-a', label: 'Angle of w', min: -180, max: 180, step: 1, value: A0, unit: '', onChange: function (v) { A0 = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'cf8-ro-n', 'n = ' + n); setVal(container, 'cf8-ro-r', R.toFixed(2)); setVal(container, 'cf8-ro-a', A0 + '°');
      var c = C(), A = newSVG(svgWrap, container, 300, 'The n solutions of z to the n equals w, forming a regular polygon'), W = A.W, svg = A.svg, fs = A.fs;
      var o = square({ L: 44, R: W - 14, T: 14, B: 274, x0: -3.2, x1: 3.2, y0: -3.2, y1: 3.2 });
      var ax = cplane(svg, c, fs, o), r = Math.pow(R, 1 / n), pts = [];
      el('circle', { cx: ax.X(0), cy: ax.Y(0), r: ax.X(r) - ax.X(0), fill: 'none', stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      for (var k = 0; k < n; k++) { var a = (rad(A0) + 2 * Math.PI * k) / n; pts.push([r * Math.cos(a), r * Math.sin(a)]); }
      el('polygon', { points: pts.map(function (p) { return ax.X(p[0]) + ',' + ax.Y(p[1]); }).join(' '), fill: BLUE, 'fill-opacity': 0.1, stroke: BLUE, 'stroke-width': 1.4 }, svg);
      pts.forEach(function (p, k) { el('circle', { cx: ax.X(p[0]), cy: ax.Y(p[1]), r: 5, fill: k === 0 ? GREEN : BLUE }, svg); });
      var w = [R * Math.cos(rad(A0)), R * Math.sin(rad(A0))];
      arrow(svg, ax.X(0), ax.Y(0), ax.X(w[0]), ax.Y(w[1]), RED, 2.4, 8);
      txt(svg, ax.X(w[0]) + 6, ax.Y(w[1]) - 6, 'w', { anchor: 'start', size: fs(12), fill: RED, weight: 600 });
      out.innerHTML = 'The equation z<sup>' + n + '</sup> = w has exactly <strong>' + n + ' solutions</strong>, all of size |w|<sup>1/' + n + '</sup> = ' + r.toFixed(3) + ', spaced ' + (360 / n).toFixed(1) + '° apart at the corners of a regular ' + n + '-gon. ' +
        'Raising any of them to the power ' + n + ' multiplies its angle by ' + n + ', landing on w’s angle (the green root has angle ' + (A0 / n).toFixed(1) + '°). ' +
        (R === 1 && A0 === 0 ? 'With w = 1 these are the ' + n + 'th <strong>roots of unity</strong>, the basis of the fast Fourier transform in Part 10.' : '') +
        NOTE + 'The fundamental theorem of algebra: every polynomial of degree n has exactly n complex roots, counted with multiplicity.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-cf8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'What is i²?', options: ['1', '−1', 'i', '0'], answer: 1, explanation: 'By definition; geometrically, two quarter-turns make a half-turn.' },
      { question: '(2 + 3i)(1 − i) equals…', options: ['2 − 3i', '5 + i', '−1 + i', '2 + 3i'], answer: 1, explanation: '2 − 2i + 3i − 3i² = 2 + i + 3 = 5 + i.' },
      { question: 'Multiplying a complex number by i…', options: ['Doubles it', 'Rotates it by 90°', 'Reflects it in the real axis', 'Leaves it unchanged'], answer: 1, explanation: 'i has size 1 and angle 90°.' },
      { question: 'When two complex numbers are multiplied, their angles…', options: ['Multiply', 'Add', 'Subtract', 'Stay the same'], answer: 1, explanation: 'And their sizes multiply.' },
      { question: 'Euler’s formula says e^(iθ) equals…', options: ['cos θ + i sin θ', 'sin θ + i cos θ', 'e^θ i', '1 + iθ'], answer: 0, explanation: 'A point on the unit circle at angle θ.' },
      { question: 'e^(iπ) equals…', options: ['1', '−1', 'i', '0'], answer: 1, explanation: 'Euler’s identity: e^(iπ) + 1 = 0.' },
      { question: 'A phasor represents…', options: ['A random signal', 'A sinusoid’s amplitude and phase as a complex number', 'A power', 'A frequency only'], answer: 1, explanation: 'The real signal is the real part of the rotating phasor.' },
      { question: 'The impedance of a capacitor C at angular frequency ω is…', options: ['ωC', '1/(iωC)', 'iωC', 'C'], answer: 1, explanation: 'Its current leads the voltage by 90°.' },
      { question: 'How many complex solutions does z⁵ = 1 have?', options: ['1', '2', '5', 'Infinitely many'], answer: 2, explanation: 'The fifth roots of unity, a regular pentagon.' },
      { question: 'Who first published the geometric picture of complex numbers, in 1799?', options: ['Gauss', 'Caspar Wessel', 'Euler', 'Cardano'], answer: 1, explanation: 'His Danish paper went unnoticed until 1897.' }
    ]);
  };
})();
