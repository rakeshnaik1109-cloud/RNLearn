/* ==========================================================================
   RNLearn — Signals and Information | Modulation and Bandwidth, Part 7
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
  var SER_PART = 7;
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
    { name: 'Analogue modulation', color: '#b45309' },
    { name: 'Pulse and spread spectrum', color: '#2563eb' },
    { name: 'Digital modulation', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1915', icon: '📻', era: 0, sec: 4, title: 'Single sideband', text: 'John Carson at AT&amp;T files a patent for single-sideband transmission, halving the bandwidth of AM.' },
    { year: '1922', icon: '📏', era: 0, sec: 5, title: 'FM bandwidth', text: 'Carson analyses frequency modulation and shows that it cannot use less bandwidth than AM.' },
    { year: '1928', icon: '📶', era: 1, sec: 7, title: 'Telegraph signalling', text: 'Harry Nyquist shows how many pulses per second a channel of given bandwidth can carry.' },
    { year: '1933', icon: '🎙️', era: 0, sec: 5, title: 'Wideband FM', text: 'Edwin Armstrong patents wideband FM, trading bandwidth for immunity to static.' },
    { year: '1942', icon: '🎹', era: 1, sec: 8, title: 'Frequency hopping', text: 'Hedy Lamarr and George Antheil patent a frequency-hopping secret communication system.' },
    { year: '1962', icon: '✳️', era: 2, sec: 6, title: 'QAM', text: 'Campopiano and Glazer describe combined amplitude and phase modulation of digital data.' },
    { year: '1966', icon: '🎚️', era: 2, sec: 8, title: 'OFDM', text: 'Robert Chang at Bell Labs describes transmission on many overlapping orthogonal subcarriers.' },
    { year: '1971', icon: '⚡', era: 2, sec: 8, title: 'OFDM by FFT', text: 'Weinstein and Ebert show that the DFT can generate and demodulate the subcarriers.' }
  ];
  FIG['fig-si7-timeline'] = function (figEl) {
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

  function besselJ(n, x) { var s = 0, M = 200; for (var i = 0; i < M; i++) { var t = (i + 0.5) * Math.PI / M; s += Math.cos(n * t - x * Math.sin(t)); } return s / M; }

  /* -----------------------------------------------------------------------
     Figure: AM, FM and PM waveforms
     ----------------------------------------------------------------------- */
  FIG['fig-si7-mod'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var kind = 0, m = 0.6;
    var svgWrap = div('', container);
    var act = buttons(container, ['AM', 'FM', 'PM'], function (q) { kind = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si7-m-i', label: 'Modulation index', min: 0, max: 5, step: 0.05, value: m, unit: '', onChange: function (x) { m = x; draw(); } });
    var out = readout(container);
    var fc = 12;
    function draw() {
      var c = C(), G = newSVG(svgWrap, container, 280, 'A message and the carrier modulated by it'), svg = G.svg, fs = G.fs, W = G.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 70, x0: 0, x1: 2, y0: -1.2, y1: 1.2, xl: '', yl: 'message', xt: [], yt: [[0, '0']] }, W), ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (t) { return Math.cos(2 * Math.PI * t); }, { stroke: BLUE, 'stroke-width': 2.2 }, 300);
      var top = kind === 0 ? 1 + Math.min(m, 5) : 1;
      var o2 = wide({ L: 54, R: W - 16, T: 90, B: 244, x0: 0, x1: 2, y0: -Math.max(1.2, top * 1.05), y1: Math.max(1.2, top * 1.05), xl: 'time (message periods)', yl: 'transmitted', xt: [[0, '0'], [1, '1'], [2, '2']], yt: [[0, '0']] }, W), ax2 = plotAxes(svg, c, fs, o2);
      var f = kind === 0 ? function (t) { return (1 + m * Math.cos(2 * Math.PI * t)) * Math.cos(2 * Math.PI * fc * t); } : kind === 1 ? function (t) { return Math.cos(2 * Math.PI * fc * t + m * Math.sin(2 * Math.PI * t)); } : function (t) { return Math.cos(2 * Math.PI * fc * t + m * Math.cos(2 * Math.PI * t)); };
      fplot(svg, ax2, o2, f, { stroke: kind === 0 ? RED : kind === 1 ? GREEN : PURPLE, 'stroke-width': 1.5 }, 1600);
      if (kind === 0) { fplot(svg, ax2, o2, function (t) { return 1 + m * Math.cos(2 * Math.PI * t); }, { stroke: c.ink2, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, 300); }
      out.innerHTML = ['<strong>Amplitude modulation</strong>: the carrier’s amplitude follows the message, 1 + μ m(t). A simple rectifier recovers the envelope (dashed). ' + (m > 1 ? 'With μ = ' + num(m, 2) + ' &gt; 1 the envelope crosses zero and a simple detector distorts it: <strong>overmodulation</strong>.' : 'With μ = ' + num(m, 2) + ' the envelope stays positive.') + ' AM is simple but noise adds directly to the amplitude.', '<strong>Frequency modulation</strong>: the instantaneous frequency follows the message, so the cycles crowd together where the message is high. The amplitude is constant, so amplitude noise can be clipped off. The index β = ' + num(m, 2) + ' is the peak frequency deviation divided by the message frequency.', '<strong>Phase modulation</strong>: the carrier phase follows the message, up to ' + num(m, 2) + ' rad. For a single tone it looks like FM shifted by a quarter period, because frequency is the rate of change of phase. Digital phase modulation is the basis of most modern links.'][kind] + ' Modulation moves the message to a carrier frequency that an antenna can radiate and lets many transmitters share the spectrum.' +
        NOTE + 'Single-tone message cos(2πt); carrier at 12 times the message frequency, far lower than in real radio, for visibility.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: AM and FM spectra
     ----------------------------------------------------------------------- */
  FIG['fig-si7-spec'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var kind = 1, b = 2;
    var svgWrap = div('', container);
    var act = buttons(container, ['AM', 'FM'], function (q) { kind = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si7-s-b', label: 'Modulation index', min: 0, max: 8, step: 0.05, value: b, unit: '', onChange: function (x) { b = x; draw(); } });
    var out = readout(container);
    function draw() {
      var lines = [], K = 14;
      if (kind === 0) { var mu = Math.min(b, 1); lines = [[0, 1], [-1, mu / 2], [1, mu / 2]]; }
      else for (var n = -K; n <= K; n++) lines.push([n, Math.abs(besselJ(Math.abs(n), b))]);
      var tot = 0, inC = 0, cb = b + 1; lines.forEach(function (l) { tot += l[1] * l[1]; if (Math.abs(l[0]) <= cb) inC += l[1] * l[1]; });
      var c = C(), G = newSVG(svgWrap, container, 240, 'Spectral lines of a modulated carrier'), svg = G.svg, fs = G.fs, W = G.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 196, x0: -K - 0.5, x1: K + 0.5, y0: 0, y1: 1.05, xl: '(frequency − carrier) / message frequency', yl: 'amplitude', xt: [[-12, '−12'], [-6, '−6'], [0, '0'], [6, '6'], [12, '12']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      if (kind === 1) el('rect', { x: ax.X(-cb), y: o.T, width: ax.X(cb) - ax.X(-cb), height: o.B - o.T, fill: AMBER, 'fill-opacity': 0.14 }, svg);
      stems(svg, ax, lines, kind ? GREEN : RED, 3);
      out.innerHTML = (kind === 0 ? 'An AM signal has the carrier and two <strong>sidebands</strong> at carrier ± message frequency, each with amplitude μ/2. Its bandwidth is twice the highest message frequency whatever μ is, and at least two-thirds of the power sits in the carrier, which carries no information. Single-sideband transmission, patented by John Carson, sends only one sideband.' : 'An FM signal with index β has an infinite set of sidebands with amplitudes given by Bessel functions J<sub>n</sub>(β). ' + (b > 2.3 && b < 2.5 ? 'At β ≈ 2.405 the carrier vanishes. ' : '') + '<strong>Carson’s rule</strong> says the bandwidth is about 2(β + 1) times the message frequency (shaded), which contains <strong>' + pct(inC / tot) + '</strong> of the power here. Wideband FM uses more spectrum than AM but, as Edwin Armstrong showed, gives much better rejection of noise: a trade of bandwidth for signal-to-noise ratio.') +
        NOTE + 'Single-tone message; AM index limited to 1.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: constellations in noise
     ----------------------------------------------------------------------- */
  FIG['fig-si7-const'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var kind = 1, ebn0 = 10;
    var svgWrap = div('', container);
    var act = buttons(container, ['BPSK', 'QPSK', '16-QAM'], function (q) { kind = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si7-c-e', label: 'Signal-to-noise per bit Eb/N0', min: 0, max: 20, step: 0.5, value: ebn0, unit: ' dB', onChange: function (x) { ebn0 = x; draw(); } });
    var out = readout(container);
    var NS = 800, r = rng(17), U = [], Z = []; for (var i = 0; i < NS; i++) { U.push(r()); Z.push([gauss(r), gauss(r)]); }
    function pts(k) { if (k === 0) return [[-1, 0], [1, 0]]; if (k === 1) return [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(function (p) { return [p[0] / Math.SQRT2, p[1] / Math.SQRT2]; }); var a = [], s = Math.sqrt(10); [-3, -1, 1, 3].forEach(function (x) { [-3, -1, 1, 3].forEach(function (y) { a.push([x / s, y / s]); }); }); return a; }
    function draw() {
      var P = pts(kind), M = P.length, bits = Math.log2(M), N0 = 1 / (bits * Math.pow(10, ebn0 / 10)), sg = Math.sqrt(N0 / 2), err = 0, R = [];
      for (var i = 0; i < NS; i++) { var j = Math.floor(U[i] * M), x = P[j][0] + sg * Z[i][0], y = P[j][1] + sg * Z[i][1], best = 0, bd = 1e9; P.forEach(function (p, q) { var d = (p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y); if (d < bd) { bd = d; best = q; } }); if (best !== j) err++; R.push([x, y, best === j]); }
      var c = C(), G = newSVG(svgWrap, container, 300, 'Received symbols scattered around the constellation points'), svg = G.svg, fs = G.fs, W = G.W;
      var side = Math.min(W - 80, 270), o = { L: (W - side) / 2 + 10, R: (W - side) / 2 + 10 + side, T: 10, B: 10 + side - 20, x0: -1.8, x1: 1.8, y0: -1.8, y1: 1.8, xl: 'in-phase I', yl: 'quadrature Q', xt: [[-1, '−1'], [0, '0'], [1, '1']], yt: [[-1, '−1'], [0, '0'], [1, '1']] }, ax = plotAxes(svg, c, fs, o);
      var bnd = kind === 0 ? [[0, 'v']] : kind === 1 ? [[0, 'v'], [0, 'h']] : [[-2, 'v'], [0, 'v'], [2, 'v'], [-2, 'h'], [0, 'h'], [2, 'h']];
      bnd.forEach(function (q) { var v = q[0] / (kind === 2 ? Math.sqrt(10) : 1); if (q[1] === 'v') el('line', { x1: ax.X(v), y1: o.T, x2: ax.X(v), y2: o.B, stroke: c.faint, 'stroke-dasharray': '3 3' }, svg); else el('line', { x1: o.L, y1: ax.Y(v), x2: o.R, y2: ax.Y(v), stroke: c.faint, 'stroke-dasharray': '3 3' }, svg); });
      R.forEach(function (q) { if (Math.abs(q[0]) < 1.8 && Math.abs(q[1]) < 1.8) el('circle', { cx: ax.X(q[0]), cy: ax.Y(q[1]), r: 1.6, fill: q[2] ? BLUE : RED, 'fill-opacity': 0.6 }, svg); });
      P.forEach(function (p) { el('circle', { cx: ax.X(p[0]), cy: ax.Y(p[1]), r: 4.5, fill: 'none', stroke: c.ink, 'stroke-width': 1.8 }, svg); });
      out.innerHTML = 'Digital modulation sends one of M <strong>symbols</strong>, each a point in the plane of in-phase (I) and quadrature (Q) carrier amplitudes. ' + ['BPSK uses two phases: 1 bit per symbol.', 'QPSK uses four phases: 2 bits per symbol in the same bandwidth.', '16-QAM varies both amplitude and phase: 4 bits per symbol.'][kind] + ' Noise scatters the received points; the receiver picks the nearest constellation point, and points across a boundary (red) are errors. At Eb/N0 = ' + num(ebn0, 1) + ' dB, <strong>' + err + ' of ' + NS + '</strong> symbols are wrong (' + pct(err / NS, 1) + '). Packing more points carries more bits per symbol but needs more signal-to-noise ratio per bit to keep errors low: Wi-Fi and 5G switch constellations as conditions change.' +
        NOTE + 'Average symbol energy 1; additive white Gaussian noise; fixed random sample of 800 symbols.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: pulse shaping
     ----------------------------------------------------------------------- */
  FIG['fig-si7-pulse'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var a = 0.35;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si7-p-a', label: 'Roll-off factor α', min: 0.05, max: 1, step: 0.01, value: a, unit: '', onChange: function (x) { a = x; draw(); } });
    var out = readout(container);
    function sinc(x) { return Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x); }
    function rc(t) { var d = 1 - Math.pow(2 * a * t, 2); if (Math.abs(d) < 1e-6) return Math.PI / 4 * sinc(1 / (2 * a)); return sinc(t) * Math.cos(Math.PI * a * t) / d; }
    function RC(f) { f = Math.abs(f); var f1 = (1 - a) / 2, f2 = (1 + a) / 2; return f <= f1 ? 1 : f >= f2 ? 0 : 0.5 * (1 + Math.cos(Math.PI / a * (f - f1))); }
    function draw() {
      var c = C(), G = newSVG(svgWrap, container, 270, 'Rectangular and raised-cosine pulses and their spectra'), svg = G.svg, fs = G.fs, W = G.W, nar = W < 560;
      var oA = { L: 50, R: nar ? W - 16 : W * 0.48 - 10, T: 14, B: nar ? 110 : 230, x0: -4, x1: 4, y0: -0.3, y1: 1.15, xl: 'time (symbol periods)', yl: 'pulse', xt: [[-4, '−4'], [-2, '−2'], [0, '0'], [2, '2'], [4, '4']], yt: [[0, '0'], [1, '1']] }, axA = plotAxes(svg, c, fs, oA);
      el('line', { x1: oA.L, y1: axA.Y(0), x2: oA.R, y2: axA.Y(0), stroke: c.border }, svg);
      for (var k = -4; k <= 4; k++) if (k) el('circle', { cx: axA.X(k), cy: axA.Y(0), r: 3, fill: AMBER }, svg);
      fplot(svg, axA, oA, function (t) { return Math.abs(t) < 0.5 ? 1 : 0; }, { stroke: c.muted, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, 800);
      fplot(svg, axA, oA, rc, { stroke: BLUE, 'stroke-width': 2.4 }, 400);
      var oB = { L: nar ? 50 : W * 0.48 + 50, R: W - 16, T: nar ? 150 : 14, B: 230, x0: 0, x1: 3, y0: -60, y1: 3, xl: 'frequency × symbol period', yl: 'power (dB)', xt: [[0, '0'], [0.5, '0.5'], [1, '1'], [2, '2'], [3, '3']], yt: [[-60, '−60'], [-30, '−30'], [0, '0']] }, axB = plotAxes(svg, c, fs, oB);
      fplot(svg, axB, oB, function (f) { return Math.max(-60, 20 * Math.log10(Math.abs(sinc(f)) + 1e-9)); }, { stroke: c.muted, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, 600);
      fplot(svg, axB, oB, function (f) { return Math.max(-60, 20 * Math.log10(RC(f) + 1e-9)); }, { stroke: BLUE, 'stroke-width': 2.4 }, 600);
      el('line', { x1: axB.X(0.5), y1: oB.T, x2: axB.X(0.5), y2: oB.B, stroke: AMBER, 'stroke-dasharray': '3 3' }, svg);
      var bw = (1 + a) / 2;
      out.innerHTML = 'Sending symbols as rectangular pulses (dashed) wastes spectrum: their sinc-shaped spectrum falls only slowly and spills into neighbouring channels. Nyquist showed in 1928 that symbols can be sent at rate R through a bandwidth of only R/2 (orange line) without interfering, if each pulse passes through zero at every other symbol instant (orange dots). The <strong>raised-cosine</strong> pulse (blue) does this with bandwidth (1 + α)R/2 = <strong>' + num(bw, 2) + ' R</strong>. Smaller α uses less spectrum but makes the pulse ring longer, demanding more precise timing. Practical systems use α between about 0.1 and 0.5.' +
        NOTE + 'Raised-cosine pulse; R is the symbol rate. Spectra normalised to 0 dB at zero frequency.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-si7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'AM bandwidth for a message of highest frequency B is…', options: ['2B', 'B/2', '4B', 'Depends on μ'], answer: 0, explanation: 'Two sidebands.' },
      { question: 'Overmodulation in AM occurs when…', options: ['μ > 1', 'μ < 1', 'The carrier is high', 'The message is slow'], answer: 0, explanation: 'Envelope crosses zero.' },
      { question: 'Carson’s rule estimates FM bandwidth as…', options: ['2(β + 1)f_m', 'f_m', 'β f_m', '2f_c'], answer: 0, explanation: 'Contains ~98% of power.' },
      { question: 'FM sideband amplitudes are given by…', options: ['Bessel functions', 'Gaussians', 'Sinc functions', 'Exponentials'], answer: 0, explanation: 'J_n(β).' },
      { question: 'Wideband FM trades bandwidth for…', options: ['Better noise immunity', 'Lower power', 'Simpler receivers', 'Higher frequency'], answer: 0, explanation: 'Armstrong.' },
      { question: 'QPSK carries how many bits per symbol?', options: ['2', '1', '4', '8'], answer: 0, explanation: 'Four phases.' },
      { question: '16-QAM compared with QPSK needs…', options: ['More SNR for the same error rate', 'Less SNR', 'Less bandwidth per symbol', 'No phase'], answer: 0, explanation: 'Closer points.' },
      { question: 'The Nyquist minimum bandwidth for symbol rate R is…', options: ['R/2', 'R', '2R', 'R²'], answer: 0, explanation: 'Zero-ISI limit.' },
      { question: 'Raised-cosine roll-off α = 0.25 gives bandwidth…', options: ['0.625R', '0.5R', 'R', '1.25R'], answer: 0, explanation: '(1 + α)R/2.' },
      { question: 'OFDM is generated efficiently using…', options: ['The FFT', 'Bessel functions', 'A notch filter', 'AM'], answer: 0, explanation: 'Weinstein and Ebert.' }
    ]);
  };
})();
