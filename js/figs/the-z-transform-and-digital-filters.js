/* ==========================================================================
   RNLearn — Signals and Information | The z-Transform and Digital Filters, Part 5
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
  var SER_PART = 5;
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
    { name: 'Sampled-data control', color: '#b45309' },
    { name: 'Digital filter theory', color: '#2563eb' },
    { name: 'Design methods', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1947', icon: '🎯', era: 0, sec: 3, title: 'Pulsed-data servos', text: 'Witold Hurewicz analyses servo systems that act on sampled data, using a transform of the sample sequence.' },
    { year: '1952', icon: '🔣', era: 0, sec: 3, title: 'The z-transform named', text: 'John Ragazzini and Lotfi Zadeh develop and name the z-transform for sampled-data systems.' },
    { year: '1964', icon: '📘', era: 1, sec: 5, title: 'Jury’s book', text: 'Eliahu Jury publishes a comprehensive treatment of the z-transform, including stability tests.' },
    { year: '1966', icon: '🪟', era: 1, sec: 6, title: 'Digital filters', text: 'James Kaiser’s chapter sets out practical digital filter design, including the Kaiser window.' },
    { year: '1969', icon: '💻', era: 1, sec: 7, title: 'Digital processing of signals', text: 'Bernard Gold and Charles Rader publish the first textbook on digital signal processing.' },
    { year: '1972', icon: '📐', era: 2, sec: 6, title: 'Parks–McClellan', text: 'Thomas Parks and James McClellan publish an algorithm for optimal equiripple FIR filters.' },
    { year: '1975', icon: '📗', era: 2, sec: 8, title: 'Oppenheim and Schafer', text: 'The textbook Digital Signal Processing becomes the standard reference for a generation.' }
  ];
  FIG['fig-si5-timeline'] = function (figEl) {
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

  function cmul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
  function cabs(a) { return Math.sqrt(a[0] * a[0] + a[1] * a[1]); }
  // |H(e^jw)| for poles/zeros lists of [re, im]
  function pzMag(w, P, Z) { var z = [Math.cos(w), Math.sin(w)], num = 1, den = 1; Z.forEach(function (q) { num *= cabs([z[0] - q[0], z[1] - q[1]]); }); P.forEach(function (p) { den *= cabs([z[0] - p[0], z[1] - p[1]]); }); return num / den; }
  function zplane(svg, c, fs, cx, cy, R, P, Z) {
    el('circle', { cx: cx, cy: cy, r: R, fill: 'none', stroke: c.border, 'stroke-width': 1.4 }, svg);
    el('line', { x1: cx - R - 10, y1: cy, x2: cx + R + 10, y2: cy, stroke: c.faint }, svg); el('line', { x1: cx, y1: cy - R - 10, x2: cx, y2: cy + R + 10, stroke: c.faint }, svg);
    Z.forEach(function (q) { el('circle', { cx: cx + q[0] * R, cy: cy - q[1] * R, r: 6, fill: 'none', stroke: BLUE, 'stroke-width': 2.2 }, svg); });
    P.forEach(function (p) { var x = cx + p[0] * R, y = cy - p[1] * R; el('line', { x1: x - 6, y1: y - 6, x2: x + 6, y2: y + 6, stroke: RED, 'stroke-width': 2.6 }, svg); el('line', { x1: x - 6, y1: y + 6, x2: x + 6, y2: y - 6, stroke: RED, 'stroke-width': 2.6 }, svg); });
    txt(svg, cx + R + 4, cy - 4, 'Re', { size: fs(9), fill: c.muted, anchor: 'start' }); txt(svg, cx + 4, cy - R - 4, 'Im', { size: fs(9), fill: c.muted, anchor: 'start' });
  }

  /* -----------------------------------------------------------------------
     Figure: poles, zeros and frequency response
     ----------------------------------------------------------------------- */
  FIG['fig-si5-pz'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r = 0.9, th = 60, zt = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['No zeros', 'Zeros at z = −1', 'Zeros at z = ±1'], function (q) { zt = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si5-p-r', label: 'Pole radius', min: 0, max: 0.99, step: 0.01, value: r, unit: '', onChange: function (x) { r = x; draw(); } });
    FIG.slider(ctr, { id: 'si5-p-t', label: 'Pole angle', min: 0, max: 180, step: 1, value: th, unit: '°', onChange: function (x) { th = x; draw(); } });
    var out = readout(container);
    function draw() {
      var a = th * Math.PI / 180, P = [[r * Math.cos(a), r * Math.sin(a)], [r * Math.cos(a), -r * Math.sin(a)]], Z = zt === 0 ? [] : zt === 1 ? [[-1, 0], [-1, 0]] : [[1, 0], [-1, 0]];
      var c = C(), A = newSVG(svgWrap, container, container.clientWidth < 560 ? 300 : 260, 'Poles and zeros in the z-plane with the resulting frequency response'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var R = nar ? 70 : 95, cx = nar ? W / 2 : 40 + R, cy = nar ? 90 : 125;
      zplane(svg, c, fs, cx, cy, R, P, Z);
      var mx = 0; for (var w = 0; w <= Math.PI; w += 0.01) mx = Math.max(mx, pzMag(w, P, Z));
      var o = { L: nar ? 50 : cx + R + 70, R: W - 16, T: nar ? 190 : 14, B: nar ? 262 : 220, x0: 0, x1: Math.PI, y0: -40, y1: 5, xl: nar ? 'frequency ω' : 'frequency ω (0 to π = Nyquist)', yl: 'gain (dB)', xt: [[0, '0'], [Math.PI / 2, 'π/2'], [Math.PI, 'π']], yt: [[-40, '−40'], [-20, '−20'], [0, '0']] }, ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (w) { return Math.max(-40, db(pzMag(w, P, Z) / mx)); }, { stroke: PURPLE, 'stroke-width': 2.6 }, 400);
      el('line', { x1: ax.X(a), y1: o.T, x2: ax.X(a), y2: o.B, stroke: AMBER, 'stroke-dasharray': '4 3' }, svg);
      out.innerHTML = 'A digital filter’s z-transform H(z) is a ratio of polynomials; its roots are <strong>zeros</strong> (○) and <strong>poles</strong> (×). The frequency response is H on the <strong>unit circle</strong>, z = e<sup>jω</sup>, from ω = 0 (z = 1) to the Nyquist frequency ω = π (z = −1). Gain is high near poles and low near zeros, because |H| is the product of distances to the zeros divided by the product of distances to the poles. Poles at angle ' + th + '° and radius ' + num(r, 2) + ' make a resonance at that frequency' + (r > 0.9 ? ', sharp because the poles are close to the circle.' : '.') + (zt === 1 ? ' Zeros at z = −1 force zero gain at Nyquist: a low-pass shape.' : zt === 2 ? ' Zeros at ±1 block both 0 and Nyquist: a band-pass.' : '') + ' Poles must stay inside the circle for stability.' +
        NOTE + 'Gain normalised to its maximum over 0 ≤ ω ≤ π.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: stability and the impulse response
     ----------------------------------------------------------------------- */
  FIG['fig-si5-stab'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r = 0.9, th = 30;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si5-s-r', label: 'Pole radius', min: 0.5, max: 1.08, step: 0.005, value: r, unit: '', onChange: function (x) { r = x; draw(); } });
    FIG.slider(ctr, { id: 'si5-s-t', label: 'Pole angle', min: 0, max: 180, step: 1, value: th, unit: '°', onChange: function (x) { th = x; draw(); } });
    var out = readout(container);
    function draw() {
      var a = th * Math.PI / 180, a1 = 2 * r * Math.cos(a), a2 = -r * r, y1 = 0, y2 = 0, h = [], N = 60, mx = 0;
      for (var n = 0; n < N; n++) { var y = (n === 0 ? 1 : 0) + a1 * y1 + a2 * y2; h.push([n, y]); y2 = y1; y1 = y; mx = Math.max(mx, Math.abs(y)); }
      var c = C(), A = newSVG(svgWrap, container, 240, 'Impulse response of a two-pole recursive filter'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var R = nar ? 60 : 80, cx = nar ? W - R - 20 : 40 + R, cy = nar ? 80 : 110;
      var o = { L: nar ? 50 : cx + R + 70, R: nar ? cx - R - 30 : W - 16, T: 14, B: 206, x0: 0, x1: N, y0: -mx * 1.1, y1: mx * 1.1, xl: 'sample n', yl: 'h[n]', xt: [[0, '0'], [20, '20'], [40, '40'], [60, '60']], yt: [[0, '0']] }, ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.border }, svg);
      stems(svg, ax, h, r >= 1 ? RED : BLUE, 2.2);
      zplane(svg, c, fs, cx, cy, R / 1.1, [[r * Math.cos(a), r * Math.sin(a)], [r * Math.cos(a), -r * Math.sin(a)]], []);
      out.innerHTML = 'This filter computes y[n] = x[n] + ' + num(a1, 2) + ' y[n−1] − ' + num(-a2, 3) + ' y[n−2]: each output feeds back into later ones, a <strong>recursive</strong> or IIR filter. Its impulse response is a sinusoid at the pole angle with envelope r<sup>n</sup>. ' + (r < 1 ? 'With r = ' + num(r, 3) + ' &lt; 1 the response decays: the filter is <strong>stable</strong>' + (r > 0.97 ? ', though it rings for a long time.' : '.') : r === 1 ? 'With poles on the circle the response rings forever: an oscillator.' : 'With r = ' + num(r, 3) + ' &gt; 1 the response <strong>grows without limit</strong>: the filter is unstable, and any input will eventually overflow it.') + ' The rule is simple: a causal digital filter is stable when all its poles lie inside the unit circle. Eliahu Jury gave a test for this from the coefficients alone.' +
        NOTE + 'Conjugate pole pair; vertical axis rescaled to the largest value shown.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: windowed-sinc FIR design
     ----------------------------------------------------------------------- */
  FIG['fig-si5-fir'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var M = 31, fc = 0.2, wn = 1;
    var svgWrap = div('', container);
    var act = buttons(container, ['Truncated (no window)', 'Hamming window'], function (q) { wn = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si5-f-m', label: 'Number of taps', min: 5, max: 101, step: 2, value: M, unit: '', onChange: function (x) { M = x; draw(); } });
    FIG.slider(ctr, { id: 'si5-f-c', label: 'Cut-off (fraction of sampling rate)', min: 0.05, max: 0.45, step: 0.01, value: fc, unit: '', onChange: function (x) { fc = x; draw(); } });
    var out = readout(container);
    function draw() {
      var m = (M - 1) / 2, h = [], s = 0;
      for (var n = 0; n < M; n++) { var k = n - m, v = k === 0 ? 2 * fc : Math.sin(2 * Math.PI * fc * k) / (Math.PI * k), w = wn ? 0.54 - 0.46 * Math.cos(2 * Math.PI * n / (M - 1)) : 1; h.push(v * w); s += v * w; }
      h = h.map(function (v) { return v / s; });
      var H = function (f) { var re = 0, im = 0; h.forEach(function (v, n) { re += v * Math.cos(2 * Math.PI * f * n); im -= v * Math.sin(2 * Math.PI * f * n); }); return Math.sqrt(re * re + im * im); };
      var sb = -200; for (var f = fc + 2.5 / M + 0.02; f <= 0.5; f += 0.002) sb = Math.max(sb, db(H(f)));
      var c = C(), A = newSVG(svgWrap, container, 270, 'Impulse response and frequency response of a windowed-sinc FIR filter'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var oA = { L: 50, R: nar ? W - 16 : W * 0.38, T: 14, B: nar ? 100 : 230, x0: 0, x1: M - 1, y0: -0.15 * 2 * fc, y1: 1.1 * Math.max.apply(null, h), xl: 'tap', yl: 'h[n]', xt: [[0, '0'], [M - 1, String(M - 1)]], yt: [[0, '0']] }, axA = plotAxes(svg, c, fs, oA);
      el('line', { x1: oA.L, y1: axA.Y(0), x2: oA.R, y2: axA.Y(0), stroke: c.border }, svg);
      stems(svg, axA, h.map(function (v, n) { return [n, v]; }), BLUE, M > 60 ? 1.2 : 2.2);
      var oB = { L: nar ? 50 : W * 0.38 + 60, R: W - 16, T: nar ? 140 : 14, B: 230, x0: 0, x1: 0.5, y0: -100, y1: 5, xl: 'frequency / sampling rate', yl: 'gain (dB)', xt: [[0, '0'], [0.25, '0.25'], [0.5, '0.5']], yt: [[-100, '−100'], [-50, '−50'], [0, '0']] }, axB = plotAxes(svg, c, fs, oB);
      el('line', { x1: axB.X(fc), y1: oB.T, x2: axB.X(fc), y2: oB.B, stroke: AMBER, 'stroke-dasharray': '4 3' }, svg);
      fplot(svg, axB, oB, function (f) { return Math.max(-100, db(H(f))); }, { stroke: PURPLE, 'stroke-width': 2.2 }, 500);
      out.innerHTML = 'A <strong>finite impulse response</strong> (FIR) filter is a weighted sum of the last M inputs, with no feedback, so it is always stable. The ideal low-pass impulse response is a sinc function, infinitely long; truncating it to ' + M + ' taps gives a transition band about ' + num(1 / M * (wn ? 3.3 : 0.9), 3) + ' of the sampling rate wide. ' + (wn ? 'Tapering with a Hamming window pushes the stopband down to about <strong>' + num(sb, 0) + ' dB</strong>.' : 'Plain truncation leaves ripples and a stopband only about <strong>' + num(sb, 0) + ' dB</strong> down, however many taps are used: the Gibbs phenomenon.') + ' Symmetric FIR filters have exactly <strong>linear phase</strong>, delaying all frequencies by (M − 1)/2 samples, so waveforms are not distorted. More taps give sharper filters at a cost in computation and delay.' +
        NOTE + 'Windowed-sinc design, normalised to unit gain at zero frequency.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: IIR notch removing mains hum
     ----------------------------------------------------------------------- */
  FIG['fig-si5-notch'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r = 0.95, on = true;
    var svgWrap = div('', container);
    var act = buttons(container, ['Notch on', 'Notch off'], function (q) { on = q === 0; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si5-n-r', label: 'Pole radius (notch sharpness)', min: 0.5, max: 0.995, step: 0.005, value: r, unit: '', onChange: function (x) { r = x; draw(); } });
    var out = readout(container);
    var Fs = 500, N = 1000, x = [], clean = [];
    (function () { for (var n = 0; n < N; n++) { var t = n / Fs, ph = (t % 0.8) / 0.8, v = 1.2 * Math.exp(-Math.pow((ph - 0.3) / 0.012, 2)) - 0.25 * Math.exp(-Math.pow((ph - 0.27) / 0.01, 2)) + 0.3 * Math.exp(-Math.pow((ph - 0.55) / 0.05, 2)); clean.push(v); x.push(v + 0.5 * Math.sin(2 * Math.PI * 50 * t)); } })();
    function draw() {
      var w0 = 2 * Math.PI * 50 / Fs, b = [1, -2 * Math.cos(w0), 1], a = [1, -2 * r * Math.cos(w0), r * r], g = (1 - 2 * r * Math.cos(w0) + r * r) / (2 - 2 * Math.cos(w0)), y = [], x1 = 0, x2 = 0, y1 = 0, y2 = 0;
      for (var n = 0; n < N; n++) { var v = on ? g * (b[0] * x[n] + b[1] * x1 + b[2] * x2) - a[1] * y1 - a[2] * y2 : x[n]; y.push(v); x2 = x1; x1 = x[n]; y2 = y1; y1 = v; }
      var bw = (1 - r) * Fs / Math.PI, err = 0; for (n = 500; n < N; n++) err += Math.pow(y[n] - clean[n], 2); err = Math.sqrt(err / 500);
      var c = C(), A = newSVG(svgWrap, container, 250, 'A synthetic heartbeat signal with mains hum, before and after a notch filter'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 206, x0: 0, x1: 2, y0: -1, y1: 1.6, xl: 'time (s)', yl: 'signal (mV)', xt: [[0, '0'], [0.5, '0.5'], [1, '1'], [1.5, '1.5'], [2, '2']], yt: [[-1, '−1'], [0, '0'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      polyline(svg, x.map(function (v, n) { return [ax.X(n / Fs), ax.Y(v)]; }), { stroke: c.faint, 'stroke-width': 1 });
      polyline(svg, y.map(function (v, n) { return [ax.X(n / Fs), ax.Y(Math.max(-1, Math.min(1.6, v)))]; }), { stroke: on ? GREEN : RED, 'stroke-width': 2 });
      out.innerHTML = 'A synthetic heartbeat recording is swamped by 50 Hz mains hum (grey). A <strong>notch filter</strong> places zeros exactly on the unit circle at ±50 Hz, giving zero gain there, and poles just inside at the same angle, radius ' + num(r, 3) + ', so the gain returns to 1 a short distance away. The notch is about <strong>' + num(bw, 1) + ' Hz</strong> wide. ' + (on ? 'After the first fraction of a second the hum is gone and the r.m.s. error is ' + num(err, 3) + ' mV.' : 'Switch the notch on to remove the hum.') + ' Poles near the circle give a narrow notch that spares the heartbeat, but take longer to settle: watch the start of the trace. This filter needs only five multiplications per sample, far fewer than an FIR filter of similar sharpness, at the cost of nonlinear phase.' +
        NOTE + 'Second-order IIR notch at 50 Hz, 500 samples per second, gain normalised at 0 Hz; synthetic signal.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-si5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The frequency response is the z-transform evaluated…', options: ['On the unit circle', 'At z = 0', 'At infinity', 'On the real axis only'], answer: 0, explanation: 'z = e^{jω}.' },
      { question: 'A causal digital filter is stable when its poles are…', options: ['Inside the unit circle', 'Outside the unit circle', 'On the real axis', 'At zero only'], answer: 0, explanation: 'Decaying response.' },
      { question: 'Gain is high near…', options: ['Poles', 'Zeros', 'The origin', 'z = 2'], answer: 0, explanation: 'Distance ratio.' },
      { question: 'z = −1 corresponds to…', options: ['The Nyquist frequency', 'Zero frequency', 'Half Nyquist', 'Infinity'], answer: 0, explanation: 'ω = π.' },
      { question: 'An FIR filter has…', options: ['No feedback', 'Feedback', 'Infinite length', 'Poles off the origin'], answer: 0, explanation: 'Finite impulse response.' },
      { question: 'Symmetric FIR filters have…', options: ['Linear phase', 'No phase', 'Unstable poles', 'Infinite delay'], answer: 0, explanation: 'Constant delay.' },
      { question: 'Windowing an FIR design…', options: ['Lowers stopband ripple', 'Sharpens the transition', 'Adds feedback', 'Removes delay'], answer: 0, explanation: 'Reduces Gibbs ripple.' },
      { question: 'A notch filter places zeros…', options: ['On the unit circle at the unwanted frequency', 'At z = 0', 'Outside the circle', 'Nowhere'], answer: 0, explanation: 'Zero gain there.' },
      { question: 'IIR filters compared with FIR need…', options: ['Fewer coefficients for similar sharpness', 'More coefficients', 'No multiplications', 'Infinite memory'], answer: 0, explanation: 'Efficiency.' },
      { question: 'The z-transform was named by…', options: ['Ragazzini and Zadeh', 'Fourier', 'Laplace', 'Shannon'], answer: 0, explanation: '1952.' }
    ]);
  };
})();
