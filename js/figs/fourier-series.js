/* ==========================================================================
   RNLearn — The Language of Change | Fourier Series, Part 9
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
  var SER_PART = 9;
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
    { name: 'Vibrating strings', color: '#d97706' },
    { name: 'Fourier and rigour', color: '#dc2626' },
    { name: 'Machines and modern analysis', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1747', icon: '🎻', era: 0, sec: 3, title: 'd’Alembert’s string', text: 'Jean le Rond d’Alembert writes down the wave equation for a vibrating string and solves it with travelling waves.' },
    { year: '1753', icon: '🎶', era: 0, sec: 3, title: 'Bernoulli’s harmonics', text: 'Daniel Bernoulli argues that every motion of the string is a sum of its sine-shaped harmonics. Euler and d’Alembert doubt that sines can build an arbitrary shape.' },
    { year: '1807', icon: '🔥', era: 1, sec: 4, title: 'Fourier’s memoir on heat', text: 'Joseph Fourier presents his theory of heat flow to the Paris Institute, claiming that any function can be written as a sum of sines and cosines. The examiners, Lagrange among them, are unconvinced.' },
    { year: '1822', icon: '📘', era: 1, sec: 4, title: '<em>Théorie analytique de la chaleur</em>', text: 'Fourier publishes his book on heat, with the series and coefficient formulas that now bear his name.' },
    { year: '1829', icon: '✅', era: 1, sec: 7, title: 'Dirichlet’s proof', text: 'Peter Gustav Lejeune Dirichlet gives the first rigorous conditions under which a Fourier series converges to its function, and to the midpoint at a jump.' },
    { year: '1848', icon: '📈', era: 1, sec: 7, title: 'Wilbraham’s overshoot', text: 'Henry Wilbraham, a young Cambridge graduate, notices that Fourier sums overshoot at a jump by a fixed amount. His paper is forgotten.' },
    { year: '1872', icon: '🌊', era: 2, sec: 8, title: 'Kelvin’s tide predictor', text: 'William Thomson (later Lord Kelvin) designs a machine of pulleys and a wire that adds tidal harmonics to predict tides years ahead.' },
    { year: '1898', icon: '⚙️', era: 2, sec: 7, title: 'Michelson’s harmonic analyser', text: 'Albert Michelson and Samuel Stratton build a machine that sums 80 harmonics. Its drawing of a square wave shows ears at the jumps.' },
    { year: '1899', icon: '✉️', era: 2, sec: 7, title: 'Gibbs’s letter', text: 'J. Willard Gibbs explains in <em>Nature</em> that the overshoot is real mathematics, not a fault of the machine. Bôcher names it the Gibbs phenomenon in 1906.' },
    { year: '1966', icon: '🏅', era: 2, sec: 7, title: 'Carleson’s theorem', text: 'Lennart Carleson proves that the Fourier series of every square-integrable function converges almost everywhere, settling a question open since Lusin.' }
  ];
  FIG['fig-cf9-timeline'] = function (figEl) {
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
  var PI = Math.PI;
  var PITICKS = [[-PI, '−π'], [-PI / 2, '−π/2'], [0, '0'], [PI / 2, 'π/2'], [PI, 'π']];
  /* Fourier sine coefficients b_n of the three standard waves on (−π, π) */
  var WAVES = [
    { name: 'Square wave', f: function (x) { x = wrap(x); return x > 0 ? 1 : x < 0 ? -1 : 0; }, b: function (n) { return n % 2 ? 4 / (n * PI) : 0; }, law: '4/(nπ) for odd n: decays like 1/n because the wave jumps' },
    { name: 'Sawtooth', f: function (x) { x = wrap(x); return Math.abs(Math.abs(x) - PI) < 1e-12 ? 0 : x / PI; }, b: function (n) { return 2 * (n % 2 ? 1 : -1) / (n * PI); }, law: '±2/(nπ): decays like 1/n because the wave jumps' },
    { name: 'Triangle', f: function (x) { x = wrap(x); var a = Math.abs(x); return a <= PI / 2 ? 2 * x / PI : (x > 0 ? 1 : -1) * (2 - 2 * a / PI); }, b: function (n) { return n % 2 ? 8 / (PI * PI * n * n) * (((n - 1) / 2) % 2 ? -1 : 1) : 0; }, law: '±8/(π²n²) for odd n: decays like 1/n² because the wave is continuous, with only corners' }
  ];
  function wrap(x) { return x - 2 * PI * Math.floor((x + PI) / (2 * PI)); }
  function psum(w, N, x, fejer) { var s = 0; for (var n = 1; n <= N; n++) { var b = w.b(n); if (b) s += (fejer ? 1 - n / (N + 1) : 1) * b * Math.sin(n * x); } return s; }
  function bars(svg, c, fs, o, vals, cols, lab) {
    var ax = plotAxes(svg, c, fs, o), bw = (ax.X(1) - ax.X(0)) * 0.6;
    vals.forEach(function (v, i) { var n = i + 1; if (Math.abs(v) < 1e-12) return; var y0 = ax.Y(0), y1 = ax.Y(Math.max(o.y0, Math.min(o.y1, v))); el('rect', { x: ax.X(n) - bw / 2, y: Math.min(y0, y1), width: bw, height: Math.abs(y1 - y0), fill: cols(n), 'fill-opacity': 0.85 }, svg); });
    return ax;
  }

  /* -----------------------------------------------------------------------
     Figure: Fourier's heat problem — modes decay at rates n²
     ----------------------------------------------------------------------- */
  FIG['fig-cf9-heat'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, t = 0;
    var INIT = [
      { name: 'Uniformly hot rod', f: function (x) { return 1; }, b: function (n) { return n % 2 ? 4 / (n * PI) : 0; } },
      { name: 'Hot spot in the middle', f: function (x) { return x > PI / 3 && x < 2 * PI / 3 ? 1 : 0; }, b: function (n) { return 2 / (n * PI) * (Math.cos(n * PI / 3) - Math.cos(2 * n * PI / 3)); } },
      { name: 'Two hot spots', f: function (x) { return (x > PI / 6 && x < PI / 3) || (x > 2 * PI / 3 && x < 5 * PI / 6) ? 1 : 0; }, b: function (n) { return 2 / (n * PI) * (Math.cos(n * PI / 6) - Math.cos(n * PI / 3) + Math.cos(2 * n * PI / 3) - Math.cos(5 * n * PI / 6)); } }
    ];
    var svgWrap = div('', container);
    var act = buttons(container, INIT.map(function (q) { return q.name; }), function (k) { mode = k; act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf9-he-t', label: 'Time t', min: 0, max: 1.5, step: 0.005, value: t, unit: '', onChange: function (v) { t = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'cf9-he-t', 't = ' + t.toFixed(3));
      var q = INIT[mode], c = C(), A = newSVG(svgWrap, container, 330, 'Temperature along a rod with cold ends, and the size of each sine mode, as time passes'), W = A.W, svg = A.svg, fs = A.fs;
      var narrow = W < 560;
      var o1 = narrow ? { L: 44, R: W - 14, T: 14, B: 180 } : { L: 48, R: W * 0.6, T: 14, B: 296 };
      var o2 = narrow ? { L: 44, R: W - 14, T: 210, B: 300 } : { L: W * 0.6 + 52, R: W - 14, T: 14, B: 296 };
      o1.x0 = 0; o1.x1 = PI; o1.y0 = -0.15; o1.y1 = 1.25; o1.xt = [[0, '0'], [PI / 2, 'π/2'], [PI, 'π']]; o1.xl = 'position along the rod'; o1.yl = 'temperature';
      var ax = plotAxes(svg, c, fs, o1);
      fplot(svg, ax, o1, q.f, { stroke: c.faint, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, 600);
      var u = function (x) { var s = 0; for (var n = 1; n <= 199; n++) { var e = Math.exp(-n * n * t); if (e < 1e-9) break; s += q.b(n) * e * Math.sin(n * x); } return s; };
      fplot(svg, ax, o1, u, { stroke: RED, 'stroke-width': 2.6 }, 500);
      var vals = []; for (var n = 1; n <= 12; n++) vals.push(q.b(n) * Math.exp(-n * n * t));
      o2.x0 = 0.3; o2.x1 = 12.7; o2.y0 = -0.8; o2.y1 = 1.4; o2.xt = [[1, '1'], [3, '3'], [5, '5'], [7, '7'], [9, '9'], [11, '11']]; o2.xl = 'mode n'; o2.yl = 'size of mode';
      bars(svg, c, fs, o2, vals, function (n) { return n === 1 ? RED : BLUE; });
      var b1 = q.b(1) * Math.exp(-t), b3 = q.b(3) * Math.exp(-9 * t);
      out.innerHTML = 'The temperature is a sum of sine modes b<sub>n</sub> e<sup>−n²t</sup> sin nx. Mode n fades n² times faster than mode 1: mode 3 nine times, mode 10 a hundred times. ' +
        (t === 0 ? 'At t = 0 the sum rebuilds the sharp-edged starting profile (dashed) from infinitely many modes.' : 'Now the slowest mode has size ' + b1.toFixed(3) + (Math.abs(b3) > 1e-6 ? ', while mode 3 is down to ' + b3.toFixed(4) : '') + '. ' + (t > 0.5 ? '<strong>Only the first sine mode survives:</strong> every starting temperature ends as the same smooth arch.' : 'Sharp corners vanish first.')) +
        NOTE + 'Fourier’s insight: each sine shape keeps its shape as heat flows, shrinking by its own exponential factor. Split any starting temperature into sines and the problem is solved.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: finding a coefficient by multiplying and averaging
     ----------------------------------------------------------------------- */
  FIG['fig-cf9-coef'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var fi = 0, n = 1, cos = false;
    var FUN = [
      { name: 'Square wave', f: WAVES[0].f },
      { name: 'sin 3x + ½ sin 5x', f: function (x) { return Math.sin(3 * x) + 0.5 * Math.sin(5 * x); } },
      { name: 'Sawtooth', f: WAVES[1].f }
    ];
    var svgWrap = div('', container);
    var act = buttons(container, FUN.map(function (q) { return q.name; }), function (k) { fi = k; act(k); draw(); });
    var act2 = buttons(container, ['Multiply by sin nx', 'Multiply by cos nx'], function (k) { cos = k === 1; act2(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf9-co-n', label: 'Harmonic n', min: 1, max: 8, step: 1, value: n, unit: '', onChange: function (v) { n = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'cf9-co-n', 'n = ' + n);
      var f = FUN[fi].f, g = function (x) { return cos ? Math.cos(n * x) : Math.sin(n * x); }, p = function (x) { return f(x) * g(x); };
      var c = C(), A = newSVG(svgWrap, container, 330, 'A function, a sine or cosine of frequency n, and their product, whose average gives the Fourier coefficient'), W = A.W, svg = A.svg, fs = A.fs;
      var o1 = { L: 48, R: W - 14, T: 14, B: 140, x0: -PI, x1: PI, y0: -1.7, y1: 1.7, xt: PITICKS, yl: 'f and ' + (cos ? 'cos' : 'sin') + ' nx' };
      var o2 = { L: 48, R: W - 14, T: 168, B: 300, x0: -PI, x1: PI, y0: -1.7, y1: 1.7, xt: PITICKS, xl: 'x', yl: 'product' };
      var ax1 = plotAxes(svg, c, fs, o1);
      fplot(svg, ax1, o1, g, { stroke: BLUE, 'stroke-width': 1.5 }, 500);
      fplot(svg, ax1, o1, f, { stroke: c.ink, 'stroke-width': 2.2 }, 800);
      var ax2 = plotAxes(svg, c, fs, o2), N = 800, I = 0, up = [], dn = [];
      for (var k = 0; k <= N; k++) { var x = -PI + 2 * PI * k / N, y = p(x); up.push([x, Math.max(0, y)]); dn.push([x, Math.min(0, y)]); if (k < N) I += p(-PI + 2 * PI * (k + 0.5) / N) * 2 * PI / N; }
      [[up, GREEN], [dn, RED]].forEach(function (Q) { var pts = Q[0].map(function (q) { return ax2.X(q[0]) + ',' + ax2.Y(q[1]); }); pts.push(ax2.X(PI) + ',' + ax2.Y(0), ax2.X(-PI) + ',' + ax2.Y(0)); el('polygon', { points: pts.join(' '), fill: Q[1], 'fill-opacity': 0.3, stroke: 'none' }, svg); });
      fplot(svg, ax2, o2, p, { stroke: PURPLE, 'stroke-width': 1.6 }, 800);
      var coef = I / PI, cname = (cos ? 'a' : 'b') + '<sub>' + n + '</sub>';
      out.innerHTML = 'Green area minus red area, divided by π: ' + cname + ' = <strong>' + (Math.abs(coef) < 5e-4 ? '0' : coef.toFixed(4)) + '</strong>. ' +
        (Math.abs(coef) < 5e-4 ? 'The positive and negative parts cancel exactly: this harmonic is <strong>absent</strong> from the function.' : 'The product leans one way on average, so this harmonic is present.') +
        NOTE + 'Sines and cosines of different whole-number frequencies are orthogonal: the product of two different ones averages to zero over a full period. Multiplying by sin nx and averaging therefore picks out exactly the sin nx ingredient.</span>';
    }
    act(0); act2(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: building waves from sines
     ----------------------------------------------------------------------- */
  FIG['fig-cf9-build'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var wi = 0, N = 5;
    var svgWrap = div('', container);
    var act = buttons(container, WAVES.map(function (q) { return q.name; }), function (k) { wi = k; act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf9-bu-n', label: 'Number of harmonics N', min: 1, max: 60, step: 1, value: N, unit: '', onChange: function (v) { N = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'cf9-bu-n', 'N = ' + N);
      var w = WAVES[wi], c = C(), A = newSVG(svgWrap, container, 340, 'A wave and the sum of its first N sine harmonics, with the spectrum of harmonic sizes'), W = A.W, svg = A.svg, fs = A.fs;
      var narrow = W < 560;
      var o1 = narrow ? { L: 44, R: W - 14, T: 14, B: 190 } : { L: 48, R: W * 0.64, T: 14, B: 306 };
      var o2 = narrow ? { L: 44, R: W - 14, T: 220, B: 310 } : { L: W * 0.64 + 52, R: W - 14, T: 14, B: 306 };
      o1.x0 = -PI; o1.x1 = PI; o1.y0 = -1.4; o1.y1 = 1.4; o1.xt = PITICKS; o1.xl = 'x';
      var ax = plotAxes(svg, c, fs, o1);
      if (N <= 6) for (var n = 1; n <= N; n++) { (function (n) { var b = w.b(n); if (b) fplot(svg, ax, o1, function (x) { return b * Math.sin(n * x); }, { stroke: BLUE, 'stroke-width': 1, 'stroke-opacity': 0.45 }, 300); })(n); }
      fplot(svg, ax, o1, w.f, { stroke: c.ink, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }, 800);
      fplot(svg, ax, o1, function (x) { return psum(w, N, x); }, { stroke: RED, 'stroke-width': 2.4 }, 900);
      var vals = []; for (var m = 1; m <= 15; m++) vals.push(Math.abs(w.b(m)));
      o2.x0 = 0.3; o2.x1 = 15.7; o2.y0 = 0; o2.y1 = 1.4; o2.xt = [[1, '1'], [3, '3'], [5, '5'], [7, '7'], [9, '9'], [11, '11'], [13, '13'], [15, '15']]; o2.xl = 'harmonic n'; o2.yl = '|bₙ|';
      bars(svg, c, fs, o2, vals, function (n) { return n <= N ? RED : c.faint; });
      var err = 0, M = 2000; for (var k = 0; k < M; k++) { var x = -PI + 2 * PI * (k + 0.5) / M, d = w.f(x) - psum(w, N, x); err += d * d / M; }
      out.innerHTML = w.name + ' with the first <strong>' + N + '</strong> harmonic' + (N > 1 ? 's' : '') + ' (red). Root-mean-square error <strong>' + Math.sqrt(err).toFixed(4) + '</strong>. Coefficients: ' + w.law + '.' +
        NOTE + 'Faint blue curves are the individual sine waves (shown for N ≤ 6); the bars on the right are the spectrum, the recipe of how much of each harmonic to use.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the Gibbs phenomenon
     ----------------------------------------------------------------------- */
  FIG['fig-cf9-gibbs'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 15, fej = false;
    var svgWrap = div('', container);
    var act = buttons(container, ['Plain partial sum', 'Fejér (averaged) sum'], function (k) { fej = k === 1; act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf9-gi-n', label: 'Number of harmonics N', min: 3, max: 201, step: 2, value: N, unit: '', onChange: function (v) { N = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'cf9-gi-n', 'N = ' + N);
      var c = C(), A = newSVG(svgWrap, container, 300, 'Close-up of a square wave’s Fourier sum near its jump at zero'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 48, R: W - 14, T: 14, B: 262, x0: -0.4, x1: 1.2, y0: -0.3, y1: 1.3, xl: 'x (radians), close to the jump at 0' };
      var ax = plotAxes(svg, c, fs, o), w = WAVES[0];
      el('line', { x1: o.L, y1: ax.Y(1), x2: o.R, y2: ax.Y(1), stroke: c.faint, 'stroke-dasharray': '4 3' }, svg);
      fplot(svg, ax, o, w.f, { stroke: c.ink, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }, 600);
      fplot(svg, ax, o, function (x) { return psum(w, N, x, fej); }, { stroke: fej ? TEAL : RED, 'stroke-width': 2.4 }, 1400);
      var best = -9, bx = 0; for (var k = 1; k <= 3000; k++) { var x = 1.2 * k / 3000, y = psum(w, N, x, fej); if (y > best) { best = y; bx = x; } }
      el('circle', { cx: ax.X(bx), cy: ax.Y(best), r: 4.5, fill: fej ? TEAL : RED }, svg);
      var over = (best - 1) / 2 * 100;
      out.innerHTML = 'Highest point of the sum: <strong>' + best.toFixed(4) + '</strong> at x = ' + bx.toFixed(3) + '. ' +
        (fej ? 'Averaging the partial sums (weights 1 − n/(N+1)) gives <strong>no overshoot</strong>: Fejér sums never leave the range of the function, at the cost of a softer edge.'
             : 'Overshoot <strong>' + over.toFixed(2) + '%</strong> of the jump. More harmonics squeeze the ripple closer to the jump, but its height stays near <strong>8.95%</strong>: the Gibbs phenomenon.') +
        NOTE + 'The limit of the peak is (2/π)·Si(π) ≈ 1.1790, where Si is the sine integral. The sum still converges at every point, because the overshoot moves ever closer to the jump.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-cf9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A Fourier series writes a periodic function as a sum of…', options: ['Powers of x', 'Sines and cosines', 'Exponentials e^x', 'Straight lines'], answer: 1, explanation: 'Harmonics whose frequencies are whole-number multiples of the basic one.' },
      { question: 'Fourier developed his series to solve a problem about…', options: ['Planetary orbits', 'The flow of heat', 'Prime numbers', 'Light'], answer: 1, explanation: 'His Théorie analytique de la chaleur appeared in 1822.' },
      { question: 'In the heat equation, the sine mode sin nx decays like…', options: ['e^(−nt)', 'e^(−n²t)', '1/n', 'It does not decay'], answer: 1, explanation: 'So the higher modes, the sharp details, disappear first.' },
      { question: 'Why does multiplying by sin nx and averaging pick out bₙ?', options: ['Sines are always positive', 'Different harmonics are orthogonal: their products average to zero', 'Because sin nx = 1', 'It does not; it gives aₙ'], answer: 1, explanation: 'Only the matching harmonic survives the average.' },
      { question: 'A square wave contains…', options: ['Only even harmonics', 'Only odd harmonics', 'Every harmonic equally', 'Only the fundamental'], answer: 1, explanation: 'bₙ = 4/(nπ) for odd n and zero for even n.' },
      { question: 'Why do a triangle wave’s coefficients shrink faster than a square wave’s?', options: ['It is smaller', 'It has no jumps, only corners', 'It is periodic', 'They don’t'], answer: 1, explanation: 'Smoother functions have faster-decaying coefficients: 1/n² instead of 1/n.' },
      { question: 'At a jump, the Fourier series converges to…', options: ['The left value', 'The right value', 'The midpoint of the jump', 'Infinity'], answer: 2, explanation: 'Dirichlet proved this in 1829.' },
      { question: 'The Gibbs overshoot near a jump is about…', options: ['0%, it vanishes with more terms', '9% of the jump, however many terms', '50% of the jump', '1% per term'], answer: 1, explanation: 'About 8.95%; the ripple narrows but does not shrink.' },
      { question: 'An even function such as |x| has…', options: ['Only sine terms', 'Only cosine terms (and a constant)', 'No Fourier series', 'Only odd harmonics of sine'], answer: 1, explanation: 'Sines are odd, so they cannot contribute to an even function.' },
      { question: 'Whose 1899 letter to Nature explained the overshoot seen on Michelson’s machine?', options: ['Fourier', 'J. Willard Gibbs', 'Kelvin', 'Dirichlet'], answer: 1, explanation: 'Wilbraham had found it in 1848, but his paper was forgotten.' }
    ]);
  };
})();
