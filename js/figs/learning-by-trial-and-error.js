/* ==========================================================================
   RNLearn — Learning Without a Teacher | Learning by Trial and Error, Part 5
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
  var SER_PART = 5;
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
    { name: 'Clinical trials', color: '#b45309' },
    { name: 'Theory of bandits', color: '#2563eb' },
    { name: 'On the web', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1933', icon: '💊', era: 0, sec: 7, title: 'Thompson’s rule', text: 'William R. Thompson proposes allocating patients to the treatment with the higher chance of being better.' },
    { year: '1952', icon: '🎰', era: 1, sec: 4, title: 'Robbins', text: 'Herbert Robbins poses the sequential design problem now called the multi-armed bandit.' },
    { year: '1979', icon: '📐', era: 1, sec: 5, title: 'Gittins index', text: 'John Gittins shows that discounted bandits can be solved by giving each arm an index.' },
    { year: '1985', icon: '📉', era: 1, sec: 5, title: 'Lai and Robbins', text: 'Tze Leung Lai and Herbert Robbins prove that regret must grow at least logarithmically.' },
    { year: '2002', icon: '⬆️', era: 1, sec: 6, title: 'UCB1', text: 'Peter Auer, Nicolò Cesa-Bianchi and Paul Fischer give simple index rules with guaranteed regret.' },
    { year: '2010', icon: '📰', era: 2, sec: 8, title: 'Contextual bandits', text: 'Yahoo! researchers use bandits that take account of the reader to choose news stories.' },
    { year: '2011', icon: '🎲', era: 2, sec: 7, title: 'Thompson revived', text: 'Olivier Chapelle and Lihong Li show that Thompson sampling works very well in practice.' }
  ];
  FIG['fig-lw5-timeline'] = function (figEl) {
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

  function gammaR(r, k) { if (k < 1) return gammaR(r, k + 1) * Math.pow(r() || 1e-12, 1 / k); var d = k - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { var x = gauss(r), v = 1 + c * x; if (v <= 0) continue; v = v * v * v; var u = r(); if (u < 1 - 0.0331 * x * x * x * x || Math.log(u || 1e-300) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v; } }
  function betaR(r, a, b) { var x = gammaR(r, a), y = gammaR(r, b); return x / (x + y); }
  function lgam(z) { var g = 7, p = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]; z -= 1; var x = p[0]; for (var i = 1; i < 9; i++) x += p[i] / (z + i); var t = z + g + 0.5; return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x); }
  function betaPdf(x, a, b) { if (x <= 0 || x >= 1) return 0; return Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) + lgam(a + b) - lgam(a) - lgam(b)); }
  /* bandit strategies: returns arm index */
  function chooseArm(kind, S, N, t, r, eps) { var K = N.length, i, best = 0, bv = -Infinity;
    for (i = 0; i < K; i++) if (N[i] === 0 && kind !== 'ts') return i;
    for (i = 0; i < K; i++) { var v;
      if (kind === 'greedy') v = S[i] / N[i];
      else if (kind === 'eps') v = S[i] / N[i];
      else if (kind === 'ucb') v = S[i] / N[i] + Math.sqrt(2 * Math.log(t) / N[i]);
      else v = betaR(r, 1 + S[i], 1 + N[i] - S[i]);
      if (v > bv) { bv = v; best = i; } }
    if (kind === 'eps' && r() < eps) return Math.floor(r() * K);
    return best; }

  /* -----------------------------------------------------------------------
     Figure: play the slot machines
     ----------------------------------------------------------------------- */
  FIG['fig-lw5-play'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var game = 0, P, S, N, r, reveal, last;
    function reset() { var g = rng(101 + game * 7); P = [0.2 + 0.5 * g(), 0.2 + 0.5 * g(), 0.2 + 0.5 * g(), 0.2 + 0.5 * g()]; S = [0, 0, 0, 0]; N = [0, 0, 0, 0]; r = rng(500 + game); reveal = false; last = -1; }
    reset();
    var svgWrap = div('', container);
    buttons(container, ['Pull A', 'Pull B', 'Pull C', 'Pull D'], function (q) { pull(q); draw(); });
    buttons(container, ['Let ε-greedy pull 50 times', 'Reveal the odds', 'New machines'], function (q) { if (q === 0) { for (var k = 0; k < 50; k++) { var t = N.reduce(function (a, b) { return a + b; }, 0) + 1; pull(chooseArm('eps', S, N, t, r, 0.1)); } } else if (q === 1) reveal = true; else { game++; reset(); } draw(); });
    var out = readout(container);
    function pull(i) { N[i]++; var win = r() < P[i]; if (win) S[i]++; last = i; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 210, 'Four slot machines with pulls and wins'), svg = A.svg, fs = A.fs, W = A.W, cw = Math.min(160, (W - 20) / 4);
      var x0 = (W - 4 * cw) / 2, tot = N.reduce(function (a, b) { return a + b; }, 0), wins = S.reduce(function (a, b) { return a + b; }, 0), best = Math.max.apply(null, P);
      for (var i = 0; i < 4; i++) { var X = x0 + i * cw + 6, w = cw - 12;
        el('rect', { x: X, y: 10, width: w, height: 160, rx: 10, fill: c.raised, stroke: i === last ? AMBER : c.border, 'stroke-width': i === last ? 3 : 1 }, svg);
        txt(svg, X + w / 2, 36, '🎰 ' + 'ABCD'[i], { size: fs(14), fill: c.ink, weight: 700, anchor: 'middle' });
        txt(svg, X + w / 2, 62, N[i] + ' pull' + (N[i] === 1 ? '' : 's'), { size: fs(10), fill: c.ink2, anchor: 'middle' });
        txt(svg, X + w / 2, 80, S[i] + ' win' + (S[i] === 1 ? '' : 's'), { size: fs(10), fill: c.ink2, anchor: 'middle' });
        var est = N[i] ? S[i] / N[i] : 0; el('rect', { x: X + 12, y: 92, width: w - 24, height: 12, rx: 3, fill: c.surface, stroke: c.border }, svg); if (N[i]) el('rect', { x: X + 12, y: 92, width: (w - 24) * est, height: 12, rx: 3, fill: BLUE }, svg);
        txt(svg, X + w / 2, 122, N[i] ? 'estimate ' + Math.round(est * 100) + ' %' : 'no data', { size: fs(10), fill: BLUE, anchor: 'middle' });
        if (reveal) { el('line', { x1: X + 12 + (w - 24) * P[i], x2: X + 12 + (w - 24) * P[i], y1: 88, y2: 108, stroke: RED, 'stroke-width': 2.5 }, svg); txt(svg, X + w / 2, 146, 'true ' + Math.round(P[i] * 100) + ' %' + (P[i] === best ? ' ★' : ''), { size: fs(10), fill: RED, weight: 700, anchor: 'middle' }); }
      }
      var exp = tot * best;
      txt(svg, W / 2, 196, 'total: ' + wins + ' wins from ' + tot + ' pulls' + (reveal && tot ? ' · always playing the best machine would expect ' + num(exp, 1) : ''), { size: fs(10), fill: c.ink, anchor: 'middle' });
      out.innerHTML = 'Each machine pays out with a fixed but hidden probability. Every pull is a choice: <strong>exploit</strong> the machine that looks best so far, or <strong>explore</strong> another that might be better. Too little exploring and you may get stuck on a mediocre machine after a lucky start; too much and you waste pulls on machines you already know are poor. This is the <strong>multi-armed bandit</strong> problem, named after slot machines, the “one-armed bandits”. Pull a few yourself, let the ε-greedy strategy (best so far 90 % of the time, a random machine 10 %) take over, then reveal the odds.' +
        NOTE + 'Win probabilities drawn between 20 % and 70 %.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: regret of strategies
     ----------------------------------------------------------------------- */
  FIG['fig-lw5-regret'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var eps = 0.1, gap = 0.1, cache = {};
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw5-r-e', label: 'ε for ε-greedy', min: 0, max: 0.5, step: 0.01, value: eps, unit: '', onChange: function (x) { eps = x; draw(); } });
    FIG.slider(ctr, { id: 'lw5-r-g', label: 'Gap between best and next arm', min: 0.02, max: 0.3, step: 0.01, value: gap, unit: '', onChange: function (x) { gap = x; draw(); } });
    var out = readout(container);
    var T = 1000, RUNS = 60, KINDS = [['greedy', AMBER, 'greedy'], ['eps', BLUE, 'ε-greedy'], ['ucb', GREEN, 'UCB1'], ['ts', PURPLE, 'Thompson sampling']];
    function run(kind) { var key = kind + gap + (kind === 'eps' ? '_' + eps : ''); if (cache[key]) return cache[key]; var P = [0.45 - gap, 0.3, 0.5, 0.25, 0.5 - gap], reg = new Array(T + 1).fill(0);
      for (var run2 = 0; run2 < RUNS; run2++) { var r = rng(1000 + run2), S = [0, 0, 0, 0, 0], N = [0, 0, 0, 0, 0], cum = 0; for (var t = 1; t <= T; t++) { var a = chooseArm(kind, S, N, t, r, eps); N[a]++; if (r() < P[a]) S[a]++; cum += 0.5 - P[a]; reg[t] += cum / RUNS; } }
      cache[key] = reg; return reg; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Cumulative regret of four strategies over 1000 pulls'), svg = A.svg, fs = A.fs, W = A.W, R = KINDS.map(function (k) { return run(k[0]); }), ym = Math.max.apply(null, R.map(function (x) { return x[T]; })) * 1.08;
      var o = wide({ L: 50, R: W - 14, T: 14, B: 205, x0: 0, x1: T, y0: 0, y1: ym, xl: 'pulls', yl: 'regret (wins lost)', xt: niceTicks(0, T, 5), yt: niceTicks(0, ym, 4) }, W), ax = plotAxes(svg, c, fs, o);
      KINDS.forEach(function (k, j) { var pts = []; for (var t = 0; t <= T; t += 10) pts.push([ax.X(t), ax.Y(R[j][t])]); polyline(svg, pts, { stroke: k[1], 'stroke-width': 2.4, fill: 'none' }); });
      vleg(svg, KINDS.map(function (k, j) { return [k[1], k[2] + ' (' + num(R[j][T], 0) + ')']; }), o.L + 14, o.T + 8, fs, c.ink2);
      var bestJ = 0; R.forEach(function (x, j) { if (x[T] < R[bestJ][T]) bestJ = j; });
      out.innerHTML = '<strong>Regret</strong> counts the expected wins lost compared with always playing the best of five arms, averaged over ' + RUNS + ' runs. <strong>Greedy</strong> play often locks onto the wrong arm and its regret grows in a straight line. <strong>ε-greedy</strong> keeps exploring forever at rate ε, so its regret also grows steadily, though more slowly when ε is well chosen. <strong>UCB1</strong> adds an optimism bonus to arms tried only a few times, and <strong>Thompson sampling</strong> plays each arm with the probability that it is the best; for both, regret grows only like the logarithm of time, the best possible rate. UCB1’s bonus is deliberately cautious, so over short runs it can trail a well-tuned ε-greedy. Here the lowest regret after ' + T + ' pulls is <strong>' + KINDS[bestJ][2] + '</strong>.' +
        NOTE + 'Five arms with win rates 0.5, 0.5 − gap, 0.45 − gap, 0.3 and 0.25.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Thompson sampling beliefs
     ----------------------------------------------------------------------- */
  FIG['fig-lw5-ts'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var P = [0.35, 0.5, 0.6], S, N, r, t, lastDraw;
    function reset() { S = [0, 0, 0]; N = [0, 0, 0]; r = rng(7); t = 0; lastDraw = null; }
    reset();
    var svgWrap = div('', container);
    buttons(container, ['1 step', '10 steps', '100 steps', 'Start again'], function (q) { if (q === 3) reset(); else { var n = [1, 10, 100][q]; for (var k = 0; k < n; k++) step(); } draw(); });
    var out = readout(container);
    function step() { var d = [0, 1, 2].map(function (i) { return betaR(r, 1 + S[i], 1 + N[i] - S[i]); }), a = d.indexOf(Math.max.apply(null, d)); N[a]++; if (r() < P[a]) S[a]++; t++; lastDraw = { d: d, a: a }; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Belief curves about three arms'), svg = A.svg, fs = A.fs, W = A.W, cols = [AMBER, BLUE, GREEN], ym = 0, i;
      for (i = 0; i < 3; i++) for (var x = 0.005; x < 1; x += 0.01) ym = Math.max(ym, betaPdf(x, 1 + S[i], 1 + N[i] - S[i]));
      ym = Math.max(2, ym * 1.08);
      var o = wide({ L: 44, R: W - 14, T: 14, B: 195, x0: 0, x1: 1, y0: 0, y1: ym, xl: 'win probability', yl: 'belief', xt: niceTicks(0, 1, 5), yt: [[0, '0']] }, W), ax = plotAxes(svg, c, fs, o);
      for (i = 0; i < 3; i++) { (function (i2) { fplot(svg, ax, o, function (x) { return betaPdf(x, 1 + S[i2], 1 + N[i2] - S[i2]); }, { stroke: cols[i2], 'stroke-width': 2.4 }, 200); })(i); el('line', { x1: ax.X(P[i]), x2: ax.X(P[i]), y1: ax.Y(0), y2: ax.Y(0) + 7, stroke: cols[i], 'stroke-width': 3 }, svg);
        if (lastDraw) el('circle', { cx: ax.X(lastDraw.d[i]), cy: o.T + 10 + 10 * i, r: i === lastDraw.a ? 6 : 4, fill: cols[i], stroke: i === lastDraw.a ? c.ink : 'none', 'stroke-width': 1.5 }, svg); }
      vleg(svg, [0, 1, 2].map(function (i2) { return [cols[i2], 'arm ' + 'ABC'[i2] + ': ' + N[i2] + ' plays, ' + S[i2] + ' wins']; }), o.R - 200, o.T + 8, fs, c.ink2);
      out.innerHTML = '<strong>Thompson sampling</strong> keeps a belief about each arm’s win probability, a beta distribution (curves) that starts flat and narrows as evidence arrives, as in <a href="bayesian-inference-from-prior-to-posterior.html">Bayesian inference</a>. Each step it draws one random value from each belief (dots at the top) and plays the arm with the highest draw. An uncertain arm sometimes draws high and so gets explored; an arm that is clearly worse almost never does. ' + (t ? 'After ' + t + ' step' + (t === 1 ? '' : 's') + ', the best arm C has been played ' + Math.round(100 * N[2] / t) + ' % of the time.' : 'Press a button to start.') +
        NOTE + 'True win probabilities (ticks on the axis): A 35 %, B 50 %, C 60 %.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: A/B test versus bandit
     ----------------------------------------------------------------------- */
  FIG['fig-lw5-ab'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lift = 0.02;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw5-a-l', label: 'How much better design B is (percentage points)', min: 0, max: 5, step: 0.25, value: lift * 100, unit: '', onChange: function (x) { lift = x / 100; draw(); } });
    var out = readout(container);
    function sim() { var V = 20000, pA = 0.05, pB = 0.05 + lift, RUNS = 30, shareAB = new Array(41).fill(0), shareTS = new Array(41).fill(0), lostAB = 0, lostTS = 0, better = pB >= pA ? 1 : 0;
      for (var run = 0; run < RUNS; run++) { var r = rng(300 + run), S = [0, 0], N = [0, 0], cTS = 0, cAB = 0;
        for (var v = 1; v <= V; v++) { var a = betaR(r, 1 + S[0], 1 + N[0] - S[0]) > betaR(r, 1 + S[1], 1 + N[1] - S[1]) ? 0 : 1; N[a]++; if (r() < [pA, pB][a]) S[a]++; if (a !== better) cTS++; if ((v % 2) !== better) cAB++; if (v % 500 === 0) { shareTS[v / 500] += N[1] / v / RUNS; shareAB[v / 500] += 0.5 / RUNS; } }
        lostTS += cTS * lift / RUNS; lostAB += cAB * lift / RUNS; }
      return { ts: shareTS, ab: shareAB, lostTS: lostTS, lostAB: lostAB, V: V }; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Share of visitors shown design B over time'), svg = A.svg, fs = A.fs, W = A.W, R = sim();
      var o = wide({ L: 50, R: W - 14, T: 14, B: 185, x0: 0, x1: R.V, y0: 0, y1: 1, xl: 'visitors', yl: 'share shown B', xt: niceTicks(0, R.V, 4), yt: [[0, '0'], [0.5, '50 %'], [1, '100 %']] }, W), ax = plotAxes(svg, c, fs, o);
      polyline(svg, R.ab.map(function (v, j) { return [ax.X(j * 500), ax.Y(v || 0.5)]; }), { stroke: AMBER, 'stroke-width': 2.4, fill: 'none', 'stroke-dasharray': '6 4' });
      polyline(svg, R.ts.slice(1).map(function (v, j) { return [ax.X((j + 1) * 500), ax.Y(v)]; }), { stroke: PURPLE, 'stroke-width': 2.4, fill: 'none' });
      vleg(svg, [[AMBER, 'A/B test: fixed 50/50 split'], [PURPLE, 'bandit: Thompson sampling']], o.L + 14, o.T + 8, fs, c.ink2);
      out.innerHTML = 'A website tests two designs. A classic <strong>A/B test</strong> splits visitors evenly until the end, then picks a winner; a <strong>bandit</strong> shifts visitors towards the design that is doing better as it learns. Design A converts 5 % of visitors and B ' + num(5 + lift * 100, 2) + ' %. Over ' + fmtN(R.V) + ' visitors, the even split loses about <strong>' + fmtN(Math.round(R.lostAB)) + '</strong> conversions by showing the worse design, the bandit about <strong>' + fmtN(Math.round(R.lostTS)) + '</strong>. ' + (lift === 0 ? 'With no real difference there is nothing to lose either way.' : 'The price is weaker evidence about the losing design, since it gets few visitors; when clean measurement matters more than earnings, as in many experiments, a fixed split is still preferred.') +
        NOTE + 'Averages over 30 simulated tests; the bandit uses Thompson sampling with flat priors.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lw5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The multi-armed bandit is named after…', options: ['Slot machines', 'Octopuses', 'Robbers', 'Arm wrestling'], answer: 0, explanation: 'One-armed bandits.' },
      { question: 'Exploiting means…', options: ['Choosing the best option so far', 'Trying something new', 'Stopping', 'Cheating'], answer: 0, explanation: 'Using current knowledge.' },
      { question: 'Regret measures…', options: ['Reward lost against always choosing the best', 'Total reward', 'Number of arms', 'Time taken'], answer: 0, explanation: 'The cost of learning.' },
      { question: 'Pure greedy play can…', options: ['Lock onto a worse arm', 'Never fail', 'Explore forever', 'Ignore rewards'], answer: 0, explanation: 'A lucky start misleads it.' },
      { question: 'ε-greedy explores…', options: ['A fixed fraction of the time', 'Never', 'Only at the start', 'Only after losses'], answer: 0, explanation: 'At rate ε.' },
      { question: 'UCB adds a bonus to arms that…', options: ['Have been tried rarely', 'Have won often', 'Are cheapest', 'Are newest'], answer: 0, explanation: 'Optimism under uncertainty.' },
      { question: 'Thompson sampling plays each arm with the probability that…', options: ['It is the best', 'It is the worst', 'It was played last', 'It is new'], answer: 0, explanation: 'Probability matching.' },
      { question: 'The best possible regret grows like…', options: ['The logarithm of time', 'Time', 'Time squared', 'A constant'], answer: 0, explanation: 'Lai and Robbins, 1985.' },
      { question: 'Compared with a fixed A/B split, a bandit…', options: ['Loses less reward while testing', 'Gives stronger evidence on both designs', 'Never changes allocation', 'Needs no data'], answer: 0, explanation: 'It shifts traffic to the winner.' },
      { question: 'Thompson’s 1933 paper was about…', options: ['Allocating treatments', 'Casinos', 'Robots', 'Advertising'], answer: 0, explanation: 'Clinical trials.' }
    ]);
  };
})();
