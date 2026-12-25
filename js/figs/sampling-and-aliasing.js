/* ==========================================================================
   RNLearn — Signals and Information | Sampling and Aliasing, Part 2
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
  var SER_PART = 2;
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
    { name: 'Interpolation and telegraphy', color: '#b45309' },
    { name: 'The sampling theorem', color: '#2563eb' },
    { name: 'Digital conversion', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1915', icon: '📈', era: 0, sec: 5, title: 'Cardinal series', text: 'Edmund Whittaker studies the interpolating function now written as a sum of sinc functions.' },
    { year: '1928', icon: '📠', era: 0, sec: 4, title: 'Nyquist on telegraphy', text: 'Harry Nyquist shows that 2B independent pulses per second can pass through a channel of bandwidth B.' },
    { year: '1933', icon: '📻', era: 1, sec: 4, title: 'Kotelnikov', text: 'Vladimir Kotelnikov states the sampling theorem for communication engineering in the Soviet Union.' },
    { year: '1938', icon: '🔢', era: 2, sec: 8, title: 'Pulse-code modulation', text: 'Alec Reeves patents pulse-code modulation, sending speech as sampled, quantised numbers.' },
    { year: '1948', icon: '📶', era: 2, sec: 7, title: 'Quantisation noise', text: 'William Bennett analyses the spectrum of the error introduced by quantising a signal.' },
    { year: '1949', icon: '📜', era: 1, sec: 4, title: 'Shannon’s theorem', text: 'Claude Shannon publishes the sampling theorem in its now-standard form.' },
    { year: '1962', icon: 'Σ', era: 2, sec: 6, title: 'Delta-sigma conversion', text: 'Inose, Yasuda and Murakami introduce delta-sigma modulation, the basis of oversampling converters.' }
  ];
  FIG['fig-si2-timeline'] = function (figEl) {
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
     Figure: aliasing of a sinusoid
     ----------------------------------------------------------------------- */
  FIG['fig-si2-alias'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var f = 7, fs = 10;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si2-a-f', label: 'Signal frequency', min: 0.5, max: 25, step: 0.1, value: f, unit: ' Hz', onChange: function (x) { f = x; draw(); } });
    FIG.slider(ctr, { id: 'si2-a-s', label: 'Sampling rate', min: 4, max: 60, step: 0.5, value: fs, unit: ' Hz', onChange: function (x) { fs = x; draw(); } });
    var out = readout(container);
    function draw() {
      var fa = Math.abs(f - fs * Math.round(f / fs)), sgn = (f - fs * Math.round(f / fs)) < 0 ? -1 : 1;
      var c = C(), A = newSVG(svgWrap, container, 240, 'A sinusoid, its samples and the lower-frequency alias they suggest'), svg = A.svg, fs2 = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 196, x0: 0, x1: 1, y0: -1.2, y1: 1.2, xl: 'time (s)', yl: 'amplitude', xt: [[0, '0'], [0.5, '0.5'], [1, '1']], yt: [[-1, '−1'], [0, '0'], [1, '1']] }, W), ax = plotAxes(svg, c, fs2, o);
      fplot(svg, ax, o, function (t) { return Math.sin(2 * Math.PI * f * t); }, { stroke: c.faint, 'stroke-width': 1.4 }, 800);
      fplot(svg, ax, o, function (t) { return sgn * Math.sin(2 * Math.PI * fa * t); }, { stroke: f > fs / 2 ? RED : GREEN, 'stroke-width': 2.4, 'stroke-dasharray': '6 4' }, 400);
      var pts = []; for (var n = 0; n / fs <= 1 + 1e-9; n++) pts.push([n / fs, Math.sin(2 * Math.PI * f * n / fs)]); stems(svg, ax, pts, BLUE, 3.5);
      out.innerHTML = 'Sampling a ' + num(f, 1) + ' Hz sine wave ' + num(fs, 1) + ' times a second (blue dots). ' + (f <= fs / 2 ? 'Because the rate is more than twice the signal frequency, the simplest smooth curve through the samples (green dashed) is the original sine itself.' : 'The rate is less than twice the signal frequency, so the samples are exactly those of a slower sine at <strong>' + num(fa, 1) + ' Hz</strong> (red dashed): the signal has an <strong>alias</strong>. Nothing in the samples distinguishes the two.') + ' Frequencies above the <strong>Nyquist frequency</strong> f<sub>s</sub>/2 = ' + num(fs / 2, 1) + ' Hz fold back into the range 0 to f<sub>s</sub>/2. This is why wagon wheels seem to turn backwards in films and why audio must be filtered before sampling.' +
        NOTE + 'Alias frequency |f − k f_s| for the nearest integer k.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: spectral images
     ----------------------------------------------------------------------- */
  FIG['fig-si2-spec'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var fs = 12, B = 4;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si2-s-s', label: 'Sampling rate', min: 3, max: 20, step: 0.1, value: fs, unit: ' kHz', onChange: function (x) { fs = x; draw(); } });
    FIG.slider(ctr, { id: 'si2-s-b', label: 'Signal bandwidth', min: 1, max: 8, step: 0.1, value: B, unit: ' kHz', onChange: function (x) { B = x; draw(); } });
    var out = readout(container);
    function X(f) { var a = Math.abs(f); return a < B ? (1 - a / B) * (0.7 + 0.3 * Math.cos(Math.PI * a / B * 2)) : 0; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Spectrum of a sampled signal showing copies at multiples of the sampling rate'), svg = A.svg, fs2 = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 196, x0: -25, x1: 25, y0: 0, y1: 1.6, xl: 'frequency (kHz)', yl: 'spectrum', xt: [[-20, '−20'], [-10, '−10'], [0, '0'], [10, '10'], [20, '20']], yt: [[0, '0']] }, W), ax = plotAxes(svg, c, fs2, o);
      el('rect', { x: ax.X(-fs / 2), y: o.T, width: ax.X(fs / 2) - ax.X(-fs / 2), height: o.B - o.T, fill: GREEN, 'fill-opacity': 0.08 }, svg);
      for (var k = -6; k <= 6; k++) { if (k === 0) continue; fplot(svg, ax, o, function (f) { return X(f - k * fs) || NaN; }, { stroke: c.muted, 'stroke-width': 1.4 }, 600); }
      fplot(svg, ax, o, function (f) { var s = 0; for (var k = -8; k <= 8; k++) s += X(f - k * fs); return s; }, { stroke: B > fs / 2 ? RED : BLUE, 'stroke-width': 2.4 }, 900);
      fplot(svg, ax, o, function (f) { return X(f) || NaN; }, { stroke: AMBER, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, 400);
      txt(svg, ax.X(0), o.T + 12, '±f_s/2', { size: fs2(9), fill: GREEN });
      out.innerHTML = 'Sampling makes the spectrum periodic: the original spectrum (orange dashed) is copied at every multiple of the sampling rate (grey). ' + (B <= fs / 2 ? 'With f<sub>s</sub> = ' + num(fs, 1) + ' kHz ≥ 2B = ' + num(2 * B, 1) + ' kHz the copies do not overlap, and a low-pass filter passing only the green band recovers the original exactly.' : 'With f<sub>s</sub> = ' + num(fs, 1) + ' kHz below 2B = ' + num(2 * B, 1) + ' kHz the copies <strong>overlap</strong> (red): high frequencies fold into the band and cannot be separated again.') + ' The condition f<sub>s</sub> &gt; 2B is the <strong>sampling theorem</strong>.' +
        NOTE + 'Real, band-limited signal with an arbitrary smooth spectrum.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: sinc reconstruction
     ----------------------------------------------------------------------- */
  FIG['fig-si2-rec'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var fs = 8, show = true;
    var svgWrap = div('', container);
    var act = buttons(container, ['Show sinc pulses', 'Hide sinc pulses'], function (q) { show = q === 0; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si2-r-s', label: 'Sampling rate', min: 3, max: 16, step: 0.1, value: fs, unit: ' Hz', onChange: function (x) { fs = x; draw(); } });
    var out = readout(container);
    function x(t) { return 0.6 * Math.sin(2 * Math.PI * 1.3 * t) + 0.4 * Math.cos(2 * Math.PI * 3.1 * t + 0.5); }
    function sinc(u) { return Math.abs(u) < 1e-9 ? 1 : Math.sin(Math.PI * u) / (Math.PI * u); }
    function draw() {
      var Ts = 1 / fs, n0 = Math.floor(-6 / Ts), n1 = Math.ceil(8 / Ts), ns = []; for (var n = n0; n <= n1; n++) ns.push(n);
      var xr = function (t) { var s = 0; ns.forEach(function (n) { s += x(n * Ts) * sinc((t - n * Ts) / Ts); }); return s; };
      var c = C(), A = newSVG(svgWrap, container, 250, 'Samples, sinc pulses and the reconstructed signal'), svg = A.svg, fs2 = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 206, x0: 0, x1: 2, y0: -1.3, y1: 1.3, xl: 'time (s)', yl: 'amplitude', xt: [[0, '0'], [1, '1'], [2, '2']], yt: [[-1, '−1'], [0, '0'], [1, '1']] }, W), ax = plotAxes(svg, c, fs2, o);
      if (show) ns.forEach(function (n) { var tn = n * Ts; if (tn < -0.3 || tn > 2.3) return; fplot(svg, ax, o, function (t) { return x(tn) * sinc((t - tn) / Ts); }, { stroke: c.faint, 'stroke-width': 0.9 }, 300); });
      fplot(svg, ax, o, x, { stroke: c.muted, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, 400);
      fplot(svg, ax, o, xr, { stroke: fs > 6.2 ? GREEN : RED, 'stroke-width': 2.6 }, 500);
      var pts = []; ns.forEach(function (n) { if (n * Ts >= 0 && n * Ts <= 2) pts.push([n * Ts, x(n * Ts)]); }); stems(svg, ax, pts, BLUE, 3.5);
      var err = 0, cnt = 0; for (var t = 0; t <= 2; t += 0.01) { err += Math.pow(xr(t) - x(t), 2); cnt++; } err = Math.sqrt(err / cnt);
      out.innerHTML = 'Each sample launches a <strong>sinc pulse</strong> sin(πt/T)/(πt/T) (grey), which equals 1 at its own sample and 0 at every other. Their sum passes through every sample and contains no frequency above f<sub>s</sub>/2. When the signal (dashed, components at 1.3 and 3.1 Hz) is band-limited below f<sub>s</sub>/2 = ' + num(fs / 2, 2) + ' Hz, this sum <strong>is</strong> the original signal, exactly. ' + (fs > 6.2 ? 'Here the reconstruction (green) matches, with r.m.s. error ' + num(err, 3) + ' from truncating the sum.' : 'Here the 3.1 Hz component lies above f<sub>s</sub>/2 and is aliased, so the reconstruction (red) differs: r.m.s. error <strong>' + num(err, 2) + '</strong>.') + ' Real converters approximate the ideal sinc with practical filters.' +
        NOTE + 'Whittaker–Shannon interpolation using samples from −6 to 8 s.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: quantisation noise
     ----------------------------------------------------------------------- */
  FIG['fig-si2-quant'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var b = 4;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si2-q-b', label: 'Bits per sample', min: 1, max: 16, step: 1, value: b, unit: '', onChange: function (x) { b = x; draw(); } });
    var out = readout(container);
    function draw() {
      var L = Math.pow(2, b), D = 2 / L, q = function (v) { return Math.max(-1 + D / 2, Math.min(1 - D / 2, (Math.floor(v / D) + 0.5) * D)); };
      var N = 4000, ps = 0, pe = 0, pts = [], ept = [];
      for (var i = 0; i < N; i++) { var t = i / N, v = 0.999 * Math.sin(2 * Math.PI * 3 * t + 0.1), e = q(v) - v; ps += v * v; pe += e * e; if (i % 4 === 0) { pts.push([t, q(v)]); ept.push([t, e / D]); } }
      var snr = 10 * Math.log10(ps / pe), th = 6.02 * b + 1.76;
      var c = C(), A = newSVG(svgWrap, container, 270, 'A quantised sine wave and its quantisation error'), svg = A.svg, fs2 = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 150, x0: 0, x1: 1, y0: -1.1, y1: 1.1, xl: '', yl: 'signal', xt: [], yt: [[-1, '−1'], [0, '0'], [1, '1']] }, W), ax = plotAxes(svg, c, fs2, o);
      fplot(svg, ax, o, function (t) { return Math.sin(2 * Math.PI * 3 * t + 0.1); }, { stroke: c.faint, 'stroke-width': 1.2 }, 400);
      polyline(svg, pts.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }), { stroke: PURPLE, 'stroke-width': 1.8 });
      var o2 = wide({ L: 54, R: W - 16, T: 168, B: 236, x0: 0, x1: 1, y0: -0.6, y1: 0.6, xl: 'time (s)', yl: 'error / step', xt: [[0, '0'], [0.5, '0.5'], [1, '1']], yt: [[-0.5, '−½'], [0.5, '½']] }, W), ax2 = plotAxes(svg, c, fs2, o2);
      polyline(svg, ept.map(function (p) { return [ax2.X(p[0]), ax2.Y(p[1])]; }), { stroke: RED, 'stroke-width': 1 });
      out.innerHTML = 'Rounding each sample to one of 2<sup>' + b + '</sup> = ' + L + ' levels leaves an error of up to half a step (red, in units of the step). For busy signals this error looks like random noise spread evenly over ±½ step, with power Δ²/12, as William Bennett showed. For a full-scale sine wave the signal-to-noise ratio is then about <strong>6.02b + 1.76 dB</strong> = ' + num(th, 1) + ' dB; measured here: <strong>' + num(snr, 1) + ' dB</strong>. Each extra bit buys 6 dB. CD audio’s 16 bits give about 98 dB. With very few bits the error is visibly correlated with the signal, heard as distortion; adding a little random <strong>dither</strong> before quantising turns it back into benign noise.' +
        NOTE + 'Mid-rise uniform quantiser on a 3 Hz full-scale sine.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-si2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The Nyquist frequency is…', options: ['Half the sampling rate', 'The sampling rate', 'Twice the sampling rate', 'The signal bandwidth'], answer: 0, explanation: 'f_s/2.' },
      { question: 'A 7 Hz sine sampled at 10 Hz appears as…', options: ['3 Hz', '7 Hz', '17 Hz', '10 Hz'], answer: 0, explanation: '|7 − 10|.' },
      { question: 'To avoid aliasing, f_s must exceed…', options: ['2B', 'B', 'B/2', '4B'], answer: 0, explanation: 'Sampling theorem.' },
      { question: 'Sampling makes the spectrum…', options: ['Periodic with period f_s', 'Zero', 'Continuous only', 'Narrower'], answer: 0, explanation: 'Images.' },
      { question: 'Ideal reconstruction uses…', options: ['Sinc interpolation', 'Straight lines', 'Rounding', 'Squares'], answer: 0, explanation: 'Whittaker–Shannon.' },
      { question: 'An anti-aliasing filter is placed…', options: ['Before the sampler', 'After the DAC only', 'Inside the CPU', 'Nowhere'], answer: 0, explanation: 'Remove high frequencies first.' },
      { question: 'Quantisation SNR for b bits is about…', options: ['6.02b + 1.76 dB', '3b dB', '20b dB', 'b dB'], answer: 0, explanation: 'Full-scale sine.' },
      { question: 'CD audio uses…', options: ['44.1 kHz, 16 bits', '8 kHz, 8 bits', '192 kHz, 32 bits', '1 MHz, 1 bit'], answer: 0, explanation: 'Red Book standard.' },
      { question: 'Dither…', options: ['Decorrelates quantisation error from the signal', 'Removes all noise', 'Increases bit depth', 'Prevents aliasing'], answer: 0, explanation: 'Random noise before rounding.' },
      { question: 'Oversampling converters trade…', options: ['Speed for resolution', 'Resolution for speed', 'Nothing', 'Bandwidth for aliasing'], answer: 0, explanation: 'Delta-sigma.' }
    ]);
  };
})();
