/* ==========================================================================
   RNLearn — Signals and Information | Shannon Information and Compression, Part 8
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
  var SER_PART = 8;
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
    { name: 'Early codes', color: '#b45309' },
    { name: 'Information theory', color: '#2563eb' },
    { name: 'Practical compression', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1838', icon: '📟', era: 0, sec: 4, title: 'Morse code', text: 'Samuel Morse and Alfred Vail’s telegraph code gives the shortest signals to the most common letters.' },
    { year: '1948', icon: '📜', era: 1, sec: 3, title: 'A mathematical theory', text: 'Claude Shannon defines entropy and proves the source coding theorem.' },
    { year: '1951', icon: '🔤', era: 1, sec: 6, title: 'Entropy of English', text: 'Shannon uses human predictions to estimate that English carries about one bit per letter.' },
    { year: '1952', icon: '🌳', era: 1, sec: 4, title: 'Huffman codes', text: 'David Huffman, a graduate student at MIT, finds the optimal prefix code.' },
    { year: '1959', icon: '📉', era: 1, sec: 8, title: 'Rate–distortion', text: 'Shannon extends coding theory to lossy compression with a fidelity criterion.' },
    { year: '1974', icon: '🧮', era: 2, sec: 8, title: 'The DCT', text: 'Ahmed, Natarajan and Rao introduce the discrete cosine transform.' },
    { year: '1977', icon: '📚', era: 2, sec: 7, title: 'Lempel–Ziv', text: 'Jacob Ziv and Abraham Lempel publish universal dictionary compression (LZ77, then LZ78).' },
    { year: '1992', icon: '🖼️', era: 2, sec: 8, title: 'JPEG', text: 'The JPEG standard brings DCT image compression to every camera and web page.' }
  ];
  FIG['fig-si8-timeline'] = function (figEl) {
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

  // Huffman code: returns {len:[], code:[], root}
  function huffman(p) {
    var nodes = p.map(function (v, i) { return { p: v, s: i }; });
    if (nodes.length === 1) return { len: [1], code: ['0'], root: nodes[0] };
    while (nodes.length > 1) { nodes.sort(function (a, b) { return a.p - b.p; }); var a = nodes.shift(), b = nodes.shift(); nodes.push({ p: a.p + b.p, k: [a, b] }); }
    var len = [], code = [];
    (function walk(n, c) { if (n.k) { walk(n.k[0], c + '0'); walk(n.k[1], c + '1'); } else { len[n.s] = c.length; code[n.s] = c; } })(nodes[0], '');
    return { len: len, code: code, root: nodes[0] };
  }
  function entropy(p) { var h = 0; p.forEach(function (v) { if (v > 0) h -= v * log2(v); }); return h; }

  /* -----------------------------------------------------------------------
     Figure: Huffman tree
     ----------------------------------------------------------------------- */
  FIG['fig-si8-huff'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var s = 0.55;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si8-h-s', label: 'Skew of the source (1 = all equal)', min: 0.15, max: 1, step: 0.01, value: s, unit: '', onChange: function (x) { s = x; draw(); } });
    var out = readout(container);
    var SY = ['A', 'B', 'C', 'D', 'E', 'F'];
    function draw() {
      var w = SY.map(function (_, i) { return Math.pow(s, i); }), tot = w.reduce(function (a, b) { return a + b; }, 0), p = w.map(function (v) { return v / tot; });
      var H = huffman(p), L = 0; p.forEach(function (v, i) { L += v * H.len[i]; });
      var h = entropy(p), depth = Math.max.apply(null, H.len);
      var c = C(), G = newSVG(svgWrap, container, 300, 'A Huffman code tree for six symbols'), svg = G.svg, fs = G.fs, W = G.W;
      var leafX = 0, nl = SY.length, x0 = 40, x1 = W - 40, dy = Math.min(42, 190 / Math.max(depth, 1));
      (function lay(n, d) { n.d = d; if (n.k) { lay(n.k[0], d + 1); lay(n.k[1], d + 1); n.x = (n.k[0].x + n.k[1].x) / 2; } else { n.x = x0 + (x1 - x0) * (leafX + 0.5) / nl; leafX++; } })(H.root, 0);
      function Y(d) { return 24 + d * dy; }
      (function edges(n) { if (!n.k) return; n.k.forEach(function (ch, j) { el('line', { x1: n.x, y1: Y(n.d), x2: ch.x, y2: Y(ch.d), stroke: c.muted, 'stroke-width': 1.6 }, svg); txt(svg, (n.x + ch.x) / 2 + (j ? 6 : -6), (Y(n.d) + Y(ch.d)) / 2, String(j), { size: fs(10), fill: j ? RED : BLUE, anchor: j ? 'start' : 'end', weight: 700 }); edges(ch); }); })(H.root);
      (function nodes(n) { if (n.k) { el('circle', { cx: n.x, cy: Y(n.d), r: 5, fill: c.ink2 }, svg); n.k.forEach(nodes); } else { el('circle', { cx: n.x, cy: Y(n.d), r: 13, fill: c.surface, stroke: PURPLE, 'stroke-width': 2 }, svg); txt(svg, n.x, Y(n.d) + 4, SY[n.s], { size: fs(11), fill: c.ink, anchor: 'middle', weight: 700 }); txt(svg, n.x, Y(n.d) + 28, num(p[n.s], 2), { size: fs(9), fill: c.muted, anchor: 'middle' }); txt(svg, n.x, Y(n.d) + 42, H.code[n.s], { size: fs(10), fill: PURPLE, anchor: 'middle', weight: 700 }); } })(H.root);
      out.innerHTML = 'Huffman’s method repeatedly merges the two least probable symbols into one node until a single tree remains; reading the 0s and 1s from the root gives each symbol’s codeword (purple). Common symbols get short codewords and rare ones long, and no codeword is the start of another, so a bit stream can be decoded without separators. Here the average length is <strong>' + num(L, 3) + ' bits</strong> per symbol against an entropy of <strong>' + num(h, 3) + ' bits</strong>, compared with 3 bits for a fixed-length code. No prefix code can beat the entropy, and Huffman’s is always within 1 bit of it.' +
        NOTE + 'Six symbols with probabilities proportional to s⁰, s¹, … s⁵, normalised.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: block coding approaches the entropy
     ----------------------------------------------------------------------- */
  FIG['fig-si8-block'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var q = 0.1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si8-b-p', label: 'Probability of a 1', min: 0.01, max: 0.5, step: 0.01, value: q, unit: '', onChange: function (x) { q = x; draw(); } });
    var out = readout(container);
    function draw() {
      var h = entropy([q, 1 - q]), R = [];
      for (var n = 1; n <= 8; n++) { var P = []; for (var m = 0; m < (1 << n); m++) { var k = 0; for (var b = 0; b < n; b++) if (m >> b & 1) k++; P.push(Math.pow(q, k) * Math.pow(1 - q, n - k)); } var H = huffman(P), L = 0; P.forEach(function (v, i) { L += v * H.len[i]; }); R.push([n, L / n]); }
      var c = C(), G = newSVG(svgWrap, container, 240, 'Average code length per source bit for blocks of increasing size'), svg = G.svg, fs = G.fs, W = G.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 196, x0: 0.4, x1: 8.6, y0: 0, y1: 1.1, xl: 'block length n (source bits coded together)', yl: 'code bits per source bit', xt: [[1, '1'], [2, '2'], [4, '4'], [6, '6'], [8, '8']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      var bw = (ax.X(1) - ax.X(0)) * 0.6;
      R.forEach(function (r) { el('rect', { x: ax.X(r[0]) - bw / 2, y: ax.Y(r[1]), width: bw, height: ax.Y(0) - ax.Y(r[1]), fill: BLUE, 'fill-opacity': 0.75 }, svg); txt(svg, ax.X(r[0]), ax.Y(r[1]) - 4, num(r[1], 2), { size: fs(9), fill: c.ink2, anchor: 'middle' }); });
      el('line', { x1: o.L, y1: ax.Y(h), x2: o.R, y2: ax.Y(h), stroke: RED, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, svg);
      txt(svg, o.R - 4, o.T + 10, 'dashed: entropy H = ' + num(h, 3), { size: fs(10), fill: RED, anchor: 'end' });
      out.innerHTML = 'A source emits 1 with probability ' + num(q, 2) + '. Coding bits one at a time needs a full bit each, wasting the redundancy. Coding <strong>blocks</strong> of n bits with a Huffman code brings the average down toward the entropy, here ' + num(h, 3) + ' bits per source bit; with blocks of 8 it is ' + num(R[7][1], 3) + '. This is Shannon’s <strong>source coding theorem</strong>: a source can be compressed to its entropy rate, but no further, without losing information. Arithmetic coding reaches the same limit without building huge block codes.' +
        NOTE + 'Independent binary source; Huffman code on all 2ⁿ blocks.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: LZ78 dictionary parsing
     ----------------------------------------------------------------------- */
  FIG['fig-si8-lz'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var kind = 1, len = 400;
    var act = buttons(container, ['Repetitive', 'English', 'Random letters'], function (q) { kind = q; act(q); draw(); });
    var box = div('', container);
    box.style.cssText = 'font-family:ui-monospace,monospace;font-size:13px;line-height:1.9;padding:10px 12px;border:1px solid var(--border,#ccc);border-radius:8px;word-break:break-all;margin:8px 0;max-height:260px;overflow:auto';
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si8-l-n', label: 'Text length', min: 40, max: 1200, step: 20, value: len, unit: ' chars', onChange: function (x) { len = x; draw(); } });
    var out = readout(container);
    var base = ['the cat sat on the mat. ', 'signals carry information from one place to another, and noise tries to hide it. a good code removes what the receiver can already predict, so that every bit that remains is a surprise. ', ''];
    (function () { var r = rng(31), a = 'abcdefghijklmnopqrstuvwxyz '; for (var i = 0; i < 1200; i++) base[2] += a[Math.floor(r() * a.length)]; })();
    function draw() {
      var src = ''; while (src.length < len) src += base[kind]; src = src.slice(0, len);
      var dict = {}, n = 1, ph = [], cur = '';
      for (var i = 0; i < src.length; i++) { var t = cur + src[i]; if (dict[t]) { cur = t; continue; } dict[t] = n++; ph.push(t); cur = ''; }
      if (cur) ph.push(cur);
      var bits = 0; ph.forEach(function (_, j) { bits += Math.ceil(log2(j + 1)) + 8; });
      var cols = ['rgba(37,99,235,0.30)', 'rgba(217,119,6,0.34)'], shown = 0, html = '';
      for (var j = 0; j < ph.length && shown < 600; j++) { html += '<span style="background:' + cols[j % 2] + ';padding:2px 1px;margin-right:2px;border-radius:3px">' + ph[j].replace(/ /g, '␣') + '</span>'; shown += ph[j].length; }
      if (shown < src.length) html += ' …';
      box.innerHTML = html;
      var avg = src.length / ph.length;
      out.innerHTML = 'The LZ78 method of Ziv and Lempel reads the text and cuts it into <strong>phrases</strong> (alternating colours): each phrase is the longest piece already in its dictionary plus one new character, and is then added to the dictionary. Each phrase is sent as a dictionary index and a character. These ' + src.length + ' characters give <strong>' + ph.length + ' phrases</strong>, averaging ' + num(avg, 1) + ' characters, and about ' + bits + ' bits against ' + 8 * src.length + ' for plain 8-bit text: a ratio of <strong>' + num(8 * src.length / bits, 2) + '</strong>. ' + ['Repetitive text builds long phrases quickly and compresses well.', 'English compresses more slowly, as common words and fragments enter the dictionary.', 'Random letters have no structure to find; at about 4.75 bits of entropy per character, the method can never do better than about 1.7:1, and much worse on short texts.'][kind] + ' The method needs no knowledge of the source’s statistics, yet approaches the entropy rate on long inputs: it is <strong>universal</strong>. Variants are inside ZIP, PNG and GIF.' +
        NOTE + 'LZ78 parse; bits counted as ⌈log₂ i⌉ for the index of phrase i plus 8 for the character. Spaces shown as ␣.</span>';
    }
    act(1); draw();
  };

  /* -----------------------------------------------------------------------
     Figure: transform coding with the DCT
     ----------------------------------------------------------------------- */
  FIG['fig-si8-dct'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var K = 8;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si8-d-k', label: 'Coefficients kept (of 64)', min: 1, max: 64, step: 1, value: K, unit: '', onChange: function (x) { K = x; draw(); } });
    var out = readout(container);
    var N = 64, x = [], X = [];
    for (var n = 0; n < N; n++) { var t = n / N; x.push(0.6 * Math.sin(2 * Math.PI * t) + 0.3 * Math.cos(5 * Math.PI * t) + (t > 0.62 && t < 0.8 ? 0.5 : 0) + 0.2 * t); }
    for (var k = 0; k < N; k++) { var s = 0; for (n = 0; n < N; n++) s += x[n] * Math.cos(Math.PI * (n + 0.5) * k / N); X.push(s * Math.sqrt((k ? 2 : 1) / N)); }
    var order = X.map(function (v, k) { return k; }).sort(function (a, b) { return Math.abs(X[b]) - Math.abs(X[a]); });
    function draw() {
      var keep = {}; order.slice(0, K).forEach(function (k) { keep[k] = 1; });
      var y = [], e = 0, Et = 0, Ek = 0;
      for (var n = 0; n < N; n++) { var s = 0; for (var k = 0; k < N; k++) if (keep[k]) s += X[k] * Math.sqrt((k ? 2 : 1) / N) * Math.cos(Math.PI * (n + 0.5) * k / N); y.push(s); e += (s - x[n]) * (s - x[n]); }
      X.forEach(function (v, k) { Et += v * v; if (keep[k]) Ek += v * v; });
      var c = C(), G = newSVG(svgWrap, container, 300, 'A signal, its reconstruction from a few DCT coefficients, and the coefficients'), svg = G.svg, fs = G.fs, W = G.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 140, x0: 0, x1: N - 1, y0: -1, y1: 1.4, xl: '', yl: 'signal', xt: [], yt: [[-1, '−1'], [0, '0'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      polyline(svg, x.map(function (v, n) { return [ax.X(n), ax.Y(v)]; }), { stroke: c.muted, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' });
      polyline(svg, y.map(function (v, n) { return [ax.X(n), ax.Y(Math.max(-1, Math.min(1.4, v)))]; }), { stroke: BLUE, 'stroke-width': 2.4 });
      var mx = Math.max.apply(null, X.map(Math.abs));
      var o2 = wide({ L: 54, R: W - 16, T: 160, B: 266, x0: -1, x1: N, y0: -mx * 1.05, y1: mx * 1.05, xl: 'DCT coefficient index (frequency)', yl: 'coefficient', xt: [[0, '0'], [16, '16'], [32, '32'], [48, '48'], [63, '63']], yt: [[0, '0']] }, W), ax2 = plotAxes(svg, c, fs, o2);
      el('line', { x1: o2.L, y1: ax2.Y(0), x2: o2.R, y2: ax2.Y(0), stroke: c.border }, svg);
      X.forEach(function (v, k) { el('line', { x1: ax2.X(k), y1: ax2.Y(0), x2: ax2.X(k), y2: ax2.Y(v), stroke: keep[k] ? BLUE : c.faint, 'stroke-width': 2.4 }, svg); });
      out.innerHTML = 'Lossy compression throws away what matters least. The <strong>discrete cosine transform</strong> rewrites the 64 samples as 64 cosine amplitudes; for smooth signals most of the energy falls in a few low-frequency coefficients. Keeping only the ' + K + ' largest (blue) retains <strong>' + pct(Ek / Et, 2) + '</strong> of the energy, and the reconstruction (blue) differs from the original (dashed) by an r.m.s. error of ' + num(Math.sqrt(e / N), 3) + '. The sharp step needs many high-frequency terms, so it is the last feature to be reproduced; the ripples around it are the ringing seen in over-compressed images. JPEG applies this to 8 × 8 blocks of pixels and quantises the coefficients, coarsely at high frequencies where the eye is least sensitive.' +
        NOTE + 'Orthonormal DCT-II of a synthetic 64-sample signal; error measured in signal units.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-si8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The entropy of a fair coin is…', options: ['1 bit', '0 bits', '2 bits', '0.5 bits'], answer: 0, explanation: 'Two equal outcomes.' },
      { question: 'A prefix code means…', options: ['No codeword starts another codeword', 'All codewords are equal length', 'Codes start with 0', 'Codes are sorted'], answer: 0, explanation: 'Instantaneous decoding.' },
      { question: 'Huffman codes are…', options: ['Optimal among symbol-by-symbol prefix codes', 'Always equal to the entropy', 'Lossy', 'Fixed length'], answer: 0, explanation: 'Within 1 bit of H.' },
      { question: 'The source coding theorem says lossless compression cannot go below…', options: ['The entropy rate', 'Zero bits', '8 bits per character', 'Half the original size'], answer: 0, explanation: 'Shannon 1948.' },
      { question: 'Coding blocks of symbols together…', options: ['Brings average length closer to entropy', 'Always increases length', 'Makes the code lossy', 'Removes the need for a code'], answer: 0, explanation: 'Overhead is shared.' },
      { question: 'Shannon estimated English carries roughly…', options: ['About 1 bit per letter', '8 bits per letter', '0.01 bits per letter', '26 bits per letter'], answer: 0, explanation: 'Using context.' },
      { question: 'LZ compression is universal because it…', options: ['Needs no prior source statistics', 'Works only on English', 'Is lossy', 'Uses the DCT'], answer: 0, explanation: 'Learns as it goes.' },
      { question: 'Random letters compress…', options: ['Poorly', 'Very well', 'To zero', 'Only with JPEG'], answer: 0, explanation: 'No redundancy.' },
      { question: 'JPEG discards mostly…', options: ['Fine high-frequency detail', 'Low frequencies', 'All colour', 'Nothing'], answer: 0, explanation: 'Coarse quantisation.' },
      { question: 'Rate–distortion theory concerns…', options: ['Lossy compression limits', 'Channel errors', 'Sampling', 'Filter design'], answer: 0, explanation: 'Shannon 1959.' }
    ]);
  };
})();
