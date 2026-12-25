/* ==========================================================================
   RNLearn — Signals and Information | Signals and Systems, Part 1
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
  var SER_PART = 1;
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
    { name: 'Mathematical roots', color: '#b45309' },
    { name: 'Telephone and feedback', color: '#2563eb' },
    { name: 'The digital age', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1822', icon: '🔥', era: 0, sec: 6, title: 'Fourier’s heat theory', text: 'Joseph Fourier publishes his analytical theory of heat, built on sums of sines and cosines.' },
    { year: '1893', icon: '⚡', era: 0, sec: 4, title: 'Operational calculus', text: 'Oliver Heaviside’s Electromagnetic Theory develops operator methods for circuits and the step function.' },
    { year: '1932', icon: '🌀', era: 1, sec: 7, title: 'Nyquist stability', text: 'Harry Nyquist gives a graphical test for when feedback amplifiers will oscillate.' },
    { year: '1934', icon: '🔁', era: 1, sec: 7, title: 'Negative feedback', text: 'Harold Black publishes the negative-feedback amplifier that made long-distance telephony possible.' },
    { year: '1948', icon: '📡', era: 1, sec: 8, title: 'Cybernetics and information', text: 'Norbert Wiener’s Cybernetics and Claude Shannon’s theory of communication appear.' },
    { year: '1965', icon: '⚡', era: 2, sec: 8, title: 'Fast Fourier transform', text: 'Cooley and Tukey publish the FFT algorithm, making digital spectral analysis practical.' },
    { year: '1982', icon: '💾', era: 2, sec: 3, title: 'Single-chip DSPs', text: 'Programmable digital signal processor chips such as the TMS32010 bring real-time digital filtering to products.' }
  ];
  FIG['fig-si1-timeline'] = function (figEl) {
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
     Figure: continuous, discrete and digital signals
     ----------------------------------------------------------------------- */
  FIG['fig-si1-signals'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, Ns = 24, bits = 3;
    var svgWrap = div('', container);
    var act = buttons(container, ['Continuous', 'Discrete-time', 'Digital (quantised)'], function (q) { mode = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si1-s-n', label: 'Samples per second', min: 8, max: 64, step: 1, value: Ns, unit: '', onChange: function (x) { Ns = x; draw(); } });
    FIG.slider(ctr, { id: 'si1-s-b', label: 'Bits per sample', min: 1, max: 8, step: 1, value: bits, unit: '', onChange: function (x) { bits = x; draw(); } });
    var out = readout(container);
    function f(t) { return 0.6 * Math.sin(2 * Math.PI * 2 * t) + 0.3 * Math.sin(2 * Math.PI * 5 * t + 1); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'A signal shown as continuous, sampled and quantised'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 196, x0: 0, x1: 1, y0: -1, y1: 1, xl: 'time (s)', yl: 'amplitude', xt: [[0, '0'], [0.5, '0.5'], [1, '1']], yt: [[-1, '−1'], [0, '0'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.border }, svg);
      fplot(svg, ax, o, f, { stroke: mode === 0 ? BLUE : c.faint, 'stroke-width': mode === 0 ? 2.6 : 1.2 }, 400);
      var L = Math.pow(2, bits), q = function (v) { return Math.max(-1, Math.min(1, -1 + (Math.round((v + 1) / 2 * (L - 1))) * 2 / (L - 1))); };
      if (mode === 2) for (var k = 0; k < L; k++) { var y = -1 + k * 2 / (L - 1); if (L <= 32) el('line', { x1: o.L, y1: ax.Y(y), x2: o.R, y2: ax.Y(y), stroke: c.faint, 'stroke-dasharray': '2 3' }, svg); }
      if (mode > 0) { var pts = []; for (var n = 0; n * (1 / Ns) <= 1 + 1e-9; n++) { var t = n / Ns, v = f(t); pts.push([t, mode === 2 ? q(v) : v]); } stems(svg, ax, pts, mode === 2 ? PURPLE : RED, 3); }
      var rate = Ns * bits;
      out.innerHTML = (mode === 0 ? 'A <strong>continuous-time</strong> signal has a value at every instant, like the voltage from a microphone. It is the natural description of physical quantities.' : mode === 1 ? 'A <strong>discrete-time</strong> signal keeps values only at sampling instants, here ' + Ns + ' per second. Between samples there is nothing; Part 2 shows when the original can still be recovered exactly.' : 'A <strong>digital</strong> signal is discrete in time and in value: each sample is rounded to one of 2<sup>' + bits + '</sup> = ' + L + ' levels. This one needs ' + rate + ' bits per second. The rounding adds a small error, quantisation noise, that shrinks by about 6 dB for each extra bit.') + ' The same mathematics of signals and systems applies to all three, which is why audio, images, radar returns, heartbeats and stock prices can be handled with one toolkit.' +
        NOTE + 'Synthetic signal: sum of 2 Hz and 5 Hz sinusoids.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: testing linearity and time invariance
     ----------------------------------------------------------------------- */
  FIG['fig-si1-lti'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var sys = 0, shift = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['Smoother (RC)', 'Squarer', 'Gain that grows with time'], function (q) { sys = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si1-l-d', label: 'Delay of the input', min: 0, max: 3, step: 0.05, value: shift, unit: ' s', onChange: function (x) { shift = x; draw(); } });
    var out = readout(container);
    var dt = 0.02, T = 10, N = Math.round(T / dt);
    function pulse(t0, a) { var x = []; for (var i = 0; i <= N; i++) { var t = i * dt; x.push(t >= t0 && t < t0 + 1 ? a : 0); } return x; }
    function run(x) { var y = [], s = 0; for (var i = 0; i <= N; i++) { var t = i * dt; if (sys === 0) { s += dt * (x[i] - s) / 0.8; y.push(s); } else if (sys === 1) y.push(x[i] * x[i]); else y.push(x[i] * (0.3 + 0.2 * t)); } return y; }
    function draw() {
      var x1 = pulse(1 + shift, 1), x2 = pulse(1.6 + shift, 0.6), xs = x1.map(function (v, i) { return v + x2[i]; });
      var ys = run(xs), y1 = run(x1), y2 = run(x2), ysum = y1.map(function (v, i) { return v + y2[i]; });
      var base = run(pulse(1, 1)), shifted = run(pulse(2.5, 1)), k = Math.round(1.5 / dt);
      var errL = 0, errT = 0; for (var i = 0; i <= N; i++) { errL = Math.max(errL, Math.abs(ys[i] - ysum[i])); if (i >= k) errT = Math.max(errT, Math.abs(shifted[i] - base[i - k])); }
      var c = C(), A = newSVG(svgWrap, container, 260, 'Output of a system for a sum of two pulses compared with the sum of separate outputs'), svg = A.svg, fs = A.fs, W = A.W;
      var ym = Math.max(1.8, Math.max.apply(null, ys) * 1.1, Math.max.apply(null, ysum) * 1.1);
      var o = wide({ L: 54, R: W - 16, T: 14, B: 216, x0: 0, x1: T, y0: 0, y1: ym, xl: 'time (s)', yl: 'signal', xt: [[0, '0'], [2, '2'], [4, '4'], [6, '6'], [8, '8'], [10, '10']], yt: [[0, '0'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      function line(arr, col, w, dash) { var p = []; for (var i = 0; i <= N; i += 2) p.push([ax.X(i * dt), ax.Y(arr[i])]); polyline(svg, p, { stroke: col, 'stroke-width': w, 'stroke-dasharray': dash || '' }); }
      line(xs, c.faint, 1.4); line(ys, BLUE, 2.8); line(ysum, RED, 2, '5 4');
      vleg(svg, [[c.faint, 'input: two pulses'], [BLUE, 'response to the sum'], [RED, 'sum of separate responses', '5 4']], o.R - 190, o.T + 8, fs, c.ink2);
      var lin = errL < 1e-6, ti = errT < 1e-6;
      out.innerHTML = 'Feed the system two pulses together, then each pulse separately, and compare. If the blue and dashed red curves coincide, the system obeys <strong>superposition</strong>: it is <strong>linear</strong>. Shifting the input in time and checking that the output simply shifts tests <strong>time invariance</strong>. This system is ' + (lin && ti ? 'linear and time-invariant' : lin ? 'linear but <strong>not</strong> time-invariant' : ti ? '<strong>not</strong> linear, though it is time-invariant' : 'neither linear nor time-invariant') + (lin && ti ? ': an <strong>LTI system</strong>, which can be completely described by one response, as the next section shows.' : '.') + (sys === 1 ? ' Squaring mixes the pulses, producing cross terms wherever they overlap and doubling amplitudes nonlinearly.' : sys === 2 ? ' A gain that changes with time treats a delayed input differently; move the delay slider to see the response change shape.' : '') +
        NOTE + 'Discrete simulation with 20 ms steps; RC time constant 0.8 s.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: output as a sum of impulse responses
     ----------------------------------------------------------------------- */
  FIG['fig-si1-imp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var tau = 1, ring = false;
    var svgWrap = div('', container);
    var act = buttons(container, ['Decaying response', 'Ringing response'], function (q) { ring = q === 1; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si1-i-t', label: 'Response time constant', min: 0.2, max: 3, step: 0.05, value: tau, unit: ' s', onChange: function (x) { tau = x; draw(); } });
    var out = readout(container);
    var xs = [[0.5, 1], [1.5, 0.6], [2.5, -0.4], [3.5, 0.9], [4.5, 0.3], [5.5, -0.7], [6.5, 0.5]];
    function h(t) { if (t < 0) return 0; return ring ? Math.exp(-t / tau) * Math.cos(2 * Math.PI * t / 1.3) : Math.exp(-t / tau); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'An input made of impulses and the output built from shifted impulse responses'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 216, x0: 0, x1: 10, y0: -1.6, y1: 2, xl: 'time (s)', yl: 'signal', xt: [[0, '0'], [2, '2'], [4, '4'], [6, '6'], [8, '8'], [10, '10']], yt: [[-1, '−1'], [0, '0'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.border }, svg);
      xs.forEach(function (p) { fplot(svg, ax, o, function (t) { return t < p[0] ? NaN : p[1] * h(t - p[0]); }, { stroke: c.faint, 'stroke-width': 1 }, 300); });
      stems(svg, ax, xs, AMBER, 4);
      fplot(svg, ax, o, function (t) { var s = 0; xs.forEach(function (p) { s += p[1] * h(t - p[0]); }); return s; }, { stroke: BLUE, 'stroke-width': 2.8 }, 600);
      vleg(svg, [[AMBER, 'input impulses'], [c.faint, 'shifted, scaled responses'], [BLUE, 'total output']], o.R - 180, o.T + 8, fs, c.ink2);
      out.innerHTML = 'Any input can be chopped into a train of brief impulses. For an LTI system, each impulse produces a copy of the <strong>impulse response</strong> h(t), shifted to its time and scaled by its size (grey); the output is simply their sum (blue). This sum is the <strong>convolution</strong> y = x ∗ h, studied in Part 4. Knowing h(t) therefore tells you the response to <em>every</em> input. A long time constant (' + num(tau, 2) + ' s here) makes the system remember its past and smear the input; a short one makes it follow closely.' + (ring ? ' A ringing response, like a bell or a tuned circuit, makes the output oscillate after each kick.' : '') +
        NOTE + 'Seven input impulses; h(t) = e^(−t/τ)' + (ring ? '·cos(2πt/1.3)' : '') + '.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: sinusoid in, sinusoid out
     ----------------------------------------------------------------------- */
  FIG['fig-si1-sine'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lf = 0, fc = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si1-e-f', label: 'Input frequency (log)', min: -1, max: 1.3, step: 0.01, value: lf, unit: '', onChange: function (x) { lf = x; draw(); } });
    var out = readout(container);
    function draw() {
      var f = Math.pow(10, lf), r = f / fc, G = 1 / Math.sqrt(1 + r * r), ph = -Math.atan(r);
      setVal(container, 'si1-e-f', num(f, f < 1 ? 2 : 1) + ' Hz');
      var c = C(), A = newSVG(svgWrap, container, 240, 'Input sinusoid and the output of a low-pass filter'), svg = A.svg, fs = A.fs, W = A.W;
      var Tw = 3 / f;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 196, x0: 0, x1: Tw, y0: -1.2, y1: 1.2, xl: 'time (3 periods)', yl: 'amplitude', xt: [[0, '0'], [Tw, num(Tw, 2) + ' s']], yt: [[-1, '−1'], [0, '0'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.border }, svg);
      fplot(svg, ax, o, function (t) { return Math.sin(2 * Math.PI * f * t); }, { stroke: c.muted, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, 400);
      fplot(svg, ax, o, function (t) { return G * Math.sin(2 * Math.PI * f * t + ph); }, { stroke: RED, 'stroke-width': 2.8 }, 400);
      vleg(svg, [[c.muted, 'input', '4 3'], [RED, 'output']], o.R - 90, o.T + 8, fs, c.ink2);
      out.innerHTML = 'Feed a sinusoid into an LTI system and, once transients die away, out comes a sinusoid of the <strong>same frequency</strong>, changed only in amplitude and phase. Sinusoids (more precisely, complex exponentials) are the <strong>eigenfunctions</strong> of LTI systems. For this RC low-pass filter with corner frequency 1 Hz, a ' + num(f, f < 1 ? 2 : 1) + ' Hz input comes out with gain <strong>' + num(G, 2) + '</strong> (' + num(db(G), 1) + ' dB) and phase lag <strong>' + num(-ph * 180 / Math.PI, 0) + '°</strong>. The pair of numbers as a function of frequency is the <strong>frequency response</strong>; with Fourier’s idea that any signal is a sum of sinusoids, it predicts the output for any input.' +
        NOTE + 'First-order low-pass: H(f) = 1/(1 + j f/f_c), f_c = 1 Hz.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-si1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A digital signal is…', options: ['Discrete in time and quantised in value', 'Continuous in time', 'Always binary', 'Noise-free'], answer: 0, explanation: 'Sampled and rounded.' },
      { question: 'Linearity means…', options: ['Response to a sum is the sum of responses', 'Output is a straight line', 'Output never changes', 'Gain is 1'], answer: 0, explanation: 'Superposition.' },
      { question: 'Time invariance means…', options: ['Delaying the input delays the output', 'The output is constant', 'There is no delay', 'The system has no memory'], answer: 0, explanation: 'Same behaviour at all times.' },
      { question: 'Which system is nonlinear?', options: ['y = x²', 'y = 3x', 'An RC filter', 'A delay'], answer: 0, explanation: 'Squaring.' },
      { question: 'An LTI system is fully described by its…', options: ['Impulse response', 'Maximum output', 'Input', 'Power supply'], answer: 0, explanation: 'Convolution.' },
      { question: 'The output of an LTI system is the input…', options: ['Convolved with the impulse response', 'Multiplied by time', 'Squared', 'Differentiated always'], answer: 0, explanation: 'y = x ∗ h.' },
      { question: 'A sinusoid passing through an LTI system changes…', options: ['Only amplitude and phase', 'Its frequency', 'Into a square wave', 'Nothing ever'], answer: 0, explanation: 'Eigenfunction.' },
      { question: 'At its corner frequency a first-order low-pass has gain…', options: ['1/√2 (−3 dB)', '1', '0', '2'], answer: 0, explanation: '|H| = 1/√2.' },
      { question: 'Negative feedback amplifiers were published by…', options: ['Harold Black', 'Fourier', 'Shannon', 'Tukey'], answer: 0, explanation: '1934.' },
      { question: 'Each extra bit of quantisation improves SNR by about…', options: ['6 dB', '1 dB', '20 dB', '3 dB'], answer: 0, explanation: 'Factor 2 in amplitude.' }
    ]);
  };
})();
