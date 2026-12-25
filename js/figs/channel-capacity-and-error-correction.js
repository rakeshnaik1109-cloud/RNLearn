/* ==========================================================================
   RNLearn — Signals and Information | Channel Capacity and Error Correction, Part 9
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
  var SER_PART = 9;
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
    { name: 'Foundations', color: '#b45309' },
    { name: 'Algebraic codes', color: '#2563eb' },
    { name: 'Capacity-approaching codes', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1928', icon: '📶', era: 0, sec: 5, title: 'Hartley’s measure', text: 'Ralph Hartley relates the information a line can carry to its bandwidth and the number of distinguishable levels.' },
    { year: '1948', icon: '📜', era: 0, sec: 4, title: 'Channel capacity', text: 'Shannon proves that every noisy channel has a capacity below which error-free communication is possible.' },
    { year: '1950', icon: '🧩', era: 1, sec: 6, title: 'Hamming codes', text: 'Richard Hamming publishes single-error-correcting codes, prompted by failures of relay computers.' },
    { year: '1960', icon: '💿', era: 1, sec: 8, title: 'Reed–Solomon codes', text: 'Irving Reed and Gustave Solomon introduce polynomial codes that later protect CDs, QR codes and deep-space links.' },
    { year: '1962', icon: '🕸️', era: 2, sec: 8, title: 'LDPC codes', text: 'Robert Gallager invents low-density parity-check codes; they are largely forgotten for thirty years.' },
    { year: '1967', icon: '🧭', era: 1, sec: 8, title: 'Viterbi algorithm', text: 'Andrew Viterbi gives an efficient decoder for convolutional codes.' },
    { year: '1993', icon: '🌀', era: 2, sec: 8, title: 'Turbo codes', text: 'Berrou, Glavieux and Thitimajshima show iterative decoding within about 0.5 dB of the Shannon limit.' },
    { year: '2009', icon: '🔀', era: 2, sec: 8, title: 'Polar codes', text: 'Erdal Arıkan’s polar codes provably achieve capacity; they are adopted for 5G control channels.' }
  ];
  FIG['fig-si9-timeline'] = function (figEl) {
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

  function h2(p) { return p <= 0 || p >= 1 ? 0 : -p * log2(p) - (1 - p) * log2(1 - p); }

  /* -----------------------------------------------------------------------
     Figure: binary symmetric channel and mutual information
     ----------------------------------------------------------------------- */
  FIG['fig-si9-bsc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var p = 0.1, q = 0.3;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si9-b-p', label: 'Crossover probability p', min: 0, max: 0.5, step: 0.005, value: p, unit: '', onChange: function (x) { p = x; draw(); } });
    FIG.slider(ctr, { id: 'si9-b-q', label: 'Probability of sending 1', min: 0, max: 1, step: 0.01, value: q, unit: '', onChange: function (x) { q = x; draw(); } });
    var out = readout(container);
    function I(q) { return h2(q * (1 - p) + (1 - q) * p) - h2(p); }
    function draw() {
      var c = C(), G = newSVG(svgWrap, container, 260, 'A binary symmetric channel and its mutual information'), svg = G.svg, fs = G.fs, W = G.W, nar = W < 560;
      var dx = nar ? 50 : 60, dw = nar ? W - 100 : 220, y0 = 50, y1 = nar ? 120 : 170;
      [[0, y0], [1, y1]].forEach(function (r) { el('circle', { cx: dx, cy: r[1], r: 15, fill: c.surface, stroke: BLUE, 'stroke-width': 2 }, svg); txt(svg, dx, r[1] + 5, String(r[0]), { size: fs(12), fill: c.ink, anchor: 'middle', weight: 700 }); el('circle', { cx: dx + dw, cy: r[1], r: 15, fill: c.surface, stroke: GREEN, 'stroke-width': 2 }, svg); txt(svg, dx + dw, r[1] + 5, String(r[0]), { size: fs(12), fill: c.ink, anchor: 'middle', weight: 700 }); });
      arrow(svg, dx + 16, y0, dx + dw - 18, y0, c.ink2, 2); arrow(svg, dx + 16, y1, dx + dw - 18, y1, c.ink2, 2);
      arrow(svg, dx + 14, y0 + 8, dx + dw - 16, y1 - 8, RED, 1 + 4 * p); arrow(svg, dx + 14, y1 - 8, dx + dw - 16, y0 + 8, RED, 1 + 4 * p);
      txt(svg, dx + dw / 2, y0 - 8, '1 − p = ' + num(1 - p, 3), { size: fs(10), fill: c.ink2, anchor: 'middle' }); txt(svg, dx + dw / 2, y1 + 18, '1 − p', { size: fs(10), fill: c.ink2, anchor: 'middle' });
      txt(svg, dx + dw * 0.72, (y0 + y1) / 2 - 4, 'p', { size: fs(11), fill: RED, anchor: 'start', weight: 700 });
      txt(svg, dx, y0 - 22, 'sent', { size: fs(9), fill: c.muted, anchor: 'middle' }); txt(svg, dx + dw, y0 - 22, 'received', { size: fs(9), fill: c.muted, anchor: 'middle' });
      var o = { L: nar ? 50 : dx + dw + 80, R: W - 16, T: nar ? 160 : 14, B: nar ? 230 : 220, x0: 0, x1: 1, y0: 0, y1: 1.05, xl: 'probability of sending 1', yl: 'I(X;Y) (bits)', xt: [[0, '0'], [0.5, '0.5'], [1, '1']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] }, ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, I, { stroke: PURPLE, 'stroke-width': 2.6 }, 200);
      var Cp = 1 - h2(p);
      el('line', { x1: o.L, y1: ax.Y(Cp), x2: o.R, y2: ax.Y(Cp), stroke: AMBER, 'stroke-dasharray': '4 3' }, svg);
      el('circle', { cx: ax.X(q), cy: ax.Y(I(q)), r: 5, fill: AMBER, stroke: c.ink }, svg);
      out.innerHTML = 'Each bit is flipped with probability p. The <strong>mutual information</strong> I(X;Y) = H(Y) − H(Y|X) measures how much the output tells us about the input: here <strong>' + num(I(q), 3) + ' bits</strong> per use. Maximising over the input distribution gives the <strong>capacity</strong>, C = 1 − H(p) = <strong>' + num(Cp, 3) + ' bits</strong> per use (orange line), reached when 0 and 1 are equally likely. ' + (p >= 0.495 ? 'At p = 0.5 the output is independent of the input and nothing gets through.' : 'Shannon proved that, at any rate below C, codes exist that make the error probability as small as we like.') +
        NOTE + 'Binary symmetric channel; logarithms base 2.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Shannon–Hartley capacity
     ----------------------------------------------------------------------- */
  FIG['fig-si9-cap'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var snr = 15, B = 20;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si9-c-s', label: 'Signal-to-noise ratio', min: -10, max: 40, step: 0.5, value: snr, unit: ' dB', onChange: function (x) { snr = x; draw(); } });
    FIG.slider(ctr, { id: 'si9-c-b', label: 'Bandwidth', min: 1, max: 100, step: 1, value: B, unit: ' MHz', onChange: function (x) { B = x; draw(); } });
    var out = readout(container);
    var SCH = [['BPSK', 9.6, 1], ['QPSK', 12.6, 2], ['16-QAM', 19.4, 4], ['64-QAM', 25.6, 6]];
    function draw() {
      var S = Math.pow(10, snr / 10), eta = log2(1 + S);
      var c = C(), G = newSVG(svgWrap, container, 250, 'Shannon capacity per hertz against signal-to-noise ratio'), svg = G.svg, fs = G.fs, W = G.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 206, x0: -10, x1: 40, y0: 0, y1: 14, xl: 'signal-to-noise ratio (dB)', yl: 'bits per second per hertz', xt: [[-10, '−10'], [0, '0'], [10, '10'], [20, '20'], [30, '30'], [40, '40']], yt: [[0, '0'], [4, '4'], [8, '8'], [12, '12']] }, W), ax = plotAxes(svg, c, fs, o);
      var P = []; for (var x = -10; x <= 40; x += 0.25) P.push([ax.X(x), ax.Y(log2(1 + Math.pow(10, x / 10)))]);
      el('polygon', { points: P.concat([[ax.X(40), ax.Y(14)], [ax.X(-10), ax.Y(14)]]).map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: RED, 'fill-opacity': 0.07 }, svg);
      polyline(svg, P, { stroke: BLUE, 'stroke-width': 2.6 });
      txt(svg, ax.X(-8), ax.Y(12), 'impossible', { size: fs(10), fill: RED, anchor: 'start' });
      SCH.forEach(function (s) { el('rect', { x: ax.X(s[1]) - 4, y: ax.Y(s[2]) - 4, width: 8, height: 8, fill: GREEN }, svg); txt(svg, ax.X(s[1]) + 8, ax.Y(s[2]) + 4, s[0], { size: fs(9), fill: c.ink2, anchor: 'start' }); });
      el('circle', { cx: ax.X(snr), cy: ax.Y(eta), r: 6, fill: AMBER, stroke: c.ink }, svg);
      out.innerHTML = 'For a channel of bandwidth B with Gaussian noise, the <strong>Shannon–Hartley</strong> capacity is C = B log₂(1 + S/N). At ' + num(snr, 1) + ' dB (S/N = ' + (S < 10 ? num(S, 2) : num(S, 0)) + ') it is <strong>' + num(eta, 2) + ' bit/s/Hz</strong>, so ' + B + ' MHz carries at most <strong>' + num(eta * B, 1) + ' Mbit/s</strong>. Above the blue curve no code can work. Green squares show uncoded modulations at a bit error rate of 10⁻⁵: they sit about 9 dB to the right of the limit, and that gap is what error-correcting codes recover. Doubling the power adds only one bit per hertz at high SNR; doubling the bandwidth doubles the capacity.' +
        NOTE + 'Uncoded points are approximate textbook values, with Nyquist pulse shaping.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Hamming (7,4) code
     ----------------------------------------------------------------------- */
  FIG['fig-si9-ham'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r = rng(4), d = [1, 0, 1, 1], errs = [3];
    var svgWrap = div('', container);
    buttons(container, ['New data', 'Flip one bit', 'Flip two bits', 'No errors'], function (k) {
      if (k === 0) { d = [0, 1, 2, 3].map(function () { return r() < 0.5 ? 1 : 0; }); errs = []; }
      else if (k === 1) errs = [1 + Math.floor(r() * 7)];
      else if (k === 2) { var a = 1 + Math.floor(r() * 7), b = a; while (b === a) b = 1 + Math.floor(r() * 7); errs = [a, b]; }
      else errs = [];
      draw();
    });
    var out = readout(container);
    // positions 1..7: p1 p2 d1 p3 d2 d3 d4
    function encode(d) { var w = [0, 0, 0, d[0], 0, d[1], d[2], d[3]]; w[1] = w[3] ^ w[5] ^ w[7]; w[2] = w[3] ^ w[6] ^ w[7]; w[4] = w[5] ^ w[6] ^ w[7]; return w; }
    function draw() {
      var w = encode(d), rx = w.slice(); errs.forEach(function (e) { rx[e] ^= 1; });
      var s1 = rx[1] ^ rx[3] ^ rx[5] ^ rx[7], s2 = rx[2] ^ rx[3] ^ rx[6] ^ rx[7], s3 = rx[4] ^ rx[5] ^ rx[6] ^ rx[7], syn = s1 + 2 * s2 + 4 * s3;
      var dec = rx.slice(); if (syn) dec[syn] ^= 1; var dd = [dec[3], dec[5], dec[6], dec[7]], ok = dd.join('') === d.join('');
      var c = C(), G = newSVG(svgWrap, container, container.clientWidth < 560 ? 240 : 260, 'Hamming code parity circles with received bits'), svg = G.svg, fs = G.fs, W = G.W, nar = W < 560;
      var R = nar ? 62 : 72, cx = nar ? W / 2 : W * 0.3, cy = 118;
      var CI = [[cx - R * 0.55, cy - R * 0.35, s1, 'p1'], [cx + R * 0.55, cy - R * 0.35, s2, 'p2'], [cx, cy + R * 0.5, s3, 'p3']];
      CI.forEach(function (q, i) { el('circle', { cx: q[0], cy: q[1], r: R, fill: q[2] ? RED : [BLUE, GREEN, PURPLE][i], 'fill-opacity': q[2] ? 0.16 : 0.07, stroke: q[2] ? RED : [BLUE, GREEN, PURPLE][i], 'stroke-width': q[2] ? 2.6 : 1.6 }, svg); });
      var POS = { 1: [cx - R * 1.05, cy - R * 0.6], 2: [cx + R * 1.05, cy - R * 0.6], 4: [cx, cy + R * 1.1], 3: [cx, cy - R * 0.72], 5: [cx - R * 0.5, cy + R * 0.35], 6: [cx + R * 0.5, cy + R * 0.35], 7: [cx, cy] };
      var NM = { 1: 'p1', 2: 'p2', 3: 'd1', 4: 'p3', 5: 'd2', 6: 'd3', 7: 'd4' };
      for (var i = 1; i <= 7; i++) { var p = POS[i], bad = errs.indexOf(i) >= 0; el('rect', { x: p[0] - 13, y: p[1] - 13, width: 26, height: 26, rx: 5, fill: c.surface, stroke: bad ? RED : c.ink2, 'stroke-width': bad ? 3 : 1.4 }, svg); txt(svg, p[0], p[1] + 5, String(rx[i]), { size: fs(13), fill: bad ? RED : c.ink, anchor: 'middle', weight: 700 }); txt(svg, p[0], p[1] - 17, NM[i], { size: fs(8), fill: c.muted, anchor: 'middle' }); }
      var tx = nar ? 20 : W * 0.58, ty = nar ? 250 : 70, lh = 22;
      function row(lbl, arr, y, mark) { txt(svg, tx, y, lbl, { size: fs(10), fill: c.muted, anchor: 'start' }); for (var j = 1; j <= 7; j++) txt(svg, tx + (nar ? 78 : 90) + (j - 1) * (nar ? 18 : 22), y, String(arr[j]), { size: fs(12), fill: mark && mark.indexOf(j) >= 0 ? RED : c.ink, anchor: 'middle', weight: 700 }); }
      if (!nar) { row('sent', w, ty); row('received', rx, ty + lh, errs); row('corrected', dec, ty + 2 * lh); txt(svg, tx, ty + 3 * lh + 6, 'syndrome ' + s3 + s2 + s1 + ' → position ' + syn, { size: fs(11), fill: syn ? RED : GREEN, anchor: 'start', weight: 700 }); }
      out.innerHTML = 'Richard Hamming’s (7,4) code protects 4 data bits (' + d.join('') + ') with 3 parity bits, each making the number of 1s even in its own circle. ' + (errs.length === 0 ? 'With no errors every circle checks (syndrome 000).' : 'Circles whose parity now fails are shown in red. ') + (errs.length === 1 ? 'The pattern of failed circles, the <strong>syndrome</strong> ' + s3 + s2 + s1 + ', points uniquely to position ' + syn + ', which is flipped back: the data are <strong>recovered</strong>.' : errs.length === 2 ? 'With two errors the syndrome points to position ' + syn + ', the wrong bit, and the decoder makes things worse: data decoded as ' + dd.join('') + ' (' + (ok ? 'correct by chance' : '<strong>wrong</strong>') + '). A single-error-correcting code fails beyond its design.' : '') + ' The code has rate 4/7 and any two codewords differ in at least 3 places: its <strong>minimum distance</strong>.' +
        (nar ? '<br>Sent ' + w.slice(1).join('') + ', received ' + rx.slice(1).join('') + ', corrected ' + dec.slice(1).join('') + '.' : '') +
        NOTE + 'Bit positions 1–7: p1 p2 d1 p3 d2 d3 d4; red boxes are flipped bits.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: coding gain on a binary symmetric channel
     ----------------------------------------------------------------------- */
  FIG['fig-si9-ber'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lp = -2;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si9-e-p', label: 'Channel bit-flip probability (log₁₀)', min: -4, max: -0.5, step: 0.05, value: lp, unit: '', onChange: function (x) { lp = x; draw(); } });
    var out = readout(container);
    function un(p) { return 1 - Math.pow(1 - p, 4); }
    function rep(p) { var b = 3 * p * p - 2 * p * p * p; return 1 - Math.pow(1 - b, 4); }
    function ham(p) { return 1 - Math.pow(1 - p, 7) - 7 * p * Math.pow(1 - p, 6); }
    function draw() {
      var p = Math.pow(10, lp), Cp = 1 - h2(p);
      setVal(container, 'si9-e-p', sci(p, 1));
      var c = C(), G = newSVG(svgWrap, container, 250, 'Probability that a 4-bit block is decoded wrongly, with and without coding'), svg = G.svg, fs = G.fs, W = G.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 206, x0: -4, x1: -0.5, y0: -9, y1: 0, xl: 'channel bit-flip probability', yl: 'block error probability', xt: [[-4, '10⁻⁴'], [-3, '10⁻³'], [-2, '10⁻²'], [-1, '10⁻¹']], yt: [[-8, '10⁻⁸'], [-6, '10⁻⁶'], [-4, '10⁻⁴'], [-2, '10⁻²'], [0, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      [[un, c.muted, ''], [ham, BLUE, ''], [rep, GREEN, '6 3']].forEach(function (q) { fplot(svg, ax, o, function (x) { return Math.max(-9, Math.log10(q[0](Math.pow(10, x)))); }, { stroke: q[1], 'stroke-width': 2.4, 'stroke-dasharray': q[2] || 'none' }, 300); });
      el('line', { x1: ax.X(lp), y1: o.T, x2: ax.X(lp), y2: o.B, stroke: AMBER, 'stroke-dasharray': '4 3' }, svg);
      vleg(svg, [[c.muted, 'uncoded (rate 1)'], [BLUE, 'Hamming (7,4) (rate 4/7)'], [GREEN, 'repeat ×3 (rate 1/3)', '6 3']], o.L + 12, o.T + 10, fs, c.ink2);
      out.innerHTML = 'Sending 4 data bits through a channel that flips each bit with probability ' + sci(p, 1) + ': uncoded, a block is wrong with probability <strong>' + sci(un(p), 1) + '</strong>; with the Hamming code, <strong>' + sci(ham(p), 1) + '</strong>; repeating each bit three times and taking a majority vote, ' + sci(rep(p), 1) + '. Coding buys reliability with redundancy, and the curves fall more steeply because two errors are needed to beat each code. But these simple codes only reduce errors; Shannon’s theorem promises that long codes at any rate below the capacity, here ' + num(Cp, 3) + ' bits per channel bit, can make errors vanish altogether.' +
        NOTE + 'Exact block error probabilities for independent bit flips.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-si9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The capacity of a binary symmetric channel with crossover p is…', options: ['1 − H(p)', 'H(p)', 'p', '1 − p'], answer: 0, explanation: 'Mutual information maximised.' },
      { question: 'At p = 0.5 the BSC capacity is…', options: ['0', '0.5', '1', '2'], answer: 0, explanation: 'Output independent of input.' },
      { question: 'Shannon–Hartley capacity is…', options: ['B log₂(1 + S/N)', 'B S/N', 'log₂ B', 'S/N'], answer: 0, explanation: 'Gaussian channel.' },
      { question: 'Doubling bandwidth at fixed S/N…', options: ['Doubles capacity', 'Adds 1 bit/s/Hz', 'Halves capacity', 'Does nothing'], answer: 0, explanation: 'Linear in B.' },
      { question: 'Shannon’s channel coding theorem says that below capacity…', options: ['Error probability can be made arbitrarily small', 'Errors are impossible without coding', 'Codes must be short', 'Only repetition works'], answer: 0, explanation: 'With long codes.' },
      { question: 'Hamming (7,4) corrects…', options: ['Any single error', 'Any two errors', 'No errors', 'Bursts of 7'], answer: 0, explanation: 'Minimum distance 3.' },
      { question: 'The syndrome identifies…', options: ['Which bit is wrong', 'The data bits', 'The noise level', 'The rate'], answer: 0, explanation: 'Failed parity pattern.' },
      { question: 'Reed–Solomon codes protect…', options: ['CDs and QR codes', 'Only radio', 'Analogue TV', 'Nothing in use'], answer: 0, explanation: 'Burst errors.' },
      { question: 'Turbo and LDPC codes operate…', options: ['Close to the Shannon limit', 'Far from it', 'Only uncoded', 'At zero rate'], answer: 0, explanation: 'Iterative decoding.' },
      { question: 'Polar codes were introduced by…', options: ['Erdal Arıkan', 'Hamming', 'Huffman', 'Nyquist'], answer: 0, explanation: '2009.' }
    ]);
  };
})();
