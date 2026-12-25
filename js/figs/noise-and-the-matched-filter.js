/* ==========================================================================
   RNLearn — Signals and Information | Noise and the Matched Filter, Part 6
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
  var SER_PART = 6;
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
    { name: 'Physical noise', color: '#b45309' },
    { name: 'Optimal detection', color: '#2563eb' },
    { name: 'Detection theory', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1918', icon: '⚡', era: 0, sec: 3, title: 'Shot noise', text: 'Walter Schottky predicts current fluctuations from the discreteness of electrons in vacuum tubes.' },
    { year: '1928', icon: '🌡️', era: 0, sec: 3, title: 'Thermal noise', text: 'John B. Johnson measures noise from thermal agitation in resistors, and Harry Nyquist explains it.' },
    { year: '1943', icon: '📡', era: 1, sec: 6, title: 'The matched filter', text: 'Dwight North at RCA derives the filter that maximises signal-to-noise ratio for radar pulses.' },
    { year: '1946', icon: '🔍', era: 1, sec: 6, title: 'Independent derivation', text: 'J. H. Van Vleck and David Middleton derive the same optimum filter at Harvard.' },
    { year: '1949', icon: '📕', era: 1, sec: 8, title: 'Wiener filtering', text: 'Norbert Wiener’s wartime work on optimal filtering of stationary time series is published.' },
    { year: '1954', icon: '📈', era: 2, sec: 7, title: 'Signal detectability', text: 'Peterson, Birdsall and Fox set out the theory of signal detectability and the ROC curve.' },
    { year: '1966', icon: '👂', era: 2, sec: 7, title: 'Psychophysics', text: 'Green and Swets apply signal detection theory to human perception.' }
  ];
  FIG['fig-si6-timeline'] = function (figEl) {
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

  function ncdf(x) { var t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp(-x * x / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; }

  /* -----------------------------------------------------------------------
     Figure: signal averaging
     ----------------------------------------------------------------------- */
  FIG['fig-si6-avg'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var p = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si6-a-n', label: 'Number of trials averaged (power of 2)', min: 0, max: 8, step: 1, value: p, unit: '', onChange: function (x) { p = x; draw(); } });
    var out = readout(container);
    var L = 200, r = rng(5), S = [], T = [];
    for (var i = 0; i < L; i++) { var t = i / L; S.push(0.5 * Math.exp(-Math.pow((t - 0.3) / 0.04, 2)) - 0.35 * Math.exp(-Math.pow((t - 0.45) / 0.06, 2)) + 0.25 * Math.exp(-Math.pow((t - 0.65) / 0.1, 2))); }
    for (var k = 0; k < 256; k++) { var row = []; for (i = 0; i < L; i++) row.push(S[i] + gauss(r)); T.push(row); }
    function draw() {
      var n = Math.pow(2, p), A = [], e = 0;
      setVal(container, 'si6-a-n', String(n));
      for (var i = 0; i < L; i++) { var s = 0; for (var k = 0; k < n; k++) s += T[k][i]; A.push(s / n); e += Math.pow(A[i] - S[i], 2); }
      e = Math.sqrt(e / L);
      var c = C(), G = newSVG(svgWrap, container, 240, 'Average of repeated noisy trials converging on the hidden signal'), svg = G.svg, fs = G.fs, W = G.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 196, x0: 0, x1: 1, y0: -2.5, y1: 3.6, xl: 'time after stimulus (s)', yl: 'signal (μV)', xt: [[0, '0'], [0.5, '0.5'], [1, '1']], yt: [[-2, '−2'], [0, '0'], [2, '2']] }, W), ax = plotAxes(svg, c, fs, o);
      polyline(svg, T[0].map(function (v, i) { return [ax.X(i / L), ax.Y(Math.max(-2.5, Math.min(2.4, v)))]; }), { stroke: c.faint, 'stroke-width': 1 });
      polyline(svg, S.map(function (v, i) { return [ax.X(i / L), ax.Y(v)]; }), { stroke: c.muted, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' });
      polyline(svg, A.map(function (v, i) { return [ax.X(i / L), ax.Y(Math.max(-2.5, Math.min(2.4, v)))]; }), { stroke: BLUE, 'stroke-width': 2.4 });
      vleg(svg, [[c.faint, 'one trial'], [BLUE, 'average of ' + n], [c.muted, 'hidden signal', '4 3']], o.R - 140, o.T + 4, fs, c.ink2);
      out.innerHTML = 'A small, repeatable response (dashed, peak 0.5 μV) is buried in noise twice as large in every trial (grey). Averaging ' + n + ' trial' + (n > 1 ? 's' : '') + ' leaves the signal unchanged but shrinks independent noise by √' + n + ' = ' + num(Math.sqrt(n), 1) + ': the residual r.m.s. noise is now <strong>' + num(e, 2) + ' μV</strong>. Signal-to-noise ratio grows as √N, so each fourfold increase in trials halves the noise. This is how evoked brain potentials, weak spectra and faint astronomical images are measured, provided the signal repeats exactly and the noise is independent from trial to trial.' +
        NOTE + 'Synthetic data; Gaussian noise of standard deviation 1 μV per sample.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: colours of noise
     ----------------------------------------------------------------------- */
  FIG['fig-si6-col'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var kind = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['White', 'Pink (1/f)', 'Brown (1/f²)'], function (q) { kind = q; act(q); draw(); });
    var out = readout(container);
    var N = 2048, r = rng(21), wht = [], pnk = [], brn = [], b = 0, rows = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (var i = 0; i < N; i++) {
      var g = gauss(r); wht.push(g); b = 0.995 * b + g * 0.1; brn.push(b);
      for (var j = 0; j < rows.length; j++) if (i % (1 << j) === 0) rows[j] = gauss(r);
      pnk.push(rows.reduce(function (a, v) { return a + v; }, 0) / 3 + 0.3 * gauss(r));
    }
    function norm(x) { var m = 0, s = 0; x.forEach(function (v) { m += v; }); m /= x.length; x.forEach(function (v) { s += (v - m) * (v - m); }); s = Math.sqrt(s / x.length); return x.map(function (v) { return (v - m) / s; }); }
    var SIG = [norm(wht), norm(pnk), norm(brn)], PSD = SIG.map(function (x) { var seg = 128, acc = []; for (var s = 0; s + seg <= x.length; s += seg / 2) { var m = dftMag(x.slice(s, s + seg).map(function (v, n) { return v * (0.5 - 0.5 * Math.cos(2 * Math.PI * n / (seg - 1))); })); m.forEach(function (v, k) { acc[k] = (acc[k] || 0) + v * v; }); } return acc; });
    function draw() {
      var c = C(), G = newSVG(svgWrap, container, 270, 'A noise waveform and its power spectrum'), svg = G.svg, fs = G.fs, W = G.W, nar = W < 560, col = [c.muted, '#db2777', '#92400e'][kind], x = SIG[kind], P = PSD[kind];
      var oA = { L: 50, R: nar ? W - 16 : W * 0.55 - 10, T: 14, B: nar ? 110 : 230, x0: 0, x1: 512, y0: -3.5, y1: 3.5, xl: 'sample', yl: 'amplitude', xt: [[0, '0'], [256, '256'], [512, '512']], yt: [[-3, '−3'], [0, '0'], [3, '3']] }, axA = plotAxes(svg, c, fs, oA);
      polyline(svg, x.slice(0, 512).map(function (v, i) { return [axA.X(i), axA.Y(Math.max(-3.5, Math.min(3.5, v)))]; }), { stroke: col, 'stroke-width': 1.2 });
      var p0 = P[2], oB = { L: nar ? 50 : W * 0.55 + 40, R: W - 16, T: nar ? 150 : 14, B: 230, x0: Math.log10(1 / 128), x1: Math.log10(0.5), y0: -40, y1: 30, xl: 'frequency (cycles per sample, log)', yl: 'power (dB)', xt: [[-2, '0.01'], [-1, '0.1'], [Math.log10(0.5), '0.5']], yt: [[-40, '−40'], [-20, '−20'], [0, '0'], [20, '20']] }, axB = plotAxes(svg, c, fs, oB);
      var pts = []; for (var k = 1; k < P.length; k++) pts.push([axB.X(Math.log10(k / 128)), axB.Y(Math.max(-40, Math.min(30, 10 * Math.log10(P[k] / p0))))]);
      polyline(svg, pts, { stroke: col, 'stroke-width': 2.4 });
      [0, 1, 2].forEach(function (s) { el('line', { x1: axB.X(Math.log10(2 / 128)), y1: axB.Y(0), x2: axB.X(Math.log10(0.5)), y2: axB.Y(-10 * s * Math.log10(32)), stroke: s === kind ? c.ink2 : c.faint, 'stroke-dasharray': '4 3' }, svg); });
      out.innerHTML = ['<strong>White</strong> noise has equal power at all frequencies and successive samples are independent. Thermal (Johnson–Nyquist) noise in a resistor and shot noise from discrete electrons are white over a very wide band.', '<strong>Pink</strong> or 1/f noise has power falling by 10 dB per decade, equal power in every octave. It appears in semiconductors, resistors carrying current, heartbeats, music and climate records; its origins are still debated.', '<strong>Brown</strong> noise (1/f², the spectrum of a random walk) falls by 20 dB per decade. Slow drifts in sensors and temperature often look like this, and long averages do not remove them.'][kind] + ' Dashed lines show slopes of 0, −10 and −20 dB per decade. Averaging and low-pass filtering work well against white noise but poorly against 1/f noise, which is why sensitive measurements modulate the signal up to a quiet frequency, as a lock-in amplifier does.' +
        NOTE + 'Synthetic noise, normalised to unit variance; spectrum by averaged, windowed 128-point DFTs.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the matched filter
     ----------------------------------------------------------------------- */
  FIG['fig-si6-mf'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var kind = 0, amp = 0.9;
    var svgWrap = div('', container);
    var act = buttons(container, ['Rectangular pulse', 'Chirp'], function (q) { kind = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si6-m-a', label: 'Pulse amplitude (noise σ = 1)', min: 0, max: 1.2, step: 0.01, value: amp, unit: '', onChange: function (x) { amp = x; draw(); } });
    var out = readout(container);
    var N = 600, pos = 330, r = rng(8), noise = []; for (var i = 0; i < N; i++) noise.push(gauss(r));
    var TP = [[], []]; for (i = 0; i < 40; i++) TP[0].push(1); for (i = 0; i < 80; i++) TP[1].push(Math.sin(2 * Math.PI * (0.02 * i + 0.002 * i * i)));
    (function () { var e = 0; TP[1].forEach(function (v) { e += v * v; }); var k = Math.sqrt(40 / e); TP[1] = TP[1].map(function (v) { return v * k; }); })();
    function draw() {
      var tp = TP[kind], M = tp.length, E = 0; tp.forEach(function (v) { E += v * v; });
      var x = noise.map(function (v, i) { var j = i - pos; return v + (j >= 0 && j < M ? amp * tp[j] : 0); });
      var y = [], mx = -1e9, at = 0, nmx = 0;
      for (i = 0; i + M <= N; i++) { var s = 0; for (var j = 0; j < M; j++) s += x[i + j] * tp[j]; s /= Math.sqrt(E); y.push(s); if (s > mx) { mx = s; at = i; } if (Math.abs(i - pos) > M && Math.abs(s) > nmx) nmx = Math.abs(s); }
      var c = C(), G = newSVG(svgWrap, container, 290, 'A received signal with a hidden pulse and the matched-filter output'), svg = G.svg, fs = G.fs, W = G.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 120, x0: 0, x1: N, y0: -4, y1: 4, xl: '', yl: 'received', xt: [], yt: [[-3, '−3'], [0, '0'], [3, '3']] }, W), ax = plotAxes(svg, c, fs, o);
      el('rect', { x: ax.X(pos), y: o.T, width: ax.X(pos + M) - ax.X(pos), height: o.B - o.T, fill: AMBER, 'fill-opacity': 0.12 }, svg);
      polyline(svg, x.map(function (v, i) { return [ax.X(i), ax.Y(Math.max(-4, Math.min(4, v)))]; }), { stroke: c.muted, 'stroke-width': 1 });
      var o2 = wide({ L: 54, R: W - 16, T: 140, B: 256, x0: 0, x1: N, y0: -4, y1: 10, xl: 'sample', yl: 'filter output (σ)', xt: [[0, '0'], [300, '300'], [600, '600']], yt: [[0, '0'], [5, '5']] }, W), ax2 = plotAxes(svg, c, fs, o2);
      el('line', { x1: o2.L, y1: ax2.Y(5), x2: o2.R, y2: ax2.Y(5), stroke: RED, 'stroke-dasharray': '4 3' }, svg);
      txt(svg, o2.R - 4, ax2.Y(5) - 4, 'threshold 5σ', { size: fs(9), fill: RED, anchor: 'end' });
      polyline(svg, y.map(function (v, i) { return [ax2.X(i), ax2.Y(Math.max(-4, Math.min(10, v)))]; }), { stroke: BLUE, 'stroke-width': 1.8 });
      var det = mx > 5 && Math.abs(at - pos) < M / 2;
      out.innerHTML = 'The pulse sits in the shaded region, ' + (amp < 1 ? 'hard to see by eye' : 'just visible') + ' at amplitude ' + num(amp, 2) + '. The <strong>matched filter</strong> correlates the input with a copy of the expected pulse, which is the same as convolving with the pulse reversed in time. Dwight North showed in 1943 that this maximises the output signal-to-noise ratio, to √(2E/N₀): it depends only on the pulse <strong>energy</strong>, not its shape. Here the expected peak is ' + num(amp * Math.sqrt(E), 1) + 'σ; the largest value is ' + num(mx, 1) + 'σ' + (det ? ', above the threshold: <strong>detected</strong>.' : ', so the pulse is <strong>not detected</strong>.') + (kind === 1 ? ' The chirp has the same energy as the rectangle but twice the length, yet its output peak is much narrower: radar uses this <strong>pulse compression</strong> to get range resolution from long, low-power pulses.' : ' Largest output away from the pulse: ' + num(nmx, 1) + 'σ.') +
        NOTE + 'Both pulses have energy 40 × amplitude²; white Gaussian noise, unit variance; output scaled to noise σ.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: detection theory and the ROC
     ----------------------------------------------------------------------- */
  FIG['fig-si6-roc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var d = 2, th = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si6-r-d', label: 'Separation d′ (signal-to-noise)', min: 0, max: 4, step: 0.05, value: d, unit: '', onChange: function (x) { d = x; draw(); } });
    FIG.slider(ctr, { id: 'si6-r-t', label: 'Decision threshold', min: -3, max: 6, step: 0.05, value: th, unit: '', onChange: function (x) { th = x; draw(); } });
    var out = readout(container);
    function draw() {
      var pf = 1 - ncdf(th), pd = 1 - ncdf(th - d);
      var c = C(), G = newSVG(svgWrap, container, container.clientWidth < 560 ? 340 : 270, 'Noise and signal distributions with a threshold, and the receiver operating characteristic'), svg = G.svg, fs = G.fs, W = G.W, nar = W < 560;
      var oA = { L: 50, R: nar ? W - 16 : W * 0.58 - 10, T: 14, B: nar ? 110 : 230, x0: -4, x1: 8, y0: 0, y1: 0.45, xl: 'filter output', yl: 'probability density', xt: [[-4, '−4'], [0, '0'], [4, '4'], [8, '8']], yt: [[0, '0']] }, axA = plotAxes(svg, c, fs, oA);
      function area(m, col) { var P = [[axA.X(th), axA.Y(0)]]; for (var u = th; u <= 8; u += 0.05) P.push([axA.X(u), axA.Y(npdf(u, m, 1))]); P.push([axA.X(8), axA.Y(0)]); el('polygon', { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: col, 'fill-opacity': 0.25 }, svg); }
      area(0, RED); area(d, GREEN);
      fplot(svg, axA, oA, function (u) { return npdf(u, 0, 1); }, { stroke: RED, 'stroke-width': 2.2 }, 300);
      fplot(svg, axA, oA, function (u) { return npdf(u, d, 1); }, { stroke: GREEN, 'stroke-width': 2.2 }, 300);
      el('line', { x1: axA.X(th), y1: oA.T, x2: axA.X(th), y2: oA.B, stroke: c.ink, 'stroke-width': 1.6 }, svg);
      vleg(svg, [[RED, 'noise only'], [GREEN, 'signal + noise']], oA.R - 110, oA.T + 8, fs, c.ink2);
      var oB = { L: nar ? (W - 150) / 2 + 30 : W * 0.58 + 50, R: nar ? (W - 150) / 2 + 180 : W - 20, T: nar ? 160 : 14, B: 230, x0: 0, x1: 1, y0: 0, y1: 1, xl: 'false-alarm rate', yl: 'hit rate', xt: [[0, '0'], [0.5, '0.5'], [1, '1']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] };
      if (!nar) { var side = Math.min(oB.R - oB.L, oB.B - oB.T); oB.R = oB.L + side; oB.B = oB.T + side; }
      else { oB.B = oB.T + (oB.R - oB.L); }
      var axB = plotAxes(svg, c, fs, oB);
      el('line', { x1: axB.X(0), y1: axB.Y(0), x2: axB.X(1), y2: axB.Y(1), stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      var R = []; for (var t = 8; t >= -5; t -= 0.05) R.push([axB.X(1 - ncdf(t)), axB.Y(1 - ncdf(t - d))]); polyline(svg, R, { stroke: PURPLE, 'stroke-width': 2.4 });
      el('circle', { cx: axB.X(pf), cy: axB.Y(pd), r: 5, fill: AMBER, stroke: c.ink }, svg);
      var auc = ncdf(d / Math.SQRT2);
      out.innerHTML = 'Any detector ends by comparing a number with a <strong>threshold</strong>. Noise alone gives the red distribution; signal plus noise the green one, shifted by d′. With the threshold at ' + num(th, 2) + ', the <strong>hit rate</strong> is ' + pct(pd) + ' and the <strong>false-alarm rate</strong> ' + pct(pf) + '. Moving the threshold trades one against the other along the <strong>receiver operating characteristic</strong> (ROC, purple); only a larger d′, from more signal energy or less noise, moves the whole curve up. The area under it is ' + num(auc, 3) + ', the probability of ranking a random signal trial above a random noise trial. The same curve describes radar operators, medical tests and human perception.' +
        NOTE + 'Equal-variance Gaussian model.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-si6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Averaging N independent trials improves SNR by…', options: ['√N', 'N', 'N²', 'log N'], answer: 0, explanation: 'Noise falls as 1/√N.' },
      { question: 'Thermal noise in a resistor is…', options: ['White over a wide band', 'Pink', 'Brown', 'Absent at room temperature'], answer: 0, explanation: 'Johnson–Nyquist noise.' },
      { question: 'Pink (1/f) noise has…', options: ['Equal power in every octave', 'Equal power at every frequency', 'No low frequencies', 'Power falling 20 dB/decade'], answer: 0, explanation: 'Density falls 10 dB/decade.' },
      { question: 'The matched filter’s impulse response is…', options: ['The expected pulse reversed in time', 'A sinc', 'A step', 'Random'], answer: 0, explanation: 'Correlation.' },
      { question: 'Matched-filter output SNR depends on…', options: ['Pulse energy and noise level', 'Pulse shape only', 'Sampling rate only', 'Nothing'], answer: 0, explanation: '√(2E/N₀).' },
      { question: 'Pulse compression uses…', options: ['A chirp and matched filter', 'Higher peak power', 'Averaging', 'A notch'], answer: 0, explanation: 'Long pulse, sharp output.' },
      { question: 'Raising the threshold…', options: ['Lowers both hit and false-alarm rates', 'Raises both', 'Changes d′', 'Has no effect'], answer: 0, explanation: 'Trade-off.' },
      { question: 'A random-guess ROC is…', options: ['The diagonal', 'A step', 'A circle', 'The x-axis'], answer: 0, explanation: 'Hits = false alarms.' },
      { question: 'Who derived the matched filter in 1943?', options: ['Dwight North', 'Shannon', 'Fourier', 'Kalman'], answer: 0, explanation: 'At RCA.' },
      { question: 'Shot noise arises from…', options: ['Discrete charge carriers', 'Temperature only', 'Magnetic fields', 'Quantisation'], answer: 0, explanation: 'Schottky, 1918.' }
    ]);
  };
})();
