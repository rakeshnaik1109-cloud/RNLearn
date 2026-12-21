/* ==========================================================================
   RNLearn — The Language of Change | Integrals at Work, Part 5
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
  var SER_PART = 5;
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
    { name: 'Slicing solids', color: '#d97706' },
    { name: 'Chance, work and better rules', color: '#dc2626' },
    { name: 'Integrals by computer', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: 'c. 225 BC', icon: '⚪', era: 0, sec: 4, title: 'The sphere and the cylinder', text: 'Archimedes proves that a sphere has two-thirds the volume of the cylinder that encloses it, and asks for the figure to be carved on his tomb.' },
    { year: '1615', icon: '🍷', era: 0, sec: 4, title: 'Kepler slices barrels', text: 'In his book on wine barrels, Kepler finds volumes by slicing solids into thin discs and adding them up.' },
    { year: '1635', icon: '🥞', era: 0, sec: 4, title: 'Cavalieri’s principle', text: 'Cavalieri states that solids whose slices at every height have equal areas have equal volumes: a stack of coins has the same volume, straight or slanted.' },
    { year: '1733', icon: '🔔', era: 1, sec: 6, title: 'The bell curve appears', text: 'Abraham de Moivre finds that the chances of many coin tosses follow a smooth bell-shaped curve, and computes probabilities as areas under it.' },
    { year: '1743', icon: '〽️', era: 1, sec: 8, title: 'Simpson’s rule', text: 'Thomas Simpson publishes the rule, fitting parabolas through groups of three points, that still bears his name.' },
    { year: '1777', icon: '🪡', era: 1, sec: 6, title: 'Buffon’s needle', text: 'Georges-Louis Leclerc, Comte de Buffon, shows that the chance of a dropped needle crossing a line can be found by integration, and involves π.' },
    { year: '1809', icon: '🔭', era: 1, sec: 6, title: 'Gauss and errors', text: 'Carl Friedrich Gauss derives the normal distribution as the law of measurement errors in his work on planetary orbits.' },
    { year: '1829', icon: '⚙️', era: 1, sec: 5, title: 'Work defined', text: 'Gaspard-Gustave Coriolis names the integral of force over distance “travail”, work, giving engineers a precise measure of what machines do.' },
    { year: '1949', icon: '🎲', era: 2, sec: 8, title: 'The Monte Carlo method', text: 'Nicholas Metropolis and Stanislaw Ulam publish the method of estimating integrals with random numbers, developed for nuclear weapons calculations at Los Alamos.' }
  ];
  FIG['fig-cf5-timeline'] = function (figEl) {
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
     Figure: the average value of a function
     ----------------------------------------------------------------------- */
  FIG['fig-cf5-avg'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var F = [
      { name: 'A day’s temperature', f: function (t) { return 14 + 6 * Math.sin(2 * Math.PI * (t - 9) / 24); }, x0: 0, x1: 24, y0: 0, y1: 24, xl: 'hour of the day', yl: '°C', u: ' °C', a: 0, b: 24 },
      { name: 'Solar power', f: function (t) { return t < 6 || t > 18 ? 0 : 4 * Math.pow(Math.sin(Math.PI * (t - 6) / 12), 1.5); }, x0: 0, x1: 24, y0: 0, y1: 4.6, xl: 'hour of the day', yl: 'power, kW', u: ' kW', a: 0, b: 24 },
      { name: 'y = x²', f: function (x) { return x * x; }, x0: 0, x1: 3, y0: 0, y1: 9.5, xl: 'x', yl: 'y', u: '', a: 0, b: 3 }
    ];
    var fi = 0, a = 0, b = 24;
    var svgWrap = div('', container);
    var act = buttons(container, F.map(function (q) { return q.name; }), function (i) { fi = i; a = F[i].a; b = F[i].b; setR(container, 'cf5-av-a', 0); setR(container, 'cf5-av-b', 1); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf5-av-a', label: 'Start of interval', min: 0, max: 0.95, step: 0.005, value: 0, unit: '', onChange: function (v) { var q = F[fi]; a = q.x0 + v * (q.x1 - q.x0); if (b <= a + 0.02 * (q.x1 - q.x0)) b = Math.min(q.x1, a + 0.05 * (q.x1 - q.x0)); draw(); } });
    FIG.slider(ctr, { id: 'cf5-av-b', label: 'End of interval', min: 0.05, max: 1, step: 0.005, value: 1, unit: '', onChange: function (v) { var q = F[fi]; b = q.x0 + v * (q.x1 - q.x0); if (a >= b - 0.02 * (q.x1 - q.x0)) a = Math.max(q.x0, b - 0.05 * (q.x1 - q.x0)); draw(); } });
    var out = readout(container);
    function draw() {
      act(fi);
      var q = F[fi]; setVal(container, 'cf5-av-a', a.toFixed(2)); setVal(container, 'cf5-av-b', b.toFixed(2));
      var N = 1000, h = (b - a) / N, I = 0; for (var k = 0; k < N; k++) I += q.f(a + (k + 0.5) * h); I *= h; var m = I / (b - a);
      var c = C(), A = newSVG(svgWrap, container, 270, 'A function with its average value over an interval drawn as a horizontal line'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 46, R: W - 14, T: 14, B: 236, x0: q.x0, x1: q.x1, y0: q.y0, y1: q.y1, xl: q.xl, yl: q.yl };
      var ax = plotAxes(svg, c, fs, o), M = 200;
      for (k = 0; k < M; k++) {
        var xa = a + (b - a) * k / M, xb = a + (b - a) * (k + 1) / M, v = q.f((xa + xb) / 2);
        el('rect', { x: ax.X(xa), y: ax.Y(Math.max(v, m)), width: ax.X(xb) - ax.X(xa) + 0.4, height: Math.abs(ax.Y(v) - ax.Y(m)), fill: v > m ? GREEN : RED, 'fill-opacity': 0.3 }, svg);
      }
      el('rect', { x: ax.X(a), y: ax.Y(m), width: ax.X(b) - ax.X(a), height: ax.Y(q.y0) - ax.Y(m), fill: BLUE, 'fill-opacity': 0.08 }, svg);
      fplot(svg, ax, o, q.f, { stroke: c.ink, 'stroke-width': 2.2 });
      el('line', { x1: ax.X(a), y1: ax.Y(m), x2: ax.X(b), y2: ax.Y(m), stroke: BLUE, 'stroke-width': 2.4 }, svg);
      txt(svg, ax.X(b) - 4, ax.Y(m) - 6, 'average ' + m.toFixed(2) + q.u, { anchor: 'end', size: fs(10), fill: BLUE, weight: 600 });
      out.innerHTML = 'Integral over the interval: <strong>' + I.toFixed(2) + '</strong>' + (fi === 1 ? ' kWh of energy' : '') + '. Divided by the width ' + (b - a).toFixed(2) + ', the average value is <strong>' + m.toFixed(3) + q.u + '</strong>. ' +
        'The green area above the blue line exactly balances the red area below it: the rectangle under the average has the same area as the region under the curve.' +
        (fi === 1 ? ' A day’s solar energy equals the average power times 24 hours.' : '') +
        NOTE + 'Average value = (1/(b − a)) ∫ₐᵇ f(x) dx.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: volumes by slicing into discs
     ----------------------------------------------------------------------- */
  FIG['fig-cf5-vol'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var S = [
      { name: 'Cone', r: function (x) { return x / 2; }, L: 2, V: 2 * Math.PI / 3, Vl: '⅓πr²h' },
      { name: 'Sphere', r: function (x) { return Math.sqrt(Math.max(0, 1 - (x - 1) * (x - 1))); }, L: 2, V: 4 * Math.PI / 3, Vl: '⁴⁄₃πr³' },
      { name: 'Paraboloid bowl', r: function (x) { return Math.sqrt(x / 2); }, L: 2, V: Math.PI, Vl: '½πr²h' },
      { name: 'Barrel', r: function (x) { return 0.75 + 0.25 * Math.sin(Math.PI * x / 2); }, L: 2, V: 0, Vl: '' }
    ];
    (function () { var q = S[3], N = 20000, h = q.L / N, s = 0; for (var k = 0; k < N; k++) { var r = q.r((k + 0.5) * h); s += r * r; } q.V = Math.PI * s * h; q.Vl = 'numerical'; })();
    var si = 0, n = 8;
    var svgWrap = div('', container);
    var act = buttons(container, S.map(function (q) { return q.name; }), function (i) { si = i; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf5-vo-n', label: 'Number of discs', min: 2, max: 60, step: 1, value: n, unit: '', onChange: function (v) { n = v; draw(); } });
    var out = readout(container);
    function draw() {
      act(si);
      setVal(container, 'cf5-vo-n', n + ' discs');
      var q = S[si], h = q.L / n, V = 0;
      var c = C(), A = newSVG(svgWrap, container, 260, 'A solid of revolution approximated by a stack of thin discs'), W = A.W, svg = A.svg, fs = A.fs;
      var sc = Math.min((W - 70) / q.L, 112), cx0 = (W - q.L * sc) / 2, cy = 128, e = 0.16;
      // outline
      var top = [], bot = [];
      for (var i = 0; i <= 200; i++) { var x = q.L * i / 200, r = q.r(x); top.push((cx0 + x * sc) + ',' + (cy - r * sc)); bot.push((cx0 + x * sc) + ',' + (cy + r * sc)); }
      for (var k = 0; k < n; k++) {
        var xm = (k + 0.5) * h, rr = q.r(xm), x1 = cx0 + k * h * sc, x2 = cx0 + (k + 1) * h * sc; V += Math.PI * rr * rr * h;
        el('rect', { x: x1, y: cy - rr * sc, width: x2 - x1, height: 2 * rr * sc, fill: BLUE, 'fill-opacity': 0.18, stroke: BLUE, 'stroke-width': 0.6 }, svg);
        el('ellipse', { cx: x2, cy: cy, rx: Math.max(0.5, e * rr * sc), ry: rr * sc, fill: 'none', stroke: BLUE, 'stroke-width': 0.7, 'stroke-opacity': 0.7 }, svg);
      }
      el('polyline', { points: top.join(' '), fill: 'none', stroke: c.ink, 'stroke-width': 2 }, svg);
      el('polyline', { points: bot.join(' '), fill: 'none', stroke: c.ink, 'stroke-width': 2 }, svg);
      el('line', { x1: cx0 - 15, y1: cy, x2: cx0 + q.L * sc + 15, y2: cy, stroke: c.muted, 'stroke-dasharray': '5 4' }, svg);
      txt(svg, cx0 + q.L * sc + 18, cy + 4, 'axis', { anchor: 'start', size: fs(9), fill: c.muted });
      out.innerHTML = 'Each disc is a thin cylinder of volume π r² Δx, with r taken at its middle. ' + n + ' discs give <strong>' + V.toFixed(4) + '</strong>; the exact volume ∫ π r(x)² dx is <strong>' + q.V.toFixed(4) + '</strong>' + (q.Vl !== 'numerical' ? ' (' + q.Vl + ')' : '') + '; error ' + (V - q.V).toExponential(1) + '.' +
        NOTE + 'Dimensions in units where the solid is 2 long. Slicing turns a volume into an integral of cross-sectional areas, as Kepler and Cavalieri did.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: probability as area
     ----------------------------------------------------------------------- */
  FIG['fig-cf5-prob'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    function erf(x) { var t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; }
    var D = [
      { name: 'Heights (normal)', f: function (x) { return Math.exp(-0.5 * Math.pow((x - 170) / 7, 2)) / (7 * Math.sqrt(2 * Math.PI)); }, F: function (x) { return 0.5 * (1 + erf((x - 170) / (7 * Math.SQRT2))); }, x0: 140, x1: 200, y1: 0.065, xl: 'height, cm (synthetic adults: mean 170, s.d. 7)', a: 163, b: 177 },
      { name: 'Waiting times (exponential)', f: function (x) { return x < 0 ? 0 : Math.exp(-x / 10) / 10; }, F: function (x) { return x < 0 ? 0 : 1 - Math.exp(-x / 10); }, x0: 0, x1: 50, y1: 0.11, xl: 'minutes until the next bus (mean 10)', a: 0, b: 5 },
      { name: 'Uniform', f: function (x) { return x >= 0 && x <= 10 ? 0.1 : 0; }, F: function (x) { return Math.max(0, Math.min(1, x / 10)); }, x0: -2, x1: 12, y1: 0.13, xl: 'a random number from 0 to 10', a: 2, b: 5 }
    ];
    var di = 0, a = D[0].a, b = D[0].b;
    var svgWrap = div('', container);
    var act = buttons(container, D.map(function (q) { return q.name; }), function (i) { di = i; a = D[i].a; b = D[i].b; sync(); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf5-pr-a', label: 'From', min: 0, max: 1, step: 0.002, value: 0, unit: '', onChange: function (v) { var q = D[di]; a = q.x0 + v * (q.x1 - q.x0); if (a > b) b = a; sync(); draw(); } });
    FIG.slider(ctr, { id: 'cf5-pr-b', label: 'To', min: 0, max: 1, step: 0.002, value: 1, unit: '', onChange: function (v) { var q = D[di]; b = q.x0 + v * (q.x1 - q.x0); if (b < a) a = b; sync(); draw(); } });
    var out = readout(container);
    function sync() { var q = D[di]; setR(container, 'cf5-pr-a', (a - q.x0) / (q.x1 - q.x0)); setR(container, 'cf5-pr-b', (b - q.x0) / (q.x1 - q.x0)); }
    function draw() {
      act(di);
      var q = D[di]; setVal(container, 'cf5-pr-a', a.toFixed(1)); setVal(container, 'cf5-pr-b', b.toFixed(1));
      var c = C(), A = newSVG(svgWrap, container, 260, 'A probability density curve with the area between two values shaded'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 50, R: W - 14, T: 14, B: 222, x0: q.x0, x1: q.x1, y0: 0, y1: q.y1, xl: q.xl, yl: 'density' };
      var ax = plotAxes(svg, c, fs, o), pts = [ax.X(a) + ',' + ax.Y(0)];
      for (var i = 0; i <= 200; i++) { var x = a + (b - a) * i / 200; pts.push(ax.X(x) + ',' + ax.Y(q.f(x))); }
      pts.push(ax.X(b) + ',' + ax.Y(0));
      el('polygon', { points: pts.join(' '), fill: GREEN, 'fill-opacity': 0.35 }, svg);
      fplot(svg, ax, o, q.f, { stroke: c.ink, 'stroke-width': 2.2 }, 800);
      var P = q.F(b) - q.F(a);
      out.innerHTML = 'Probability of a value between ' + a.toFixed(1) + ' and ' + b.toFixed(1) + ' = shaded area = ∫ p(x) dx = <strong>' + (100 * P).toFixed(1) + '%</strong>. The whole area under the curve is 1 (100%). ' +
        (di === 0 ? 'Within one standard deviation of the mean (163 to 177 cm) lies about 68%; within two, about 95%.' : di === 1 ? 'Waiting times like these are memoryless: having waited 10 minutes, the chance of waiting 5 more is unchanged.' : 'For a uniform density the area is just width × height.') +
        NOTE + 'A probability density gives probability per unit of x; only areas under it are probabilities.</span>';
    }
    sync(); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: numerical integration rules
     ----------------------------------------------------------------------- */
  FIG['fig-cf5-rules'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var f = function (x) { return Math.exp(-x * x); }, a = 0, b = 2, I = 0.8820813907624215;
    var R = [
      { name: 'Left ends', col: AMBER, s: function (n) { var h = (b - a) / n, s = 0; for (var k = 0; k < n; k++) s += f(a + k * h); return s * h; } },
      { name: 'Trapezoid', col: BLUE, s: function (n) { var h = (b - a) / n, s = (f(a) + f(b)) / 2; for (var k = 1; k < n; k++) s += f(a + k * h); return s * h; } },
      { name: 'Simpson', col: GREEN, s: function (n) { n = 2 * Math.ceil(n / 2); var h = (b - a) / n, s = f(a) + f(b); for (var k = 1; k < n; k++) s += (k % 2 ? 4 : 2) * f(a + k * h); return s * h / 3; } }
    ];
    var ri = 1, n = 4;
    var svgWrap = div('', container);
    var act = buttons(container, R.map(function (q) { return q.name; }), function (i) { ri = i; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf5-ru-n', label: 'Number of strips', min: 2, max: 32, step: 2, value: n, unit: '', onChange: function (v) { n = v; draw(); } });
    var out = readout(container);
    function draw() {
      act(ri);
      setVal(container, 'cf5-ru-n', 'n = ' + n);
      var c = C(), A = newSVG(svgWrap, container, 280, 'Left: the bell curve with the chosen rule drawn. Right: error against number of strips on logarithmic axes'), W = A.W, svg = A.svg, fs = A.fs;
      var narrow = W < 560, o1 = narrow ? { L: 40, R: W - 14, T: 14, B: 120 } : { L: 40, R: W * 0.5 - 10, T: 14, B: 240 };
      var o2 = narrow ? { L: 50, R: W - 14, T: 150, B: 250 } : { L: W * 0.5 + 46, R: W - 14, T: 14, B: 240 };
      o1.x0 = -0.1; o1.x1 = 2.1; o1.y0 = -0.05; o1.y1 = 1.1; o1.xl = narrow ? '' : 'x'; o1.yl = 'e^(−x²)';
      var a1 = plotAxes(svg, c, fs, o1), h = (b - a) / n, q = R[ri];
      if (ri === 0) for (var k = 0; k < n; k++) el('rect', { x: a1.X(a + k * h), y: a1.Y(f(a + k * h)), width: a1.X(a + h) - a1.X(a), height: a1.Y(0) - a1.Y(f(a + k * h)), fill: q.col, 'fill-opacity': 0.25, stroke: q.col }, svg);
      else if (ri === 1) for (k = 0; k < n; k++) { var xa = a + k * h, xb = xa + h; el('polygon', { points: [a1.X(xa) + ',' + a1.Y(0), a1.X(xa) + ',' + a1.Y(f(xa)), a1.X(xb) + ',' + a1.Y(f(xb)), a1.X(xb) + ',' + a1.Y(0)].join(' '), fill: q.col, 'fill-opacity': 0.25, stroke: q.col }, svg); }
      else for (k = 0; k < n; k += 2) {
        var x0 = a + k * h, x1 = x0 + h, x2 = x0 + 2 * h, y0 = f(x0), y1 = f(x1), y2 = f(x2), pts = [a1.X(x0) + ',' + a1.Y(0)];
        for (var j = 0; j <= 30; j++) { var x = x0 + 2 * h * j / 30, L0 = (x - x1) * (x - x2) / ((x0 - x1) * (x0 - x2)), L1 = (x - x0) * (x - x2) / ((x1 - x0) * (x1 - x2)), L2 = (x - x0) * (x - x1) / ((x2 - x0) * (x2 - x1)); pts.push(a1.X(x) + ',' + a1.Y(y0 * L0 + y1 * L1 + y2 * L2)); }
        pts.push(a1.X(x2) + ',' + a1.Y(0)); el('polygon', { points: pts.join(' '), fill: q.col, 'fill-opacity': 0.25, stroke: q.col }, svg);
      }
      fplot(svg, a1, o1, f, { stroke: c.ink, 'stroke-width': 2 });
      // error plot
      o2.x0 = Math.log10(2); o2.x1 = Math.log10(64); o2.y0 = -10; o2.y1 = 0; o2.xl = 'number of strips'; o2.yl = 'error';
      o2.xt = [2, 4, 8, 16, 32, 64].map(function (v) { return [Math.log10(v), String(v)]; });
      o2.yt = [0, -2, -4, -6, -8, -10].map(function (v) { return [v, v === 0 ? '1' : '10' + String(v).replace('-', '⁻').replace('2', '²').replace('4', '⁴').replace('6', '⁶').replace('8', '⁸').replace('10', '¹⁰')]; });
      var a2 = axes(svg, c, fs, o2), g2 = clipG(svg, o2.L, o2.T, o2.R - o2.L, o2.B - o2.T);
      R.forEach(function (r, i) {
        var P = []; for (var m = 2; m <= 64; m += 2) { var e = Math.abs(r.s(m) - I); P.push([Math.log10(m), Math.log10(Math.max(e, 1e-16))]); }
        poly(g2, P, a2.X, a2.Y, { stroke: r.col, 'stroke-width': i === ri ? 2.6 : 1.4, fill: 'none', 'stroke-opacity': i === ri ? 1 : 0.6 });
        var en = Math.abs(r.s(n) - I); el('circle', { cx: a2.X(Math.log10(n)), cy: a2.Y(Math.log10(Math.max(en, 1e-16))), r: i === ri ? 5 : 3, fill: r.col }, g2);
      });
      legend(svg, R.map(function (r) { return [r.col, r.name]; }), o2.L + 8, o2.B - 8, fs, c);
      var S = q.s(n), e = S - I;
      out.innerHTML = q.name + ' with ' + n + ' strips: <strong>' + S.toFixed(10) + '</strong>; exact ∫₀² e^(−x²) dx = ' + I.toFixed(10) + '; error <strong>' + e.toExponential(2) + '</strong>. ' +
        'Doubling the strips divides the error by about 2 for left ends, 4 for the trapezoid rule and 16 for Simpson’s rule: the slopes of the lines on the right.' +
        NOTE + 'This integral has no formula in elementary functions; its exact value comes from the error function, itself computed numerically.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-cf5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The average value of f on [a, b] is…', options: ['(f(a) + f(b))/2', '(1/(b − a)) ∫ₐᵇ f dx', '∫ₐᵇ f dx', 'f((a + b)/2)'], answer: 1, explanation: 'The height of the rectangle with the same area.' },
      { question: 'The volume of a solid of revolution with radius r(x) is…', options: ['∫ 2πr dx', '∫ πr² dx', 'πr²h', '∫ r dx'], answer: 1, explanation: 'Add up discs of area πr² and thickness dx.' },
      { question: 'Archimedes found that a sphere’s volume is what fraction of its enclosing cylinder?', options: ['1/2', '2/3', '3/4', 'π/4'], answer: 1, explanation: 'He wanted this on his tomb.' },
      { question: 'Work done by a varying force F(x) over a distance is…', options: ['F × distance always', '∫ F(x) dx', 'dF/dx', 'F²'], answer: 1, explanation: 'Add up force × small distance.' },
      { question: 'Stretching a spring of stiffness k by x needs energy…', options: ['kx', '½kx²', 'kx²', '2kx'], answer: 1, explanation: '∫₀ˣ ks ds = ½kx².' },
      { question: 'For a probability density p(x), the total ∫ p(x) dx over all x is…', options: ['0', '1', 'The mean', 'Infinite'], answer: 1, explanation: 'Something must happen: total probability 1.' },
      { question: 'About what fraction of a normal distribution lies within one standard deviation of the mean?', options: ['50%', '68%', '95%', '99.7%'], answer: 1, explanation: '68–95–99.7.' },
      { question: 'Integration by parts comes from which differentiation rule?', options: ['The chain rule', 'The product rule', 'The quotient rule', 'The power rule'], answer: 1, explanation: 'Integrate (uv)′ = u′v + uv′.' },
      { question: 'Doubling the number of strips in Simpson’s rule divides the error by about…', options: ['2', '4', '8', '16'], answer: 3, explanation: 'The error scales as 1/n⁴.' },
      { question: 'Monte Carlo integration estimates integrals using…', options: ['Parabolas', 'Random samples', 'Exact antiderivatives', 'Triangles'], answer: 1, explanation: 'Named after the casino; effective in many dimensions.' }
    ]);
  };
})();
