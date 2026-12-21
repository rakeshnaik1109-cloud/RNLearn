/* ==========================================================================
   RNLearn — The Language of Change | The Integral, Part 4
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
  var SER_PART = 4;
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
    { name: 'Exhaustion', color: '#d97706' },
    { name: 'Towards the fundamental theorem', color: '#dc2626' },
    { name: 'Rigour', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: 'c. 370 BC', icon: '🏺', era: 0, sec: 3, title: 'Eudoxus’s method of exhaustion', text: 'Eudoxus of Cnidus shows how to prove areas and volumes by squeezing them between ever closer inner and outer approximations. Euclid’s <em>Elements</em> preserves his method.' },
    { year: 'c. 250 BC', icon: '🔺', era: 0, sec: 3, title: 'Archimedes squares the parabola', text: 'In <em>Quadrature of the Parabola</em>, Archimedes fills a parabolic segment with triangles and proves its area is exactly 4/3 of the first triangle.' },
    { year: '1635', icon: '📚', era: 1, sec: 4, title: 'Cavalieri’s indivisibles', text: 'Bonaventura Cavalieri treats areas as made of infinitely many lines and volumes of infinitely many slices, and finds areas under powers of x.' },
    { year: '1656', icon: '∞', era: 1, sec: 4, title: 'Wallis’s <em>Arithmetica infinitorum</em>', text: 'John Wallis finds areas under xⁿ by summing patterns of numbers, and introduces the symbol ∞.' },
    { year: '1670', icon: '📐', era: 1, sec: 6, title: 'Barrow’s geometric theorem', text: 'Isaac Barrow publishes a geometric result equivalent to the fundamental theorem: finding tangents and finding areas are inverse problems. James Gregory had found a version in 1668.' },
    { year: '1675', icon: '∫', era: 1, sec: 5, title: 'The integral sign', text: 'On 29 October 1675 Leibniz writes ∫, a long S for <em>summa</em>, for the first time, and soon sees that summing and differencing undo each other.' },
    { year: '1686', icon: '📰', era: 1, sec: 7, title: 'Integration in print', text: 'Leibniz publishes his integral calculus in the <em>Acta Eruditorum</em>, using the ∫ sign in print for the first time.' },
    { year: '1854', icon: '▦', era: 2, sec: 4, title: 'Riemann’s integral', text: 'Bernhard Riemann defines the integral as the limit of sums of thin rectangles, the definition taught today. It was published in 1868.' },
    { year: '1902', icon: '🧮', era: 2, sec: 5, title: 'Lebesgue’s integral', text: 'Henri Lebesgue publishes a more powerful integral that slices by height instead of by position, and can handle far wilder functions.' }
  ];
  FIG['fig-cf4-timeline'] = function (figEl) {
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
     Figure: Archimedes fills the parabola with triangles
     ----------------------------------------------------------------------- */
  FIG['fig-cf4-arch'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var L = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf4-ar-n', label: 'Stages of triangles', min: 1, max: 8, step: 1, value: L, unit: '', onChange: function (v) { L = v; draw(); } });
    var out = readout(container);
    var COLS = [BLUE, AMBER, GREEN, PURPLE, RED, TEAL, BLUE, AMBER];
    function P(x) { return 1 - x * x; }
    function draw() {
      setVal(container, 'cf4-ar-n', L + (L === 1 ? ' stage' : ' stages'));
      var c = C(), A = newSVG(svgWrap, container, 270, 'A parabolic segment filled with triangles in stages'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 30, R: W - 14, T: 14, B: 250, x0: -1.15, x1: 1.15, y0: -0.05, y1: 1.08 };
      var sx = Math.min((o.R - o.L) / (o.x1 - o.x0), (o.B - o.T) / (o.y1 - o.y0) * 1.6), cx = (o.L + o.R) / 2;
      function X(x) { return cx + x * sx; } function Y(y) { return o.B - (y - o.y0) / (o.y1 - o.y0) * (o.B - o.T); }
      var segs = [[-1, 1]], total = 0, k, areas = [];
      for (k = 0; k < L; k++) {
        var next = [], add = 0;
        segs.forEach(function (s) {
          var a = s[0], b = s[1], m = (a + b) / 2;
          var tri = Math.abs((a * (P(m) - P(b)) + m * (P(b) - P(a)) + b * (P(a) - P(m))) / 2);
          add += tri;
          el('polygon', { points: [X(a) + ',' + Y(P(a)), X(m) + ',' + Y(P(m)), X(b) + ',' + Y(P(b))].join(' '), fill: COLS[k], 'fill-opacity': 0.45, stroke: COLS[k], 'stroke-width': 0.8 }, svg);
          next.push([a, m], [m, b]);
        });
        areas.push(add); total += add; segs = next;
      }
      var pts = []; for (var i = 0; i <= 200; i++) { var x = -1.1 + 2.2 * i / 200; pts.push(X(x) + ',' + Y(P(x))); }
      el('polyline', { points: pts.join(' '), fill: 'none', stroke: c.ink, 'stroke-width': 2.2 }, svg);
      el('line', { x1: X(-1.1), y1: Y(0), x2: X(1.1), y2: Y(0), stroke: c.ink, 'stroke-width': 1.5 }, svg);
      var first = areas[0], exact = first * 4 / 3;
      out.innerHTML = 'The first triangle has area 1 (in units where it is 1). Each new stage adds triangles whose total area is a quarter of the stage before: ' +
        areas.map(function (a, j) { return '<span style="color:' + COLS[j] + '">' + (j === 0 ? '1' : '1/' + Math.pow(4, j)) + '</span>'; }).join(' + ') +
        ' = <strong>' + (total / first).toFixed(6) + '</strong>. The segment’s area is exactly <strong>4/3 = 1.333333</strong>; still uncovered: ' + ((exact - total) / first).toFixed(6) + '.' +
        NOTE + 'Archimedes proved the total cannot be more or less than 4/3: the method of exhaustion, an ancient form of the limit.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Riemann sums
     ----------------------------------------------------------------------- */
  FIG['fig-cf4-riemann'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var F = [
      { name: 'x² on [0, 2]', f: function (x) { return x * x; }, a: 0, b: 2, y0: -0.3, y1: 4.4, I: 8 / 3, Il: '8/3' },
      { name: 'sin x on [0, π]', f: Math.sin, a: 0, b: Math.PI, y0: -0.15, y1: 1.2, I: 2, Il: '2' },
      { name: 'e^(−x²) on [−2, 2]', f: function (x) { return Math.exp(-x * x); }, a: -2, b: 2, y0: -0.1, y1: 1.15, I: 1.7641627815, Il: '1.76416…' },
      { name: '1/x on [1, 4]', f: function (x) { return 1 / x; }, a: 1, b: 4, y0: -0.1, y1: 1.15, I: Math.log(4), Il: 'ln 4' }
    ];
    var RULES = ['Left ends', 'Right ends', 'Midpoints'];
    var fi = 0, ri = 0, n = 6;
    var svgWrap = div('', container);
    var act = buttons(container, F.map(function (q) { return q.name; }), function (i) { fi = i; draw(); });
    var act2 = buttons(container, RULES, function (i) { ri = i; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf4-ri-n', label: 'Number of rectangles', min: 1, max: 100, step: 1, value: n, unit: '', onChange: function (v) { n = v; draw(); } });
    var out = readout(container);
    function sum(q, r, N) { var h = (q.b - q.a) / N, s = 0; for (var k = 0; k < N; k++) s += q.f(q.a + (k + [0, 1, 0.5][r]) * h); return s * h; }
    function draw() {
      act(fi); act2(ri);
      setVal(container, 'cf4-ri-n', 'n = ' + n);
      var q = F[fi], h = (q.b - q.a) / n, S = sum(q, ri, n), err = S - q.I;
      var c = C(), A = newSVG(svgWrap, container, 270, 'A curve with the area beneath it approximated by rectangles'), W = A.W, svg = A.svg, fs = A.fs;
      var pad = (q.b - q.a) * 0.08, o = { L: 44, R: W - 14, T: 14, B: 236, x0: q.a - pad, x1: q.b + pad, y0: q.y0, y1: q.y1, xl: 'x', yl: 'y' };
      var ax = plotAxes(svg, c, fs, o);
      for (var k = 0; k < n; k++) {
        var xl = q.a + k * h, hv = q.f(xl + [0, 1, 0.5][ri] * h);
        el('rect', { x: ax.X(xl), y: ax.Y(Math.max(hv, 0)), width: Math.max(0.5, ax.X(xl + h) - ax.X(xl)), height: Math.abs(ax.Y(hv) - ax.Y(0)), fill: BLUE, 'fill-opacity': 0.25, stroke: n > 60 ? 'none' : BLUE, 'stroke-width': 0.8 }, svg);
        if (n <= 30) el('circle', { cx: ax.X(xl + [0, 1, 0.5][ri] * h), cy: ax.Y(hv), r: 2.5, fill: RED }, svg);
      }
      fplot(svg, ax, o, q.f, { stroke: c.ink, 'stroke-width': 2.2 });
      var rows = [4, 16, 64].map(function (N) { var e = sum(q, ri, N) - q.I; return '<tr><td style="padding:0 0.8rem 0 0;">n = ' + N + '</td><td style="padding:0 0.8rem 0 0;">' + sum(q, ri, N).toFixed(6) + '</td><td>error ' + e.toExponential(1) + '</td></tr>'; }).join('');
      out.innerHTML = 'Sum of ' + n + ' rectangles, each ' + h.toFixed(3) + ' wide, heights from the ' + RULES[ri].toLowerCase().replace('ends', 'end of each strip').replace('midpoints', 'middle of each strip') + ': <strong>' + S.toFixed(5) + '</strong>. Exact area ' + q.Il + ' = ' + q.I.toFixed(5) + '; error <strong>' + err.toExponential(2) + '</strong>.' +
        '<table style="margin-top:0.4rem;font-variant-numeric:tabular-nums;font-size:0.86rem;">' + rows + '</table>' +
        NOTE + (ri === 2 ? 'Midpoint sums are far better: quadrupling n cuts the error about 16-fold, against 4-fold for left or right ends.' : 'With left or right ends, quadrupling n cuts the error about fourfold. Try the midpoints.') + ' The integral is the limit as n → ∞.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the fundamental theorem — the area function
     ----------------------------------------------------------------------- */
  FIG['fig-cf4-ftc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var F = [
      { name: 'f(t) = t', f: function (t) { return t; }, A: function (x) { return x * x / 2; }, x1: 3, y0: -0.3, y1: 3.2, a0: -0.3, a1: 4.8, Al: 'x²/2' },
      { name: 'f(t) = cos t', f: Math.cos, A: Math.sin, x1: 7, y0: -1.2, y1: 1.2, a0: -1.2, a1: 1.2, Al: 'sin x' },
      { name: 'f(t) = 1/(1 + t)', f: function (t) { return 1 / (1 + t); }, A: function (x) { return Math.log(1 + x); }, x1: 6, y0: -0.1, y1: 1.1, a0: -0.1, a1: 2.1, Al: 'ln(1 + x)' },
      { name: 'A wave', f: function (t) { return Math.sin(2 * t) + 0.4; }, A: function (x) { return (1 - Math.cos(2 * x)) / 2 + 0.4 * x; }, x1: 6, y0: -0.8, y1: 1.6, a0: -0.2, a1: 3.4, Al: '(1 − cos 2x)/2 + 0.4x' }
    ];
    var fi = 0, u = 0.5;
    var svgWrap = div('', container);
    var act = buttons(container, F.map(function (q) { return q.name; }), function (i) { fi = i; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf4-ft-x', label: 'Upper limit x', min: 0, max: 1, step: 0.002, value: u, unit: '', onChange: function (v) { u = v; draw(); } });
    var out = readout(container);
    function draw() {
      act(fi);
      var q = F[fi], x = u * q.x1;
      setVal(container, 'cf4-ft-x', 'x = ' + x.toFixed(2));
      var c = C(), A = newSVG(svgWrap, container, 440, 'Top: a function with the area under it shaded up to x. Bottom: the area as a function of x, whose slope equals the height of the top curve'), W = A.W, svg = A.svg, fs = A.fs;
      var o1 = { L: 46, R: W - 14, T: 22, B: 196, x0: 0, x1: q.x1, y0: q.y0, y1: q.y1, yl: 'f(t)' };
      var o2 = { L: 46, R: W - 14, T: 236, B: 410, x0: 0, x1: q.x1, y0: q.a0, y1: q.a1, xl: 'x', yl: 'A(x)' };
      txt(svg, o1.L + 6, 14, 'the rate f, with the area from 0 to x shaded', { anchor: 'start', size: fs(10), fill: c.ink2 });
      txt(svg, o2.L + 6, 228, 'the accumulated area A(x) = ' + q.Al, { anchor: 'start', size: fs(10), fill: c.ink2 });
      var a1 = plotAxes(svg, c, fs, o1), a2 = plotAxes(svg, c, fs, o2);
      var g = clipG(svg, o1.L, o1.T, o1.R - o1.L, o1.B - o1.T), N = 160;
      for (var i = 0; i < N; i++) {
        var ta = x * i / N, tb = x * (i + 1) / N, v = q.f((ta + tb) / 2);
        el('rect', { x: a1.X(ta), y: a1.Y(Math.max(v, 0)), width: a1.X(tb) - a1.X(ta) + 0.4, height: Math.abs(a1.Y(v) - a1.Y(0)), fill: v >= 0 ? GREEN : RED, 'fill-opacity': 0.3 }, g);
      }
      fplot(svg, a1, o1, q.f, { stroke: c.ink, 'stroke-width': 2.2 });
      el('line', { x1: a1.X(x), y1: a1.Y(0), x2: a1.X(x), y2: a1.Y(q.f(x)), stroke: RED, 'stroke-width': 2.5 }, g);
      fplot(svg, a2, o2, q.A, { stroke: c.faint, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' });
      fplot(svg, a2, { x0: 0, x1: Math.max(x, 1e-6), y0: q.a0, y1: q.a1, L: o2.L, R: o2.R, T: o2.T, B: o2.B }, q.A, { stroke: BLUE, 'stroke-width': 2.4 });
      var g2 = clipG(svg, o2.L, o2.T, o2.R - o2.L, o2.B - o2.T), m = q.f(x), Ax = q.A(x), w = q.x1 * 0.12;
      el('line', { x1: a2.X(x - w), y1: a2.Y(Ax - m * w), x2: a2.X(x + w), y2: a2.Y(Ax + m * w), stroke: RED, 'stroke-width': 2 }, g2);
      el('circle', { cx: a2.X(x), cy: a2.Y(Ax), r: 5, fill: RED }, g2);
      el('line', { x1: a1.X(x), y1: o1.T, x2: a1.X(x), y2: o2.B, stroke: c.muted, 'stroke-dasharray': '2 3' }, svg);
      out.innerHTML = 'Area from 0 to x = ' + x.toFixed(2) + ': A(x) = <strong>' + Ax.toFixed(4) + '</strong>. Height of the rate curve at x: f(x) = <strong>' + m.toFixed(4) + '</strong>, and that is exactly the slope of the red tangent to A below. ' +
        'Push x a little further, by dx, and the area grows by a thin strip of height f(x): dA = f(x) dx.' +
        NOTE + 'The fundamental theorem of calculus: the derivative of the area function is the original function, A′(x) = f(x). Areas below the axis (red) count as negative.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: net change — displacement and distance
     ----------------------------------------------------------------------- */
  FIG['fig-cf4-net'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = 60;
    function v(t) { return 3 * Math.sin(2 * Math.PI * t / 50) + 0.6 * Math.sin(2 * Math.PI * t / 13); }
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf4-ne-t', label: 'End time', min: 1, max: 100, step: 0.5, value: T, unit: '', onChange: function (x) { T = x; draw(); } });
    var out = readout(container);
    function integ(f, a, b) { var N = 2000, h = (b - a) / N, s = 0; for (var k = 0; k < N; k++) s += f(a + (k + 0.5) * h); return s * h; }
    function draw() {
      setVal(container, 'cf4-ne-t', T.toFixed(1) + ' s');
      var c = C(), A = newSVG(svgWrap, container, 270, 'The velocity of a lift moving up and down, with areas above and below the axis shaded'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 46, R: W - 14, T: 14, B: 236, x0: 0, x1: 100, y0: -4.2, y1: 4.2, xl: 'time, s', yl: 'velocity, m/s (up +)' };
      var ax = plotAxes(svg, c, fs, o), N = 300;
      for (var i = 0; i < N; i++) {
        var ta = T * i / N, tb = T * (i + 1) / N, vv = v((ta + tb) / 2);
        el('rect', { x: ax.X(ta), y: ax.Y(Math.max(vv, 0)), width: ax.X(tb) - ax.X(ta) + 0.4, height: Math.abs(ax.Y(vv) - ax.Y(0)), fill: vv >= 0 ? GREEN : RED, 'fill-opacity': 0.35 }, svg);
      }
      fplot(svg, ax, o, v, { stroke: c.ink, 'stroke-width': 2.2 });
      el('line', { x1: ax.X(T), y1: o.T, x2: ax.X(T), y2: o.B, stroke: BLUE, 'stroke-width': 1.5 }, svg);
      var up = integ(function (t) { return Math.max(v(t), 0); }, 0, T), dn = integ(function (t) { return Math.max(-v(t), 0); }, 0, T);
      out.innerHTML = 'A synthetic lift journey. Green area (going up): <strong>' + up.toFixed(1) + ' m</strong>. Red area (going down): <strong>' + dn.toFixed(1) + ' m</strong>. ' +
        'The integral of velocity counts red as negative: displacement = ' + up.toFixed(1) + ' − ' + dn.toFixed(1) + ' = <strong>' + (up - dn).toFixed(1) + ' m</strong> from the start. The total distance travelled is the integral of speed |v|: <strong>' + (up + dn).toFixed(1) + ' m</strong>.' +
        NOTE + 'An integral of a rate gives the net change in the quantity: ∫ v dt = change in position.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-cf4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Archimedes showed that a parabolic segment has area…', options: ['Equal to its first triangle', '4/3 of its first triangle', '2 times its first triangle', 'π times its first triangle'], answer: 1, explanation: '1 + 1/4 + 1/16 + … = 4/3.' },
      { question: 'A Riemann sum approximates an area by…', options: ['Triangles', 'Thin rectangles', 'Circles', 'A single trapezium'], answer: 1, explanation: 'Sum of height × width over thin strips.' },
      { question: 'The definite integral ∫₀² x² dx equals…', options: ['4', '8/3', '2', '8'], answer: 1, explanation: 'x³/3 from 0 to 2: 8/3.' },
      { question: 'The fundamental theorem of calculus says that…', options: ['Every function has an integral', 'Differentiation and integration undo each other', 'Areas are always positive', 'Integrals are limits of derivatives'], answer: 1, explanation: 'The derivative of the area function is the original function.' },
      { question: 'An antiderivative of cos x is…', options: ['−sin x', 'sin x', 'cos x', '−cos x'], answer: 1, explanation: 'Because the derivative of sin x is cos x.' },
      { question: 'Why does an indefinite integral carry a “+ C”?', options: ['For luck', 'Adding a constant does not change the derivative', 'It is the error', 'C stands for calculus'], answer: 1, explanation: 'All antiderivatives differ by a constant.' },
      { question: 'The integral of velocity over a time interval gives…', options: ['The acceleration', 'The total distance always', 'The displacement (net change in position)', 'The average speed'], answer: 2, explanation: 'Motion backwards counts as negative.' },
      { question: 'Area below the x axis contributes to a definite integral…', options: ['Positively', 'Negatively', 'Nothing', 'Twice'], answer: 1, explanation: 'Integrals measure signed area.' },
      { question: 'Who first wrote the integral sign ∫?', options: ['Newton', 'Leibniz', 'Riemann', 'Archimedes'], answer: 1, explanation: 'In 1675, a long S for <em>summa</em>.' },
      { question: 'For the same number of strips, which rule is usually most accurate?', options: ['Left ends', 'Right ends', 'Midpoints', 'They are equal'], answer: 2, explanation: 'Midpoint errors on either side of each strip largely cancel.' }
    ]);
  };
})();
