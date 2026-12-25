/* ==========================================================================
   RNLearn — Learning Without a Teacher | Autoencoders, Part 8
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
  /* Learning Without a Teacher shared helpers */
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
  function fmtN(x) { var a = Math.abs(x); if (a >= 1e9) return num(x / 1e9, a >= 1e10 ? 0 : 1) + ' billion'; if (a >= 1e6) return num(x / 1e6, a >= 1e7 ? 0 : 1) + ' million'; if (a >= 1e3) return Math.round(x).toLocaleString('en-GB'); return num(x, 0); }
  function PHI(z) { var t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; }
  var PAL = [BLUE, RED, GREEN, AMBER, PURPLE, TEAL, '#db2777', '#65a30d'];
  function blobs(seed, K, n, sd) { var r = rng(seed), C0 = [], P = []; for (var k = 0; k < K; k++) { var ok = false, c, tries = 0; while (!ok && tries < 200) { c = [0.15 + 0.7 * r(), 0.15 + 0.7 * r()]; ok = C0.every(function (q) { return Math.hypot(q[0] - c[0], q[1] - c[1]) > 0.22; }); tries++; } C0.push(c); }
    for (var i = 0; i < n; i++) { var k2 = i % K; P.push([C0[k2][0] + sd * gauss(r), C0[k2][1] + sd * gauss(r), k2]); } return P; }
  function sqFrame(W, H, pad) { var s = Math.min(W - 2 * pad, H - 2 * pad), x0 = (W - s) / 2, y0 = (H - s) / 2; return { s: s, x0: x0, y0: y0, X: function (x) { return x0 + x * s; }, Y: function (y) { return y0 + (1 - y) * s; } }; }
  function d2(a, b) { var s = 0; for (var i = 0; i < a.length; i++) s += (a[i] - b[i]) * (a[i] - b[i]); return s; }

  /* tiny multilayer perceptron with manual backprop and Adam */
  function MLP(sizes, acts, seed) { var r = rng(seed || 1), L = sizes.length - 1, W = [], B = []; for (var l = 0; l < L; l++) { var w = [], sc = Math.sqrt(1 / sizes[l]); for (var i = 0; i < sizes[l + 1]; i++) { var row = []; for (var j = 0; j < sizes[l]; j++) row.push(gauss(r) * sc); w.push(row); } W.push(w); B.push(new Array(sizes[l + 1]).fill(0)); }
    var net = { sizes: sizes, acts: acts, W: W, B: B, t: 0 };
    net.mW = W.map(function (w) { return w.map(function (row) { return row.map(function () { return 0; }); }); }); net.vW = W.map(function (w) { return w.map(function (row) { return row.map(function () { return 0; }); }); });
    net.mB = B.map(function (b) { return b.map(function () { return 0; }); }); net.vB = B.map(function (b) { return b.map(function () { return 0; }); });
    net.zero = function () { net.gW = W.map(function (w) { return w.map(function (row) { return row.map(function () { return 0; }); }); }); net.gB = B.map(function (b) { return b.map(function () { return 0; }); }); };
    net.zero();
    function act(a, x) { return a === 'tanh' ? Math.tanh(x) : a === 'relu' ? (x > 0 ? x : 0.01 * x) : a === 'sig' ? 1 / (1 + Math.exp(-x)) : x; }
    function dact(a, y) { return a === 'tanh' ? 1 - y * y : a === 'relu' ? (y > 0 ? 1 : 0.01) : a === 'sig' ? y * (1 - y) : 1; }
    net.forward = function (x) { var A = [x]; for (var l = 0; l < L; l++) { var o = [], w = W[l], b = B[l], a = A[l]; for (var i = 0; i < w.length; i++) { var s = b[i], row = w[i]; for (var j = 0; j < a.length; j++) s += row[j] * a[j]; o.push(act(acts[l], s)); } A.push(o); } return A; };
    net.out = function (x) { var A = net.forward(x); return A[L]; };
    net.backward = function (A, dOut, noAcc) { var d = dOut.slice(); for (var l = L - 1; l >= 0; l--) { var y = A[l + 1], a = A[l], w = W[l], dz = d.map(function (v, i) { return v * dact(acts[l], y[i]); }), dPrev = new Array(a.length).fill(0);
        for (var i = 0; i < w.length; i++) { var row = w[i], g = dz[i]; if (!noAcc) { net.gB[l][i] += g; var gr = net.gW[l][i]; for (var j = 0; j < a.length; j++) gr[j] += g * a[j]; } for (j = 0; j < a.length; j++) dPrev[j] += g * row[j]; }
        d = dPrev; } return d; };
    net.step = function (lr, scale) { net.t++; var b1 = 0.9, b2 = 0.999, c1 = 1 - Math.pow(b1, net.t), c2 = 1 - Math.pow(b2, net.t), s = scale || 1;
      for (var l = 0; l < L; l++) { for (var i = 0; i < W[l].length; i++) { for (var j = 0; j < W[l][i].length; j++) { var g = net.gW[l][i][j] * s; net.mW[l][i][j] = b1 * net.mW[l][i][j] + (1 - b1) * g; net.vW[l][i][j] = b2 * net.vW[l][i][j] + (1 - b2) * g * g; W[l][i][j] -= lr * (net.mW[l][i][j] / c1) / (Math.sqrt(net.vW[l][i][j] / c2) + 1e-8); }
          var gb = net.gB[l][i] * s; net.mB[l][i] = b1 * net.mB[l][i] + (1 - b1) * gb; net.vB[l][i] = b2 * net.vB[l][i] + (1 - b2) * gb * gb; B[l][i] -= lr * (net.mB[l][i] / c1) / (Math.sqrt(net.vB[l][i] / c2) + 1e-8); } }
      net.zero(); };
    return net; }

  /* Series map */
  var SER_PART = 8;
  var SER_SLUGS = ['finding-clusters', 'maps-of-high-dimensional-data', 'spotting-anomalies', 'recommender-systems', 'learning-by-trial-and-error', 'markov-decision-processes', 'q-learning-and-exploration', 'autoencoders', 'generative-adversarial-networks', 'diffusion-models'];
  var SER_PARTS = [
    ['Finding Clusters', 'Grouping unlabelled data with k-means, mixture models and hierarchical clustering.'],
    ['Maps of High-Dimensional Data', 'From PCA to neighbourhood embeddings such as t-SNE.'],
    ['Spotting Anomalies', 'Finding the unusual: distances, densities and isolation forests.'],
    ['Recommender Systems', 'Collaborative filtering and matrix factorisation.'],
    ['Learning by Trial and Error', 'Multi-armed bandits and the explore–exploit dilemma.'],
    ['Markov Decision Processes', 'States, actions, rewards, discounting and value iteration.'],
    ['Q-Learning and Exploration', 'Learning values from experience, from gridworlds to games.'],
    ['Autoencoders', 'Compressing and reconstructing data, and variational autoencoders.'],
    ['Generative Adversarial Networks', 'A generator and a discriminator locked in a game.'],
    ['Diffusion Models', 'Generating data by learning to remove noise.']
  ];
  var SER_SHORT = ['Clusters', 'Embeddings', 'Anomalies', 'Recommend', 'Bandits', 'MDPs', 'Q-learning', 'Autoencoders', 'GANs', 'Diffusion'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: finding structure without labels (Parts 1–4).'], [4, '#dc2626', 'Red: reinforcement learning (5–7).'], [7, '#7c3aed', 'Purple: generative models (8–10).']];
  FIG['fig-lw-map'] = function (figEl) {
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
    { name: 'Encoders', color: '#b45309' },
    { name: 'Deep autoencoders', color: '#2563eb' },
    { name: 'Generative autoencoders', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1986', icon: '🔢', era: 0, sec: 3, title: 'Encoder problems', text: 'Rumelhart, Hinton and Williams train networks to squeeze inputs through a few hidden units and back.' },
    { year: '1989', icon: '📐', era: 0, sec: 4, title: 'Linear autoencoders', text: 'Pierre Baldi and Kurt Hornik show that a linear autoencoder learns the principal subspace.' },
    { year: '1991', icon: '〰️', era: 0, sec: 5, title: 'Nonlinear PCA', text: 'Mark Kramer uses autoassociative networks for nonlinear principal component analysis.' },
    { year: '2006', icon: '🏗️', era: 1, sec: 5, title: 'Deep autoencoders', text: 'Hinton and Salakhutdinov train deep autoencoders that beat PCA at compressing images.' },
    { year: '2008', icon: '🧹', era: 1, sec: 6, title: 'Denoising', text: 'Pascal Vincent and colleagues train autoencoders to repair corrupted inputs.' },
    { year: '2013', icon: '🎲', era: 2, sec: 7, title: 'Variational autoencoders', text: 'Diederik Kingma and Max Welling, and independently Rezende, Mohamed and Wierstra, make autoencoders generative.' },
    { year: '2017', icon: '🎛️', era: 2, sec: 8, title: 'β-VAE', text: 'Irina Higgins and colleagues push latent variables to capture separate factors of variation.' }
  ];
  FIG['fig-lw8-timeline'] = function (figEl) {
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

  /* synthetic 12x12 shape images and their principal components */
  var IMG = 12, SHAPES = null;
  function shapeImg(kind, cx, cy, s) { var px = []; for (var y = 0; y < IMG; y++) for (var x = 0; x < IMG; x++) { var dx = x + 0.5 - cx, dy = y + 0.5 - cy, v = 0;
      if (kind === 0) { var d = Math.sqrt(dx * dx + dy * dy); v = Math.max(0, 1 - Math.abs(d - s) / 0.9); }
      else if (kind === 1) v = (Math.abs(dx) < s * 0.8 && Math.abs(dy) < s * 0.8) ? 1 : 0;
      else v = ((Math.abs(dx) < 0.9 && Math.abs(dy) < s) || (Math.abs(dy) < 0.9 && Math.abs(dx) < s)) ? 1 : 0;
      px.push(v); } return px; }
  function getShapes() { if (SHAPES) return SHAPES; var r = rng(31), X = [], L = []; for (var i = 0; i < 300; i++) { var k = i % 3; X.push(shapeImg(k, 6 + 1.6 * (r() - 0.5) * 2, 6 + 1.6 * (r() - 0.5) * 2, 2.6 + 1.4 * r())); L.push(k); }
    var D = IMG * IMG, mu = new Array(D).fill(0); X.forEach(function (x) { x.forEach(function (v, j) { mu[j] += v / X.length; }); });
    var Z = X.map(function (x) { return x.map(function (v, j) { return v - mu[j]; }); }), Cm = []; for (var a = 0; a < D; a++) Cm.push(new Float64Array(D));
    Z.forEach(function (z) { for (var a2 = 0; a2 < D; a2++) { var za = z[a2]; if (!za) continue; var row = Cm[a2]; for (var b = 0; b < D; b++) row[b] += za * z[b] / X.length; } });
    var vecs = [], vals = [], tot = 0; for (a = 0; a < D; a++) tot += Cm[a][a];
    for (var k2 = 0; k2 < 24; k2++) { var v = new Float64Array(D); for (var j = 0; j < D; j++) v[j] = Math.sin(j * 0.7 + k2 * 1.3) + 0.1; var lam = 0;
      for (var it = 0; it < 60; it++) { var w = new Float64Array(D); for (a = 0; a < D; a++) { var s = 0, row2 = Cm[a]; for (j = 0; j < D; j++) s += row2[j] * v[j]; w[a] = s; }
        vecs.forEach(function (q) { var dp = 0; for (var j2 = 0; j2 < D; j2++) dp += w[j2] * q[j2]; for (j2 = 0; j2 < D; j2++) w[j2] -= dp * q[j2]; });
        var nr = 0; for (j = 0; j < D; j++) nr += w[j] * w[j]; nr = Math.sqrt(nr) || 1; lam = nr; for (j = 0; j < D; j++) v[j] = w[j] / nr; }
      vecs.push(v); vals.push(lam); }
    SHAPES = { X: X, L: L, mu: mu, vecs: vecs, vals: vals, tot: tot }; return SHAPES; }
  function encode(S, x, k) { var z = []; for (var c = 0; c < k; c++) { var s = 0, v = S.vecs[c]; for (var j = 0; j < x.length; j++) s += (x[j] - S.mu[j]) * v[j]; z.push(s); } return z; }
  function decode(S, z) { var y = S.mu.slice(); z.forEach(function (zc, c) { var v = S.vecs[c]; for (var j = 0; j < y.length; j++) y[j] += zc * v[j]; }); return y; }
  function drawImg(svg, px, x, y, size, c) { var p = size / IMG; for (var i = 0; i < IMG * IMG; i++) { var v = Math.max(0, Math.min(1, px[i])); if (v < 0.03) continue; el('rect', { x: x + (i % IMG) * p, y: y + Math.floor(i / IMG) * p, width: p + 0.3, height: p + 0.3, fill: c.ink, 'fill-opacity': v }, svg); } el('rect', { x: x, y: y, width: size, height: size, fill: 'none', stroke: c.border }, svg); }

  /* -----------------------------------------------------------------------
     Figure: squeezing points through a bottleneck
     ----------------------------------------------------------------------- */
  FIG['fig-lw8-arc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, net = null, losses = [];
    var r = rng(3), X = []; for (var i = 0; i < 100; i++) { var th = -0.75 * Math.PI + 1.5 * Math.PI * r(); X.push([Math.cos(th) + 0.04 * gauss(r), Math.sin(th) + 0.04 * gauss(r), th]); }
    var svgWrap = div('', container);
    var act = buttons(container, ['Linear autoencoder (PCA)', 'Train a nonlinear autoencoder'], function (q) { mode = q; act(q); if (q === 1 && !net) train(); draw(); });
    var out = readout(container);
    act(0);
    function train() { net = MLP([2, 12, 1, 12, 2], ['tanh', 'lin', 'tanh', 'lin'], 7); for (var it = 0; it < 1500; it++) { var loss = 0; X.forEach(function (x) { var A = net.forward([x[0], x[1]]), y = A[4]; loss += ((y[0] - x[0]) * (y[0] - x[0]) + (y[1] - x[1]) * (y[1] - x[1])) / X.length; net.backward(A, [2 * (y[0] - x[0]) / X.length, 2 * (y[1] - x[1]) / X.length]); }); net.step(0.01); if (it % 25 === 0) losses.push(loss); } }
    function pcaRecon() { var mx = 0, my = 0; X.forEach(function (p) { mx += p[0] / X.length; my += p[1] / X.length; }); var sxx = 0, sxy = 0, syy = 0; X.forEach(function (p) { sxx += (p[0] - mx) * (p[0] - mx); sxy += (p[0] - mx) * (p[1] - my); syy += (p[1] - my) * (p[1] - my); });
      var th = 0.5 * Math.atan2(2 * sxy, sxx - syy), u = [Math.cos(th), Math.sin(th)]; return X.map(function (p) { var z = (p[0] - mx) * u[0] + (p[1] - my) * u[1]; return { y: [mx + z * u[0], my + z * u[1]], z: z }; }); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Points and their reconstructions after a one-number bottleneck'), svg = A.svg, fs = A.fs, W = A.W, F = sqFrame(W, 270, 10), sc = function (v) { return (v + 1.3) / 2.6; };
      el('rect', { x: F.x0, y: F.y0, width: F.s, height: F.s, fill: 'none', stroke: c.border }, svg);
      var R = mode ? X.map(function (p) { var A2 = net.forward([p[0], p[1]]); return { y: A2[4], z: A2[2][0] }; }) : pcaRecon(), err = 0;
      var zs = R.map(function (q) { return q.z; }), zmin = Math.min.apply(null, zs), zmax = Math.max.apply(null, zs);
      if (mode) { var pts = []; for (var t = 0; t <= 60; t++) { var z = zmin + (zmax - zmin) * t / 60, h = net.W[2].map(function (row, i2) { return Math.tanh(row[0] * z + net.B[2][i2]); }), o = net.W[3].map(function (row, i2) { var s = net.B[3][i2]; for (var j = 0; j < h.length; j++) s += row[j] * h[j]; return s; }); pts.push([F.X(sc(o[0])), F.Y(sc(o[1]))]); } polyline(svg, pts, { stroke: GREEN, 'stroke-width': 3, fill: 'none', 'stroke-opacity': 0.6 }); }
      else { var P0 = R[zs.indexOf(zmin)].y, P1 = R[zs.indexOf(zmax)].y; el('line', { x1: F.X(sc(P0[0])), y1: F.Y(sc(P0[1])), x2: F.X(sc(P1[0])), y2: F.Y(sc(P1[1])), stroke: GREEN, 'stroke-width': 3, 'stroke-opacity': 0.6 }, svg); }
      X.forEach(function (p, i2) { var y = R[i2].y; err += ((y[0] - p[0]) * (y[0] - p[0]) + (y[1] - p[1]) * (y[1] - p[1])) / X.length; el('line', { x1: F.X(sc(p[0])), y1: F.Y(sc(p[1])), x2: F.X(sc(y[0])), y2: F.Y(sc(y[1])), stroke: RED, 'stroke-opacity': 0.5 }, svg); el('circle', { cx: F.X(sc(p[0])), cy: F.Y(sc(p[1])), r: 3, fill: BLUE }, svg); el('circle', { cx: F.X(sc(y[0])), cy: F.Y(sc(y[1])), r: 2, fill: GREEN }, svg); });
      out.innerHTML = 'An <strong>autoencoder</strong> is a network trained to reproduce its input at its output after squeezing it through a narrow middle layer, the <strong>bottleneck</strong> or code. Here each point has two coordinates and the code is a single number. The <strong>encoder</strong> maps a point to its code and the <strong>decoder</strong> maps the code back (green points, joined to the originals by red lines). ' + (mode ? 'A <strong>nonlinear</strong> autoencoder with a small hidden layer on each side learns to bend its one-dimensional code along the arc (green curve): the code now measures position along the curve, and the reconstruction error falls to <strong>' + num(err, 4) + '</strong>.' : 'A <strong>linear</strong> autoencoder can only project onto a straight line, and the best line is the first principal component: the reconstruction error is <strong>' + num(err, 3) + '</strong>.') + ' Nobody told the network what the code should mean; it is learned from the data alone.' +
        NOTE + 'Synthetic points on an arc; nonlinear autoencoder 2–12–1–12–2 with tanh units, 1500 steps of Adam.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: compressing images
     ----------------------------------------------------------------------- */
  FIG['fig-lw8-comp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var k = 4;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw8-c-k', label: 'Size of the code (numbers per image)', min: 1, max: 24, step: 1, value: k, unit: '', onChange: function (x) { k = x; draw(); } });
    var out = readout(container);
    function draw() {
      var S = getShapes(), c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 600, ncol = W0 < 560 ? 4 : 8, size = Math.min(70, (W0 - 20) / ncol - 8), H = 2 * size + 60, A = newSVG(svgWrap, container, H, 'Original images and their reconstructions from a short code'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = (W - ncol * (size + 8)) / 2, idx = [0, 1, 2, 30, 31, 32, 61, 62].slice(0, ncol), err = 0;
      txt(svg, 6, 14, 'original', { size: fs(9), fill: c.muted, anchor: 'start' }); txt(svg, 6, size + 40, 'rebuilt from ' + k + ' number' + (k === 1 ? '' : 's'), { size: fs(9), fill: c.muted, anchor: 'start' });
      idx.forEach(function (i, j) { var x = S.X[i], y = decode(S, encode(S, x, k)); drawImg(svg, x, x0 + j * (size + 8), 20, size, c); drawImg(svg, y, x0 + j * (size + 8), size + 46, size, c); });
      var kept = 0; for (var q = 0; q < k; q++) kept += S.vals[q]; 
      out.innerHTML = 'Each image has 144 pixels. A <strong>linear autoencoder</strong> with a code of ' + k + ' number' + (k === 1 ? '' : 's') + ' keeps <strong>' + Math.round(100 * kept / S.tot) + ' %</strong> of the variation in the 300 training images; Baldi and Hornik proved that the best such autoencoder spans the same subspace as the first ' + k + ' principal components, which is how these reconstructions are computed. With a very short code, shapes blur into a generic blob; with a few more, ring, square and cross reappear, and with about 20 the images are nearly exact, a compression of more than seven to one. Nonlinear autoencoders with several layers compress much further for real images.' +
        NOTE + 'Synthetic 12 × 12 images of rings, squares and crosses at random sizes and positions.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: denoising
     ----------------------------------------------------------------------- */
  FIG['fig-lw8-noise'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var noise = 0.4, k = 8, seed = 1;
    var svgWrap = div('', container);
    buttons(container, ['New noise'], function () { seed++; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw8-n-s', label: 'Noise level', min: 0, max: 1, step: 0.05, value: noise, unit: '', onChange: function (x) { noise = x; draw(); } });
    var out = readout(container);
    function draw() {
      var S = getShapes(), c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 600, ncol = W0 < 560 ? 3 : 6, size = Math.min(80, (W0 - 20) / ncol - 10), H = 3 * size + 80, A = newSVG(svgWrap, container, H, 'Clean, noisy and repaired images'), svg = A.svg, fs = A.fs, W = A.W, r = rng(seed * 17);
      var x0 = (W - ncol * (size + 10)) / 2, idx = [4, 5, 6, 40, 41, 42].slice(0, ncol), eN = 0, eR = 0;
      ['clean', 'with noise', 'repaired'].forEach(function (l, row) { txt(svg, 6, 14 + row * (size + 26), l, { size: fs(9), fill: c.muted, anchor: 'start' }); });
      idx.forEach(function (i, j) { var x = S.X[i], xn = x.map(function (v) { return v + noise * gauss(r); }), y = decode(S, encode(S, xn, k)), X0 = x0 + j * (size + 10);
        drawImg(svg, x, X0, 20, size, c); drawImg(svg, xn, X0, 46 + size, size, c); drawImg(svg, y, X0, 72 + 2 * size, size, c);
        x.forEach(function (v, p) { eN += (xn[p] - v) * (xn[p] - v); eR += (y[p] - v) * (y[p] - v); }); });
      var n = idx.length * IMG * IMG;
      out.innerHTML = 'Because the code can only describe the kinds of images it was trained on, passing a corrupted image through an autoencoder pulls it back towards something plausible. The noise, spread over all 144 pixel directions, mostly lies outside the few directions the code keeps, and is discarded. Here the pixel error falls from <strong>' + num(Math.sqrt(eN / n), 3) + '</strong> in the noisy images to <strong>' + num(Math.sqrt(eR / n), 3) + '</strong> after repair. <strong>Denoising autoencoders</strong> are trained deliberately on corrupted inputs with clean targets, which forces them to learn the structure of the data rather than copy pixels.' +
        NOTE + 'Reconstruction through the 8-number linear code of Figure 4; Gaussian noise added to every pixel.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: walking the latent space
     ----------------------------------------------------------------------- */
  FIG['fig-lw8-latent'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var S0 = getShapes(), z0 = encode(S0, S0.X[0], 2), pz = [Math.round(10 * z0[0] / Math.sqrt(S0.vals[0])) / 10, Math.round(10 * z0[1] / Math.sqrt(S0.vals[1])) / 10];
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw8-l-x', label: 'Code number 1', min: -3, max: 3, step: 0.1, value: pz[0], unit: '', onChange: function (x) { pz[0] = x; draw(); } });
    FIG.slider(ctr, { id: 'lw8-l-y', label: 'Code number 2', min: -3, max: 3, step: 0.1, value: pz[1], unit: '', onChange: function (x) { pz[1] = x; draw(); } });
    var out = readout(container);
    function draw() {
      var S = getShapes(), c = C(), A = newSVG(svgWrap, container, 270, 'Training images placed by their two-number codes, and the image decoded from a chosen code'), svg = A.svg, fs = A.fs, W = A.W, sd = [Math.sqrt(S.vals[0]), Math.sqrt(S.vals[1])];
      var F = sqFrame(Math.min(W * 0.6, 300) + 20, 270, 10), ox = 0, sc = function (v) { return (v + 3.4) / 6.8; }, nearest = -1, nd = Infinity;
      el('rect', { x: F.x0, y: F.y0, width: F.s, height: F.s, fill: 'none', stroke: c.border }, svg);
      S.X.forEach(function (x, i) { var z = encode(S, x, 2), u = [z[0] / sd[0], z[1] / sd[1]], d = (u[0] - pz[0]) * (u[0] - pz[0]) + (u[1] - pz[1]) * (u[1] - pz[1]); if (d < nd) { nd = d; nearest = i; } el('circle', { cx: F.X(sc(u[0])), cy: F.Y(sc(u[1])), r: 2.6, fill: [BLUE, RED, GREEN][S.L[i]], 'fill-opacity': 0.7 }, svg); });
      el('circle', { cx: F.X(sc(pz[0])), cy: F.Y(sc(pz[1])), r: 7, fill: 'none', stroke: c.ink, 'stroke-width': 2.5 }, svg);
      vleg(svg, [[BLUE, 'rings'], [RED, 'squares'], [GREEN, 'crosses']], F.x0 + 6, F.y0 + 8, fs, c.ink2);
      var img = decode(S, [pz[0] * sd[0], pz[1] * sd[1]]), bx = F.x0 + F.s + 30, bs = Math.min(170, W - bx - 10);
      if (bs > 60) { drawImg(svg, img, bx, 40, bs, c); txt(svg, bx + bs / 2, 30, 'decoded from the ring’s position', { size: fs(9), fill: c.muted, anchor: 'middle' }); }
      var far = Math.sqrt(nd) > 0.5, kind = ['ring', 'square', 'cross'][S.L[nearest]];
      out.innerHTML = 'Squeezed to a code of just two numbers, each training image becomes a point in a two-dimensional <strong>latent space</strong> (left), and the three kinds of shape fall in different regions. Move the ring with the sliders: the decoder turns any code into an image (right), so the decoder can <em>generate</em> new images. ' + 'Two numbers are too few for sharp pictures, so every decoded image is blurred. ' + (far ? 'This code lies away from the training codes, and it decodes to a blend that looks like no particular shape: a plain autoencoder says nothing about the gaps between its codes.' : 'This code lies among the training codes of a ' + kind + ', and decodes to a blurred ' + kind + '.') + ' A <strong>variational autoencoder</strong> fixes this by encoding each input as a small cloud rather than a point and pushing the clouds to fill a standard bell-shaped region, so that codes drawn at random decode to plausible images.' +
        NOTE + 'Two-number linear code of the synthetic shapes, scaled to unit spread.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lw8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'An autoencoder is trained to…', options: ['Reproduce its input', 'Predict labels', 'Maximise reward', 'Sort data'], answer: 0, explanation: 'Input is also target.' },
      { question: 'The bottleneck forces the network to…', options: ['Compress the input', 'Copy every pixel', 'Add noise', 'Grow larger'], answer: 0, explanation: 'A short code.' },
      { question: 'A linear autoencoder learns the same subspace as…', options: ['PCA', 'k-means', 't-SNE', 'Q-learning'], answer: 0, explanation: 'Baldi and Hornik, 1989.' },
      { question: 'A nonlinear autoencoder can…', options: ['Follow curved data', 'Only fit lines', 'Not be trained', 'Only classify'], answer: 0, explanation: 'Nonlinear PCA.' },
      { question: 'A denoising autoencoder is trained on…', options: ['Corrupted inputs with clean targets', 'Clean inputs only', 'Labels', 'Rewards'], answer: 0, explanation: 'Vincent and colleagues, 2008.' },
      { question: 'Noise is removed because it…', options: ['Lies mostly outside the code’s directions', 'Is labelled', 'Is too small', 'Is in the bottleneck'], answer: 0, explanation: 'Projection discards it.' },
      { question: 'The latent space is…', options: ['The space of codes', 'The pixel space', 'The output layer', 'The training set'], answer: 0, explanation: 'Where codes live.' },
      { question: 'A plain autoencoder’s decoder may give nonsense for…', options: ['Codes far from training codes', 'Training codes', 'Zero noise', 'Small images'], answer: 0, explanation: 'Gaps in latent space.' },
      { question: 'A VAE encodes each input as…', options: ['A small cloud of codes', 'A single label', 'A reward', 'A tree'], answer: 0, explanation: 'A distribution.' },
      { question: 'Reconstruction error can be used to…', options: ['Flag anomalies', 'Label data', 'Increase noise', 'Choose rewards'], answer: 0, explanation: 'Unusual inputs reconstruct badly.' }
    ]);
  };
})();
