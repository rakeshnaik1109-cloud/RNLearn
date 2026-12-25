/* ==========================================================================
   RNLearn — Signals and Information | Spectral Analysis and Windowing, Part 3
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
  var SER_PART = 3;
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
    { name: 'Hidden periodicities', color: '#b45309' },
    { name: 'Time and frequency', color: '#2563eb' },
    { name: 'Digital spectra', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1805', icon: '🧮', era: 0, sec: 3, title: 'Gauss’s algorithm', text: 'Carl Friedrich Gauss devises, in unpublished work on asteroid orbits, a fast way to compute trigonometric interpolation.' },
    { year: '1898', icon: '🌦️', era: 0, sec: 3, title: 'The periodogram', text: 'Arthur Schuster introduces the periodogram to search for hidden periodicities in data.' },
    { year: '1946', icon: '🎼', era: 1, sec: 7, title: 'Time–frequency', text: 'Dennis Gabor analyses signals in time and frequency together; Bell Labs describes the sound spectrograph.' },
    { year: '1958', icon: '📊', era: 1, sec: 5, title: 'Measuring power spectra', text: 'Blackman and Tukey publish their methods for estimating power spectra.' },
    { year: '1965', icon: '⚡', era: 2, sec: 3, title: 'The FFT', text: 'Cooley and Tukey publish the fast Fourier transform algorithm.' },
    { year: '1967', icon: '📉', era: 2, sec: 6, title: 'Welch’s method', text: 'Peter Welch averages windowed FFTs of overlapping segments to reduce spectral noise.' },
    { year: '1978', icon: '🪟', era: 2, sec: 4, title: 'Windows catalogued', text: 'Fredric Harris compares dozens of window functions for harmonic analysis.' }
  ];
  FIG['fig-si3-timeline'] = function (figEl) {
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

  function winf(name, N) { var w = []; for (var n = 0; n < N; n++) { var x = 2 * Math.PI * n / (N - 1); w.push(name === 1 ? 0.5 - 0.5 * Math.cos(x) : name === 2 ? 0.42 - 0.5 * Math.cos(x) + 0.08 * Math.cos(2 * x) : 1); } return w; }
  function dftAt(x, f) { var re = 0, im = 0; for (var n = 0; n < x.length; n++) { var a = -2 * Math.PI * f * n / x.length; re += x[n] * Math.cos(a); im += x[n] * Math.sin(a); } return Math.sqrt(re * re + im * im); }
  var WNAMES = ['Rectangular', 'Hann', 'Blackman'];

  /* -----------------------------------------------------------------------
     Figure: DFT bins and zero-padding
     ----------------------------------------------------------------------- */
  FIG['fig-si3-zp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var f0 = 5.4, P = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si3-z-f', label: 'Tone frequency (cycles in record)', min: 3, max: 9, step: 0.05, value: f0, unit: '', onChange: function (x) { f0 = x; draw(); } });
    FIG.slider(ctr, { id: 'si3-z-p', label: 'Zero-padding factor', min: 1, max: 8, step: 1, value: P, unit: '×', onChange: function (x) { P = x; draw(); } });
    var out = readout(container);
    var N = 32;
    function draw() {
      var x = []; for (var n = 0; n < N; n++) x.push(Math.cos(2 * Math.PI * f0 * n / N));
      var bins = dftMag(x).slice(0, 16).map(function (v, k) { return [k, v / (N / 2)]; });
      var pad = [], mx = 0, fpk = 0; for (var k = 0; k <= 15 * P; k++) { var f = k / P, v = dftAt(x, f) / (N / 2); pad.push([f, v]); if (v > mx) { mx = v; fpk = f; } }
      var c = C(), A = newSVG(svgWrap, container, 240, 'DFT magnitudes of a tone with and without zero-padding'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 196, x0: 0, x1: 15, y0: 0, y1: 1.1, xl: 'frequency (bins = cycles per record)', yl: '|X| (normalised)', xt: [[0, '0'], [5, '5'], [10, '10'], [15, '15']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      el('line', { x1: ax.X(f0), y1: o.T, x2: ax.X(f0), y2: o.B, stroke: AMBER, 'stroke-dasharray': '4 3' }, svg);
      if (P > 1) polyline(svg, pad.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }), { stroke: PURPLE, 'stroke-width': 2 });
      stems(svg, ax, bins, BLUE, 4);
      out.innerHTML = 'A record of N = 32 samples gives a DFT with bins one cycle-per-record apart. A tone at ' + num(f0, 2) + ' cycles falls ' + (Math.abs(f0 - Math.round(f0)) < 0.01 ? 'exactly on a bin, so all its energy lands there.' : 'between bins, so its energy is shared among neighbours and the tallest bin is only ' + num(Math.max.apply(null, bins.map(function (b) { return b[1]; })), 2) + ' of the true amplitude (<strong>scalloping loss</strong>).') + ' ' + (P > 1 ? 'Padding with zeros to ' + P * N + ' points samples the same underlying curve more finely (purple): the peak is now at ' + num(fpk, 2) + ' bins with height ' + num(mx, 2) + '. Zero-padding <strong>interpolates</strong> the spectrum; it does not add resolution, because no new data were measured.' : 'Increase the zero-padding factor to see the continuous curve the bins are sampling.') +
        NOTE + 'Cosine tone, rectangular window; magnitude normalised to the tone amplitude.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: leakage and windows
     ----------------------------------------------------------------------- */
  FIG['fig-si3-leak'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var wn = 0, f0 = 20.5;
    var svgWrap = div('', container);
    var act = buttons(container, WNAMES, function (q) { wn = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si3-l-f', label: 'Tone frequency (bins)', min: 20, max: 21, step: 0.05, value: f0, unit: '', onChange: function (x) { f0 = x; draw(); } });
    var out = readout(container);
    var N = 128;
    function draw() {
      var w = winf(wn, N), cg = w.reduce(function (a, b) { return a + b; }, 0), x = []; for (var n = 0; n < N; n++) x.push(w[n] * Math.cos(2 * Math.PI * f0 * n / N));
      var X = dftMag(x).map(function (v, k) { return [k, Math.max(-120, db(v / (cg / 2)))]; });
      var c = C(), A = newSVG(svgWrap, container, 250, 'Spectrum in decibels of a windowed tone showing leakage'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 206, x0: 0, x1: 64, y0: -120, y1: 5, xl: 'frequency (bins)', yl: 'level (dB)', xt: [[0, '0'], [20, '20'], [40, '40'], [64, '64']], yt: [[-120, '−120'], [-80, '−80'], [-40, '−40'], [0, '0']] }, W), ax = plotAxes(svg, c, fs, o);
      [-40, -80].forEach(function (y) { el('line', { x1: o.L, y1: ax.Y(y), x2: o.R, y2: ax.Y(y), stroke: c.faint, 'stroke-dasharray': '2 3' }, svg); });
      polyline(svg, X.slice(0, 65).map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }), { stroke: [RED, BLUE, GREEN][wn], 'stroke-width': 2 });
      var far = X[60][1], pk = Math.max.apply(null, X.map(function (p) { return p[1]; }));
      out.innerHTML = 'A DFT treats the record as one period of a repeating signal. When the tone does not fit a whole number of cycles, the ends do not join, and the jump spreads energy across all frequencies: <strong>spectral leakage</strong>. With the ' + WNAMES[wn].toLowerCase() + ' window, the level 40 bins from the tone is <strong>' + num(far, 0) + ' dB</strong>, and the peak reads ' + num(pk, 1) + ' dB. ' + (wn === 0 ? 'Leakage from a strong tone can bury weak ones nearby.' : 'Tapering the record smoothly to zero at both ends removes the jump, pushing leakage far down at the cost of a wider main peak.') + ' Fredric Harris’s 1978 survey compared dozens of such <strong>windows</strong>; choosing one is a trade-off between resolution and dynamic range.' +
        NOTE + 'N = 128; coherent gain of each window corrected.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: resolving two tones
     ----------------------------------------------------------------------- */
  FIG['fig-si3-res'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var wn = 1, d = 2, a2 = -30;
    var svgWrap = div('', container);
    var act = buttons(container, WNAMES, function (q) { wn = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si3-r-d', label: 'Tone separation (bins)', min: 0.5, max: 8, step: 0.1, value: d, unit: '', onChange: function (x) { d = x; draw(); } });
    FIG.slider(ctr, { id: 'si3-r-a', label: 'Weaker tone level', min: -80, max: 0, step: 1, value: a2, unit: ' dB', onChange: function (x) { a2 = x; draw(); } });
    var out = readout(container);
    var N = 64, P = 8;
    function draw() {
      var w = winf(wn, N), cg = w.reduce(function (a, b) { return a + b; }, 0), g = Math.pow(10, a2 / 20), f1 = 16.3, f2 = f1 + d, x = [];
      for (var n = 0; n < N; n++) x.push(w[n] * (Math.cos(2 * Math.PI * f1 * n / N) + g * Math.cos(2 * Math.PI * f2 * n / N + 0.7)));
      var S = []; for (var k = 8 * P; k <= 32 * P; k++) { var f = k / P; S.push([f, Math.max(-100, db(dftAt(x, f) / (cg / 2)))]); }
      var lvl = function (f) { var b = S[0]; S.forEach(function (p) { if (Math.abs(p[0] - f) < Math.abs(b[0] - f)) b = p; }); return b[1]; };
      var mid = Infinity; S.forEach(function (p) { if (p[0] > f1 && p[0] < f2) mid = Math.min(mid, p[1]); });
      var res = lvl(f2) > mid + 3 && lvl(f2) > -95;
      var c = C(), A = newSVG(svgWrap, container, 240, 'Spectrum of two tones of different strength and spacing'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 196, x0: 8, x1: 32, y0: -100, y1: 5, xl: 'frequency (bins)', yl: 'level (dB)', xt: [[8, '8'], [16, '16'], [24, '24'], [32, '32']], yt: [[-100, '−100'], [-60, '−60'], [-20, '−20'], [0, '0']] }, W), ax = plotAxes(svg, c, fs, o);
      [f1, f2].forEach(function (f, i) { el('line', { x1: ax.X(f), y1: o.T, x2: ax.X(f), y2: o.B, stroke: AMBER, 'stroke-dasharray': '4 3' }, svg); });
      polyline(svg, S.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }), { stroke: [RED, BLUE, GREEN][wn], 'stroke-width': 2.2 });
      out.innerHTML = 'Two tones ' + num(d, 1) + ' bins apart, the second ' + Math.abs(a2) + ' dB weaker (orange lines mark their true frequencies). They are <strong>' + (res ? 'resolved' : 'not resolved') + '</strong> with the ' + WNAMES[wn].toLowerCase() + ' window. Frequency resolution is fundamentally about 1/T, the reciprocal of the record length; a window widens the main peak to roughly 1.5 to 3 bins, but suppresses leakage that would hide a weak tone. Equal tones close together favour the rectangular window; a weak tone near a strong one needs a low-leakage window such as Blackman. Only a longer record truly improves resolution.' +
        NOTE + 'N = 64, spectrum evaluated 8× more finely than the bins; “resolved” means a dip of at least 3 dB between peaks.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: spectrogram
     ----------------------------------------------------------------------- */
  FIG['fig-si3-stft'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var L = 64;
    var svgWrap = div('', container);
    var act = buttons(container, ['Short window (32)', 'Medium (64)', 'Long (128)'], function (q) { L = [32, 64, 128][q]; act(q); draw(); });
    var out = readout(container);
    var Fs = 1000, N = 1000, sig = [];
    (function () { var r = rng(3), ph = 0; for (var n = 0; n < N; n++) { var t = n / Fs, f = 50 + 300 * t; ph += 2 * Math.PI * f / Fs; var v = Math.sin(ph) + 0.6 * Math.sin(2 * Math.PI * 400 * t); if (Math.abs(t - 0.5) < 0.004) v += 4; sig.push(v + 0.05 * gauss(r)); } })();
    function draw() {
      var hop = 16, frames = [], w = winf(1, L), mx = -1e9, mn = 0;
      for (var s = 0; s + L <= N; s += hop) { var seg = []; for (var n = 0; n < L; n++) seg.push(sig[s + n] * w[n]); var m = dftMag(seg).map(function (v) { return db(v + 1e-6); }); frames.push([s + L / 2, m]); m.forEach(function (v) { mx = Math.max(mx, v); }); }
      mn = mx - 50;
      var c = C(), A = newSVG(svgWrap, container, 260, 'Spectrogram of a chirp, a steady tone and a click'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 216, x0: 0, x1: 1, y0: 0, y1: 500, xl: 'time (s)', yl: 'frequency (Hz)', xt: [[0, '0'], [0.5, '0.5'], [1, '1']], yt: [[0, '0'], [250, '250'], [500, '500']] }, W), ax = plotAxes(svg, c, fs, o);
      var cw = (ax.X(hop / Fs) - ax.X(0)) + 0.6;
      el('rect', { x: o.L, y: o.T, width: o.R - o.L, height: o.B - o.T, fill: 'rgb(40,40,160)' }, svg);
      frames.forEach(function (fr) { var t = fr[0] / Fs, m = fr[1], df = Fs / L; m.forEach(function (v, k) { var a = Math.max(0, Math.min(1, (v - mn) / (mx - mn))); if (a < 0.05) return; var y0 = ax.Y(Math.min(500, (k + 0.5) * df)), y1 = ax.Y(Math.max(0, (k - 0.5) * df)); el('rect', { x: ax.X(t) - cw / 2, y: y0, width: cw, height: Math.max(0.6, y1 - y0), fill: 'rgb(' + Math.round(40 + 215 * a) + ',' + Math.round(40 + 150 * a * a) + ',' + Math.round(160 * (1 - a)) + ')' }, svg); }); });
      out.innerHTML = 'A <strong>spectrogram</strong> slides a window along the signal and computes a spectrum for each position: time runs across, frequency up, brightness shows strength. The test signal has a rising chirp, a steady 400 Hz tone and a click at 0.5 s. With a ' + L + '-sample (' + L + ' ms) window the frequency resolution is about ' + num(1000 / L, 0) + ' Hz and the time resolution about ' + L + ' ms. ' + (L === 32 ? 'The click is sharp but the tone is a broad smear.' : L === 128 ? 'The tone is a thin line but the click is smeared in time.' : 'A compromise between the two.') + ' You cannot have both: Dennis Gabor showed in 1946 that duration and bandwidth obey an uncertainty relation, Δt·Δf ≳ 1/4π.' +
        NOTE + 'Hann window, hop 16 samples, 50 dB colour range; synthetic signal at 1 kHz sampling.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-si3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'DFT bin spacing for a record of length T is…', options: ['1/T', 'T', 'f_s', '2/T'], answer: 0, explanation: 'Cycles per record.' },
      { question: 'Zero-padding…', options: ['Interpolates the spectrum', 'Improves true resolution', 'Removes noise', 'Removes leakage'], answer: 0, explanation: 'No new data.' },
      { question: 'Leakage happens when…', options: ['The record does not hold a whole number of cycles', 'The signal is too loud', 'Too many bits are used', 'The FFT is used'], answer: 0, explanation: 'Discontinuity at the ends.' },
      { question: 'A Hann window…', options: ['Reduces leakage but widens the peak', 'Narrows the peak', 'Adds noise', 'Has no effect'], answer: 0, explanation: 'Trade-off.' },
      { question: 'Best window for a weak tone next to a strong one:', options: ['Low-leakage (e.g. Blackman)', 'Rectangular', 'None', 'Any'], answer: 0, explanation: 'Dynamic range.' },
      { question: 'Frequency resolution improves with…', options: ['Longer records', 'Zero-padding', 'Higher sampling rate alone', 'Smaller windows'], answer: 0, explanation: '1/T.' },
      { question: 'Welch’s method reduces…', options: ['Variance of spectral estimates', 'Bin spacing', 'Aliasing', 'Bits'], answer: 0, explanation: 'Averaging segments.' },
      { question: 'A spectrogram shows…', options: ['How the spectrum changes with time', 'Only the average spectrum', 'Phase only', 'Time only'], answer: 0, explanation: 'STFT.' },
      { question: 'A short spectrogram window gives…', options: ['Good time, poor frequency resolution', 'Good frequency resolution', 'Both good', 'Neither'], answer: 0, explanation: 'Gabor limit.' },
      { question: 'The periodogram was introduced by…', options: ['Schuster', 'Shannon', 'Nyquist', 'Black'], answer: 0, explanation: '1898.' }
    ]);
  };
})();
