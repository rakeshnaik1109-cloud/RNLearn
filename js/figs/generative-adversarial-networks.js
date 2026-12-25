/* ==========================================================================
   RNLearn — Learning Without a Teacher | Generative Adversarial Networks, Part 9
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
  var SER_PART = 9;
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
    { name: 'The idea', color: '#b45309' },
    { name: 'Making it work', color: '#2563eb' },
    { name: 'Photorealism', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '2014', icon: '⚔️', era: 0, sec: 3, title: 'Adversarial nets', text: 'Ian Goodfellow and colleagues pit a generator against a discriminator.' },
    { year: '2016', icon: '🖼️', era: 1, sec: 5, title: 'DCGAN', text: 'Alec Radford, Luke Metz and Soumith Chintala find convolutional designs that train stably.' },
    { year: '2016', icon: '🧰', era: 1, sec: 6, title: 'Training tricks', text: 'Tim Salimans and colleagues collect techniques for steadier GAN training.' },
    { year: '2017', icon: '📏', era: 1, sec: 6, title: 'Wasserstein GAN', text: 'Martin Arjovsky, Soumith Chintala and Léon Bottou change the distance the game minimises.' },
    { year: '2017', icon: '🔄', era: 2, sec: 8, title: 'Image translation', text: 'Pix2pix and CycleGAN turn sketches into photos and horses into zebras.' },
    { year: '2019', icon: '👤', era: 2, sec: 8, title: 'StyleGAN', text: 'Tero Karras, Samuli Laine and Timo Aila generate faces of people who do not exist.' }
  ];
  FIG['fig-lw9-timeline'] = function (figEl) {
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

  function clampP(y) { return Math.min(1 - 1e-7, Math.max(1e-7, y)); }
  function ganStep(G, Dn, real, zdim, r, bs, lr) {
    for (var i = 0; i < bs; i++) { var x = real(r), A = Dn.forward(x), y = clampP(A[A.length - 1][0]); Dn.backward(A, [-1 / y]);
      var z = []; for (var k = 0; k < zdim; k++) z.push(gauss(r)); var f = G.out(z), A2 = Dn.forward(f), y2 = clampP(A2[A2.length - 1][0]); Dn.backward(A2, [1 / (1 - y2)]); }
    Dn.step(lr, 1 / bs);
    for (i = 0; i < bs; i++) { z = []; for (k = 0; k < zdim; k++) z.push(gauss(r)); var AG = G.forward(z), AD = Dn.forward(AG[AG.length - 1]), y3 = clampP(AD[AD.length - 1][0]), dx = Dn.backward(AD, [-1 / y3], true); G.backward(AG, dx); }
    G.step(lr, 1 / bs); Dn.zero(); }
  function realBi(r) { return [(r() < 0.5 ? -2 : 2) + 0.5 * gauss(r)]; }
  function pdfBi(x) { return 0.5 * npdf(x, -2, 0.5) + 0.5 * npdf(x, 2, 0.5); }

  /* -----------------------------------------------------------------------
     Figure: the ideal discriminator
     ----------------------------------------------------------------------- */
  FIG['fig-lw9-dstar'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var m = 0, s = 1.5;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw9-d-m', label: 'Centre of the generator’s samples', min: -3, max: 3, step: 0.1, value: m, unit: '', onChange: function (x) { m = x; draw(); } });
    FIG.slider(ctr, { id: 'lw9-d-s', label: 'Spread of the generator’s samples', min: 0.2, max: 3, step: 0.05, value: s, unit: '', onChange: function (x) { s = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Real and generated densities with the ideal discriminator'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 44, R: W - 44, T: 14, B: 205, x0: -5, x1: 5, y0: 0, y1: 0.9, xl: 'data value x', yl: 'density', xt: niceTicks(-5, 5, 5), yt: [[0, '0']] }, W), ax = plotAxes(svg, c, fs, o);
      var pg = function (x) { return npdf(x, m, s); }, js = 0, dx = 0.01;
      for (var x = -8; x < 8; x += dx) { var p = pdfBi(x), q = pg(x), mm = (p + q) / 2; if (p > 1e-12) js += 0.5 * p * Math.log(p / mm) * dx; if (q > 1e-12) js += 0.5 * q * Math.log(q / mm) * dx; }
      fplot(svg, ax, o, pdfBi, { stroke: BLUE, 'stroke-width': 2.4 }, 300); fplot(svg, ax, o, pg, { stroke: RED, 'stroke-width': 2.4 }, 300);
      var pts = []; for (x = -5; x <= 5; x += 0.04) { var p2 = pdfBi(x), q2 = pg(x), d = p2 + q2 > 1e-9 ? p2 / (p2 + q2) : 0.5; pts.push([ax.X(x), o.B - (o.B - o.T) * d]); }
      polyline(svg, pts, { stroke: PURPLE, 'stroke-width': 2, fill: 'none', 'stroke-dasharray': '6 3' });
      el('line', { x1: o.R, x2: o.R, y1: o.T, y2: o.B, stroke: c.border }, svg); [[0, '0'], [0.5, '½'], [1, '1']].forEach(function (t) { txt(svg, o.R + 6, o.B - (o.B - o.T) * t[0] + 4, t[1], { size: fs(9), fill: PURPLE, anchor: 'start' }); });
      vleg(svg, [[BLUE, 'real data'], [RED, 'generator'], [PURPLE, 'ideal discriminator D(x), right axis']], o.L + 10, o.T + 8, fs, c.ink2);
      out.innerHTML = 'The <strong>discriminator</strong> tries to tell real samples (blue) from generated ones (red). For any generator, the best possible discriminator outputs D(x) = p<sub>real</sub>(x) ÷ (p<sub>real</sub>(x) + p<sub>gen</sub>(x)): near 1 where real data dominate, near 0 where fakes do (purple). Against this ideal opponent, the generator’s loss measures the <strong>Jensen–Shannon divergence</strong> between the two distributions, here <strong>' + num(js, 3) + '</strong> (its maximum, for completely separate distributions, is ln 2 ≈ 0.693). The generator wins only when the two curves coincide and D(x) = ½ everywhere. A single bell curve cannot match two humps: try to make the divergence as small as you can.' +
        NOTE + 'Real data: an even mixture of two bell curves centred at −2 and +2.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: training a one-dimensional GAN
     ----------------------------------------------------------------------- */
  FIG['fig-lw9-train'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var G, Dn, r, steps;
    function reset() { G = MLP([1, 16, 16, 1], ['tanh', 'tanh', 'lin'], 3); Dn = MLP([1, 16, 16, 1], ['tanh', 'tanh', 'sig'], 4); r = rng(9); steps = 0; }
    reset();
    var svgWrap = div('', container);
    buttons(container, ['Train 100 steps', 'Train 500 steps', 'Start again'], function (q) { if (q === 2) reset(); else { var n = [100, 500][q]; for (var k = 0; k < n; k++) ganStep(G, Dn, realBi, 1, r, 16, 0.005); steps += n; } draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Histogram of generated samples, real density and discriminator output'), svg = A.svg, fs = A.fs, W = A.W, rr = rng(77), nb = 40, h = new Array(nb).fill(0), N = 2000, inL = 0, inR = 0;
      var Ls = [], Rs = []; for (var i = 0; i < N; i++) { var v = G.out([gauss(rr)])[0], b = Math.floor((v + 5) / 10 * nb); if (b >= 0 && b < nb) h[b]++; if (v < 0) { inL++; Ls.push(v); } else { inR++; Rs.push(v); } }
      function ms(a) { if (!a.length) return '—'; var m = a.reduce(function (x, y) { return x + y; }, 0) / a.length, sd = Math.sqrt(a.reduce(function (x, y) { return x + (y - m) * (y - m); }, 0) / a.length); return num(m, 1) + ' ± ' + num(sd, 2); }
      var hmax = Math.max.apply(null, h) / N / (10 / nb), yTop = Math.max(0.9, hmax * 1.05), o = wide({ L: 44, R: W - 44, T: 14, B: 205, x0: -5, x1: 5, y0: 0, y1: yTop, xl: 'data value x', yl: 'density', xt: niceTicks(-5, 5, 5), yt: [[0, '0']] }, W), ax = plotAxes(svg, c, fs, o), bw = 10 / nb;
      h.forEach(function (cnt, b) { var d = cnt / N / bw; if (d > 0) el('rect', { x: ax.X(-5 + b * bw) + 0.5, y: ax.Y(d), width: ax.X(bw) - ax.X(0) - 1, height: ax.Y(0) - ax.Y(d), fill: RED, 'fill-opacity': 0.45 }, svg); });
      fplot(svg, ax, o, pdfBi, { stroke: BLUE, 'stroke-width': 2.4 }, 300);
      var pts = []; for (var x = -5; x <= 5; x += 0.05) pts.push([ax.X(x), o.B - (o.B - o.T) * Dn.out([x])[0]]); polyline(svg, pts, { stroke: PURPLE, 'stroke-width': 2, fill: 'none', 'stroke-dasharray': '6 3' });
      el('line', { x1: o.R, x2: o.R, y1: o.T, y2: o.B, stroke: c.border }, svg); [[0, '0'], [0.5, '½'], [1, '1']].forEach(function (t) { txt(svg, o.R + 6, o.B - (o.B - o.T) * t[0] + 4, t[1], { size: fs(9), fill: PURPLE, anchor: 'start' }); });
      vleg(svg, [[BLUE, 'real data density'], [RED, 'generated samples'], [PURPLE, 'discriminator D(x), right axis']], o.L + 10, o.T + 8, fs, c.ink2);
      out.innerHTML = 'Two small networks are trained against each other. The <strong>generator</strong> turns a random number into a sample; the <strong>discriminator</strong> outputs the probability that a sample is real. Each step, the discriminator is nudged to score real samples higher and fakes lower, and the generator is nudged, through the discriminator’s gradient, to make fakes that score higher. ' + (steps === 0 ? 'Untrained, the generator produces a narrow blob in the wrong place. Press a button to train.' : 'After <strong>' + steps + ' steps</strong>, ' + Math.round(100 * inL / N) + ' % of generated samples fall left of zero, at ' + ms(Ls) + ', and ' + Math.round(100 * inR / N) + ' % right, at ' + ms(Rs) + '; the real data are split 50/50 at −2 and +2, each with spread 0.5. The generator has found both humps, but keep training and the peaks wander and stay too narrow: the two networks chase each other rather than settling. Where the discriminator sits above ½, it believes samples are real, and the generator is pulled towards those places.') + ' Neither network ever sees a formula for the real distribution, only samples from it.' +
        NOTE + 'Generator and discriminator each have two hidden layers of 16 tanh units; batches of 16; Adam with step size 0.005.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: game dynamics
     ----------------------------------------------------------------------- */
  FIG['fig-lw9-game'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lr = 0.1, mode = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['Simultaneous updates', 'Alternating updates', 'With a damping term'], function (q) { mode = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw9-g-l', label: 'Step size', min: 0.02, max: 0.4, step: 0.01, value: lr, unit: '', onChange: function (x) { lr = x; draw(); } });
    var out = readout(container);
    act(mode);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Paths of two players in a simple zero-sum game'), svg = A.svg, fs = A.fs, W = A.W, F = sqFrame(W, 270, 12), sc = function (v) { return (v + 2.5) / 5; };
      el('rect', { x: F.x0, y: F.y0, width: F.s, height: F.s, fill: 'none', stroke: c.border }, svg);
      el('line', { x1: F.X(sc(-2.5)), x2: F.X(sc(2.5)), y1: F.Y(sc(0)), y2: F.Y(sc(0)), stroke: c.faint }, svg); el('line', { x1: F.X(sc(0)), x2: F.X(sc(0)), y1: F.Y(sc(-2.5)), y2: F.Y(sc(2.5)), stroke: c.faint }, svg);
      txt(svg, F.x0 + F.s - 4, F.Y(sc(0)) - 6, 'generator x', { size: fs(9), fill: c.muted, anchor: 'end' }); txt(svg, F.X(sc(0)) + 6, F.y0 + 12, 'discriminator y', { size: fs(9), fill: c.muted, anchor: 'start' });
      var x = 1, y = 0, P = [[x, y]], n = 200;
      for (var t = 0; t < n; t++) { if (mode === 0) { var gx = y, gy = x; x -= lr * gx; y += lr * gy; } else if (mode === 1) { x -= lr * y; y += lr * x; } else { x -= lr * (y + 0.5 * x); y += lr * (x - 0.5 * y); } P.push([x, y]); if (Math.abs(x) > 50 || Math.abs(y) > 50) break; }
      var Pc = P.map(function (p) { return [F.X(sc(Math.max(-2.6, Math.min(2.6, p[0])))), F.Y(sc(Math.max(-2.6, Math.min(2.6, p[1]))))]; });
      var g = clipG(svg, F.x0, F.y0, F.s, F.s); polyline(g, Pc, { stroke: [RED, AMBER, GREEN][mode], 'stroke-width': 2, fill: 'none' });
      el('circle', { cx: Pc[0][0], cy: Pc[0][1], r: 5, fill: c.ink }, svg); el('circle', { cx: F.X(sc(0)), cy: F.Y(sc(0)), r: 4, fill: 'none', stroke: BLUE, 'stroke-width': 2 }, svg);
      var rEnd = Math.hypot(P[P.length - 1][0], P[P.length - 1][1]);
      out.innerHTML = 'Training a GAN is a game, not a descent to the bottom of a valley. In the simplest such game, player x wants to make the product x·y small and player y wants it large; the only balance point, the <strong>Nash equilibrium</strong>, is at the centre (blue ring). Each player follows its own gradient. ' + (mode === 0 ? '<strong>Updating both at once</strong>, they chase each other round the centre and spiral outwards: after ' + (P.length - 1) + ' steps the distance from the equilibrium has grown from 1 to <strong>' + num(rEnd, 2) + '</strong>.' : mode === 1 ? '<strong>Taking turns</strong>, each responding to the other’s latest move, they circle the centre without getting closer: distance ' + num(rEnd, 2) + ' after ' + n + ' steps.' : 'Adding a small <strong>damping</strong> term, a penalty that discourages large moves, as several GAN training methods do, turns the circles into an inward spiral: distance ' + num(rEnd, 2) + '.') + ' Real GANs, with millions of parameters, show the same tendencies to oscillate, which is why they are notoriously hard to train.' +
        NOTE + 'Game value x·y, starting at x = 1, y = 0; 200 gradient steps.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: mode collapse on a ring of clusters
     ----------------------------------------------------------------------- */
  FIG['fig-lw9-ring'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var G, Dn, r, steps, hist;
    function realRing(rr) { var k = Math.floor(rr() * 8), a = k * Math.PI / 4; return [2 * Math.cos(a) + 0.1 * gauss(rr), 2 * Math.sin(a) + 0.1 * gauss(rr)]; }
    function reset() { G = MLP([2, 24, 24, 2], ['tanh', 'tanh', 'lin'], 3); Dn = MLP([2, 24, 24, 1], ['tanh', 'tanh', 'sig'], 4); r = rng(9); steps = 0; hist = []; }
    reset();
    var svgWrap = div('', container);
    buttons(container, ['Train 250 steps', 'Start again'], function (q) { if (q === 1) reset(); else { for (var k = 0; k < 250; k++) ganStep(G, Dn, realRing, 2, r, 32, 0.002); steps += 250; hist.push(covered()[0]); } draw(); });
    var out = readout(container);
    function covered() { var rr = rng(55), h = new Array(8).fill(0), S = []; for (var i = 0; i < 400; i++) { var v = G.out([gauss(rr), gauss(rr)]); S.push(v); var a = Math.atan2(v[1], v[0]), k = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8; if (Math.abs(Math.hypot(v[0], v[1]) - 2) < 0.5) h[k]++; } return [h.filter(function (x) { return x >= 10; }).length, S]; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Real clusters on a ring and generated samples'), svg = A.svg, fs = A.fs, W = A.W, F = sqFrame(W, 270, 10), sc = function (v) { return (v + 3) / 6; }, cv = covered(), rr = rng(2);
      el('rect', { x: F.x0, y: F.y0, width: F.s, height: F.s, fill: 'none', stroke: c.border }, svg);
      for (var i = 0; i < 400; i++) { var p = realRing(rr); el('circle', { cx: F.X(sc(p[0])), cy: F.Y(sc(p[1])), r: 2, fill: BLUE, 'fill-opacity': 0.35 }, svg); }
      var g = clipG(svg, F.x0, F.y0, F.s, F.s); cv[1].forEach(function (v) { el('circle', { cx: F.X(sc(v[0])), cy: F.Y(sc(v[1])), r: 2.2, fill: RED, 'fill-opacity': 0.7 }, g); });
      vleg(svg, [[BLUE, 'real'], [RED, 'generated']], F.x0 + 8, F.y0 + 8, fs, c.ink2);
      out.innerHTML = 'The real data form eight tight clusters on a ring (blue). ' + (steps === 0 ? 'The untrained generator puts its samples (red) in one smudge near the centre. Press the button to train, a few times.' : 'After <strong>' + steps + ' steps</strong>, the generator’s samples cover <strong>' + cv[0] + ' of the 8</strong> clusters' + (hist.length > 1 ? ' (history: ' + hist.join(', ') + ')' : '') + '.') + ' A common failure of GANs is <strong>mode collapse</strong>: the generator finds a few outputs that fool the current discriminator and produces only those; the discriminator learns to reject them; the generator jumps to other clusters, and so on. With luck and enough training the two settle down and the generator covers all the clusters, but on real data a collapsed generator can produce many near-identical images.' +
        NOTE + 'A toy problem from the GAN literature; two hidden layers of 24 tanh units in each network; batches of 32.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lw9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A GAN trains…', options: ['A generator against a discriminator', 'One network alone', 'A classifier on labels', 'A reward model'], answer: 0, explanation: 'Two adversaries.' },
      { question: 'The generator’s input is…', options: ['Random noise', 'A label', 'A real image', 'A reward'], answer: 0, explanation: 'Noise is turned into samples.' },
      { question: 'The ideal discriminator outputs…', options: ['p_real ÷ (p_real + p_gen)', 'Always ½', 'The label', 'p_gen only'], answer: 0, explanation: 'Goodfellow et al., 2014.' },
      { question: 'At the ideal end point D(x) equals…', options: ['½ everywhere', '1 everywhere', '0 everywhere', 'The data'], answer: 0, explanation: 'It cannot tell.' },
      { question: 'Against the ideal discriminator, the generator minimises…', options: ['The Jensen–Shannon divergence', 'Mean squared error', 'Accuracy', 'Regret'], answer: 0, explanation: 'A measure of mismatch.' },
      { question: 'Simultaneous gradient steps in a game can…', options: ['Spiral away from equilibrium', 'Always converge', 'Never move', 'Find labels'], answer: 0, explanation: 'Rotational dynamics.' },
      { question: 'Mode collapse means the generator…', options: ['Produces only a few kinds of output', 'Stops working', 'Copies training data exactly', 'Becomes a discriminator'], answer: 0, explanation: 'Low diversity.' },
      { question: 'The Wasserstein GAN changes…', options: ['The distance being minimised', 'The data', 'The number of players', 'The labels'], answer: 0, explanation: 'Earth mover’s distance.' },
      { question: 'CycleGAN can…', options: ['Translate between image styles without paired examples', 'Classify text', 'Play Go', 'Cluster points'], answer: 0, explanation: 'Horses to zebras.' },
      { question: 'A Nash equilibrium is where…', options: ['No player gains by changing alone', 'Both players lose', 'Rewards are zero', 'Training stops'], answer: 0, explanation: 'Mutual best responses.' }
    ]);
  };
})();
