/* ==========================================================================
   RNLearn — Signals and Information | Estimation and the Kalman Filter, Part 10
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
  /* Signals and Information shared helpers */
  function vleg(svg, items, x, y, fs, col) { items.forEach(function (q, i) { var yy = y + i * 16; el('line', { x1: x, y1: yy, x2: x + 18, y2: yy, stroke: q[0], 'stroke-width': 2.4, 'stroke-dasharray': q[2] || 'none' }, svg); txt(svg, x + 24, yy + 4, q[1], { size: fs(9), fill: col, anchor: 'start' }); }); }
  function wide(o, W, pw, l) { if (W > 700) { pw = pw || 640; o.L = (W - pw) / 2 + (l || 50); o.R = o.L + pw - (l || 50) - 14; } return o; }
  function pct(x, d) { return (100 * x).toFixed(d === undefined ? 1 : d) + '%'; }
  function npdf(x, m, s) { return Math.exp(-0.5 * (x - m) * (x - m) / (s * s)) / (s * Math.sqrt(2 * Math.PI)); }
  function polyline(svg, pts, attrs) { var a = attrs || {}; a.points = pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); a.fill = a.fill || 'none'; return el('polyline', a, svg); }
  // naive DFT magnitude: returns array of |X_k| for k = 0..N/2
  function dftMag(x) { var N = x.length, out = []; for (var k = 0; k <= N / 2; k++) { var re = 0, im = 0; for (var n = 0; n < N; n++) { var a = -2 * Math.PI * k * n / N; re += x[n] * Math.cos(a); im += x[n] * Math.sin(a); } out.push(Math.sqrt(re * re + im * im)); } return out; }
  function db(x) { return 20 * Math.log10(Math.max(1e-12, x)); }
  function log2(x) { return Math.log(x) / Math.LN2; }
  // stem plot helper: pts [[x,y]], baseline y0
  function stems(svg, ax, pts, col, r) { pts.forEach(function (p) { el('line', { x1: ax.X(p[0]), y1: ax.Y(0), x2: ax.X(p[0]), y2: ax.Y(p[1]), stroke: col, 'stroke-width': 1.4 }, svg); el('circle', { cx: ax.X(p[0]), cy: ax.Y(p[1]), r: r || 3, fill: col }, svg); }); }

  /* Series map */
  var SER_PART = 10;
  var SER_SLUGS = ['signals-and-systems', 'sampling-and-aliasing', 'spectral-analysis-and-windowing', 'convolution-and-linear-filters', 'the-z-transform-and-digital-filters', 'noise-and-the-matched-filter', 'modulation-and-bandwidth', 'shannon-information-and-compression', 'channel-capacity-and-error-correction', 'estimation-and-the-kalman-filter'];
  var SER_PARTS = [
    ['Signals and Systems', 'Continuous and discrete signals, linearity, time invariance, impulse responses and sinusoids as eigenfunctions.'],
    ['Sampling and Aliasing', 'The sampling theorem, aliasing, anti-alias filters, reconstruction and quantisation noise.'],
    ['Spectral Analysis and Windowing', 'The DFT in practice, resolution, leakage, windows, zero-padding and spectrograms.'],
    ['Convolution and Linear Filters', 'Convolution, impulse and frequency responses, RC filters, Bode plots and smoothing.'],
    ['The z-Transform and Digital Filters', 'Poles and zeros, stability, FIR and IIR filters, and designing filters from specifications.'],
    ['Noise and the Matched Filter', 'Signal-to-noise ratio, averaging, correlation, matched filters and detection theory.'],
    ['Modulation and Bandwidth', 'AM, FM and phase modulation, I/Q signals, digital constellations and spectral efficiency.'],
    ['Shannon Information and Compression', 'Entropy, surprise, source coding, Huffman codes and the limits of compression.'],
    ['Channel Capacity and Error Correction', 'Mutual information, the Shannon–Hartley limit, parity, Hamming codes and modern codes.'],
    ['Estimation and the Kalman Filter', 'Least squares, Bayesian updating, state-space models and Kalman filtering of noisy data.']
  ];
  var SER_SHORT = ['Systems', 'Sampling', 'Spectra', 'Convolution', 'z-Transform', 'Noise', 'Modulation', 'Entropy', 'Capacity', 'Kalman'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: signals and spectra (Parts 1–3).'], [3, '#0d9488', 'Teal: filters and noise (4–6).'], [6, '#7c3aed', 'Purple: communication and information (7–10).']];
  FIG['fig-si-map'] = function (figEl) {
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
    { name: 'Least squares', color: '#b45309' },
    { name: 'Optimal filtering', color: '#2563eb' },
    { name: 'Navigation and beyond', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1763', icon: '🎲', era: 0, sec: 4, title: 'Bayes’s essay', text: 'Thomas Bayes’s essay on inverse probability is published after his death.' },
    { year: '1805', icon: '📐', era: 0, sec: 3, title: 'Least squares', text: 'Adrien-Marie Legendre publishes the method of least squares for comet orbits.' },
    { year: '1809', icon: '🪐', era: 0, sec: 3, title: 'Gauss and Ceres', text: 'Carl Friedrich Gauss justifies least squares with normally distributed errors, having used it to recover the asteroid Ceres.' },
    { year: '1949', icon: '📕', era: 1, sec: 5, title: 'Wiener filter', text: 'Norbert Wiener’s optimal filter for stationary signals is published.' },
    { year: '1960', icon: '🧮', era: 1, sec: 7, title: 'The Kalman filter', text: 'Rudolf Kálmán publishes a recursive state-space solution to filtering and prediction.' },
    { year: '1961', icon: '➕', era: 1, sec: 7, title: 'Kalman–Bucy', text: 'Kálmán and Richard Bucy extend the filter to continuous time.' },
    { year: '1962', icon: '🚀', era: 2, sec: 8, title: 'Apollo navigation', text: 'Stanley Schmidt’s group at NASA Ames applies the filter to navigation for circumlunar flights.' },
    { year: '1993', icon: '✨', era: 2, sec: 8, title: 'Particle filters', text: 'Gordon, Salmond and Smith introduce particle filtering for nonlinear, non-Gaussian problems.' }
  ];
  FIG['fig-si10-timeline'] = function (figEl) {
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
     Figure: least squares
     ----------------------------------------------------------------------- */
  FIG['fig-si10-ls'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 12, sg = 1, seed = 3;
    var svgWrap = div('', container);
    buttons(container, ['New data'], function () { seed++; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si10-l-n', label: 'Number of points', min: 3, max: 100, step: 1, value: N, unit: '', onChange: function (x) { N = x; draw(); } });
    FIG.slider(ctr, { id: 'si10-l-s', label: 'Measurement noise σ', min: 0.1, max: 3, step: 0.05, value: sg, unit: '', onChange: function (x) { sg = x; draw(); } });
    var out = readout(container);
    function draw() {
      var r = rng(seed), P = [], sx = 0, sy = 0;
      for (var i = 0; i < N; i++) { var x = 10 * (i + 0.5) / N, y = 0.5 + 0.8 * x + sg * gauss(r); P.push([x, y]); sx += x; sy += y; }
      var mx = sx / N, my = sy / N, sxx = 0, sxy = 0; P.forEach(function (p) { sxx += (p[0] - mx) * (p[0] - mx); sxy += (p[0] - mx) * (p[1] - my); });
      var b = sxy / sxx, a = my - b * mx, rss = 0; P.forEach(function (p) { rss += Math.pow(p[1] - a - b * p[0], 2); });
      var se = sg / Math.sqrt(sxx);
      var c = C(), G = newSVG(svgWrap, container, 250, 'Noisy points with the least-squares line and residuals'), svg = G.svg, fs = G.fs, W = G.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 206, x0: 0, x1: 10, y0: -4, y1: 14, xl: 'x', yl: 'y', xt: [[0, '0'], [5, '5'], [10, '10']], yt: [[0, '0'], [5, '5'], [10, '10']] }, W), ax = plotAxes(svg, c, fs, o);
      P.forEach(function (p) { el('line', { x1: ax.X(p[0]), y1: ax.Y(p[1]), x2: ax.X(p[0]), y2: ax.Y(a + b * p[0]), stroke: RED, 'stroke-opacity': 0.6 }, svg); });
      fplot(svg, ax, o, function (x) { return 0.5 + 0.8 * x; }, { stroke: c.muted, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }, 50);
      fplot(svg, ax, o, function (x) { return a + b * x; }, { stroke: BLUE, 'stroke-width': 2.6 }, 50);
      P.forEach(function (p) { el('circle', { cx: ax.X(p[0]), cy: ax.Y(Math.max(-4, Math.min(14, p[1]))), r: 3.5, fill: c.ink }, svg); });
      out.innerHTML = 'Least squares chooses the line that minimises the sum of squared vertical distances (red) to the points: here the fitted slope is <strong>' + num(b, 3) + ' ± ' + num(se, 3) + '</strong> against a true value of 0.8 (dashed line), and the intercept ' + num(a, 2) + ' against 0.5. The uncertainty falls as σ/√N for evenly spread points: more data or less noise both help. Gauss showed that when errors are Gaussian, least squares gives the most probable values; for any noise with constant variance it gives the best linear unbiased estimate.' +
        NOTE + 'Synthetic data from y = 0.5 + 0.8x plus Gaussian noise; ± is one standard error.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: fusing a prediction and a measurement
     ----------------------------------------------------------------------- */
  FIG['fig-si10-fuse'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var sp = 1.5, sm = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si10-f-p', label: 'Prediction uncertainty', min: 0.2, max: 3, step: 0.05, value: sp, unit: ' m', onChange: function (x) { sp = x; draw(); } });
    FIG.slider(ctr, { id: 'si10-f-m', label: 'Measurement uncertainty', min: 0.2, max: 3, step: 0.05, value: sm, unit: ' m', onChange: function (x) { sm = x; draw(); } });
    var out = readout(container);
    function draw() {
      var mp = 2, z = 5, K = sp * sp / (sp * sp + sm * sm), mu = mp + K * (z - mp), s = Math.sqrt((1 - K) * sp * sp);
      var c = C(), G = newSVG(svgWrap, container, 240, 'A prediction, a measurement and their combination as probability curves'), svg = G.svg, fs = G.fs, W = G.W;
      var top = npdf(0, 0, Math.min(s, sp, sm)) * 1.1;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 196, x0: -3, x1: 10, y0: 0, y1: top, xl: 'position (m)', yl: 'probability density', xt: [[-2, '−2'], [0, '0'], [2, '2'], [5, '5'], [8, '8']], yt: [[0, '0']] }, W), ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (x) { return npdf(x, mp, sp); }, { stroke: BLUE, 'stroke-width': 2.2 }, 300);
      fplot(svg, ax, o, function (x) { return npdf(x, z, sm); }, { stroke: RED, 'stroke-width': 2.2 }, 300);
      fplot(svg, ax, o, function (x) { return npdf(x, mu, s); }, { stroke: GREEN, 'stroke-width': 3 }, 300);
      vleg(svg, [[BLUE, 'prediction'], [RED, 'measurement'], [GREEN, 'combined estimate']], o.R - 150, o.T + 8, fs, c.ink2);
      out.innerHTML = 'A prediction says the object is at 2 m (± ' + num(sp, 2) + ' m); a sensor says 5 m (± ' + num(sm, 2) + ' m). Bayes’ rule multiplies the two Gaussian curves, giving another Gaussian (green) at <strong>' + num(mu, 2) + ' m ± ' + num(s, 2) + ' m</strong>. The combination moves from the prediction toward the measurement by a fraction <strong>K = ' + num(K, 2) + '</strong>, the <strong>Kalman gain</strong>, equal to σ<sub>p</sub>²/(σ<sub>p</sub>² + σ<sub>m</sub>²). It trusts whichever source is more certain, and the result is always more certain than either. This single step is the heart of the Kalman filter.' +
        NOTE + 'Independent Gaussian uncertainties; ± is one standard deviation.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: recursive estimation of a level that jumps
     ----------------------------------------------------------------------- */
  FIG['fig-si10-rec'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lq = -3;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si10-r-q', label: 'Assumed process noise q (log₁₀)', min: -6, max: 0, step: 0.1, value: lq, unit: '', onChange: function (x) { lq = x; draw(); } });
    var out = readout(container);
    var N = 160, r = rng(12), truth = [], z = [];
    for (var i = 0; i < N; i++) { var v = i < 80 ? 1 : 2.5; truth.push(v); z.push(v + gauss(r)); }
    function draw() {
      var q = Math.pow(10, lq), x = 0, P = 10, E = [], Ks = [], err = 0;
      setVal(container, 'si10-r-q', sci(q, 1));
      for (var i = 0; i < N; i++) { P += q; var K = P / (P + 1); x += K * (z[i] - x); P *= (1 - K); E.push([x, Math.sqrt(P)]); Ks.push(K); if (i >= 120) err += Math.pow(x - truth[i], 2); }
      err = Math.sqrt(err / 40);
      var c = C(), G = newSVG(svgWrap, container, 290, 'Noisy measurements of a level that jumps, with a recursive estimate and its gain'), svg = G.svg, fs = G.fs, W = G.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 170, x0: 0, x1: N, y0: -1.5, y1: 5, xl: '', yl: 'value', xt: [], yt: [[0, '0'], [1, '1'], [2.5, '2.5'], [4, '4']] }, W), ax = plotAxes(svg, c, fs, o);
      var band = E.map(function (e, i) { return [ax.X(i), ax.Y(e[0] + 2 * e[1])]; }).concat(E.map(function (e, i) { return [ax.X(i), ax.Y(e[0] - 2 * e[1])]; }).reverse());
      el('polygon', { points: band.map(function (p) { return p[0].toFixed(1) + ',' + Math.max(o.T, Math.min(o.B, p[1])).toFixed(1); }).join(' '), fill: BLUE, 'fill-opacity': 0.15 }, svg);
      z.forEach(function (v, i) { el('circle', { cx: ax.X(i), cy: ax.Y(Math.max(-1.5, Math.min(5, v))), r: 1.8, fill: c.faint }, svg); });
      polyline(svg, truth.map(function (v, i) { return [ax.X(i), ax.Y(v)]; }), { stroke: c.muted, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' });
      polyline(svg, E.map(function (e, i) { return [ax.X(i), ax.Y(e[0])]; }), { stroke: BLUE, 'stroke-width': 2.4 });
      var o2 = wide({ L: 54, R: W - 16, T: 190, B: 256, x0: 0, x1: N, y0: 0, y1: 1, xl: 'time step', yl: 'gain K', xt: [[0, '0'], [80, '80'], [160, '160']], yt: [[0, '0'], [1, '1']] }, W), ax2 = plotAxes(svg, c, fs, o2);
      polyline(svg, Ks.map(function (k, i) { return [ax2.X(i), ax2.Y(k)]; }), { stroke: PURPLE, 'stroke-width': 2.2 });
      out.innerHTML = 'Each new measurement updates the estimate by x ← x + K(z − x). With no process noise (q → 0) the filter computes the running average: K falls as 1/n and the estimate becomes very precise, but it then <strong>stops listening</strong> and adapts only slowly when the level jumps at step 80. Allowing process noise q keeps the gain from falling to zero, so the filter forgets old data and tracks changes, at the cost of more jitter. Here the gain settles at <strong>' + num(Ks[N - 1], 3) + '</strong> and the r.m.s. error over the last 40 steps is <strong>' + num(err, 3) + '</strong>, against 1 for raw measurements. The model must say how much the world can change.' +
        NOTE + 'Scalar Kalman filter, random-walk model, measurement variance 1; band is ±2 standard deviations; synthetic data.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: tracking with a Kalman filter
     ----------------------------------------------------------------------- */
  FIG['fig-si10-kf'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var sm = 8, drop = false;
    var svgWrap = div('', container);
    var act = buttons(container, ['Continuous fixes', 'Signal lost 50–75'], function (q) { drop = q === 1; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si10-k-m', label: 'Measurement noise σ', min: 1, max: 20, step: 0.5, value: sm, unit: ' m', onChange: function (x) { sm = x; draw(); } });
    var out = readout(container);
    var N = 120, r = rng(23), X = [], V = [], Zn = [], sa = 0.3;
    (function () { var x = 0, v = 4; for (var i = 0; i < N; i++) { X.push(x); V.push(v); Zn.push(gauss(r)); var a = sa * gauss(r) + (i >= 52 && i < 62 ? -0.35 : i >= 62 && i < 72 ? 0.35 : 0); x += v + a / 2; v += a; } })();
    function draw() {
      var x = [0, 0], P = [[100, 0], [0, 25]], q = sa * sa, R = sm * sm, E = [], em = 0, ee = 0, ne = 0;
      for (var i = 0; i < N; i++) {
        if (i > 0) { x = [x[0] + x[1], x[1]]; var p00 = P[0][0] + 2 * P[0][1] + P[1][1] + q / 4, p01 = P[0][1] + P[1][1] + q / 2, p11 = P[1][1] + q; P = [[p00, p01], [p01, p11]]; }
        var has = !(drop && i >= 50 && i < 75), z = X[i] + sm * Zn[i];
        if (has) { var S = P[0][0] + R, K0 = P[0][0] / S, K1 = P[0][1] / S, y = z - x[0]; x = [x[0] + K0 * y, x[1] + K1 * y]; P = [[(1 - K0) * P[0][0], (1 - K0) * P[0][1]], [(1 - K0) * P[0][1], P[1][1] - K1 * P[0][1]]]; }
        E.push([x[0], Math.sqrt(P[0][0]), has, z, x[1]]);
        if (i >= 10 && has) { em += Math.pow(z - X[i], 2); ee += Math.pow(x[0] - X[i], 2); ne++; }
      }
      em = Math.sqrt(em / ne); ee = Math.sqrt(ee / ne);
      var c = C(), G = newSVG(svgWrap, container, 270, 'True track, noisy position fixes and the Kalman estimate with its uncertainty, shown as departures from a steady 4 metres per step'), svg = G.svg, fs = G.fs, W = G.W;
      var ref = function (i) { return 4 * i; }, dv = X.map(function (v, i) { return v - ref(i); }), lo = Math.floor((Math.min.apply(null, dv) - 2.5 * sm - 10) / 10) * 10, hi = Math.ceil((Math.max.apply(null, dv) + 2.5 * sm + 25) / 10) * 10, yt = [];
      for (var t = Math.ceil(lo / 20) * 20; t <= hi; t += 20) yt.push([t, t < 0 ? '−' + (-t) : String(t)]);
      var o = wide({ L: 54, R: W - 16, T: 14, B: 226, x0: 0, x1: N, y0: lo, y1: hi, xl: 'time step', yl: 'position − 4 m × step (m)', xt: [[0, '0'], [40, '40'], [80, '80'], [120, '120']], yt: yt }, W), ax = plotAxes(svg, c, fs, o);
      if (drop) el('rect', { x: ax.X(50), y: o.T, width: ax.X(75) - ax.X(50), height: o.B - o.T, fill: AMBER, 'fill-opacity': 0.12 }, svg);
      var cl = function (v) { return Math.max(lo, Math.min(hi, v)); };
      var band = E.map(function (e, i) { return [ax.X(i), ax.Y(cl(e[0] - ref(i) + 2 * e[1]))]; }).concat(E.map(function (e, i) { return [ax.X(i), ax.Y(cl(e[0] - ref(i) - 2 * e[1]))]; }).reverse());
      el('polygon', { points: band.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: BLUE, 'fill-opacity': 0.15 }, svg);
      E.forEach(function (e, i) { if (e[2]) el('circle', { cx: ax.X(i), cy: ax.Y(cl(e[3] - ref(i))), r: 2, fill: RED, 'fill-opacity': 0.6 }, svg); });
      polyline(svg, X.map(function (v, i) { return [ax.X(i), ax.Y(cl(v - ref(i)))]; }), { stroke: c.ink, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' });
      polyline(svg, E.map(function (e, i) { return [ax.X(i), ax.Y(cl(e[0] - ref(i)))]; }), { stroke: BLUE, 'stroke-width': 2.4 });
      vleg(svg, [[c.ink, 'true position', '5 4'], [RED, 'position fixes'], [BLUE, 'Kalman estimate ±2σ']], o.L + 10, o.T + 8, fs, c.ink2);
      out.innerHTML = 'A vehicle moves at about 4 m per step, with random accelerations, slowing down and speeding up again between steps 52 and 72; positions are plotted relative to a steady 4 m per step so that small errors are visible. The Kalman filter keeps a state of position and velocity with a covariance matrix. Each step it <strong>predicts</strong> with the motion model, letting its uncertainty grow, then <strong>updates</strong> with the measurement using the gain that weighs the two. Its r.m.s. position error is <strong>' + num(ee, 1) + ' m</strong> against ' + num(em, 1) + ' m for the raw fixes, and it estimates velocity although velocity is never measured (now ' + num(E[N - 1][4], 2) + ' m per step). ' + (drop ? 'When fixes are lost (shaded) it coasts on its prediction, and the band widens honestly until measurements return.' : 'Choose "Signal lost" to see it coast through an outage.') +
        NOTE + 'Constant-velocity model, process noise matched to the simulated accelerations; synthetic data.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-si10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Least squares minimises…', options: ['The sum of squared residuals', 'The largest residual', 'The number of points', 'The slope'], answer: 0, explanation: 'Legendre, Gauss.' },
      { question: 'Gauss justified least squares assuming errors are…', options: ['Normally distributed', 'Uniform', 'Zero', 'Correlated'], answer: 0, explanation: 'Most probable values.' },
      { question: 'Combining two Gaussian estimates gives a result that is…', options: ['More certain than either', 'Less certain', 'The average always', 'Unchanged'], answer: 0, explanation: 'Variances combine harmonically.' },
      { question: 'The Kalman gain is large when…', options: ['The prediction is uncertain', 'The measurement is uncertain', 'Both are certain', 'Never'], answer: 0, explanation: 'Trust the measurement more.' },
      { question: 'With zero process noise, a filter for a constant…', options: ['Becomes the running average', 'Ignores data', 'Diverges', 'Oscillates'], answer: 0, explanation: 'K = 1/n.' },
      { question: 'The Kalman filter’s two steps are…', options: ['Predict and update', 'Sample and hold', 'Encode and decode', 'Filter and sample'], answer: 0, explanation: 'Recursive.' },
      { question: 'During a sensor outage the estimate’s uncertainty…', options: ['Grows', 'Shrinks', 'Stays fixed', 'Vanishes'], answer: 0, explanation: 'Prediction only.' },
      { question: 'Velocity can be estimated from positions because…', options: ['The motion model links them', 'It is measured', 'It is constant', 'It is ignored'], answer: 0, explanation: 'State-space model.' },
      { question: 'An early major application of the Kalman filter was…', options: ['Apollo navigation', 'Radio broadcasting', 'JPEG', 'Telegraphy'], answer: 0, explanation: 'NASA Ames.' },
      { question: 'Particle filters handle…', options: ['Nonlinear, non-Gaussian problems', 'Only linear systems', 'Only constants', 'Only images'], answer: 0, explanation: 'Sampling.' }
    ]);
  };
})();
