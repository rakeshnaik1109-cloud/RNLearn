/* ==========================================================================
   RNLearn — The Language of Change | Oscillations and the Phase Plane, Part 7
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
  var SER_PART = 7;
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
    { name: 'Pendulums and springs', color: '#d97706' },
    { name: 'Resonance and geometry', color: '#dc2626' },
    { name: 'Nonlinear oscillations', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1602', icon: '🕯️', era: 0, sec: 3, title: 'Galileo’s pendulum', text: 'In a letter of 1602 Galileo reports that a pendulum’s swings take the same time whether wide or narrow, true only for small swings, as Section 7 shows.' },
    { year: '1656', icon: '🕰️', era: 0, sec: 3, title: 'The pendulum clock', text: 'Christiaan Huygens builds the first pendulum clock, improving timekeeping from minutes a day to seconds.' },
    { year: '1673', icon: '〰️', era: 0, sec: 7, title: 'Huygens’s cycloid', text: 'In <em>Horologium oscillatorium</em> Huygens shows that a bob swinging along a cycloid keeps exactly the same period at any amplitude, fixing the pendulum’s flaw.' },
    { year: '1678', icon: '🌀', era: 0, sec: 3, title: 'Hooke’s law', text: 'Robert Hooke publishes the law of springs, <em>ut tensio, sic vis</em>: the force is proportional to the stretch.' },
    { year: '1739', icon: '🎼', era: 1, sec: 6, title: 'Euler and resonance', text: 'Euler analyses an oscillator driven at its own frequency and finds the swings grow without limit: the mathematics of resonance.' },
    { year: '1831', icon: '🌉', era: 1, sec: 6, title: 'Break step', text: 'The Broughton Suspension Bridge near Manchester fails as soldiers march across in step; armies still order troops to break step on bridges.' },
    { year: '1881', icon: '🗺️', era: 1, sec: 4, title: 'Poincaré’s qualitative theory', text: 'Henri Poincaré begins studying differential equations by the geometry of their solution curves in the plane, not by formulas: the birth of the phase plane.' },
    { year: '1926', icon: '📻', era: 2, sec: 8, title: 'Van der Pol’s oscillator', text: 'Balthasar van der Pol models a valve circuit whose oscillations settle onto a single cycle from any start: a limit cycle, later used for heartbeats.' },
    { year: '1940', icon: '🌪️', era: 2, sec: 6, title: 'Tacoma Narrows', text: 'The Tacoma Narrows Bridge twists itself apart in a steady wind. Not simple resonance, as often claimed, but a self-excited flutter.' },
    { year: '2000', icon: '🚶', era: 2, sec: 8, title: 'The wobbly bridge', text: 'London’s Millennium Bridge sways sideways on its opening day as hundreds of pedestrians fall into step with its motion, and with each other.' }
  ];
  FIG['fig-cf7-timeline'] = function (figEl) {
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

  function rk4v(f, t, y, h) { function add(a, b, s) { return a.map(function (v, i) { return v + s * b[i]; }); } var k1 = f(t, y), k2 = f(t + h / 2, add(y, k1, h / 2)), k3 = f(t + h / 2, add(y, k2, h / 2)), k4 = f(t + h, add(y, k3, h)); return y.map(function (v, i) { return v + h * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) / 6; }); }
  function zigzag(x1, x2, y, n, amp) { var p = [x1 + ',' + y], L = x2 - x1; for (var i = 1; i < 2 * n; i++) p.push((x1 + L * (i / (2 * n))) + ',' + (y + (i % 2 ? -amp : amp))); p.push(x2 + ',' + y); return p.join(' '); }

  /* -----------------------------------------------------------------------
     Figure: a mass on a spring
     ----------------------------------------------------------------------- */
  FIG['fig-cf7-spring'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var m = 1, k = 4, t = 1, A0 = 1, V0 = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf7-sp-m', label: 'Mass m', min: 0.25, max: 4, step: 0.05, value: m, unit: '', onChange: function (v) { m = v; draw(); } });
    FIG.slider(ctr, { id: 'cf7-sp-k', label: 'Stiffness k', min: 0.5, max: 16, step: 0.1, value: k, unit: '', onChange: function (v) { k = v; draw(); } });
    FIG.slider(ctr, { id: 'cf7-sp-v', label: 'Starting velocity', min: -3, max: 3, step: 0.05, value: V0, unit: '', onChange: function (v) { V0 = v; draw(); } });
    FIG.slider(ctr, { id: 'cf7-sp-t', label: 'Time', min: 0, max: 12, step: 0.02, value: t, unit: '', onChange: function (v) { t = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'cf7-sp-m', m.toFixed(2) + ' kg'); setVal(container, 'cf7-sp-k', k.toFixed(1) + ' N/m'); setVal(container, 'cf7-sp-v', V0.toFixed(2) + ' m/s'); setVal(container, 'cf7-sp-t', t.toFixed(2) + ' s');
      var w = Math.sqrt(k / m), Amp = Math.sqrt(A0 * A0 + V0 * V0 / (w * w)), ph = Math.atan2(-V0 / w, A0);
      function x(s) { return A0 * Math.cos(w * s) + V0 / w * Math.sin(w * s); }
      var c = C(), A = newSVG(svgWrap, container, 330, 'A mass on a spring and a graph of its position against time'), W = A.W, svg = A.svg, fs = A.fs;
      var cx = W / 2, sc = Math.min(W * 0.16, 70), yb = 50;
      el('line', { x1: 30, y1: yb - 28, x2: 30, y2: yb + 28, stroke: c.ink, 'stroke-width': 4 }, svg);
      el('line', { x1: 30, y1: yb + 22, x2: W - 30, y2: yb + 22, stroke: c.muted }, svg);
      var bx = cx + x(t) * sc;
      el('polyline', { points: zigzag(32, bx - 22, yb, 10, 9), fill: 'none', stroke: c.ink2, 'stroke-width': 1.6 }, svg);
      el('rect', { x: bx - 22, y: yb - 20, width: 44, height: 40, rx: 4, fill: BLUE, 'fill-opacity': 0.8 }, svg);
      txt(svg, bx, yb + 5, 'm', { size: fs(12), fill: '#fff', weight: 600 });
      el('line', { x1: cx, y1: yb - 30, x2: cx, y2: yb + 30, stroke: c.muted, 'stroke-dasharray': '3 3' }, svg);
      var o = { L: 46, R: W - 14, T: 100, B: 300, x0: 0, x1: 12, y0: -Math.max(1.2, Amp * 1.15), y1: Math.max(1.2, Amp * 1.15), xl: 'time, s', yl: 'position x, m' };
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, x, { stroke: c.faint, 'stroke-width': 1.4 }, 600);
      fplot(svg, ax, { x0: 0, x1: Math.max(t, 1e-3), y0: o.y0, y1: o.y1, L: o.L, R: o.R, T: o.T, B: o.B }, x, { stroke: c.ink, 'stroke-width': 2.4 }, 600);
      el('circle', { cx: ax.X(t), cy: ax.Y(x(t)), r: 5, fill: RED }, svg);
      var T = 2 * Math.PI / w;
      out.innerHTML = 'Newton’s law with Hooke’s force: m x″ = −k x. Solution: x = A cos(ωt + φ) with ω = √(k/m) = <strong>' + w.toFixed(3) + ' rad/s</strong>, period T = 2π/ω = <strong>' + T.toFixed(3) + ' s</strong> and amplitude A = <strong>' + Amp.toFixed(3) + ' m</strong>. ' +
        'Four times the mass doubles the period; four times the stiffness halves it. The starting push changes the amplitude and phase, never the period.' +
        NOTE + 'Started from x = 1 m with the chosen velocity. Units are SI; there is no friction, so the motion never dies away.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: damping in the phase plane
     ----------------------------------------------------------------------- */
  FIG['fig-cf7-damp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var z = 0.15;
    var svgWrap = div('', container);
    var row = div('', container); row.style.cssText = ROW_CSS;
    [['No damping', 0], ['Light', 0.15], ['Critical', 1], ['Heavy', 2]].forEach(function (p) { btn(p[0], row).addEventListener('click', function () { z = p[1]; setR(container, 'cf7-da-z', z); draw(); }); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf7-da-z', label: 'Damping ratio ζ', min: 0, max: 2.5, step: 0.01, value: z, unit: '', onChange: function (v) { z = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'cf7-da-z', 'ζ = ' + z.toFixed(2));
      var f = function (t, y) { return [y[1], -y[0] - 2 * z * y[1]]; };
      var c = C(), A = newSVG(svgWrap, container, 314, 'Left: position against time for a damped oscillator. Right: the same motion as a path in the phase plane'), W = A.W, svg = A.svg, fs = A.fs;
      var narrow = W < 560, o1 = narrow ? { L: 44, R: W - 14, T: 14, B: 110 } : { L: 44, R: W * 0.52, T: 14, B: 270 }, o2 = narrow ? { L: W / 2 - 95, R: W / 2 + 95, T: 130, B: 286 } : { L: W * 0.52 + 50, R: W - 14, T: 14, B: 270 };
      if (!narrow) { var side = Math.min(o2.R - o2.L, o2.B - o2.T); o2.R = o2.L + side; o2.B = o2.T + side; }
      o1.x0 = 0; o1.x1 = 25; o1.y0 = -1.1; o1.y1 = 1.1; o1.xl = 'time'; o1.yl = 'x';
      o2.x0 = -1.2; o2.x1 = 1.2; o2.y0 = -1.2; o2.y1 = 1.2; o2.xl = 'position x'; o2.yl = 'velocity v';
      var a1 = plotAxes(svg, c, fs, o1), a2 = plotAxes(svg, c, fs, o2);
      // background field arrows in phase plane
      for (var i = 0; i < 9; i++) for (var j = 0; j < 9; j++) {
        var px = -1.0 + 0.25 * i, pv = -1.0 + 0.25 * j, d = f(0, [px, pv]), L = Math.sqrt(d[0] * d[0] + d[1] * d[1]) || 1;
        arrow(svg, a2.X(px), a2.Y(pv), a2.X(px + 0.1 * d[0] / L), a2.Y(pv + 0.1 * d[1] / L), c.faint, 1, 3);
      }
      var y = [1, 0], P = [[0, 1]], Q = [[1, 0]], h = 0.02;
      for (var k = 0; k < 1250; k++) { y = rk4v(f, 0, y, h); P.push([(k + 1) * h, y[0]]); Q.push([y[0], y[1]]); }
      poly(svg, P, a1.X, a1.Y, { stroke: c.ink, 'stroke-width': 2.2, fill: 'none' });
      var g2 = clipG(svg, o2.L, o2.T, o2.R - o2.L, o2.B - o2.T);
      poly(g2, Q, a2.X, a2.Y, { stroke: RED, 'stroke-width': 2.2, fill: 'none' });
      el('circle', { cx: a2.X(1), cy: a2.Y(0), r: 4.5, fill: BLUE }, svg);
      var regime, roots;
      if (z === 0) { regime = '<strong>Undamped</strong>: the path is a closed circle; energy is conserved and the motion repeats for ever.'; roots = '±i'; }
      else if (z < 1) { regime = '<strong>Underdamped</strong>: the path spirals inwards. The oscillation decays as e<sup>−ζt</sup> while still swinging, at a slightly slower frequency √(1 − ζ²) = ' + Math.sqrt(1 - z * z).toFixed(3) + '.'; roots = '−' + z.toFixed(2) + ' ± ' + Math.sqrt(1 - z * z).toFixed(3) + 'i'; }
      else if (Math.abs(z - 1) < 0.005) { regime = '<strong>Critically damped</strong>: the fastest return to rest without overshooting, the setting used for car suspensions and door closers.'; roots = '−1 (twice)'; }
      else { regime = '<strong>Overdamped</strong>: no oscillation; the mass creeps back, more slowly the heavier the damping.'; var s = Math.sqrt(z * z - 1); roots = (-z + s).toFixed(3) + ' and ' + (-z - s).toFixed(3); }
      out.innerHTML = 'x″ + 2ζx′ + x = 0. Characteristic roots r = ' + roots + '. ' + regime +
        NOTE + 'In the phase plane each point is a state (position, velocity); the faint arrows show where each state moves next. Time is hidden, but the whole history is a single curve.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the nonlinear pendulum
     ----------------------------------------------------------------------- */
  FIG['fig-cf7-pend'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var th0 = 60, v0 = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf7-pe-a', label: 'Starting angle', min: 1, max: 179, step: 1, value: th0, unit: '', onChange: function (v) { th0 = v; draw(); } });
    FIG.slider(ctr, { id: 'cf7-pe-v', label: 'Starting push', min: 0, max: 3, step: 0.01, value: v0, unit: '', onChange: function (v) { v0 = v; draw(); } });
    var out = readout(container);
    function agm(a, b) { for (var i = 0; i < 30; i++) { var t = (a + b) / 2; b = Math.sqrt(a * b); a = t; } return a; }
    function draw() {
      setVal(container, 'cf7-pe-a', th0 + '°'); setVal(container, 'cf7-pe-v', v0.toFixed(2));
      var c = C(), A = newSVG(svgWrap, container, 300, 'Phase portrait of a pendulum: closed loops for swinging, wavy lines for spinning, separated by a boundary curve'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 44, R: W - 14, T: 14, B: 262, x0: -1.15 * Math.PI, x1: 1.15 * Math.PI, y0: -3.2, y1: 3.2, xl: 'angle θ (radians)', yl: 'angular velocity' };
      o.xt = [[-Math.PI, '−π'], [-Math.PI / 2, '−π/2'], [0, '0'], [Math.PI / 2, 'π/2'], [Math.PI, 'π']];
      var ax = plotAxes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      function orbit(E, col, wdt, dash) {
        [1, -1].forEach(function (s) {
          var P = [], segs = [];
          for (var i = 0; i <= 400; i++) { var th = o.x0 + (o.x1 - o.x0) * i / 400, q = 2 * (E + Math.cos(th)); if (q >= 0) P.push([th, s * Math.sqrt(q)]); else { if (P.length > 1) segs.push(P); P = []; } }
          if (P.length > 1) segs.push(P);
          segs.forEach(function (S) { poly(g, S, ax.X, ax.Y, { stroke: col, 'stroke-width': wdt, fill: 'none', 'stroke-dasharray': dash || '' }); });
        });
      }
      [-0.9, -0.6, -0.2, 0.3, 0.7, 1.5, 2.5, 3.6].forEach(function (E) { orbit(E, c.faint, 1); });
      orbit(1, PURPLE, 1.8, '6 4');
      var th = th0 * Math.PI / 180, E = v0 * v0 / 2 - Math.cos(th);
      orbit(E, RED, 2.6);
      el('circle', { cx: ax.X(th), cy: ax.Y(v0), r: 5.5, fill: BLUE }, g);
      var msg;
      if (E < 1 - 1e-9) {
        var amp = Math.acos(-E), T = 2 * Math.PI / agm(1, Math.cos(amp / 2));
        msg = 'The pendulum <strong>swings</strong> back and forth with amplitude ' + (amp * 180 / Math.PI).toFixed(1) + '°: a closed loop. Its period is <strong>' + T.toFixed(3) + '</strong>, against 2π = 6.283 for tiny swings, so it runs <strong>' + (100 * (T / (2 * Math.PI) - 1)).toFixed(1) + '% slow</strong>. Near 180° the period grows without limit.';
      } else if (E > 1 + 1e-9) msg = 'Pushed hard enough, the pendulum goes <strong>over the top</strong> and spins round for ever: the wavy line above the boundary.';
      else msg = 'Exactly on the <strong>separatrix</strong>: the pendulum creeps up towards the upside-down position and takes for ever to arrive.';
      out.innerHTML = 'θ″ = −sin θ (units with g/L = 1). ' + msg +
        NOTE + 'Each curve has constant energy ½v² − cos θ. The dashed purple separatrix divides swinging from spinning; the points at ±π are the unstable upside-down balance, and they are the same state.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: limit cycles versus closed orbits
     ----------------------------------------------------------------------- */
  FIG['fig-cf7-cycle'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mi = 0, mu = 1;
    var M = [
      { name: 'Van der Pol oscillator', f: function (t, y) { return [y[1], mu * (1 - y[0] * y[0]) * y[1] - y[0]]; }, st: [[0.1, 0], [3.5, 0], [-0.5, 3.5], [-3.5, -2.5]], r: [-4, 4, -5, 5], xl: 'x', yl: 'x′', T: 40 },
      { name: 'Predators and prey', f: function (t, y) { return [y[0] * (1 - y[1] / 2), y[1] * (y[0] / 2 - 1) * mu]; }, st: [[2.3, 2], [3, 2], [4, 2], [5.5, 2]], r: [0, 8, 0, 6], xl: 'prey (thousands)', yl: 'predators (hundreds)', T: 40 }
    ];
    var svgWrap = div('', container);
    var act = buttons(container, M.map(function (q) { return q.name; }), function (i) { mi = i; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf7-cy-m', label: 'Strength parameter μ', min: 0.1, max: 3, step: 0.05, value: mu, unit: '', onChange: function (v) { mu = v; draw(); } });
    var out = readout(container);
    var COLS = [RED, BLUE, GREEN, AMBER];
    function draw() {
      act(mi);
      setVal(container, 'cf7-cy-m', 'μ = ' + mu.toFixed(2));
      var q = M[mi], c = C(), A = newSVG(svgWrap, container, 310, 'Paths in the phase plane from several starting points'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 50, R: W - 14, T: 14, B: 272, x0: q.r[0], x1: q.r[1], y0: q.r[2], y1: q.r[3], xl: q.xl, yl: q.yl };
      var ax = plotAxes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), h = 0.01;
      q.st.forEach(function (s, i) {
        var y = s.slice(), P = [y.slice()];
        for (var k = 0; k < q.T / h; k++) { y = rk4v(q.f, 0, y, h); if (k % 3 === 0) P.push(y.slice()); }
        poly(g, P, ax.X, ax.Y, { stroke: COLS[i], 'stroke-width': 1.6, fill: 'none', 'stroke-opacity': 0.85 });
        el('circle', { cx: ax.X(s[0]), cy: ax.Y(s[1]), r: 4, fill: COLS[i] }, g);
      });
      if (mi === 1) el('circle', { cx: ax.X(2), cy: ax.Y(2), r: 4, fill: c.ink }, g);
      out.innerHTML = mi === 0 ? '<strong>A limit cycle.</strong> Small oscillations are pumped up (negative damping near x = 0) and large ones are damped (positive damping for |x| &gt; 1). Whatever the start, every path is drawn onto the same closed loop, with the same amplitude, about 2. Raise μ and the cycle becomes jerky, alternating slow build-up and sudden release: a relaxation oscillation like a heartbeat.' :
        '<strong>Closed orbits.</strong> Prey grow when predators are scarce; predators grow when prey are plentiful. Each start gives its own closed loop around the equilibrium (black dot), so the size of the cycles depends on where you begin: unlike a limit cycle, nothing selects a particular cycle.' +
        NOTE + (mi === 0 ? 'x″ − μ(1 − x²)x′ + x = 0 (van der Pol, 1926).' : 'Lotka–Volterra equations with synthetic rate constants; μ scales the predators’ rates.') + '</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-cf7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A mass m on a spring of stiffness k oscillates with angular frequency…', options: ['k/m', '√(k/m)', '√(m/k)', 'km'], answer: 1, explanation: 'ω = √(k/m), period 2π√(m/k).' },
      { question: 'Doubling the amplitude of an ideal spring’s oscillation changes the period by…', options: ['Doubling it', 'Halving it', 'Nothing', 'Factor √2'], answer: 2, explanation: 'Simple harmonic motion is isochronous.' },
      { question: 'In the phase plane, each point represents…', options: ['A moment of time', 'A state: position and velocity', 'An energy', 'A force'], answer: 1, explanation: 'The whole motion is a curve of states.' },
      { question: 'An undamped oscillator’s path in the phase plane is…', options: ['A spiral', 'A closed loop', 'A straight line', 'A point'], answer: 1, explanation: 'Energy is conserved, so the state returns to where it started.' },
      { question: 'The characteristic equation of x″ + 2ζx′ + x = 0 is…', options: ['r + 2ζ + 1 = 0', 'r² + 2ζr + 1 = 0', 'r² − 1 = 0', 'r = ζ'], answer: 1, explanation: 'Substitute x = e^(rt).' },
      { question: 'Critical damping means…', options: ['No damping', 'The fastest return to rest without overshoot', 'Oscillation that grows', 'Infinite damping'], answer: 1, explanation: 'ζ = 1: the dividing line between oscillating and creeping.' },
      { question: 'For large swings, a real pendulum’s period is…', options: ['Shorter than for small swings', 'The same', 'Longer than for small swings', 'Zero'], answer: 2, explanation: 'At 90° it is about 18% longer.' },
      { question: 'The separatrix of the pendulum separates…', options: ['Fast and slow swings', 'Swinging from spinning over the top', 'Damped from undamped motion', 'Positive and negative angles'], answer: 1, explanation: 'Its energy is exactly enough to reach the top.' },
      { question: 'A limit cycle is…', options: ['Any closed orbit', 'An isolated closed orbit that nearby paths approach', 'A maximum speed', 'An equilibrium'], answer: 1, explanation: 'Like the van der Pol cycle: every start settles onto it.' },
      { question: 'The Tacoma Narrows Bridge collapse (1940) is best explained by…', options: ['Simple resonance with gusts', 'Self-excited aeroelastic flutter', 'An earthquake', 'Marching soldiers'], answer: 1, explanation: 'The steady wind fed energy into the twisting motion.' }
    ]);
  };
})();
