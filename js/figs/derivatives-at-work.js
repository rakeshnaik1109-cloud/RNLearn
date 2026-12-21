/* ==========================================================================
   RNLearn — The Language of Change | Derivatives at Work, Part 3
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
  var SER_PART = 3;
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
    { name: 'Before calculus', color: '#d97706' },
    { name: 'Calculus put to work', color: '#dc2626' },
    { name: 'Rigour and surprises', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1615', icon: '🍷', era: 0, sec: 3, title: 'Kepler’s wine barrels', text: 'Johannes Kepler studies the best shape for a wine barrel and notices that near the best shape, small changes make almost no difference to the volume: the key idea behind setting a derivative to zero.' },
    { year: 'c. 1636', icon: '📏', era: 0, sec: 3, title: 'Fermat’s maxima and minima', text: 'Pierre de Fermat circulates a method for finding greatest and least values by comparing a quantity at x and at a nearby x + e.' },
    { year: '1662', icon: '💡', era: 0, sec: 4, title: 'Least time', text: 'Fermat shows that light’s path between two media takes the least possible time, and derives the law of refraction from this principle of optimisation.' },
    { year: '1669', icon: '🎯', era: 1, sec: 6, title: 'Newton’s method', text: 'In <em>De analysi</em>, circulated in manuscript, Newton solves x³ − 2x − 5 = 0 by repeatedly correcting an estimate. It was not printed until 1711.' },
    { year: '1690', icon: '🔁', era: 1, sec: 6, title: 'Raphson’s version', text: 'Joseph Raphson publishes a simpler iterative form of the method, which is why it is now called the Newton–Raphson method.' },
    { year: '1696', icon: '📘', era: 1, sec: 8, title: 'L’Hôpital’s rule', text: 'L’Hôpital’s textbook includes a rule, due to Johann Bernoulli, for limits of the form 0/0 using derivatives.' },
    { year: '1715', icon: '∑', era: 1, sec: 7, title: 'Taylor’s series', text: 'Brook Taylor publishes the general series that rebuilds a function from its derivatives at one point.' },
    { year: '1742', icon: '📗', era: 1, sec: 7, title: 'Maclaurin’s <em>Fluxions</em>', text: 'Colin Maclaurin’s treatise uses series about zero so widely that they are now called Maclaurin series.' },
    { year: '1797', icon: '⚖️', era: 2, sec: 8, title: 'The mean value theorem', text: 'Lagrange states the mean value theorem and uses it to bound the error of a Taylor polynomial.' },
    { year: '1879', icon: '❄️', era: 2, sec: 6, title: 'Cayley’s puzzle', text: 'Arthur Cayley asks which root Newton’s method finds from each starting point in the complex plane. For cubics the answer turned out to be a fractal.' }
  ];
  FIG['fig-cf3-timeline'] = function (figEl) {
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
     Figure: the biggest box
     ----------------------------------------------------------------------- */
  FIG['fig-cf3-box'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Lx = 30, Ly = 20, x = 2;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf3-bo-x', label: 'Size of the corner squares', min: 0.2, max: 9.8, step: 0.05, value: x, unit: '', onChange: function (v) { x = v; draw(); } });
    FIG.slider(ctr, { id: 'cf3-bo-l', label: 'Sheet length (width 20 cm)', min: 20, max: 60, step: 1, value: Lx, unit: '', onChange: function (v) { Lx = v; draw(); } });
    var out = readout(container);
    function V(t) { return t * (Lx - 2 * t) * (Ly - 2 * t); }
    function dV(t) { return 12 * t * t - 4 * (Lx + Ly) * t + Lx * Ly; }
    function draw() {
      setVal(container, 'cf3-bo-x', x.toFixed(2) + ' cm'); setVal(container, 'cf3-bo-l', Lx + ' cm');
      var xb = ((Lx + Ly) - Math.sqrt((Lx + Ly) * (Lx + Ly) - 3 * Lx * Ly)) / 6, Vb = V(xb);
      var c = C(), A = newSVG(svgWrap, container, 300, 'A sheet with corners cut out, and a graph of the box volume against the corner size'), W = A.W, svg = A.svg, fs = A.fs;
      var narrow = W < 560, pw = narrow ? W : W * 0.38;
      // net of the sheet
      var s = Math.min((pw - 30) / Lx, (narrow ? 110 : 230) / Ly), ox = narrow ? (W - Lx * s) / 2 : 15, oy = 20;
      el('rect', { x: ox, y: oy, width: Lx * s, height: Ly * s, fill: c.raised, stroke: c.muted }, svg);
      [[0, 0], [Lx - x, 0], [0, Ly - x], [Lx - x, Ly - x]].forEach(function (p) { el('rect', { x: ox + p[0] * s, y: oy + p[1] * s, width: x * s, height: x * s, fill: RED, 'fill-opacity': 0.25, stroke: RED, 'stroke-dasharray': '3 2' }, svg); });
      el('rect', { x: ox + x * s, y: oy + x * s, width: (Lx - 2 * x) * s, height: (Ly - 2 * x) * s, fill: BLUE, 'fill-opacity': 0.15, stroke: BLUE }, svg);
      txt(svg, ox + Lx * s / 2, oy + Ly * s / 2 + 4, 'base', { size: fs(10), fill: BLUE });
      txt(svg, ox + Lx * s / 2, oy + Ly * s + 14, Lx + ' × ' + Ly + ' cm sheet; fold up the sides', { size: fs(9), fill: c.muted });
      var o = narrow ? { L: 50, R: W - 14, T: oy + Ly * s + 34, B: 270 } : { L: pw + 50, R: W - 14, T: 16, B: 260 };
      var vmax = Vb * 1.25;
      o.x0 = 0; o.x1 = Ly / 2; o.y0 = 0; o.y1 = vmax; o.xl = 'corner size x, cm'; o.yl = 'volume, cm³';
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, V, { stroke: c.ink, 'stroke-width': 2.2 });
      var m = dV(x), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), w = 1.6;
      el('line', { x1: ax.X(x - w), y1: ax.Y(V(x) - m * w), x2: ax.X(x + w), y2: ax.Y(V(x) + m * w), stroke: RED, 'stroke-width': 2 }, g);
      el('line', { x1: ax.X(xb), y1: ax.Y(0), x2: ax.X(xb), y2: ax.Y(Vb), stroke: GREEN, 'stroke-dasharray': '4 3' }, g);
      el('circle', { cx: ax.X(x), cy: ax.Y(V(x)), r: 5, fill: RED }, g);
      out.innerHTML = 'Corner x = ' + x.toFixed(2) + ' cm gives a box ' + (Lx - 2 * x).toFixed(1) + ' × ' + (Ly - 2 * x).toFixed(1) + ' × ' + x.toFixed(2) + ' cm, volume <strong>' + Math.round(V(x)) + ' cm³</strong>; the slope dV/dx is <strong>' + m.toFixed(0) + ' cm³ per cm</strong>. ' +
        (Math.abs(x - xb) < 0.08 ? '<strong>You are at the top: the tangent is flat.</strong> ' : m > 0 ? 'The slope is positive: bigger corners still help. ' : 'The slope is negative: the corners are too big. ') +
        'Setting dV/dx = 0 gives the best corner, x = <strong>' + xb.toFixed(2) + ' cm</strong> and V = <strong>' + Math.round(Vb) + ' cm³</strong> (green line).' +
        NOTE + 'V(x) = x(L − 2x)(20 − 2x). Near the top, small errors in x barely change V, as Kepler noticed with wine barrels.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: linear approximation
     ----------------------------------------------------------------------- */
  FIG['fig-cf3-linear'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var F = [
      { name: '√x near 4', f: Math.sqrt, d: function (x) { return 0.5 / Math.sqrt(x); }, a: 4, x0: 0, x1: 9, y0: -0.3, y1: 3.4, lab: '√(4 + h) ≈ 2 + h/4' },
      { name: 'sin x near 0', f: Math.sin, d: Math.cos, a: 0, x0: -2.5, x1: 2.5, y0: -1.5, y1: 1.5, lab: 'sin h ≈ h' },
      { name: 'eˣ near 0', f: Math.exp, d: Math.exp, a: 0, x0: -2, x1: 2, y0: -0.5, y1: 6, lab: 'eʰ ≈ 1 + h' },
      { name: 'ln x near 1', f: Math.log, d: function (x) { return 1 / x; }, a: 1, x0: 0.05, x1: 3.5, y0: -2, y1: 1.6, lab: 'ln(1 + h) ≈ h' }
    ];
    var fi = 0, h = 1;
    var svgWrap = div('', container);
    var act = buttons(container, F.map(function (q) { return q.name; }), function (i) { fi = i; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf3-li-h', label: 'Step h away from the point', min: -1, max: 1.5, step: 0.01, value: h, unit: '', onChange: function (v) { h = v; draw(); } });
    var out = readout(container);
    function draw() {
      act(fi);
      setVal(container, 'cf3-li-h', 'h = ' + h.toFixed(2));
      var q = F[fi], a = q.a, fa = q.f(a), m = q.d(a), xh = a + h, ex = q.f(xh), ap = fa + m * h, err = ex - ap;
      var c = C(), A = newSVG(svgWrap, container, 280, 'A curve and its tangent line used as an approximation'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 44, R: W - 14, T: 14, B: 240, x0: q.x0, x1: q.x1, y0: q.y0, y1: q.y1, xl: 'x', yl: 'y' };
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, q.f, { stroke: c.ink, 'stroke-width': 2.2 });
      fplot(svg, ax, o, function (x) { return fa + m * (x - a); }, { stroke: GREEN, 'stroke-width': 1.8 });
      var g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      if (isFinite(ex)) {
        el('line', { x1: ax.X(xh), y1: ax.Y(ex), x2: ax.X(xh), y2: ax.Y(ap), stroke: RED, 'stroke-width': 3 }, g);
        el('circle', { cx: ax.X(xh), cy: ax.Y(ex), r: 4, fill: c.ink }, g);
        el('circle', { cx: ax.X(xh), cy: ax.Y(ap), r: 4, fill: GREEN }, g);
      }
      el('circle', { cx: ax.X(a), cy: ax.Y(fa), r: 5, fill: BLUE }, g);
      legend(svg, [[c.ink, 'function'], [GREEN, 'tangent line'], [RED, 'error']], o.L + 10, o.T + 12, fs, c);
      var rows = [1, 0.5, 0.25, 0.1, 0.01].map(function (k) { var e = q.f(a + k) - (fa + m * k); return '<tr><td style="padding:0 0.8rem 0 0;">h = ' + k + '</td><td style="padding:0 0.8rem 0 0;">error ' + e.toExponential(2) + '</td><td>error ÷ h² = ' + (e / k / k).toFixed(3) + '</td></tr>'; }).join('');
      out.innerHTML = (isFinite(ex) ? 'True value ' + ex.toFixed(5) + ', tangent-line estimate ' + ap.toFixed(5) + ', error <strong>' + err.toExponential(2) + '</strong>. ' : 'Outside the domain of the function. ') +
        'The approximation: <strong>' + q.lab + '</strong>. Halving h roughly quarters the error:' +
        '<table style="margin-top:0.4rem;font-variant-numeric:tabular-nums;font-size:0.86rem;">' + rows + '</table>' +
        NOTE + 'f(a + h) ≈ f(a) + f′(a) h. The error shrinks like h², and error ÷ h² approaches f″(a)/2.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Newton's method
     ----------------------------------------------------------------------- */
  FIG['fig-cf3-newton'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var F = [
      { name: 'x² − 2 = 0', f: function (x) { return x * x - 2; }, d: function (x) { return 2 * x; }, x0: -0.5, x1: 3.5, y0: -3, y1: 8, s: 3, root: Math.SQRT2, rl: '√2' },
      { name: 'cos x = x', f: function (x) { return Math.cos(x) - x; }, d: function (x) { return -Math.sin(x) - 1; }, x0: -1, x1: 3, y0: -3.5, y1: 1.5, s: 2.5, root: 0.7390851332151607, rl: 'the Dottie number' },
      { name: 'Newton’s x³ − 2x − 5', f: function (x) { return x * x * x - 2 * x - 5; }, d: function (x) { return 3 * x * x - 2; }, x0: 0, x1: 4, y0: -10, y1: 30, s: 3.5, root: 2.0945514815423265, rl: 'Newton’s root' },
      { name: 'A trap: x³ − 2x + 2', f: function (x) { return x * x * x - 2 * x + 2; }, d: function (x) { return 3 * x * x - 2; }, x0: -2.5, x1: 2, y0: -4, y1: 6, s: 0, root: -1.7692923542386314, rl: 'the root' }
    ];
    var fi = 0, x0 = F[0].s, n = 0;
    var svgWrap = div('', container);
    var act = buttons(container, F.map(function (q) { return q.name; }), function (i) { fi = i; x0 = F[i].s; n = 0; setR(container, 'cf3-ne-s', x0); draw(); });
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('Next step', row).addEventListener('click', function () { if (n < 8) n++; draw(); });
    btn('Start again', row).addEventListener('click', function () { n = 0; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf3-ne-s', label: 'Starting guess', min: -2.5, max: 4, step: 0.01, value: x0, unit: '', onChange: function (v) { x0 = v; n = 0; draw(); } });
    var out = readout(container);
    function draw() {
      act(fi);
      setVal(container, 'cf3-ne-s', 'x₀ = ' + x0.toFixed(2));
      var q = F[fi], xs = [x0];
      for (var k = 0; k < 8; k++) { var xk = xs[k], dk = q.d(xk); xs.push(Math.abs(dk) < 1e-12 ? NaN : xk - q.f(xk) / dk); }
      var c = C(), A = newSVG(svgWrap, container, 280, 'Newton’s method: tangent lines lead from a guess towards a root'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 44, R: W - 14, T: 14, B: 240, x0: q.x0, x1: q.x1, y0: q.y0, y1: q.y1, xl: 'x', yl: 'f(x)' };
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, q.f, { stroke: c.ink, 'stroke-width': 2.2 });
      var g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      for (k = 0; k < n && isFinite(xs[k + 1]); k++) {
        var a = xs[k], b = xs[k + 1], col = k === n - 1 ? RED : c.faint;
        el('line', { x1: ax.X(a), y1: ax.Y(0), x2: ax.X(a), y2: ax.Y(q.f(a)), stroke: col, 'stroke-dasharray': '3 3' }, g);
        el('line', { x1: ax.X(a), y1: ax.Y(q.f(a)), x2: ax.X(b), y2: ax.Y(0), stroke: col, 'stroke-width': 1.8 }, g);
        el('circle', { cx: ax.X(a), cy: ax.Y(q.f(a)), r: 3.5, fill: col }, g);
      }
      el('circle', { cx: ax.X(xs[0]), cy: ax.Y(0), r: 5, fill: BLUE }, g);
      if (n > 0 && isFinite(xs[n])) el('circle', { cx: ax.X(xs[n]), cy: ax.Y(0), r: 5, fill: RED }, g);
      var rows = '';
      for (k = 0; k <= n; k++) {
        var v = xs[k], e = Math.abs(v - q.root), dig = !isFinite(v) ? '—' : e === 0 ? '16+' : String(Math.max(0, Math.floor(-Math.log10(e))));
        rows += '<tr><td style="padding:0 0.8rem 0 0;">x' + String.fromCharCode(8320 + k) + '</td><td style="padding:0 0.8rem 0 0;">' + (isFinite(v) ? v.toFixed(15) : 'tangent is flat') + '</td><td>' + dig + ' correct decimals</td></tr>';
      }
      var cyc = fi === 3 && n >= 2 && Math.abs(xs[n] - xs[n - 2]) < 1e-3 && Math.abs(xs[n] - q.root) > 0.1;
      out.innerHTML = (n === 0 ? 'Press <strong>Next step</strong>. Each step slides down the tangent to where it crosses zero: x<sub>new</sub> = x − f(x)/f′(x).' : 'After ' + n + ' step' + (n > 1 ? 's' : '') + '. ' + (cyc ? '<strong>Trapped:</strong> from x₀ = 0 the guesses bounce between 0 and 1 for ever, never reaching the root near −1.77. Try another start.' : 'Near the root, the number of correct decimals roughly doubles at each step.')) +
        '<table style="margin-top:0.4rem;font-variant-numeric:tabular-nums;font-size:0.84rem;">' + rows + '</table>' +
        NOTE + 'The target is ' + q.rl + ' = ' + q.root.toFixed(10) + '…</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Taylor polynomials
     ----------------------------------------------------------------------- */
  FIG['fig-cf3-taylor'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    function fact(k) { var r = 1; for (var i = 2; i <= k; i++) r *= i; return r; }
    var F = [
      { name: 'sin x', f: Math.sin, c: function (k) { return k % 2 === 0 ? 0 : (k % 4 === 1 ? 1 : -1) / fact(k); }, x0: -10, x1: 10, y0: -2.5, y1: 2.5, R: Infinity, s: 'x − x³/3! + x⁵/5! − …' },
      { name: 'eˣ', f: Math.exp, c: function (k) { return 1 / fact(k); }, x0: -4, x1: 4, y0: -3, y1: 30, R: Infinity, s: '1 + x + x²/2! + x³/3! + …' },
      { name: 'ln(1 + x)', f: function (x) { return Math.log(1 + x); }, c: function (k) { return k === 0 ? 0 : (k % 2 ? 1 : -1) / k; }, x0: -1.5, x1: 3, y0: -3, y1: 2.5, R: 1, s: 'x − x²/2 + x³/3 − …' },
      { name: '1/(1 + x²)', f: function (x) { return 1 / (1 + x * x); }, c: function (k) { return k % 2 ? 0 : (k % 4 === 0 ? 1 : -1); }, x0: -2.5, x1: 2.5, y0: -1, y1: 2, R: 1, s: '1 − x² + x⁴ − x⁶ + …' }
    ];
    var fi = 0, N = 3;
    var svgWrap = div('', container);
    var act = buttons(container, F.map(function (q) { return q.name; }), function (i) { fi = i; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf3-ta-n', label: 'Degree of the polynomial', min: 0, max: 25, step: 1, value: N, unit: '', onChange: function (v) { N = v; draw(); } });
    var out = readout(container);
    function draw() {
      act(fi);
      setVal(container, 'cf3-ta-n', 'n = ' + N);
      var q = F[fi], cs = []; for (var k = 0; k <= N; k++) cs.push(q.c(k));
      function P(x) { var s = 0, p = 1; for (var k = 0; k <= N; k++) { s += cs[k] * p; p *= x; } return s; }
      var c = C(), A = newSVG(svgWrap, container, 280, 'A function and its Taylor polynomial of chosen degree'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 44, R: W - 14, T: 14, B: 240, x0: q.x0, x1: q.x1, y0: q.y0, y1: q.y1, xl: 'x', yl: 'y' };
      var ax = plotAxes(svg, c, fs, o);
      if (isFinite(q.R)) { el('rect', { x: ax.X(Math.max(-q.R, o.x0)), y: o.T, width: ax.X(q.R) - ax.X(Math.max(-q.R, o.x0)), height: o.B - o.T, fill: GREEN, 'fill-opacity': 0.08 }, svg); }
      fplot(svg, ax, o, q.f, { stroke: c.ink, 'stroke-width': 2.6 }, 600);
      fplot(svg, ax, o, P, { stroke: RED, 'stroke-width': 2 }, 600);
      legend(svg, [[c.ink, q.name], [RED, 'Taylor polynomial, degree ' + N]], o.L + 10, o.T + 12, fs, c);
      // range where polynomial agrees within 0.01
      var lo = 0, hi = 0, st = (o.x1 - o.x0) / 2000;
      while (lo - st > o.x0 && Math.abs(P(lo - st) - q.f(lo - st)) < 0.01) lo -= st;
      while (hi + st < o.x1 && Math.abs(P(hi + st) - q.f(hi + st)) < 0.01) hi += st;
      out.innerHTML = 'Series: <strong>' + q.s + '</strong>. With degree ' + N + ', the polynomial matches the function to within 0.01 for x from <strong>' + lo.toFixed(2) + '</strong> to <strong>' + hi.toFixed(2) + '</strong>. ' +
        (isFinite(q.R) ? 'Here adding terms helps only inside the green band, |x| &lt; 1: outside it the series diverges, however many terms you take.' + (fi === 3 ? ' Oddly, 1/(1 + x²) is smooth everywhere on the real line; the barrier comes from x = ±i, where it blows up, as Part 8 explains.' : ' At x = −1 the logarithm itself blows up.') : 'For this function, adding terms extends the match without limit: the series converges for every x.') +
        NOTE + 'The degree-n Taylor polynomial at 0 matches the value and the first n derivatives of the function there.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-cf3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'At a smooth maximum of a function, the derivative is…', options: ['Largest', 'Zero', 'Negative', 'Equal to the function'], answer: 1, explanation: 'The tangent is flat at the top.' },
      { question: 'f′(a) = 0 and f″(a) > 0. At x = a, f has…', options: ['A local maximum', 'A local minimum', 'An inflection point', 'No special feature'], answer: 1, explanation: 'Concave up with a flat tangent: the bottom of a cup.' },
      { question: 'The linear approximation of f near a is…', options: ['f(a) + f′(a)(x − a)', 'f′(a) x', 'f(a) x', 'f(a) − f′(a)'], answer: 0, explanation: 'The tangent line at a.' },
      { question: 'Using √(4 + h) ≈ 2 + h/4, √4.1 is about…', options: ['2.010', '2.025', '2.050', '2.100'], answer: 1, explanation: '2 + 0.1/4 = 2.025; the true value is 2.0248.' },
      { question: 'One step of Newton’s method replaces x by…', options: ['x − f′(x)/f(x)', 'x − f(x)/f′(x)', 'x + f(x)', 'f(x)/x'], answer: 1, explanation: 'Slide down the tangent to where it meets zero.' },
      { question: 'Close to a simple root, the number of correct digits in Newton’s method roughly…', options: ['Increases by one each step', 'Doubles each step', 'Stays the same', 'Halves each step'], answer: 1, explanation: 'Quadratic convergence: the error is squared each step.' },
      { question: 'Newton’s method can fail when…', options: ['The tangent is flat or the guesses cycle', 'The root is negative', 'The function is a polynomial', 'Never'], answer: 0, explanation: 'A flat tangent sends the next guess to infinity; some starts cycle.' },
      { question: 'The Taylor series of eˣ about 0 is…', options: ['1 + x + x² + x³ + …', '1 + x + x²/2! + x³/3! + …', 'x − x³/3! + …', '1 − x + x² − …'], answer: 1, explanation: 'Every derivative of eˣ at 0 is 1, so the coefficients are 1/k!.' },
      { question: 'The Taylor series of ln(1 + x) converges for…', options: ['All x', '−1 < x ≤ 1', 'x > 0', 'Only x = 0'], answer: 1, explanation: 'Its radius of convergence is 1.' },
      { question: 'L’Hôpital’s rule helps to evaluate limits of the form…', options: ['0/0', '1/2', '2 + 2', '0 × 1'], answer: 0, explanation: 'Replace f/g by f′/g′ when both tend to zero.' }
    ]);
  };
})();
