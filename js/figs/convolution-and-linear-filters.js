/* ==========================================================================
   RNLearn — Signals and Information | Convolution and Linear Filters, Part 4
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
  var SER_PART = 4;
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
    { name: 'Electric wave filters', color: '#b45309' },
    { name: 'Filter theory', color: '#2563eb' },
    { name: 'Digital convolution', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1915', icon: '📞', era: 0, sec: 7, title: 'Wave filters', text: 'George Campbell in the United States and Karl Willy Wagner in Germany independently invent the electric wave filter.' },
    { year: '1922', icon: '📘', era: 0, sec: 7, title: 'Filter theory published', text: 'Campbell publishes his physical theory of the electric wave-filter.' },
    { year: '1930', icon: '〰️', era: 1, sec: 7, title: 'Butterworth filter', text: 'Stephen Butterworth describes filters with a maximally flat passband.' },
    { year: '1945', icon: '📈', era: 1, sec: 5, title: 'Bode plots', text: 'Hendrik Bode’s book sets out gain and phase plots on logarithmic axes for amplifier design.' },
    { year: '1955', icon: '🔧', era: 1, sec: 7, title: 'Active filters', text: 'Sallen and Key show how to build filters from resistors, capacitors and an amplifier.' },
    { year: '1964', icon: '🧪', era: 2, sec: 4, title: 'Savitzky–Golay', text: 'Savitzky and Golay publish least-squares smoothing for spectroscopy data.' },
    { year: '1966', icon: '⚡', era: 2, sec: 6, title: 'Fast convolution', text: 'Thomas Stockham shows that convolution is faster via the FFT.' }
  ];
  FIG['fig-si4-timeline'] = function (figEl) {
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
     Figure: flip and slide
     ----------------------------------------------------------------------- */
  FIG['fig-si4-conv'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var t0 = 2, tau = 0.8;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si4-c-t', label: 'Output time t', min: -1, max: 7, step: 0.02, value: t0, unit: ' s', onChange: function (x) { t0 = x; draw(); } });
    FIG.slider(ctr, { id: 'si4-c-k', label: 'Filter time constant', min: 0.2, max: 2.5, step: 0.05, value: tau, unit: ' s', onChange: function (x) { tau = x; draw(); } });
    var out = readout(container);
    function x(t) { return t >= 0 && t < 2 ? 1 : t >= 3 && t < 3.6 ? -0.6 : 0; }
    function h(t) { return t >= 0 ? Math.exp(-t / tau) / tau : 0; }
    function y(t) { var s = 0, d = 0.01; for (var u = -1; u <= 8; u += d) s += x(u) * h(t - u) * d; return s; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 290, 'Convolution shown as flipping and sliding the impulse response'), svg = A.svg, fs = A.fs, W = A.W;
      var hm = 1 / tau;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 140, x0: -1, x1: 7, y0: -0.8, y1: Math.max(1.2, hm * 1.1), xl: '', yl: 'x(u), h(t − u)', xt: [], yt: [[0, '0'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.border }, svg);
      var P = []; for (var u = -1; u <= 7; u += 0.02) P.push([ax.X(u), ax.Y(x(u) * h(t0 - u))]);
      el('polygon', { points: [[ax.X(-1), ax.Y(0)]].concat(P, [[ax.X(7), ax.Y(0)]]).map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: GREEN, 'fill-opacity': 0.35 }, svg);
      fplot(svg, ax, o, x, { stroke: BLUE, 'stroke-width': 2.4 }, 800);
      fplot(svg, ax, o, function (u) { return h(t0 - u); }, { stroke: RED, 'stroke-width': 2, 'stroke-dasharray': '5 3' }, 600);
      el('line', { x1: ax.X(t0), y1: o.T, x2: ax.X(t0), y2: o.B, stroke: AMBER, 'stroke-width': 1.2 }, svg);
      vleg(svg, [[BLUE, 'input x(u)'], [RED, 'flipped, shifted h(t − u)', '5 3'], [GREEN, 'product (area = y(t))']], o.R - 200, o.T + 8, fs, c.ink2);
      var o2 = wide({ L: 54, R: W - 16, T: 160, B: 256, x0: -1, x1: 7, y0: -0.7, y1: 1.1, xl: 'time (s)', yl: 'y(t)', xt: [[0, '0'], [2, '2'], [4, '4'], [6, '6']], yt: [[0, '0'], [1, '1']] }, W), ax2 = plotAxes(svg, c, fs, o2);
      el('line', { x1: o2.L, y1: ax2.Y(0), x2: o2.R, y2: ax2.Y(0), stroke: c.border }, svg);
      var Q = []; for (var t = -1; t <= t0; t += 0.04) Q.push([ax2.X(t), ax2.Y(y(t))]); polyline(svg, Q, { stroke: PURPLE, 'stroke-width': 2.6 });
      var yt = y(t0); el('circle', { cx: ax2.X(t0), cy: ax2.Y(yt), r: 5, fill: AMBER, stroke: c.ink }, svg);
      out.innerHTML = 'To find the output at time t, flip the impulse response, slide it so its start sits at t (red), multiply it by the input (blue), and add up the product (green area): y(t) = ∫ x(u) h(t − u) du. Here y(' + num(t0, 2) + ') = <strong>' + num(yt, 3) + '</strong>. Sliding t traces out the whole output (purple). The flipped response weights recent inputs most and the distant past least, so the filter is a <strong>weighted moving average</strong> of the input with weights given by h. A longer time constant gives a slower, smoother output.' +
        NOTE + 'h(t) = e^(−t/τ)/τ, unit area; input: a positive and a negative pulse.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: smoothing noisy data
     ----------------------------------------------------------------------- */
  FIG['fig-si4-smooth'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var M = 9, kind = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['Moving average', 'Exponential', 'Savitzky–Golay'], function (q) { kind = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si4-s-m', label: 'Window length (samples)', min: 3, max: 41, step: 2, value: M, unit: '', onChange: function (x) { M = x; draw(); } });
    var out = readout(container);
    var N = 300, r = rng(11), clean = [], noisy = [];
    for (var i = 0; i < N; i++) { var t = i / N, v = Math.exp(-Math.pow((t - 0.3) / 0.03, 2)) + 0.6 * Math.exp(-Math.pow((t - 0.65) / 0.08, 2)); clean.push(v); noisy.push(v + 0.12 * gauss(r)); }
    function sg(M) { var m = (M - 1) / 2, w = []; var S2 = 0, S4 = 0; for (var k = -m; k <= m; k++) { S2 += k * k; S4 += k * k * k * k; } var a = S4 / (M * S4 - S2 * S2), b = -S2 / (M * S4 - S2 * S2); for (k = -m; k <= m; k++) w.push(a + b * k * k); return w; }
    function draw() {
      var y = [], m = (M - 1) / 2, w = kind === 2 ? sg(M) : null, alpha = 2 / (M + 1), s = noisy[0];
      for (var i = 0; i < N; i++) { if (kind === 1) { s += alpha * (noisy[i] - s); y.push(s); continue; } var acc = 0, cnt = 0; for (var k = -m; k <= m; k++) { var j = Math.min(N - 1, Math.max(0, i + k)); acc += (kind === 2 ? w[k + m] : 1) * noisy[j]; cnt += kind === 2 ? w[k + m] : 1; } y.push(acc / cnt); }
      var e = 0, pk = Math.max.apply(null, y.slice(60, 120)); for (i = 20; i < N - 20; i++) e += Math.pow(y[i] - clean[i], 2); e = Math.sqrt(e / (N - 40));
      var c = C(), A = newSVG(svgWrap, container, 240, 'Noisy data and a smoothed version'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 196, x0: 0, x1: 1, y0: -0.4, y1: 1.4, xl: 'time', yl: 'signal', xt: [[0, '0'], [0.5, '0.5'], [1, '1']], yt: [[0, '0'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      noisy.forEach(function (v, i) { el('circle', { cx: ax.X(i / N), cy: ax.Y(v), r: 1.5, fill: c.faint }, svg); });
      polyline(svg, clean.map(function (v, i) { return [ax.X(i / N), ax.Y(v)]; }), { stroke: c.muted, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' });
      polyline(svg, y.map(function (v, i) { return [ax.X(i / N), ax.Y(v)]; }), { stroke: [BLUE, RED, GREEN][kind], 'stroke-width': 2.4 });
      out.innerHTML = 'Smoothing is convolution with a short, positive impulse response. ' + ['A <strong>moving average</strong> gives equal weight to the last and next ' + m + ' samples.', 'An <strong>exponential</strong> filter weights the past by a decaying exponential, needs only the previous output, and works in real time, but it lags behind the data.', 'A <strong>Savitzky–Golay</strong> filter fits a parabola to each window by least squares; its weights include negative values that preserve the heights and widths of peaks.'][kind] + ' With ' + M + '-sample windows the r.m.s. error from the true curve (dashed) is <strong>' + num(e, 3) + '</strong>, against 0.12 for the raw data, and the narrow peak (true height 1) reaches ' + num(pk, 2) + '. Wider windows remove more noise but blur sharp features: the same resolution–noise trade-off as in Part 3.' +
        NOTE + 'Synthetic peaks with Gaussian noise of standard deviation 0.12.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Bode plots
     ----------------------------------------------------------------------- */
  FIG['fig-si4-bode'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var kind = 0, Q = 0.707;
    var svgWrap = div('', container);
    var act = buttons(container, ['1st-order low-pass', '2nd-order low-pass', 'High-pass', 'Band-pass'], function (q) { kind = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si4-b-q', label: 'Quality factor Q (2nd order)', min: 0.3, max: 10, step: 0.01, value: Q, unit: '', onChange: function (x) { Q = x; draw(); } });
    var out = readout(container);
    function H(f) { var re, im, nr, ni; if (kind === 0) { return [1 / (1 + f * f), -f / (1 + f * f)]; } var dr = 1 - f * f, di = f / Q, den = dr * dr + di * di; if (kind === 1) { nr = 1; ni = 0; } else if (kind === 2) { nr = -f * f; ni = 0; } else { nr = 0; ni = f / Q; } return [(nr * dr + ni * di) / den, (ni * dr - nr * di) / den]; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 300, 'Magnitude and phase of a filter against frequency on logarithmic axes'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 150, x0: -2, x1: 2, y0: -60, y1: 25, xl: '', yl: 'gain (dB)', xt: [], yt: [[-60, '−60'], [-40, '−40'], [-20, '−20'], [0, '0'], [20, '20']] }, W), ax = plotAxes(svg, c, fs, o);
      [0, -3].forEach(function (yv) { el('line', { x1: o.L, y1: ax.Y(yv), x2: o.R, y2: ax.Y(yv), stroke: c.faint, 'stroke-dasharray': '2 3' }, svg); });
      fplot(svg, ax, o, function (x) { var h = H(Math.pow(10, x)); return Math.max(-60, Math.min(25, 10 * Math.log10(h[0] * h[0] + h[1] * h[1]))); }, { stroke: BLUE, 'stroke-width': 2.6 }, 500);
      var o2 = wide({ L: 54, R: W - 16, T: 170, B: 262, x0: -2, x1: 2, y0: -180, y1: 180, xl: 'frequency / corner frequency', yl: 'phase (°)', xt: [[-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100']], yt: [[-180, '−180'], [-90, '−90'], [0, '0'], [90, '90'], [180, '180']] }, W), ax2 = plotAxes(svg, c, fs, o2);
      el('line', { x1: o2.L, y1: ax2.Y(0), x2: o2.R, y2: ax2.Y(0), stroke: c.faint, 'stroke-dasharray': '2 3' }, svg);
      fplot(svg, ax2, o2, function (x) { var h = H(Math.pow(10, x)), p = Math.atan2(h[1], h[0]) * 180 / Math.PI; if (kind === 2 && p < 0) p += 360; return p; }, { stroke: RED, 'stroke-width': 2.4 }, 500);
      var h1 = H(1), g1 = 10 * Math.log10(h1[0] * h1[0] + h1[1] * h1[1]);
      out.innerHTML = 'A <strong>Bode plot</strong> shows gain in decibels and phase against frequency on logarithmic axes, so that each pole or zero adds a straight-line slope. ' + ['A first-order low-pass (an RC circuit) is flat, then falls at <strong>−20 dB per decade</strong> above its corner, where the gain is −3 dB and the phase −45°.', 'A second-order low-pass falls at <strong>−40 dB per decade</strong>. Its behaviour near the corner depends on Q: Q = 0.707 is maximally flat (Butterworth); higher Q gives a resonant peak, here ' + num(g1, 1) + ' dB at the corner.', 'A high-pass filter is the mirror image, blocking low frequencies at 40 dB per decade and passing high ones; its phase leads.', 'A band-pass filter passes a band around the centre frequency, of width centre/Q; with Q = ' + num(Q, 2) + ' the band is ' + num(1 / Q, 2) + ' times the centre frequency wide.'][kind] + ' Hendrik Bode introduced these plots for amplifier design.' +
        NOTE + 'Standard first- and second-order transfer functions, frequency normalised to the corner.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the convolution theorem with a square wave
     ----------------------------------------------------------------------- */
  FIG['fig-si4-sq'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lfc = 0.7;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'si4-q-f', label: 'Filter corner / square-wave frequency (log)', min: -0.5, max: 1.7, step: 0.01, value: lfc, unit: '', onChange: function (x) { lfc = x; draw(); } });
    var out = readout(container);
    function draw() {
      var fc = Math.pow(10, lfc), K = 41, sq = function (t) { var s = 0; for (var k = 1; k <= K; k += 2) s += 4 / (Math.PI * k) * Math.sin(2 * Math.PI * k * t); return s; }, yo = function (t) { var s = 0; for (var k = 1; k <= K; k += 2) { var g = 1 / Math.sqrt(1 + Math.pow(k / fc, 2)), p = -Math.atan(k / fc); s += 4 / (Math.PI * k) * g * Math.sin(2 * Math.PI * k * t + p); } return s; };
      setVal(container, 'si4-q-f', num(fc, fc < 10 ? 2 : 0) + '×');
      var c = C(), A = newSVG(svgWrap, container, 290, 'A square wave and its filtered output, with their harmonic amplitudes'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var oA = { L: 50, R: nar ? W - 16 : W * 0.55 - 10, T: 14, B: nar ? 120 : 250, x0: 0, x1: 2, y0: -1.4, y1: 1.4, xl: 'time (periods)', yl: 'signal', xt: [[0, '0'], [1, '1'], [2, '2']], yt: [[-1, '−1'], [0, '0'], [1, '1']] }, axA = plotAxes(svg, c, fs, oA);
      fplot(svg, axA, oA, sq, { stroke: c.faint, 'stroke-width': 1.4 }, 500);
      fplot(svg, axA, oA, yo, { stroke: RED, 'stroke-width': 2.4 }, 500);
      var oB = { L: nar ? 50 : W * 0.55 + 40, R: W - 16, T: nar ? 165 : 14, B: 250, x0: 0, x1: 16, y0: -60, y1: 5, xl: 'harmonic number', yl: 'amplitude (dB)', xt: [[1, '1'], [5, '5'], [9, '9'], [15, '15']], yt: [[-60, '−60'], [-30, '−30'], [0, '0']] }, axB = plotAxes(svg, c, fs, oB);
      fplot(svg, axB, oB, function (k) { return Math.max(-60, db(1 / Math.sqrt(1 + Math.pow(k / fc, 2)))); }, { stroke: AMBER, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }, 200);
      for (var k = 1; k <= 15; k += 2) { var a = db(1 / k), b = db(1 / k / Math.sqrt(1 + Math.pow(k / fc, 2))); el('line', { x1: axB.X(k) - 3, y1: axB.Y(-60), x2: axB.X(k) - 3, y2: axB.Y(a), stroke: c.faint, 'stroke-width': 4 }, svg); el('line', { x1: axB.X(k) + 3, y1: axB.Y(-60), x2: axB.X(k) + 3, y2: axB.Y(Math.max(-60, b)), stroke: RED, 'stroke-width': 4 }, svg); }
      out.innerHTML = 'Convolution in time is multiplication in frequency: the output spectrum is the input spectrum times H(f). This is the <strong>convolution theorem</strong>. A square wave contains odd harmonics with amplitudes 1/k (grey bars). An RC filter (orange: its gain) multiplies each by its own gain, giving the red bars; adding them back gives the red waveform. With the corner at ' + num(fc, fc < 10 ? 2 : 0) + ' times the fundamental, ' + (fc < 1 ? 'only the fundamental survives strongly and the output is nearly a sine wave.' : fc > 15 ? 'most harmonics pass and the square shape survives, with slightly rounded edges.' : 'the higher harmonics are cut, rounding the edges into exponential charging curves.') + ' Because multiplication is cheap, long convolutions are computed fastest by FFT, multiplication and inverse FFT.' +
        NOTE + 'Fourier series to the 41st harmonic; amplitudes relative to the fundamental.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-si4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Convolution computes y(t) as…', options: ['∫ x(u) h(t − u) du', 'x(t) h(t)', 'x(t) + h(t)', 'dx/dt'], answer: 0, explanation: 'Flip and slide.' },
      { question: 'Convolution in time corresponds in frequency to…', options: ['Multiplication', 'Addition', 'Convolution', 'Differentiation'], answer: 0, explanation: 'Convolution theorem.' },
      { question: 'A moving average is…', options: ['Convolution with a rectangular pulse', 'A high-pass filter', 'Nonlinear', 'A delay only'], answer: 0, explanation: 'Equal weights.' },
      { question: 'A first-order low-pass rolls off at…', options: ['−20 dB/decade', '−40 dB/decade', '−6 dB/decade', '0'], answer: 0, explanation: 'Single pole.' },
      { question: 'At the corner frequency the gain is…', options: ['−3 dB', '0 dB', '−20 dB', '−6 dB'], answer: 0, explanation: '1/√2.' },
      { question: 'Q = 0.707 in a 2nd-order low-pass gives…', options: ['A maximally flat (Butterworth) response', 'A sharp peak', 'A high-pass', 'No roll-off'], answer: 0, explanation: 'Butterworth.' },
      { question: 'Savitzky–Golay filters are designed to…', options: ['Preserve peak shapes while smoothing', 'Remove all noise', 'Add delay', 'Sharpen noise'], answer: 0, explanation: 'Local polynomial fit.' },
      { question: 'Filtering a square wave with a low-pass…', options: ['Rounds its edges', 'Sharpens its edges', 'Doubles its frequency', 'Leaves it unchanged'], answer: 0, explanation: 'Harmonics removed.' },
      { question: 'Long convolutions are fastest via…', options: ['FFT', 'Direct summation', 'Integration by parts', 'Sampling'], answer: 0, explanation: 'Stockham, 1966.' },
      { question: 'The electric wave filter was invented around…', options: ['1915', '1850', '1960', '1990'], answer: 0, explanation: 'Campbell and Wagner.' }
    ]);
  };
})();
