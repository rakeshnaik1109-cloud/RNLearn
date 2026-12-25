/* ==========================================================================
   RNLearn — Learning Without a Teacher | Maps of High-Dimensional Data, Part 2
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

  /* Series map */
  var SER_PART = 2;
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
    { name: 'Linear maps', color: '#b45309' },
    { name: 'Distances', color: '#2563eb' },
    { name: 'Neighbourhoods', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1901', icon: '📐', era: 0, sec: 4, title: 'Principal components', text: 'Karl Pearson finds the lines and planes of closest fit to a cloud of points.' },
    { year: '1933', icon: '🧮', era: 0, sec: 4, title: 'Hotelling', text: 'Harold Hotelling develops principal component analysis for psychological test scores.' },
    { year: '1952', icon: '🗺️', era: 1, sec: 5, title: 'Classical scaling', text: 'Warren Torgerson recovers coordinates from a table of distances: multidimensional scaling.' },
    { year: '1961', icon: '🌫️', era: 1, sec: 3, title: 'Curse of dimensionality', text: 'Richard Bellman names the explosive growth of space with dimension.' },
    { year: '2000', icon: '🌀', era: 2, sec: 6, title: 'Isomap and LLE', text: 'Two papers in the same issue of Science unroll curved data using nearest neighbours.' },
    { year: '2008', icon: '✨', era: 2, sec: 7, title: 't-SNE', text: 'Laurens van der Maaten and Geoffrey Hinton publish t-SNE, soon used across biology and machine learning.' },
    { year: '2018', icon: '⚡', era: 2, sec: 8, title: 'UMAP', text: 'Leland McInnes, John Healy and James Melville publish UMAP, a faster neighbour-based map.' }
  ];
  FIG['fig-lw2-timeline'] = function (figEl) {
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

  function pca2(X, nc) { var n = X.length, d = X[0].length, mu = new Array(d).fill(0); X.forEach(function (x) { x.forEach(function (v, j) { mu[j] += v / n; }); });
    var Z = X.map(function (x) { return x.map(function (v, j) { return v - mu[j]; }); }), Cm = []; for (var a = 0; a < d; a++) { Cm.push(new Array(d).fill(0)); } Z.forEach(function (z) { for (var a = 0; a < d; a++) for (var b = a; b < d; b++) Cm[a][b] += z[a] * z[b] / n; }); for (a = 0; a < d; a++) for (var b2 = 0; b2 < a; b2++) Cm[a][b2] = Cm[b2][a];
    var vecs = [], vals = [], M = Cm.map(function (r) { return r.slice(); });
    for (var k = 0; k < nc; k++) { var v = new Array(d).fill(0).map(function (_, j) { return Math.sin(j * 1.7 + k + 1); }), lam = 0; for (var it = 0; it < 200; it++) { var w = M.map(function (r) { return r.reduce(function (s, x, j) { return s + x * v[j]; }, 0); }), nr = Math.sqrt(w.reduce(function (s, x) { return s + x * x; }, 0)) || 1; lam = nr; v = w.map(function (x) { return x / nr; }); }
      vecs.push(v); vals.push(lam); for (a = 0; a < d; a++) for (b2 = 0; b2 < d; b2++) M[a][b2] -= lam * v[a] * v[b2]; }
    var tot = 0; for (a = 0; a < d; a++) tot += Cm[a][a];
    return { Y: Z.map(function (z) { return vecs.map(function (v) { return z.reduce(function (s, x, j) { return s + x * v[j]; }, 0); }); }), vals: vals, tot: tot }; }
  function fitBox(Y) { var xs = Y.map(function (y) { return y[0]; }), ys = Y.map(function (y) { return y[1]; }), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys), s = Math.max(x1 - x0, y1 - y0) || 1; return function (p) { return [0.05 + 0.9 * ((p[0] - x0) / s + (s - (x1 - x0)) / s / 2), 0.05 + 0.9 * ((p[1] - y0) / s + (s - (y1 - y0)) / s / 2)]; }; }
  function hiDimClusters(seed, K, per, d, sd) { var r = rng(seed), C0 = [], X = [], L = []; for (var k = 0; k < K; k++) { var c = []; for (var j = 0; j < d; j++) c.push(gauss(r)); C0.push(c); } for (k = 0; k < K; k++) for (var i = 0; i < per; i++) { X.push(C0[k].map(function (v) { return v + sd * gauss(r); })); L.push(k); } return { X: X, L: L }; }

  /* -----------------------------------------------------------------------
     Figure: the curse of dimensionality
     ----------------------------------------------------------------------- */
  FIG['fig-lw2-curse'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var d = 2;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw2-c-d', label: 'Dimensions d', min: 1, max: 500, step: 1, value: d, unit: '', onChange: function (x) { d = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Histogram of distances between random points'), svg = A.svg, fs = A.fs, W = A.W, r = rng(5 + d), P = [], D = [];
      for (var i = 0; i < 120; i++) { var p = []; for (var j = 0; j < d; j++) p.push(r()); P.push(p); }
      var q = P[0]; for (i = 1; i < P.length; i++) D.push(Math.sqrt(d2(q, P[i])));
      var all = []; for (i = 0; i < 60; i++) for (j = i + 1; j < 120; j++) all.push(Math.sqrt(d2(P[i], P[j])) / Math.sqrt(d / 6));
      var mn = Math.min.apply(null, D), mx = Math.max.apply(null, D), bins = 40, H = new Array(bins).fill(0); all.forEach(function (v) { var b = Math.floor(v / 2 * bins); if (b >= 0 && b < bins) H[b]++; }); var hm = Math.max.apply(null, H);
      var o = wide({ L: 40, R: W - 14, T: 14, B: 190, x0: 0, x1: 2, y0: 0, y1: hm * 1.05, xl: 'distance ÷ typical distance √(d/6)', yl: 'pairs', xt: [[0, '0'], [0.5, '0.5'], [1, '1'], [1.5, '1.5'], [2, '2']], yt: [[0, '0']] }, W), ax = plotAxes(svg, c, fs, o);
      H.forEach(function (h, b) { if (h) el('rect', { x: ax.X(b * 2 / bins), y: ax.Y(h), width: ax.X(2 / bins) - ax.X(0) - 1, height: ax.Y(0) - ax.Y(h), fill: BLUE, 'fill-opacity': 0.75 }, svg); });
      out.innerHTML = 'Scatter 120 random points in a cube with ' + d + ' dimension' + (d === 1 ? '' : 's') + ' and measure the distances between them. In low dimensions distances vary widely. As d grows they bunch up around the same value: from one point, the farthest other point is only <strong>' + num(mx / mn, 2) + ' times</strong> as far as the nearest. When everything is about equally far from everything else, “nearest neighbour” and “cluster” lose their meaning. This is one face of the <strong>curse of dimensionality</strong>, and a reason to find low-dimensional maps of data. Real data are rarely uniform, though: they often lie near a much lower-dimensional surface.' +
        NOTE + 'Distances scaled by √(d/6), the typical distance in a unit cube; histogram of 5 310 pairs.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: PCA
     ----------------------------------------------------------------------- */
  FIG['fig-lw2-pca'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var noise = 0.4, D = 20;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw2-p-n', label: 'Noise in every dimension', min: 0.05, max: 1.5, step: 0.05, value: noise, unit: '', onChange: function (x) { noise = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'PCA map of 20-dimensional data and variance per component'), svg = A.svg, fs = A.fs, W = A.W, r = rng(3), X = [], L = [];
      var B1 = [], B2 = []; for (var j = 0; j < D; j++) { B1.push(gauss(r)); B2.push(gauss(r)); }
      for (var i = 0; i < 150; i++) { var k = i % 3, u = [-1.5, 1.5, 0][k] + 0.5 * gauss(r), v = [0, 0, 2.2][k] + 0.5 * gauss(r); X.push(B1.map(function (b, j) { return u * b + v * B2[j] + noise * gauss(r); })); L.push(k); }
      var R = pca2(X, 6), F = fitBox(R.Y), half = W < 560 ? W : W * 0.5, S = sqFrame(half, 260, 10);
      el('rect', { x: S.x0, y: S.y0, width: S.s, height: S.s, fill: 'none', stroke: c.border }, svg);
      R.Y.forEach(function (y, i) { var p = F(y); el('circle', { cx: S.X(p[0]), cy: S.Y(p[1]), r: 3, fill: PAL[L[i]], 'fill-opacity': 0.8 }, svg); });
      txt(svg, S.x0 + 4, S.y0 + S.s - 6, 'PC 1 →', { size: fs(9), fill: c.muted, anchor: 'start' });
      if (W >= 560) { var o = { L: half + 50, R: W - 14, T: 20, B: 210, x0: 0.5, x1: 6.5, y0: 0, y1: 1 }, bw = (o.R - o.L) / 6;
        el('line', { x1: o.L, x2: o.R, y1: o.B, y2: o.B, stroke: c.border }, svg); var cum = 0;
        R.vals.forEach(function (v, k2) { var f = v / R.tot; cum += f; el('rect', { x: o.L + k2 * bw + 4, y: o.B - f * (o.B - o.T), width: bw - 8, height: f * (o.B - o.T), fill: k2 < 2 ? BLUE : c.muted, 'fill-opacity': 0.8 }, svg); txt(svg, o.L + k2 * bw + bw / 2, o.B - f * (o.B - o.T) - 4, Math.round(f * 100) + '%', { size: fs(9), fill: c.ink, anchor: 'middle' }); txt(svg, o.L + k2 * bw + bw / 2, o.B + 14, 'PC ' + (k2 + 1), { size: fs(9), fill: c.muted, anchor: 'middle' }); });
        txt(svg, (o.L + o.R) / 2, 244, 'share of total variance', { size: fs(9), fill: c.muted, anchor: 'middle' }); }
      var f2 = (R.vals[0] + R.vals[1]) / R.tot;
      out.innerHTML = 'These 150 points have 20 coordinates each, but they were made from just two hidden numbers, mixed into all 20 dimensions, plus noise. <strong>Principal component analysis</strong> finds the directions in which the data vary most: the first principal component is the line of closest fit, the second the best direction at right angles to it, and so on. The first two components capture <strong>' + Math.round(f2 * 100) + ' %</strong> of the variance, and the map on the left, the data projected onto them, recovers the three groups. As noise grows, it spreads over all 20 directions and the later components grow: the <strong>scree plot</strong> on the right shows where structure ends and noise begins.' +
        NOTE + 'Synthetic data; colours mark the three groups used to generate it, not seen by PCA.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: unrolling a Swiss roll (Isomap)
     ----------------------------------------------------------------------- */
  FIG['fig-lw2-iso'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var view = 2, kn = 8, n = 300, cache = {};
    var r = rng(17), X = [], T = []; for (var i = 0; i < n; i++) { var t = 1.5 * Math.PI * (1 + 2 * r()), h = 8 * r(); X.push([t * Math.cos(t), h, t * Math.sin(t)]); T.push(t); }
    var svgWrap = div('', container);
    var act = buttons(container, ['The roll (side view)', 'PCA map', 'Isomap map'], function (q) { view = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw2-i-k', label: 'Neighbours per point', min: 4, max: 30, step: 1, value: kn, unit: '', onChange: function (x) { kn = x; draw(); } });
    var out = readout(container);
    act(view);
    function isomap(k) { if (cache[k]) return cache[k]; var Dm = X.map(function (a) { return X.map(function (b) { return Math.sqrt(d2(a, b)); }); }), G = X.map(function () { return []; });
      for (var i = 0; i < n; i++) { var idx = Dm[i].map(function (d, j) { return [d, j]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(1, k + 1); idx.forEach(function (q) { G[i].push([q[1], q[0]]); G[q[1]].push([i, q[0]]); }); }
      var Gd = []; for (i = 0; i < n; i++) { var dist = new Array(n).fill(Infinity), done = new Array(n).fill(false); dist[i] = 0; for (var s = 0; s < n; s++) { var u = -1, bd = Infinity; for (var j = 0; j < n; j++) if (!done[j] && dist[j] < bd) { bd = dist[j]; u = j; } if (u < 0) break; done[u] = true; G[u].forEach(function (e) { if (dist[u] + e[1] < dist[e[0]]) dist[e[0]] = dist[u] + e[1]; }); } Gd.push(dist); }
      var disc = 0, mxd = 0; Gd.forEach(function (row) { row.forEach(function (v) { if (!isFinite(v)) disc++; else mxd = Math.max(mxd, v); }); }); Gd = Gd.map(function (row) { return row.map(function (v) { return isFinite(v) ? v : mxd * 1.5; }); });
      var S2 = Gd.map(function (row) { return row.map(function (v) { return v * v; }); }), rm = S2.map(function (row) { return row.reduce(function (a, b) { return a + b; }, 0) / n; }), gm = rm.reduce(function (a, b) { return a + b; }, 0) / n;
      var B = S2.map(function (row, i2) { return row.map(function (v, j) { return -0.5 * (v - rm[i2] - rm[j] + gm); }); }), vecs = [];
      var sh = 0; B.forEach(function (row) { var a = 0; row.forEach(function (v) { a += Math.abs(v); }); sh = Math.max(sh, a); }); for (var d0 = 0; d0 < n; d0++) B[d0][d0] += sh;
      for (var c2 = 0; c2 < 2; c2++) { var v = X.map(function (_, j) { return Math.cos(j * 0.37 + c2); }), lam = 0; for (var it = 0; it < 400; it++) { var w = B.map(function (row) { var s3 = 0; for (var j = 0; j < n; j++) s3 += row[j] * v[j]; return s3; }); vecs.forEach(function (q) { var dp = 0; for (var j = 0; j < n; j++) dp += w[j] * q[j]; for (j = 0; j < n; j++) w[j] -= dp * q[j]; }); var nr = Math.sqrt(w.reduce(function (s3, x) { return s3 + x * x; }, 0)) || 1; lam = nr; v = w.map(function (x) { return x / nr; }); } vecs.push(v); }
      cache[k] = { Y: X.map(function (_, j) { return [vecs[0][j], vecs[1][j]]; }), disc: disc > 0 }; return cache[k]; }
    function corr(a, b) { var n2 = a.length, ma = 0, mb = 0; for (var i2 = 0; i2 < n2; i2++) { ma += a[i2] / n2; mb += b[i2] / n2; } var s = 0, sa = 0, sb = 0; for (i2 = 0; i2 < n2; i2++) { s += (a[i2] - ma) * (b[i2] - mb); sa += (a[i2] - ma) * (a[i2] - ma); sb += (b[i2] - mb) * (b[i2] - mb); } return s / Math.sqrt(sa * sb); }
    function col(t) { var f = (t - 1.5 * Math.PI) / (3 * Math.PI); return 'hsl(' + Math.round(240 - 220 * f) + ',75%,50%)'; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Points on a rolled-up sheet and their two-dimensional maps'), svg = A.svg, fs = A.fs, W = A.W, S = sqFrame(W, 260, 10), Y, msg;
      el('rect', { x: S.x0, y: S.y0, width: S.s, height: S.s, fill: 'none', stroke: c.border }, svg);
      if (view === 0) { Y = X.map(function (x) { return [x[0], x[2]]; }); msg = 'These points lie on a rolled-up sheet in three dimensions, coloured by how far along the sheet they are. Seen end-on, the roll spirals: points from different turns of the roll can be close in space while far apart along the sheet.'; }
      else if (view === 1) { Y = pca2(X, 2).Y; var rr = Math.abs(corr(Y.map(function (y) { return y[0]; }), T)); msg = '<strong>PCA</strong> can only rotate and flatten. Its best two-dimensional view squashes the roll, so colours from different turns overlap: the correlation between the first map coordinate and position along the sheet is only ' + num(rr, 2) + '.'; }
      else { var I = isomap(kn); Y = I.Y; var rr2 = Math.max(Math.abs(corr(Y.map(function (y) { return y[0]; }), T)), Math.abs(corr(Y.map(function (y) { return y[1]; }), T))); msg = '<strong>Isomap</strong> links each point to its ' + kn + ' nearest neighbours, measures distances by travelling along these links, as an ant would walk on the sheet, and then finds the flat map that best preserves them (multidimensional scaling). ' + (rr2 > 0.9 ? 'The sheet unrolls into a band with colours in order: correlation with position along the sheet ' + num(rr2, 2) + '.' : 'Here the map is poor (correlation ' + num(rr2, 2) + '): ' + (I.disc ? 'with too few neighbours the network falls into pieces.' : 'with too many neighbours, links jump between turns of the roll and short-circuit it.')); }
      var F = fitBox(Y); Y.forEach(function (y, i2) { var p = F(y); el('circle', { cx: S.X(p[0]), cy: S.Y(p[1]), r: 3, fill: col(T[i2]) }, svg); });
      out.innerHTML = msg + ' Data that look high-dimensional often lie near a lower-dimensional, curved surface, a <strong>manifold</strong>; manifold learning tries to flatten it out.' +
        NOTE + 'Synthetic “Swiss roll” of 300 points; colour runs from blue to red along the sheet.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: t-SNE
     ----------------------------------------------------------------------- */
  FIG['fig-lw2-tsne'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var perp = 15, meth = 1, cache = {};
    var Dt = hiDimClusters(8, 5, 30, 30, 0.6), X = Dt.X, L = Dt.L, n = X.length;
    for (var i = 60; i < 90; i++) X[i] = X[i].map(function (v, j) { return X[30][j] * 0.4 + v * 0.6; });
    var svgWrap = div('', container);
    var act = buttons(container, ['PCA map', 't-SNE map'], function (q) { meth = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw2-t-p', label: 'Perplexity', min: 2, max: 60, step: 1, value: perp, unit: '', onChange: function (x) { perp = x; draw(); } });
    var out = readout(container);
    act(meth);
    function tsne(pp) { if (cache[pp]) return cache[pp]; var Dm = X.map(function (a) { return X.map(function (b) { return d2(a, b); }); }), Pm = [];
      for (var i2 = 0; i2 < n; i2++) { var lo = 1e-6, hi = 1e6, beta = 1, row; for (var t = 0; t < 50; t++) { var s = 0, H = 0; row = Dm[i2].map(function (d, j) { return j === i2 ? 0 : Math.exp(-d * beta); }); s = row.reduce(function (a, b) { return a + b; }, 0) || 1e-300; row = row.map(function (v) { return v / s; }); row.forEach(function (p) { if (p > 1e-300) H -= p * Math.log(p); }); if (H > Math.log(pp)) { lo = beta; beta = hi > 1e5 ? beta * 2 : (beta + hi) / 2; } else { hi = beta; beta = (beta + lo) / 2; } } Pm.push(row); }
      var P = Pm.map(function (row, a) { return row.map(function (v, b) { return Math.max(1e-12, (v + Pm[b][a]) / (2 * n)); }); }), r = rng(1), Y = X.map(function () { return [1e-2 * gauss(r), 1e-2 * gauss(r)]; }), G = Y.map(function () { return [0, 0]; }), U = Y.map(function () { return [0, 0]; });
      for (var it = 0; it < 400; it++) { var ex = it < 80 ? 12 : 1, Q = [], Z = 0; for (var a = 0; a < n; a++) { Q.push([]); for (var b = 0; b < n; b++) { var q = a === b ? 0 : 1 / (1 + d2(Y[a], Y[b])); Q[a].push(q); Z += q; } }
        for (a = 0; a < n; a++) { var gx = 0, gy = 0; for (b = 0; b < n; b++) { if (a === b) continue; var m = (ex * P[a][b] - Q[a][b] / Z) * Q[a][b]; gx += m * (Y[a][0] - Y[b][0]); gy += m * (Y[a][1] - Y[b][1]); } G[a] = [4 * gx, 4 * gy]; }
        var mom = it < 100 ? 0.5 : 0.8; for (a = 0; a < n; a++) { U[a][0] = mom * U[a][0] - 100 * G[a][0]; U[a][1] = mom * U[a][1] - 100 * G[a][1]; Y[a][0] += U[a][0]; Y[a][1] += U[a][1]; } }
      cache[pp] = Y; return Y; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Two-dimensional map of 30-dimensional clustered data'), svg = A.svg, fs = A.fs, W = A.W, S = sqFrame(W, 270, 10);
      el('rect', { x: S.x0, y: S.y0, width: S.s, height: S.s, fill: 'none', stroke: c.border }, svg);
      var Y = meth ? tsne(perp) : pca2(X, 2).Y, F = fitBox(Y);
      Y.forEach(function (y, i2) { var p = F(y); el('circle', { cx: S.X(p[0]), cy: S.Y(p[1]), r: 3.4, fill: PAL[L[i2]], 'fill-opacity': 0.85 }, svg); });
      out.innerHTML = (meth ? '<strong>t-SNE</strong> works with neighbourhoods rather than distances. For each point it turns distances into probabilities of being neighbours, with the <strong>perplexity</strong> (here ' + perp + ') setting roughly how many neighbours count. It then arranges points in two dimensions so that the same neighbours are near each other, using a heavy-tailed distribution in the map that lets clusters spread apart. The five groups separate cleanly. But be careful reading the map: cluster sizes and the gaps between clusters mean little, and a very low perplexity breaks groups into spurious fragments.' : '<strong>PCA</strong> on these 150 points in 30 dimensions shows some groups, but others overlap, because the directions of greatest variance do not separate every cluster.') + ' The red and green groups were made deliberately similar.' +
        NOTE + 'Synthetic data: five groups of 30 points in 30 dimensions; 400 steps of exact t-SNE.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lw2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In very high dimensions, distances between random points…', options: ['Become nearly equal', 'Become more varied', 'Shrink to zero', 'Cannot be computed'], answer: 0, explanation: 'Concentration of distances.' },
      { question: 'The first principal component is…', options: ['The direction of greatest variance', 'The first coordinate', 'A cluster centre', 'The noise'], answer: 0, explanation: 'Pearson’s line of closest fit.' },
      { question: 'A scree plot shows…', options: ['Variance captured by each component', 'Cluster sizes', 'Training loss', 'Distances'], answer: 0, explanation: 'Where structure ends.' },
      { question: 'PCA is a…', options: ['Linear method', 'Nonlinear method', 'Clustering method', 'Random method'], answer: 0, explanation: 'Rotation and projection.' },
      { question: 'Multidimensional scaling starts from…', options: ['A table of distances', 'Labels', 'Rewards', 'Images'], answer: 0, explanation: 'Torgerson, 1952.' },
      { question: 'Isomap measures distance…', options: ['Along a neighbour network', 'In a straight line', 'By angle', 'By rank'], answer: 0, explanation: 'Geodesic distance.' },
      { question: 'Too many neighbours in Isomap can…', options: ['Short-circuit the roll', 'Disconnect the graph', 'Speed it up only', 'Do nothing'], answer: 0, explanation: 'Links jump between turns.' },
      { question: 'The perplexity in t-SNE roughly sets…', options: ['The number of effective neighbours', 'The number of clusters', 'The output dimension', 'The learning rate'], answer: 0, explanation: 'Neighbourhood size.' },
      { question: 'In a t-SNE map, distances between clusters…', options: ['Should not be over-interpreted', 'Are exact', 'Equal the original distances', 'Are always zero'], answer: 0, explanation: 'It preserves neighbourhoods.' },
      { question: 'A manifold here means…', options: ['A low-dimensional curved surface the data lie near', 'A pipe', 'A cluster', 'A neural network'], answer: 0, explanation: 'The manifold hypothesis.' }
    ]);
  };
})();
