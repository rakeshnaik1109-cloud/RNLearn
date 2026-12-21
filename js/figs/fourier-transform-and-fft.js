/* ==========================================================================
   RNLearn — The Language of Change | The Fourier Transform and the FFT, Part 10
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
  var SER_PART = 10;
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
    { name: 'Foundations', color: '#d97706' },
    { name: 'Signals and sampling', color: '#dc2626' },
    { name: 'The digital age', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1805', icon: '🪐', era: 0, sec: 5, title: 'Gauss’s hidden algorithm', text: 'Fitting the orbits of the asteroids Pallas and Juno, Carl Friedrich Gauss devises a way of splitting a trigonometric fit into smaller ones: in essence the fast Fourier transform. It is published only after his death.' },
    { year: '1822', icon: '📘', era: 0, sec: 3, title: 'Fourier’s integral', text: 'Fourier’s book on heat includes, besides series, the integral formula for functions that do not repeat: the Fourier transform.' },
    { year: '1928', icon: '📠', era: 1, sec: 4, title: 'Nyquist’s rate', text: 'Harry Nyquist, studying telegraph signals, shows how many pulses per second a channel of given bandwidth can carry.' },
    { year: '1949', icon: '📡', era: 1, sec: 4, title: 'Shannon’s sampling theorem', text: 'Claude Shannon states clearly that a signal with no frequencies above B is completely determined by samples taken 2B times a second.' },
    { year: '1965', icon: '⚡', era: 2, sec: 5, title: 'Cooley and Tukey', text: 'James Cooley and John Tukey publish the fast Fourier transform, cutting the work for N points from N² to about N log N operations and making digital signal processing practical.' },
    { year: '1973', icon: '🧲', era: 2, sec: 7, title: 'Magnetic resonance imaging', text: 'Paul Lauterbur shows how magnetic field gradients can turn nuclear magnetic resonance into images. MRI scanners measure the Fourier transform of the body and invert it.' },
    { year: '1974', icon: '🧮', era: 2, sec: 7, title: 'The discrete cosine transform', text: 'Nasir Ahmed, T. Natarajan and K. R. Rao introduce the discrete cosine transform, which later becomes the heart of JPEG images and many video formats.' },
    { year: '1992', icon: '🖼️', era: 2, sec: 7, title: 'The JPEG standard', text: 'The JPEG image standard is published: pictures are stored as their cosine coefficients, keeping the large low-frequency ones and discarding most of the rest.' }
  ];
  FIG['fig-cf10-timeline'] = function (figEl) {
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
  var TAU = 2 * Math.PI;
  function fwhm(f, a, b, n) { var mx = 0, i, x, v, xs = []; for (i = 0; i <= n; i++) { x = a + (b - a) * i / n; v = Math.abs(f(x)); if (v > mx) mx = v; xs.push([x, v]); } var lo = null, hi = null; xs.forEach(function (q) { if (q[1] >= mx / 2) { if (lo === null) lo = q[0]; hi = q[0]; } }); return hi - lo; }

  /* -----------------------------------------------------------------------
     Figure: transform pairs and the uncertainty principle
     ----------------------------------------------------------------------- */
  FIG['fig-cf10-pair'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, s = 1;
    var PAIRS = [
      { name: 'Gaussian pulse', f: function (t) { return Math.exp(-t * t / (2 * s * s)); }, F: function (w) { return Math.exp(-s * s * w * w / 2); } },
      { name: 'Rectangular pulse', f: function (t) { return Math.abs(t) <= s ? 1 : 0; }, F: function (w) { return Math.abs(w) < 1e-9 ? 1 : Math.sin(s * w) / (s * w); } },
      { name: 'Wave packet', f: function (t) { return Math.exp(-t * t / (2 * s * s)) * Math.cos(6 * t); }, F: function (w) { return 0.5 * (Math.exp(-s * s * (w - 6) * (w - 6) / 2) + Math.exp(-s * s * (w + 6) * (w + 6) / 2)); } }
    ];
    var svgWrap = div('', container);
    var act = buttons(container, PAIRS.map(function (q) { return q.name; }), function (k) { mode = k; act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf10-pa-s', label: 'Pulse duration', min: 0.25, max: 3, step: 0.01, value: s, unit: '', onChange: function (v) { s = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'cf10-pa-s', s.toFixed(2));
      var q = PAIRS[mode], c = C(), A = newSVG(svgWrap, container, 300, 'A pulse in time and the size of its Fourier transform in frequency'), W = A.W, svg = A.svg, fs = A.fs;
      var narrow = W < 560;
      var o1 = narrow ? { L: 44, R: W - 14, T: 14, B: 124 } : { L: 48, R: W / 2 - 16, T: 14, B: 262 };
      var o2 = narrow ? { L: 44, R: W - 14, T: 156, B: 256 } : { L: W / 2 + 36, R: W - 14, T: 14, B: 262 };
      o1.x0 = -8; o1.x1 = 8; o1.y0 = -1.15; o1.y1 = 1.2; o1.xl = 'time t'; o1.yl = 'signal';
      o2.x0 = -12; o2.x1 = 12; o2.y0 = -0.3; o2.y1 = 1.2; o2.xl = 'angular frequency ω'; o2.yl = 'transform';
      var ax1 = plotAxes(svg, c, fs, o1); fplot(svg, ax1, o1, q.f, { stroke: BLUE, 'stroke-width': 2.4 }, 900);
      var ax2 = plotAxes(svg, c, fs, o2); fplot(svg, ax2, o2, q.F, { stroke: RED, 'stroke-width': 2.4 }, 900);
      var env = mode === 2 ? function (t) { return Math.exp(-t * t / (2 * s * s)); } : q.f;
      var dt = fwhm(env, -10, 10, 4000), dw = fwhm(function (w) { return mode === 2 ? Math.exp(-s * s * w * w / 2) : q.F(w); }, -40, 40, 16000);
      out.innerHTML = 'Width at half height: in time <strong>' + dt.toFixed(2) + '</strong>, in frequency <strong>' + dw.toFixed(2) + '</strong> (' + (mode === 2 ? 'of each peak' : 'of the central peak') + '). Their product is <strong>' + (dt * dw).toFixed(2) + '</strong>, whatever the duration. ' +
        (mode === 0 ? 'A Gaussian transforms into a Gaussian.' : mode === 1 ? 'A sharp-edged pulse has a spectrum with side lobes (the sinc function) that die away slowly, as in Part 9.' : 'A burst of a 6 rad/s wave has its spectrum centred on ±6; the shorter the burst, the less definite its frequency.') +
        NOTE + 'Squeeze a signal in time and its spectrum spreads, and vice versa. A short pulse cannot have a sharp frequency: this trade-off is the mathematics behind Heisenberg’s uncertainty principle.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: sampling and aliasing
     ----------------------------------------------------------------------- */
  FIG['fig-cf10-alias'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var f = 3, sr = 10;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf10-al-f', label: 'Signal frequency', min: 0, max: 20, step: 0.1, value: f, unit: '', onChange: function (v) { f = v; draw(); } });
    FIG.slider(ctr, { id: 'cf10-al-s', label: 'Sampling rate', min: 4, max: 40, step: 1, value: sr, unit: '', onChange: function (v) { sr = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'cf10-al-f', f.toFixed(1) + ' Hz'); setVal(container, 'cf10-al-s', sr + ' per s');
      var c = C(), A = newSVG(svgWrap, container, 260, 'A sine wave, its samples, and the lowest-frequency wave through the samples'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 48, R: W - 14, T: 14, B: 222, x0: 0, x1: 1, y0: -1.3, y1: 1.3, xl: 'time (s)' };
      var ax = plotAxes(svg, c, fs, o);
      var al = Math.abs(f - sr * Math.round(f / sr)), sign = (f - sr * Math.round(f / sr)) < 0 ? -1 : 1;
      fplot(svg, ax, o, function (t) { return Math.cos(TAU * f * t + 0.6); }, { stroke: BLUE, 'stroke-width': 1.4, 'stroke-opacity': 0.6 }, 1200);
      fplot(svg, ax, o, function (t) { return Math.cos(TAU * al * t + sign * 0.6); }, { stroke: RED, 'stroke-width': 2.2, 'stroke-dasharray': al < f - 1e-9 ? '6 4' : '' }, 600);
      for (var k = 0; k <= sr; k++) { var t = k / sr; el('circle', { cx: ax.X(t), cy: ax.Y(Math.cos(TAU * f * t + 0.6)), r: 4.5, fill: c.ink }, svg); }
      var ny = sr / 2;
      out.innerHTML = 'Nyquist frequency (half the sampling rate): <strong>' + ny.toFixed(1) + ' Hz</strong>. ' +
        (f <= ny + 1e-9 ? 'The signal at ' + f.toFixed(1) + ' Hz is below it, so the samples (dots) pin it down uniquely: the red reconstruction is the true wave.'
          : '<strong>Aliasing:</strong> the ' + f.toFixed(1) + ' Hz wave (blue) passes through exactly the same samples as a ' + al.toFixed(1) + ' Hz wave (red dashed). From the samples alone they are indistinguishable.') +
        NOTE + 'This is why wagon wheels seem to spin backwards in films, and why audio is sampled at 44 100 per second: just over twice the highest frequency people hear, about 20 000 Hz.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the fast Fourier transform
     ----------------------------------------------------------------------- */
  FIG['fig-cf10-fft'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var K = 10;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf10-ff-k', label: 'Number of samples N = 2^k', min: 3, max: 24, step: 1, value: K, unit: '', onChange: function (v) { K = v; draw(); } });
    var out = readout(container);
    function tm(sec) { return sec < 1e-3 ? (sec * 1e6).toFixed(1) + ' µs' : sec < 1 ? (sec * 1e3).toFixed(1) + ' ms' : sec < 120 ? sec.toFixed(1) + ' s' : sec < 7200 ? (sec / 60).toFixed(0) + ' min' : sec < 172800 ? (sec / 3600).toFixed(1) + ' hours' : (sec / 86400).toFixed(0) + ' days'; }
    function draw() {
      var N = Math.pow(2, K);
      setVal(container, 'cf10-ff-k', 'N = ' + N.toLocaleString('en-GB'));
      var c = C(), A = newSVG(svgWrap, container, 300, 'Left: the butterfly diagram of an eight-point FFT. Right: operation counts of the direct method and the FFT'), W = A.W, svg = A.svg, fs = A.fs;
      var narrow = W < 560;
      var bx = narrow ? { L: 30, R: W - 30, T: 16, B: 130 } : { L: 40, R: W * 0.42, T: 24, B: 256 };
      var o = narrow ? { L: 52, R: W - 14, T: 160, B: 262 } : { L: W * 0.42 + 70, R: W - 14, T: 14, B: 256 };
      var order = [0, 4, 2, 6, 1, 5, 3, 7], cols = [AMBER, RED, TEAL];
      function P(stage, j) { return [bx.L + (bx.R - bx.L) * stage / 3, bx.T + (bx.B - bx.T) * j / 7]; }
      for (var st = 0; st < 3; st++) for (var j = 0; j < 8; j++) { var a = P(st, j), b = P(st + 1, j), d = P(st + 1, j ^ (1 << st)); el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: cols[st], 'stroke-width': 1.3 }, svg); el('line', { x1: a[0], y1: a[1], x2: d[0], y2: d[1], stroke: cols[st], 'stroke-width': 1.3 }, svg); }
      for (st = 0; st <= 3; st++) for (j = 0; j < 8; j++) { var p = P(st, j); el('circle', { cx: p[0], cy: p[1], r: 3.5, fill: c.ink }, svg); }
      for (j = 0; j < 8; j++) { var p0 = P(0, j), p3 = P(3, j); txt(svg, p0[0] - 8, p0[1] + 4, 'x' + order[j], { anchor: 'end', size: fs(narrow ? 9 : 10), fill: c.ink2 }); txt(svg, p3[0] + 8, p3[1] + 4, 'X' + j, { anchor: 'start', size: fs(narrow ? 9 : 10), fill: c.ink2 }); }
      o.x0 = 3; o.x1 = 24; o.y0 = 0; o.y1 = 15; o.xl = 'k (N = 2^k)'; o.yl = 'log₁₀ operations';
      o.xt = [[4, '16'], [8, '256'], [12, '4k'], [16, '65k'], [20, '1M'], [24, '16M']]; o.yt = [[0, '1'], [5, '10⁵'], [10, '10¹⁰'], [15, '10¹⁵']];
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (k) { return 2 * k * Math.log10(2); }, { stroke: RED, 'stroke-width': 2.2 });
      fplot(svg, ax, o, function (k) { return Math.log10(Math.pow(2, k) * k); }, { stroke: TEAL, 'stroke-width': 2.2 });
      el('line', { x1: ax.X(K), y1: o.T, x2: ax.X(K), y2: o.B, stroke: c.muted, 'stroke-dasharray': '3 3' }, svg);
      legend(svg, [[RED, 'direct: N²'], [TEAL, 'FFT: N log₂N']], o.L + 8, o.T + 12, fs, c);
      var d = N * N, ff = N * K;
      out.innerHTML = 'N = ' + N.toLocaleString('en-GB') + ' samples. Direct DFT: about <strong>' + d.toExponential(2) + '</strong> operations (' + tm(d / 1e9) + ' at a billion per second). FFT: about <strong>' + ff.toExponential(2) + '</strong> (' + tm(ff / 1e9) + '). Speed-up <strong>' + Math.round(N / K).toLocaleString('en-GB') + '×</strong>.' +
        NOTE + 'The butterfly diagram (left) is an 8-point FFT: three stages, each combining pairs. Each stage halves the problem, so N points need only log₂N stages of N/2 butterflies, instead of N² multiplications.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: filtering with the DFT
     ----------------------------------------------------------------------- */
  FIG['fig-cf10-filter'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var cut = 10, noise = 0.6, N = 256;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf10-fi-c', label: 'Low-pass cut-off', min: 1, max: 64, step: 1, value: cut, unit: '', onChange: function (v) { cut = v; draw(); } });
    FIG.slider(ctr, { id: 'cf10-fi-n', label: 'Noise level', min: 0, max: 1.5, step: 0.01, value: noise, unit: '', onChange: function (v) { noise = v; draw(); } });
    var out = readout(container);
    var r = rng(20261221), Z = []; for (var i = 0; i < N; i++) Z.push(gauss(r));
    function clean(t) { return Math.sin(TAU * 3 * t) + 0.6 * Math.sin(TAU * 7 * t + 1); }
    function draw() {
      setVal(container, 'cf10-fi-c', cut + ' Hz'); setVal(container, 'cf10-fi-n', noise.toFixed(2));
      var x = [], k, n; for (n = 0; n < N; n++) x.push(clean(n / N) + noise * Z[n]);
      var re = [], im = []; for (k = 0; k < N; k++) { var a = 0, b = 0; for (n = 0; n < N; n++) { var th = -TAU * k * n / N; a += x[n] * Math.cos(th); b += x[n] * Math.sin(th); } re.push(a); im.push(b); }
      var y = []; for (n = 0; n < N; n++) { var s = 0; for (k = 0; k < N; k++) { var kk = k <= N / 2 ? k : N - k; if (kk > cut) continue; var th2 = TAU * k * n / N; s += re[k] * Math.cos(th2) - im[k] * Math.sin(th2); } y.push(s / N); }
      var c = C(), A = newSVG(svgWrap, container, 340, 'A noisy signal, its spectrum with a low-pass cut-off, and the filtered signal'), W = A.W, svg = A.svg, fs = A.fs;
      var o1 = { L: 48, R: W - 14, T: 14, B: 160, x0: 0, x1: 1, y0: -3, y1: 3, xl: 'time (s)', yl: 'signal' };
      var o2 = { L: 48, R: W - 14, T: 196, B: 300, x0: 0, x1: 64, y0: 0, y1: 1.1, xl: 'frequency (Hz)', yl: 'size' };
      var ax1 = plotAxes(svg, c, fs, o1), g = clipG(svg, o1.L, o1.T, o1.R - o1.L, o1.B - o1.T);
      poly(g, x.map(function (v, n) { return [n / N, v]; }), ax1.X, ax1.Y, { stroke: c.faint, 'stroke-width': 1, fill: 'none' });
      fplot(svg, ax1, o1, clean, { stroke: c.ink, 'stroke-width': 1.3, 'stroke-dasharray': '4 3' }, 400);
      poly(g, y.map(function (v, n) { return [n / N, v]; }), ax1.X, ax1.Y, { stroke: RED, 'stroke-width': 2.2, fill: 'none' });
      var ax2 = plotAxes(svg, c, fs, o2), bw = Math.max(1.5, (ax2.X(1) - ax2.X(0)) * 0.7);
      el('rect', { x: ax2.X(cut + 0.5), y: o2.T, width: o2.R - ax2.X(cut + 0.5), height: o2.B - o2.T, fill: c.faint, 'fill-opacity': 0.25 }, svg);
      for (k = 1; k <= 64; k++) { var m = 2 * Math.hypot(re[k], im[k]) / N, h = Math.min(o2.y1, m); el('rect', { x: ax2.X(k) - bw / 2, y: ax2.Y(h), width: bw, height: ax2.Y(0) - ax2.Y(h), fill: k <= cut ? RED : c.muted }, svg); }
      var e0 = 0, e1 = 0; for (n = 0; n < N; n++) { var cv = clean(n / N); e0 += Math.pow(x[n] - cv, 2) / N; e1 += Math.pow(y[n] - cv, 2) / N; }
      out.innerHTML = 'The true signal (dashed) is a 3 Hz plus a 7 Hz wave; random noise spreads over every frequency (grey bars). Keeping frequencies up to <strong>' + cut + ' Hz</strong> and inverting the transform gives the red curve. ' +
        'Error before filtering: <strong>' + Math.sqrt(e0).toFixed(3) + '</strong>; after: <strong>' + Math.sqrt(e1).toFixed(3) + '</strong>. ' +
        (cut < 7 ? '<strong>The cut-off is too low:</strong> it removes part of the signal itself.' : cut > 25 ? 'A high cut-off lets most of the noise through.' : 'A cut-off just above the signal’s frequencies removes most of the noise.') +
        NOTE + 'Multiplying the spectrum by a mask is the same as convolving (smoothing) the signal in time: the convolution theorem. Here the samples are synthetic.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-cf10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The Fourier transform extends Fourier series to signals that…', options: ['Are always zero', 'Do not repeat', 'Are polynomials', 'Have jumps'], answer: 1, explanation: 'Letting the period grow without limit turns the sum over harmonics into an integral over all frequencies.' },
      { question: 'The Fourier transform of a Gaussian is…', options: ['A square pulse', 'A Gaussian', 'A sine wave', 'Zero'], answer: 1, explanation: 'Wide in time means narrow in frequency, and vice versa.' },
      { question: 'Making a pulse shorter in time makes its spectrum…', options: ['Narrower', 'Wider', 'Unchanged', 'Disappear'], answer: 1, explanation: 'The product of the widths stays constant: the uncertainty principle.' },
      { question: 'To capture frequencies up to 20 000 Hz you must sample at least…', options: ['10 000 times a second', '20 000 times a second', '40 000 times a second', '1 000 times a second'], answer: 2, explanation: 'Twice the highest frequency: the Nyquist–Shannon sampling theorem. CDs use 44 100.' },
      { question: 'Aliasing is…', options: ['A rounding error', 'A high frequency masquerading as a low one after sampling', 'A type of filter', 'Noise in amplifiers'], answer: 1, explanation: 'Sampling too slowly makes different frequencies indistinguishable.' },
      { question: 'A direct DFT of N points takes about N² operations. The FFT takes about…', options: ['N³', 'N log N', '√N', 'N²/2'], answer: 1, explanation: 'For a million points, about 20 million rather than a trillion.' },
      { question: 'Who published the FFT in 1965?', options: ['Shannon and Nyquist', 'Cooley and Tukey', 'Fourier and Dirichlet', 'Gauss and Weber'], answer: 1, explanation: 'Gauss had found the idea in 1805 but it lay unpublished.' },
      { question: 'The convolution theorem says that convolving two signals corresponds to…', options: ['Adding their spectra', 'Multiplying their spectra', 'Differentiating', 'Nothing'], answer: 1, explanation: 'Filtering in time is multiplication in frequency.' },
      { question: 'JPEG compression stores images as…', options: ['Raw pixels', 'Coefficients of a discrete cosine transform', 'Fourier series in time', 'Text'], answer: 1, explanation: 'Small high-frequency coefficients are rounded away.' },
      { question: 'MRI scanners measure…', options: ['X-ray shadows', 'The Fourier transform of the image', 'Sound echoes', 'Temperature'], answer: 1, explanation: 'Field gradients encode position as frequency; an inverse FFT forms the image.' }
    ]);
  };
})();
