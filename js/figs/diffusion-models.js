/* ==========================================================================
   RNLearn — Learning Without a Teacher | Diffusion Models, Part 10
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
  var SER_PART = 10;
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
    { name: 'Scores and noise', color: '#b45309' },
    { name: 'Diffusion takes off', color: '#2563eb' },
    { name: 'Text to image', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '2005', icon: '📈', era: 0, sec: 5, title: 'Score matching', text: 'Aapo Hyvärinen shows how to learn the gradient of a log-density without normalising it.' },
    { year: '2011', icon: '🔗', era: 0, sec: 5, title: 'Denoising = scores', text: 'Pascal Vincent links denoising autoencoders to score matching.' },
    { year: '2015', icon: '🌡️', era: 1, sec: 3, title: 'Diffusion models', text: 'Jascha Sohl-Dickstein and colleagues learn to reverse a gradual noising process, borrowing ideas from thermodynamics.' },
    { year: '2019', icon: '🎯', era: 1, sec: 5, title: 'Noise-conditional scores', text: 'Yang Song and Stefano Ermon generate images by following learned scores at many noise levels.' },
    { year: '2020', icon: '🖼️', era: 1, sec: 6, title: 'DDPM', text: 'Jonathan Ho, Ajay Jain and Pieter Abbeel produce high-quality images with a simple noise-prediction loss.' },
    { year: '2021', icon: '🏆', era: 1, sec: 8, title: 'Beating GANs', text: 'Prafulla Dhariwal and Alex Nichol report diffusion models surpassing GANs on image benchmarks.' },
    { year: '2022', icon: '💬', era: 2, sec: 8, title: 'Latent diffusion', text: 'Robin Rombach and colleagues run diffusion inside an autoencoder’s latent space, making text-to-image generation cheap enough to spread widely.' }
  ];
  FIG['fig-lw10-timeline'] = function (figEl) {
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

  /* noise schedule */
  var DT = 50, AB = [1], AL = [0], BE = [0]; for (var t0 = 1; t0 <= DT; t0++) { BE[t0] = 0.002 + (0.25 - 0.002) * (t0 - 1) / (DT - 1); AL[t0] = 1 - BE[t0]; AB[t0] = AB[t0 - 1] * AL[t0]; }
  /* spiral of small Gaussian blobs */
  var SPI = (function () { var M = []; for (var k = 0; k < 24; k++) { var th = 0.6 + 3 * Math.PI * k / 23, rr = 0.45 + 0.62 * th / Math.PI; M.push([rr * Math.cos(th), rr * Math.sin(th)]); } return { mu: M, s: 0.1 }; })();
  function spiralSample(r) { var m = SPI.mu[Math.floor(r() * SPI.mu.length)]; return [m[0] + SPI.s * gauss(r), m[1] + SPI.s * gauss(r)]; }
  function epsExact(x, t) { var a = Math.sqrt(AB[t]), v = AB[t] * SPI.s * SPI.s + 1 - AB[t], lw = [], mx = -Infinity;
    SPI.mu.forEach(function (m) { var d = (x[0] - a * m[0]) * (x[0] - a * m[0]) + (x[1] - a * m[1]) * (x[1] - a * m[1]), l = -d / (2 * v); lw.push(l); if (l > mx) mx = l; });
    var g = [0, 0], tot = 0; SPI.mu.forEach(function (m, k) { var w = Math.exp(lw[k] - mx); tot += w; g[0] += w * (a * m[0] - x[0]) / v; g[1] += w * (a * m[1] - x[1]) / v; });
    return [-Math.sqrt(1 - AB[t]) * g[0] / tot, -Math.sqrt(1 - AB[t]) * g[1] / tot]; }
  function frame2(W, H) { var F = sqFrame(W, H, 10), R = 2.8; return { F: F, X: function (v) { return F.X((v + R) / (2 * R)); }, Y: function (v) { return F.Y((v + R) / (2 * R)); } }; }

  /* -----------------------------------------------------------------------
     Figure: forward noising
     ----------------------------------------------------------------------- */
  FIG['fig-lw10-fwd'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var t = 10, r = rng(4), X0 = [], E = [];
    for (var i = 0; i < 700; i++) { X0.push(spiralSample(r)); E.push([gauss(r), gauss(r)]); }
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw10-f-t', label: 'Noising step t (of ' + DT + ')', min: 0, max: DT, step: 1, value: t, unit: '', onChange: function (x) { t = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'Data points after t steps of added noise'), svg = A.svg, fs = A.fs, W = A.W, Fr = frame2(W, 280), a = Math.sqrt(AB[t]), b = Math.sqrt(1 - AB[t]);
      el('rect', { x: Fr.F.x0, y: Fr.F.y0, width: Fr.F.s, height: Fr.F.s, fill: 'none', stroke: c.border }, svg);
      var g = clipG(svg, Fr.F.x0, Fr.F.y0, Fr.F.s, Fr.F.s); X0.forEach(function (x, i2) { el('circle', { cx: Fr.X(a * x[0] + b * E[i2][0]), cy: Fr.Y(a * x[1] + b * E[i2][1]), r: 2.2, fill: t ? PURPLE : BLUE, 'fill-opacity': 0.6 }, g); });
      out.innerHTML = 'A diffusion model starts by destroying data. Each step shrinks every point slightly towards the centre and adds a little random noise, like ink spreading through water. After t steps a point is a mixture of <strong>' + Math.round(100 * a) + ' %</strong> of its original position and noise with spread ' + num(b, 2) + '. The spiral (t = 0) blurs, then dissolves, and by step ' + DT + ' only a featureless bell-shaped cloud remains, the same whatever the data were. This forward process needs no learning at all; it is fixed in advance by the <strong>noise schedule</strong>. The clever part is learning to run it backwards.' +
        NOTE + 'Synthetic data: 700 points from 24 small clusters along a spiral; noise added in ' + DT + ' steps.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the score field
     ----------------------------------------------------------------------- */
  FIG['fig-lw10-score'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var t = 20;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw10-s-t', label: 'Noise level (step t)', min: 1, max: DT, step: 1, value: t, unit: '', onChange: function (x) { t = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'Arrows showing the denoising direction at each point'), svg = A.svg, fs = A.fs, W = A.W, Fr = frame2(W, 280), a = Math.sqrt(AB[t]), n = 17, step = 5.6 / n;
      el('rect', { x: Fr.F.x0, y: Fr.F.y0, width: Fr.F.s, height: Fr.F.s, fill: 'none', stroke: c.border }, svg);
      SPI.mu.forEach(function (m) { el('circle', { cx: Fr.X(m[0]), cy: Fr.Y(m[1]), r: 3, fill: BLUE, 'fill-opacity': 0.5 }, svg); });
      var L = Fr.F.s / n * 0.42;
      for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) { var x = [-2.8 + (i + 0.5) * step, -2.8 + (j + 0.5) * step], e = epsExact(x, t), d = [-e[0], -e[1]], mag = Math.hypot(d[0], d[1]) || 1, u = [d[0] / mag, d[1] / mag], cx = Fr.X(x[0]), cy = Fr.Y(x[1]), f = Math.min(1, mag / 1.5);
        arrow(svg, cx - u[0] * L * 0.5, cy + u[1] * L * 0.5, cx + u[0] * L * 0.5, cy - u[1] * L * 0.5, 'hsl(' + Math.round(260 - 200 * f) + ',70%,' + Math.round(55 - 10 * f) + '%)', 1.4); }
      out.innerHTML = 'To undo the noise, the model needs to know, at every point and noise level, which way is “towards the data”. This direction is the <strong>score</strong>, the uphill gradient of the logarithm of the probability density of the noised data. At high noise (large t) the arrows simply point to the middle of the cloud; as the noise falls they point to the spiral’s arms, and at the lowest levels to the individual clusters (blue dots). Remarkably, predicting the noise that was added to a point is the same as estimating the score: so a network trained only to <strong>denoise</strong> learns this field.' +
        NOTE + 'Exact score of the noised spiral data at step ' + t + ' of ' + DT + '; arrow colour shows strength, from weak (purple) to strong (orange).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: generating by reversing the noise
     ----------------------------------------------------------------------- */
  FIG['fig-lw10-rev'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var k = DT, det = 0, traj = null, seed = 1;
    function run() { var r = rng(seed * 101), P = [], i, t; for (i = 0; i < 500; i++) P.push([gauss(r), gauss(r)]); traj = [P.map(function (p) { return p.slice(); })];
      for (t = DT; t >= 1; t--) { P = P.map(function (x) { var e = epsExact(x, t); if (det) { var x0 = [(x[0] - Math.sqrt(1 - AB[t]) * e[0]) / Math.sqrt(AB[t]), (x[1] - Math.sqrt(1 - AB[t]) * e[1]) / Math.sqrt(AB[t])]; return [Math.sqrt(AB[t - 1]) * x0[0] + Math.sqrt(1 - AB[t - 1]) * e[0], Math.sqrt(AB[t - 1]) * x0[1] + Math.sqrt(1 - AB[t - 1]) * e[1]]; }
          var y = [(x[0] - BE[t] / Math.sqrt(1 - AB[t]) * e[0]) / Math.sqrt(AL[t]), (x[1] - BE[t] / Math.sqrt(1 - AB[t]) * e[1]) / Math.sqrt(AL[t])]; if (t > 1) { y[0] += Math.sqrt(BE[t]) * gauss(r); y[1] += Math.sqrt(BE[t]) * gauss(r); } return y; }); traj.push(P.map(function (p) { return p.slice(); })); } }
    run();
    var svgWrap = div('', container);
    var act = buttons(container, ['Random steps (DDPM)', 'Deterministic steps (DDIM)', 'New noise'], function (q) { if (q === 2) seed++; else { det = q; act(q); } run(); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw10-r-k', label: 'Reverse steps taken', min: 0, max: DT, step: 1, value: k, unit: '', onChange: function (x) { k = x; draw(); } });
    var out = readout(container);
    act(det);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'Noise points moving into samples of the data'), svg = A.svg, fs = A.fs, W = A.W, Fr = frame2(W, 280), P = traj[k];
      el('rect', { x: Fr.F.x0, y: Fr.F.y0, width: Fr.F.s, height: Fr.F.s, fill: 'none', stroke: c.border }, svg);
      var g = clipG(svg, Fr.F.x0, Fr.F.y0, Fr.F.s, Fr.F.s);
      for (var i = 0; i < 6; i++) polyline(g, traj.slice(0, k + 1).map(function (Q) { return [Fr.X(Q[i * 80][0]), Fr.Y(Q[i * 80][1])]; }), { stroke: AMBER, 'stroke-width': 1.2, fill: 'none', 'stroke-opacity': 0.7 });
      P.forEach(function (p) { el('circle', { cx: Fr.X(p[0]), cy: Fr.Y(p[1]), r: 2.2, fill: k === DT ? GREEN : PURPLE, 'fill-opacity': 0.65 }, g); });
      var cover = 0; if (k === DT) { var hit = SPI.mu.map(function () { return 0; }); P.forEach(function (p) { var best = 0, bd = Infinity; SPI.mu.forEach(function (m, j) { var d = (p[0] - m[0]) * (p[0] - m[0]) + (p[1] - m[1]) * (p[1] - m[1]); if (d < bd) { bd = d; best = j; } }); if (bd < 0.1) hit[best]++; }); cover = hit.filter(function (h) { return h >= 5; }).length; }
      out.innerHTML = 'Generation starts from pure noise and runs the process backwards: at each step the model estimates the noise in each point, removes a little of it, ' + (det ? 'and moves on <strong>deterministically</strong>, so each starting point maps to one sample and fewer steps are needed (orange paths are smooth).' : 'and adds back a smaller amount of fresh randomness (orange paths jitter).') + ' After ' + k + ' of ' + DT + ' steps' + (k === DT ? ', the 500 points have become new samples covering <strong>' + cover + ' of the 24</strong> clusters of the spiral: unlike a GAN, a diffusion model is pushed to cover every part of the data.' : ', the points are still partly noise; drag the slider to the end.') + ' Here the denoiser is exact, computed from the known data distribution; a real model must learn it, as in the next figure.' +
        NOTE + 'Reverse process using the exact noise prediction for the spiral data; 500 samples, 6 paths shown.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: learning a denoiser
     ----------------------------------------------------------------------- */
  FIG['fig-lw10-learn'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var net, r, steps, loss;
    function feat(x, t) { var s = t / DT; return [x, Math.cos(Math.PI * s), Math.sin(Math.PI * s), s]; }
    function reset() { net = MLP([4, 32, 32, 1], ['tanh', 'tanh', 'lin'], 5); r = rng(3); steps = 0; loss = null; }
    function train(n) { for (var it = 0; it < n; it++) { var L = 0; for (var b = 0; b < 32; b++) { var x0 = (r() < 0.5 ? -2 : 2) + 0.5 * gauss(r), tt = 1 + Math.floor(r() * DT), e = gauss(r), xt = Math.sqrt(AB[tt]) * x0 + Math.sqrt(1 - AB[tt]) * e, A = net.forward(feat(xt, tt)), p = A[3][0]; L += (p - e) * (p - e) / 32; net.backward(A, [2 * (p - e) / 32]); } net.step(0.01); loss = loss === null ? L : 0.95 * loss + 0.05 * L; } steps += n; }
    reset();
    var svgWrap = div('', container);
    buttons(container, ['Train 500 steps', 'Start again'], function (q) { if (q === 1) reset(); else train(500); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Histogram of samples from a learned diffusion model and the real density'), svg = A.svg, fs = A.fs, W = A.W, rr = rng(8), nb = 40, h = new Array(nb).fill(0), N = 800, nL = 0, Ls = [], Rs = [];
      for (var i = 0; i < N; i++) { var x = gauss(rr); for (var t = DT; t >= 1; t--) { var eh = net.out(feat(x, t))[0]; x = (x - BE[t] / Math.sqrt(1 - AB[t]) * eh) / Math.sqrt(AL[t]); if (t > 1) x += Math.sqrt(BE[t]) * gauss(rr); } var b = Math.floor((x + 5) / 10 * nb); if (b >= 0 && b < nb) h[b]++; if (x < 0) { nL++; Ls.push(x); } else Rs.push(x); }
      var bw = 10 / nb, hmax = Math.max.apply(null, h) / N / bw, o = wide({ L: 44, R: W - 14, T: 14, B: 195, x0: -5, x1: 5, y0: 0, y1: Math.max(0.6, hmax * 1.05), xl: 'data value x', yl: 'density', xt: niceTicks(-5, 5, 5), yt: [[0, '0']] }, W), ax = plotAxes(svg, c, fs, o);
      h.forEach(function (cnt, b2) { var d = cnt / N / bw; if (d > 0) el('rect', { x: ax.X(-5 + b2 * bw) + 0.5, y: ax.Y(d), width: ax.X(bw) - ax.X(0) - 1, height: ax.Y(0) - ax.Y(d), fill: GREEN, 'fill-opacity': 0.5 }, svg); });
      fplot(svg, ax, o, function (x2) { return 0.5 * npdf(x2, -2, 0.5) + 0.5 * npdf(x2, 2, 0.5); }, { stroke: BLUE, 'stroke-width': 2.4 }, 300);
      vleg(svg, [[BLUE, 'real data density'], [GREEN, 'samples from the model']], o.L + 10, o.T + 8, fs, c.ink2);
      function ms(a) { if (a.length < 5) return '—'; var m = a.reduce(function (p, q) { return p + q; }, 0) / a.length, sd = Math.sqrt(a.reduce(function (p, q) { return p + (q - m) * (q - m); }, 0) / a.length); return num(m, 1) + ' ± ' + num(sd, 2); }
      out.innerHTML = 'Now the denoiser is learned. A small network sees a noised value and the noise level, and is trained to predict the noise that was added: a plain least-squares task with no adversary. Sampling then runs the reverse process with the network’s predictions. ' + (steps === 0 ? 'Untrained, it removes nothing useful, and its samples are just noise. Press the button a few times.' : 'After <strong>' + steps + ' training steps</strong> (prediction error ' + num(loss, 2) + '), ' + Math.round(100 * nL / N) + ' % of samples fall left of zero, at ' + ms(Ls) + ', and the rest at ' + ms(Rs) + '; the real data are split evenly at −2 and +2 with spread 0.5. Compare the GAN of Part 9: training is a steady descent, and both humps come out with roughly the right width.') +
        NOTE + 'The two-hump data of Part 9; noise-prediction network with two hidden layers of 32 tanh units; ' + DT + ' noise levels.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lw10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The forward process of a diffusion model…', options: ['Gradually adds noise to data', 'Removes noise', 'Labels data', 'Compresses images'], answer: 0, explanation: 'Fixed, no learning.' },
      { question: 'After many noising steps, any data set becomes…', options: ['A standard bell-shaped cloud', 'A spiral', 'Empty', 'Sorted'], answer: 0, explanation: 'Pure Gaussian noise.' },
      { question: 'Generation runs…', options: ['The noising process in reverse', 'A discriminator', 'A bandit', 'k-means'], answer: 0, explanation: 'From noise to data.' },
      { question: 'The score is…', options: ['The gradient of the log-density', 'A test mark', 'The noise level', 'A label'], answer: 0, explanation: 'Points towards likely data.' },
      { question: 'Predicting the added noise is equivalent to…', options: ['Estimating the score', 'Classifying images', 'Playing a game', 'Clustering'], answer: 0, explanation: 'Vincent, 2011.' },
      { question: 'A diffusion model’s training objective is…', options: ['A simple least-squares loss', 'An adversarial game', 'A reward', 'Accuracy'], answer: 0, explanation: 'Ho, Jain and Abbeel, 2020.' },
      { question: 'Compared with GANs, diffusion models tend to…', options: ['Cover all modes of the data', 'Collapse to few modes', 'Need no data', 'Generate in one step'], answer: 0, explanation: 'Likelihood-based training.' },
      { question: 'A drawback of diffusion models is…', options: ['Many network evaluations per sample', 'No diversity', 'Unstable training', 'They cannot make images'], answer: 0, explanation: 'Sampling is slow.' },
      { question: 'Latent diffusion runs the process…', options: ['In an autoencoder’s code space', 'In pixel space only', 'On text only', 'Without noise'], answer: 0, explanation: 'Cheaper.' },
      { question: 'Guidance in text-to-image models…', options: ['Steers samples towards the prompt', 'Removes the prompt', 'Adds labels', 'Speeds training only'], answer: 0, explanation: 'Classifier-free guidance.' }
    ]);
  };
})();
