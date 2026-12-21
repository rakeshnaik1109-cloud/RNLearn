/* ==========================================================================
   RNLearn — The Language of Change | Rates of Change, Part 1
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
  var SER_PART = 1;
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
    { name: 'Ancient puzzles', color: '#d97706' },
    { name: 'The invention of calculus', color: '#dc2626' },
    { name: 'Making it rigorous', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: 'c. 450 BC', icon: '🐢', era: 0, sec: 5, title: 'Zeno’s paradoxes', text: 'Zeno of Elea argues that motion is impossible: to cross a room you must first cross half of it, then half the rest, and so on for ever. Resolving the puzzle needs the idea of a limit.' },
    { year: 'c. 225 BC', icon: '🌀', era: 0, sec: 4, title: 'Archimedes and the spiral', text: 'In <em>On Spirals</em>, Archimedes finds the tangent to the spiral that bears his name, one of the earliest calculations of an instantaneous direction.' },
    { year: '1636', icon: '📐', era: 1, sec: 4, title: 'Fermat’s tangents', text: 'Pierre de Fermat circulates a method for finding maxima, minima and tangents by comparing a function at two nearby points, very close to the modern derivative.' },
    { year: '1638', icon: '⚖️', era: 1, sec: 3, title: 'Galileo’s falling bodies', text: 'In <em>Two New Sciences</em>, Galileo shows that a falling body covers distances in proportion to the square of the time, so its speed grows steadily.' },
    { year: '1666', icon: '🍎', era: 1, sec: 6, title: 'Newton’s fluxions', text: 'Isaac Newton, home from Cambridge during the plague, develops his “method of fluxions”: rates of change of flowing quantities.' },
    { year: '1684', icon: '✒️', era: 1, sec: 6, title: 'Leibniz publishes', text: 'Gottfried Wilhelm Leibniz publishes the first account of the differential calculus, with the notation dy/dx still used today.' },
    { year: '1734', icon: '👻', era: 2, sec: 5, title: 'Berkeley’s objection', text: 'Bishop George Berkeley mocks infinitesimals as “the ghosts of departed quantities”: are they zero or not? The objection was fair, and took a century to answer.' },
    { year: '1821', icon: '📘', era: 2, sec: 5, title: 'Cauchy’s limits', text: 'Augustin-Louis Cauchy’s <em>Cours d’analyse</em> founds calculus on limits rather than infinitesimals.' },
    { year: '1872', icon: '〰️', era: 2, sec: 7, title: 'A curve with no slope', text: 'Karl Weierstrass presents a function that is continuous everywhere but has no derivative anywhere, a shock to his contemporaries.' }
  ];
  FIG['fig-cf1-timeline'] = function (figEl) {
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
     Figure: secant lines become the tangent
     ----------------------------------------------------------------------- */
  FIG['fig-cf1-secant'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var F = [
      { name: 'Falling ball', f: function (t) { return 4.9 * t * t; }, d: function (t) { return 9.8 * t; }, x0: 0, x1: 3.2, y0: 0, y1: 50, a: 1.5, xl: 'time, s', yl: 'distance fallen, m', u: ' m/s' },
      { name: 'Parabola y = x²', f: function (x) { return x * x; }, d: function (x) { return 2 * x; }, x0: -2.2, x1: 2.2, y0: -0.5, y1: 5, a: 1, xl: 'x', yl: 'y', u: '' },
      { name: 'Sine y = sin x', f: Math.sin, d: Math.cos, x0: 0, x1: 6.3, y0: -1.4, y1: 1.4, a: 1, xl: 'x (radians)', yl: 'y', u: '' },
      { name: 'Exponential y = eˣ', f: Math.exp, d: Math.exp, x0: -2, x1: 2.2, y0: -0.5, y1: 9.5, a: 0.5, xl: 'x', yl: 'y', u: '' }
    ];
    var fi = 0, a = F[0].a, lh = 0;
    var svgWrap = div('', container);
    var act = buttons(container, F.map(function (q) { return q.name; }), function (i) { fi = i; a = F[i].a; setR(container, 'cf1-se-a', (a - F[i].x0) / (F[i].x1 - F[i].x0)); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf1-se-a', label: 'Point where we measure the slope', min: 0.05, max: 0.75, step: 0.005, value: (a - F[0].x0) / (F[0].x1 - F[0].x0), unit: '', onChange: function (v) { var q = F[fi]; a = q.x0 + v * (q.x1 - q.x0); draw(); } });
    FIG.slider(ctr, { id: 'cf1-se-h', label: 'Gap h to the second point', min: -3, max: 0, step: 0.01, value: lh, unit: '', onChange: function (v) { lh = v; draw(); } });
    var out = readout(container);
    function draw() {
      act(fi);
      var q = F[fi], h = Math.pow(10, lh), fa = q.f(a), fb = q.f(a + h), m = (fb - fa) / h, t = q.d(a);
      setVal(container, 'cf1-se-a', (fi === 0 ? 't = ' : 'x = ') + a.toFixed(2)); setVal(container, 'cf1-se-h', 'h = ' + p2(h));
      var c = C(), A = newSVG(svgWrap, container, 290, 'A curve with a secant line through two points and the tangent line at one'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 50, R: W - 14, T: 14, B: 246, x0: q.x0, x1: q.x1, y0: q.y0, y1: q.y1, xl: q.xl, yl: q.yl };
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, q.f, { stroke: c.ink, 'stroke-width': 2.2 });
      fplot(svg, ax, o, function (x) { return fa + t * (x - a); }, { stroke: GREEN, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' });
      fplot(svg, ax, o, function (x) { return fa + m * (x - a); }, { stroke: RED, 'stroke-width': 2 });
      var g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      if (h > (q.x1 - q.x0) * 0.04) {
        el('line', { x1: ax.X(a), y1: ax.Y(fa), x2: ax.X(a + h), y2: ax.Y(fa), stroke: BLUE, 'stroke-width': 1.5 }, g);
        el('line', { x1: ax.X(a + h), y1: ax.Y(fa), x2: ax.X(a + h), y2: ax.Y(fb), stroke: BLUE, 'stroke-width': 1.5 }, g);
        txt(g, (ax.X(a) + ax.X(a + h)) / 2, ax.Y(fa) + 14, 'h', { size: fs(10), fill: BLUE });
        txt(g, ax.X(a + h) + 5, (ax.Y(fa) + ax.Y(fb)) / 2, 'Δy', { anchor: 'start', size: fs(10), fill: BLUE });
      }
      el('circle', { cx: ax.X(a), cy: ax.Y(fa), r: 5, fill: c.ink }, g);
      el('circle', { cx: ax.X(a + h), cy: ax.Y(fb), r: 4.5, fill: RED }, g);
      legend(svg, [[RED, 'secant through two points'], [GREEN, 'tangent (true slope)', '6 4']], o.L + 10, o.T + 12, fs, c);
      var rows = [1, 0.1, 0.01, 0.001].map(function (hh) { return '<tr><td style="padding:0 0.8rem 0 0;">h = ' + hh + '</td><td>' + ((q.f(a + hh) - fa) / hh).toFixed(5) + '</td></tr>'; }).join('');
      out.innerHTML = 'Slope of the secant (Δy ÷ h): <strong>' + m.toFixed(4) + q.u + '</strong>. Slope of the tangent: <strong>' + t.toFixed(4) + q.u + '</strong>. ' +
        (Math.abs(m - t) < 1e-3 * Math.max(1, Math.abs(t)) ? 'The two now agree to better than one part in a thousand.' : 'Shrink the gap h and the secant swings round towards the tangent.') +
        (fi === 0 ? ' For the falling ball, the secant slope is the average speed between two moments; the tangent slope is the speed at the instant t, 9.8t.' : '') +
        '<table style="margin-top:0.4rem;font-variant-numeric:tabular-nums;font-size:0.86rem;">' + rows + '</table>' +
        NOTE + 'The secant slope is (f(a + h) − f(a)) / h. As h shrinks towards zero, it approaches a single number: the derivative at a.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: zooming in on a curve
     ----------------------------------------------------------------------- */
  FIG['fig-cf1-zoom'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    function weier(x, hw) { var s = 0; for (var n = 0; n < 16; n++) { var k = Math.pow(13, n); if (2 / k < hw / 400) break; s += Math.pow(0.5, n) * Math.cos(k * Math.PI * x); } return s; }
    var F = [
      { name: 'A smooth curve', f: function (x) { return Math.sin(2 * x) + 0.3 * x * x; }, a: 0.6 },
      { name: 'A corner', f: function (x) { return Math.abs(x - 0.6) + 0.3 * x; }, a: 0.6 },
      { name: 'Weierstrass’s curve', f: null, a: 0.6 }
    ];
    var fi = 0, lz = 0;
    var svgWrap = div('', container);
    var act = buttons(container, F.map(function (q) { return q.name; }), function (i) { fi = i; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf1-zo-z', label: 'Magnification', min: 0, max: 3, step: 0.01, value: lz, unit: '', onChange: function (v) { lz = v; draw(); } });
    var out = readout(container);
    function draw() {
      act(fi);
      var z = Math.pow(10, lz), hw = 2 / z, q = F[fi], a = q.a, f = q.f || function (x) { return weier(x, hw); };
      setVal(container, 'cf1-zo-z', '× ' + p2(z));
      var N = 600, P = [], lo = Infinity, hi = -Infinity;
      for (var k = 0; k <= N; k++) { var x = a - hw + 2 * hw * k / N, y = f(x); P.push([x, y]); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      var pad = (hi - lo) * 0.12 || 1e-6;
      var c = C(), A = newSVG(svgWrap, container, 280, 'A curve seen at increasing magnification around one point'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 64, R: W - 14, T: 14, B: 236, x0: a - hw, x1: a + hw, y0: lo - pad, y1: hi + pad, xl: 'x (window ' + p2(2 * hw) + ' wide)', nx: 4, ny: 4 };
      o.xt = [[a - hw, p3(a - hw)], [a, p3(a)], [a + hw, p3(a + hw)]];
      o.yt = [[lo, p3(lo)], [hi, p3(hi)]];
      var ax = axes(svg, c, fs, o);
      poly(svg, P, ax.X, ax.Y, { stroke: c.ink, 'stroke-width': 2 });
      var fl = f(a - hw), fr = f(a + hw);
      poly(svg, [[a - hw, fl], [a + hw, fr]], ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.3, 'stroke-dasharray': '5 4' });
      el('circle', { cx: ax.X(a), cy: ax.Y(f(a)), r: 4.5, fill: BLUE }, svg);
      var dev = 0; P.forEach(function (p) { var ch = fl + (fr - fl) * (p[0] - a + hw) / (2 * hw); dev = Math.max(dev, Math.abs(p[1] - ch)); });
      var rel = dev / Math.max(hi - lo, 1e-12);
      out.innerHTML = 'Departure from the straight chord (dashed): <strong>' + Math.round(rel * 100) + '%</strong> of the height of the window. ' +
        (fi === 0 ? (rel < 0.03 ? 'Magnified enough, the smooth curve is indistinguishable from a straight line, whose slope is the derivative.' : 'Keep zooming: a smooth curve looks more and more like a straight line.') :
          fi === 1 ? 'However far you zoom, the corner stays a corner: the slope jumps from one value to another, and there is no single derivative at this point.' :
            'Weierstrass’s curve never straightens out: every magnification reveals new wiggles, so it has no slope anywhere, though it has no gaps.') +
        NOTE + 'Each window is scaled to fit the curve. Weierstrass’s function here is Σ (1/2)ⁿ cos(13ⁿπx), summed down to the finest detail visible.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: position and velocity on a journey
     ----------------------------------------------------------------------- */
  FIG['fig-cf1-motion'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    // velocity profile, m/s, over 0..120 s: built from smooth steps
    function sstep(t, t0, w) { var u = Math.max(0, Math.min(1, (t - t0) / w)); return u * u * (3 - 2 * u); }
    function v(t) { return 14 * sstep(t, 0, 15) - 14 * sstep(t, 40, 10) + 6 * sstep(t, 55, 8) + 16 * sstep(t, 70, 12) - 22 * sstep(t, 95, 14) - 4 * sstep(t, 112, 6); }
    var T = 120, N = 2400, X = [0], dt = T / N;
    for (var k = 1; k <= N; k++) X.push(X[k - 1] + 0.5 * (v((k - 1) * dt) + v(k * dt)) * dt);
    function x(t) { var i = Math.min(N - 1, Math.max(0, Math.floor(t / dt))), f = t / dt - i; return X[i] + (X[i + 1] - X[i]) * f; }
    var t = 30;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf1-mo-t', label: 'Time', min: 0, max: 120, step: 0.5, value: t, unit: 's', onChange: function (q) { t = q; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'cf1-mo-t', t.toFixed(1) + ' s');
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 280 : 480;
      var A = newSVG(svgWrap, container, H, 'Position against time for a journey, with the tangent, and velocity against time'), W = A.W, svg = A.svg, fs = A.fs;
      var pw = wide ? W / 2 : W, xmax = X[N] * 1.08;
      var o1 = { L: 54, R: pw - 14, T: 22, B: wide ? H - 44 : 204, x0: 0, x1: T, y0: 0, y1: xmax, xl: 'time, s', yl: 'position, m' };
      txt(svg, (o1.L + o1.R) / 2, 12, 'position', { size: fs(10), fill: c.ink2, weight: 600 });
      var a1 = plotAxes(svg, c, fs, o1);
      fplot(svg, a1, o1, x, { stroke: c.ink, 'stroke-width': 2.2 });
      var vt = v(t), xt = x(t);
      fplot(svg, a1, o1, function (s) { return Math.abs(s - t) < 18 ? xt + vt * (s - t) : NaN; }, { stroke: RED, 'stroke-width': 2 });
      el('circle', { cx: a1.X(t), cy: a1.Y(xt), r: 5, fill: RED }, svg);
      var o2 = { L: wide ? pw + 44 : 54, R: W - 14, T: wide ? 22 : 262, B: H - 44, x0: 0, x1: T, y0: -8, y1: 24, xl: 'time, s', yl: 'velocity, m/s' };
      txt(svg, (o2.L + o2.R) / 2, o2.T - 10, 'velocity: the slope of the position graph', { size: fs(10), fill: c.ink2, weight: 600 });
      var a2 = plotAxes(svg, c, fs, o2);
      fplot(svg, a2, o2, function (s) { return s <= t ? v(s) : NaN; }, { stroke: BLUE, 'stroke-width': 2.2 });
      fplot(svg, a2, o2, function (s) { return s >= t ? v(s) : NaN; }, { stroke: BLUE, 'stroke-width': 1, opacity: 0.3 });
      el('circle', { cx: a2.X(t), cy: a2.Y(vt), r: 5, fill: RED }, svg);
      var avg = X[N] / T;
      out.innerHTML = 'At t = ' + t.toFixed(1) + ' s the car is <strong>' + Math.round(xt) + ' m</strong> along the road, and the slope of the position graph there is <strong>' + vt.toFixed(1) + ' m/s</strong> (' + Math.round(Math.abs(vt) * 3.6) + ' km/h' + (vt < -0.05 ? ', reversing' : '') + '): that is what the speedometer reads. ' +
        (Math.abs(vt) < 0.05 ? 'The tangent is flat: the car is at rest. ' : '') + 'Over the whole two minutes the average velocity was ' + avg.toFixed(1) + ' m/s, which hides every change of pace.' +
        NOTE + 'A synthetic journey. The lower graph is drawn as the slider moves: it records the slope of the upper graph at each moment.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the epsilon–delta game
     ----------------------------------------------------------------------- */
  FIG['fig-cf1-limit'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var F = [
      { name: 'sin x ÷ x near 0', f: function (x) { return Math.sin(x) / x; }, a: 0, L: 1, x0: -6, x1: 6, y0: -0.4, y1: 1.4, hole: true },
      { name: '(x² − 1) ÷ (x − 1) near 1', f: function (x) { return (x * x - 1) / (x - 1); }, a: 1, L: 2, x0: -1, x1: 3, y0: -0.2, y1: 4.2, hole: true },
      { name: 'A step at 0', f: function (x) { return x < 0 ? 0.5 : 1.5; }, a: 0, L: 1, x0: -2, x1: 2, y0: -0.2, y1: 2.2, hole: false }
    ];
    var fi = 0, eps = 0.3;
    var svgWrap = div('', container);
    var act = buttons(container, F.map(function (q) { return q.name; }), function (i) { fi = i; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf1-li-e', label: 'Tolerance ε (how close f must be to the limit)', min: 0.02, max: 0.8, step: 0.01, value: eps, unit: '', onChange: function (v) { eps = v; draw(); } });
    var out = readout(container);
    function bestDelta(q) {
      var span = Math.max(q.a - q.x0, q.x1 - q.a), d = 0, N = 4000;
      for (var k = 1; k <= N; k++) { var r = span * k / N, ok = Math.abs(q.f(q.a + r) - q.L) < eps && Math.abs(q.f(q.a - r) - q.L) < eps; if (!ok) break; d = r; }
      return d;
    }
    function draw() {
      act(fi);
      setVal(container, 'cf1-li-e', 'ε = ' + eps.toFixed(2));
      var q = F[fi], d = bestDelta(q);
      var c = C(), A = newSVG(svgWrap, container, 280, 'A function near a point, with a tolerance band around the limit and the range of inputs that keeps it inside'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 44, R: W - 14, T: 14, B: 240, x0: q.x0, x1: q.x1, y0: q.y0, y1: q.y1, xl: 'x' };
      var ax = plotAxes(svg, c, fs, o);
      el('rect', { x: o.L, y: ax.Y(q.L + eps), width: o.R - o.L, height: ax.Y(q.L - eps) - ax.Y(q.L + eps), fill: GREEN, opacity: 0.14 }, svg);
      if (d > 0) el('rect', { x: ax.X(Math.max(q.x0, q.a - d)), y: o.T, width: ax.X(Math.min(q.x1, q.a + d)) - ax.X(Math.max(q.x0, q.a - d)), height: o.B - o.T, fill: BLUE, opacity: 0.12 }, svg);
      if (fi === 2) { fplot(svg, ax, o, function (x) { return x < 0 ? 0.5 : NaN; }, { stroke: c.ink, 'stroke-width': 2.2 }); fplot(svg, ax, o, function (x) { return x > 0 ? 1.5 : NaN; }, { stroke: c.ink, 'stroke-width': 2.2 }); }
      else fplot(svg, ax, o, function (x) { return Math.abs(x - q.a) < 1e-9 ? NaN : q.f(x); }, { stroke: c.ink, 'stroke-width': 2.2 }, 801);
      if (q.hole) el('circle', { cx: ax.X(q.a), cy: ax.Y(q.L), r: 5, fill: c.surface, stroke: c.ink, 'stroke-width': 2 }, svg);
      txt(svg, o.R - 4, ax.Y(q.L + eps) - 4, 'limit ± ε', { anchor: 'end', size: fs(9.5), fill: GREEN });
      if (d > 0) txt(svg, ax.X(q.a), o.T + 12, 'a ± δ', { size: fs(9.5), fill: BLUE });
      out.innerHTML = (d > 0 ? 'For every x within <strong>δ = ' + p2(d) + '</strong> of ' + q.a + ' (other than ' + q.a + ' itself), f(x) lies within ε = ' + eps.toFixed(2) + ' of ' + q.L + '. ' + (fi < 2 ? 'However small you make ε, a suitable δ can be found: so the limit is ' + q.L + ', even though the formula breaks down at x = ' + q.a + ' itself.' : 'With a tolerance this loose, the jump fits inside the band.') :
        'No δ works: arbitrarily close to 0 there are points where f is 0.5 or 1.5, outside the band. Once ε is smaller than half the jump, the step has <strong>no limit</strong> at 0.') +
        NOTE + 'The definition (Cauchy, made precise by Weierstrass): the limit of f(x) as x → a is L if for every ε &gt; 0 there is a δ &gt; 0 such that 0 &lt; |x − a| &lt; δ guarantees |f(x) − L| &lt; ε. δ shown is the largest that works, found numerically.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-cf1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A car travels 150 km in 2 hours. What does 75 km/h measure?', options: ['Its speed at every moment', 'Its average rate of change of position over the trip', 'Its top speed', 'Its acceleration'], answer: 1, explanation: 'Average speed is the slope of the secant joining the start and end of the position graph.' },
      { question: 'The slope of a secant line through (a, f(a)) and (a + h, f(a + h)) is…', options: ['f(a) / a', '(f(a + h) − f(a)) / h', 'f(a + h) − f(a)', 'h / f(a)'], answer: 1, explanation: 'Rise over run.' },
      { question: 'The derivative at a point is…', options: ['The value of the function there', 'The limit of secant slopes as the second point approaches the first', 'The area under the curve', 'Always positive'], answer: 1, explanation: 'Geometrically, the slope of the tangent line.' },
      { question: 'For a ball that has fallen 4.9t² metres after t seconds, its speed at t = 2 s is…', options: ['9.8 m/s', '19.6 m/s', '4.9 m/s', '39.2 m/s'], answer: 1, explanation: 'The derivative of 4.9t² is 9.8t.' },
      { question: 'Zoom in far enough on a smooth curve and it looks like…', options: ['A circle', 'A straight line', 'A point', 'Random noise'], answer: 1, explanation: 'That line is the tangent; its slope is the derivative.' },
      { question: 'Which function has no derivative at x = 0?', options: ['x²', '|x|', 'sin x', 'eˣ'], answer: 1, explanation: 'Its graph has a corner: slopes −1 on the left and +1 on the right.' },
      { question: 'What is the limit of (x² − 1)/(x − 1) as x → 1?', options: ['0', '2', 'It does not exist', '1'], answer: 1, explanation: 'For x ≠ 1 the expression equals x + 1, which approaches 2.' },
      { question: 'Berkeley’s complaint about early calculus was that…', options: ['It gave wrong answers', 'Infinitesimals were treated as zero and not zero at the same time', 'It was too slow', 'Newton stole it from Leibniz'], answer: 1, explanation: 'The answer, limits, came with Cauchy and Weierstrass.' },
      { question: 'The derivative of position with respect to time is…', options: ['Acceleration', 'Velocity', 'Distance', 'Force'], answer: 1, explanation: 'And the derivative of velocity is acceleration.' },
      { question: 'Weierstrass’s famous function is…', options: ['Smooth everywhere', 'Continuous everywhere but differentiable nowhere', 'Discontinuous everywhere', 'A polynomial'], answer: 1, explanation: 'Continuity alone does not guarantee a slope.' }
    ]);
  };
})();
