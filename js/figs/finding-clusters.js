/* ==========================================================================
   RNLearn — Learning Without a Teacher | Finding Clusters, Part 1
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
  var SER_PART = 1;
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
    { name: 'Statistics', color: '#b45309' },
    { name: 'Algorithms', color: '#2563eb' },
    { name: 'Refinements', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1894', icon: '🦀', era: 0, sec: 6, title: 'Mixtures', text: 'Karl Pearson fits a mixture of two normal distributions to measurements of crabs from Naples.' },
    { year: '1956', icon: '🧩', era: 0, sec: 4, title: 'Steinhaus', text: 'Hugo Steinhaus proposes dividing a body into parts around centres, the idea behind k-means.' },
    { year: '1957', icon: '📞', era: 1, sec: 4, title: 'Lloyd’s algorithm', text: 'Stuart Lloyd at Bell Labs devises the iterative method for quantising signals; it is published in 1982.' },
    { year: '1963', icon: '🌳', era: 1, sec: 7, title: 'Ward’s method', text: 'Joe Ward merges groups so as to increase the within-group spread as little as possible.' },
    { year: '1967', icon: '🏷️', era: 1, sec: 4, title: '“k-means”', text: 'James MacQueen names the k-means method.' },
    { year: '1977', icon: '🔁', era: 1, sec: 6, title: 'EM algorithm', text: 'Arthur Dempster, Nan Laird and Donald Rubin give the general expectation–maximisation algorithm.' },
    { year: '1987', icon: '📏', era: 2, sec: 5, title: 'Silhouettes', text: 'Peter Rousseeuw introduces silhouettes for judging how well points fit their clusters.' },
    { year: '1996', icon: '🌌', era: 2, sec: 8, title: 'DBSCAN', text: 'Martin Ester and colleagues find clusters of any shape as dense regions.' },
    { year: '2007', icon: '🎯', era: 2, sec: 4, title: 'k-means++', text: 'David Arthur and Sergei Vassilvitskii show how to choose good starting centres.' }
  ];
  FIG['fig-lw1-timeline'] = function (figEl) {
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

  function kmeans(P, K, seed, pp, iters) { var r = rng(seed), Cn = [];
    if (pp) { Cn.push(P[Math.floor(r() * P.length)].slice(0, 2)); while (Cn.length < K) { var D = P.map(function (p) { return Math.min.apply(null, Cn.map(function (c) { return d2(p.slice(0, 2), c); })); }), S = D.reduce(function (a, b) { return a + b; }, 0), u = r() * S, i = 0; while (u > D[i] && i < P.length - 1) { u -= D[i]; i++; } Cn.push(P[i].slice(0, 2)); } }
    else { for (var k = 0; k < K; k++) Cn.push([0.1 + 0.25 * r(), 0.1 + 0.25 * r()]); }
    var hist = [], A = P.map(function () { return 0; });
    for (var t = 0; t <= iters; t++) { A = P.map(function (p) { var b = 0, bd = Infinity; Cn.forEach(function (c, k) { var d = d2(p.slice(0, 2), c); if (d < bd) { bd = d; b = k; } }); return b; });
      var J = 0; P.forEach(function (p, i) { J += d2(p.slice(0, 2), Cn[A[i]]); }); hist.push({ C: Cn.map(function (c) { return c.slice(); }), A: A.slice(), J: J });
      Cn = Cn.map(function (c, k) { var sx = 0, sy = 0, n = 0; P.forEach(function (p, i) { if (A[i] === k) { sx += p[0]; sy += p[1]; n++; } }); return n ? [sx / n, sy / n] : c; }); }
    return hist; }

  /* -----------------------------------------------------------------------
     Figure: k-means step by step
     ----------------------------------------------------------------------- */
  FIG['fig-lw1-km'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var K = 4, it = 0, pp = 0, seed = 5, P = blobs(31, 4, 160, 0.06);
    var svgWrap = div('', container);
    var act = buttons(container, ['Random start', 'k-means++ start', 'New start'], function (q) { if (q < 2) { pp = q; act(q); } else seed++; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw1-k-k', label: 'Clusters k', min: 2, max: 7, step: 1, value: K, unit: '', onChange: function (x) { K = x; draw(); } });
    FIG.slider(ctr, { id: 'lw1-k-i', label: 'Iterations', min: 0, max: 10, step: 1, value: it, unit: '', onChange: function (x) { it = x; draw(); } });
    var out = readout(container);
    act(0);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'Points coloured by their nearest centre in k-means'), svg = A.svg, fs = A.fs, W = A.W, F = sqFrame(W, 280, 10);
      el('rect', { x: F.x0, y: F.y0, width: F.s, height: F.s, fill: 'none', stroke: c.border }, svg);
      var H = kmeans(P, K, seed * 7 + K, pp, 10), S = H[Math.min(it, H.length - 1)];
      P.forEach(function (p, i) { el('circle', { cx: F.X(p[0]), cy: F.Y(p[1]), r: 3.2, fill: PAL[S.A[i] % 8], 'fill-opacity': 0.75 }, svg); });
      S.C.forEach(function (q, k) { var x = F.X(q[0]), y = F.Y(q[1]); el('path', { d: 'M' + (x - 8) + ',' + y + 'h16M' + x + ',' + (y - 8) + 'v16', stroke: c.ink, 'stroke-width': 4 }, svg); el('path', { d: 'M' + (x - 7) + ',' + y + 'h14M' + x + ',' + (y - 7) + 'v14', stroke: PAL[k % 8], 'stroke-width': 2.4 }, svg); });
      var conv = it > 0 && H[it] && H[it - 1] && H[it].J === H[it - 1].J;
      out.innerHTML = '<strong>k-means</strong> groups unlabelled points into k clusters by alternating two steps: assign each point to its nearest centre (crosses), then move each centre to the mean of its points. Each round can only lower the total squared distance from points to their centres, here <strong>' + num(S.J, 3) + '</strong> after ' + it + ' iteration' + (it === 1 ? '' : 's') + (conv ? ', no longer changing' : '') + '. The method always settles, but where depends on the start: random starting centres can leave two centres sharing one blob while another blob is split. Starting with <strong>k-means++</strong>, which spreads the first centres out, avoids most such traps. The data were made from 4 blobs; try other values of k.' +
        NOTE + 'Synthetic data; points coloured by assigned cluster.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: how many clusters?
     ----------------------------------------------------------------------- */
  FIG['fig-lw1-elbow'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var TK = 3, sd = 0.05;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw1-e-t', label: 'True number of blobs', min: 2, max: 6, step: 1, value: TK, unit: '', onChange: function (x) { TK = x; draw(); } });
    FIG.slider(ctr, { id: 'lw1-e-s', label: 'Blob spread', min: 0.02, max: 0.12, step: 0.01, value: sd, unit: '', onChange: function (x) { sd = x; draw(); } });
    var out = readout(container);
    function sil(P, A, K) { var s = 0; P.forEach(function (p, i) { var m = []; for (var k = 0; k < K; k++) m.push([0, 0]); P.forEach(function (q, j) { if (i !== j) { m[A[j]][0] += Math.sqrt(d2(p.slice(0, 2), q.slice(0, 2))); m[A[j]][1]++; } }); var a = m[A[i]][1] ? m[A[i]][0] / m[A[i]][1] : 0, b = Infinity; m.forEach(function (q, k) { if (k !== A[i] && q[1]) b = Math.min(b, q[0] / q[1]); }); s += isFinite(b) && Math.max(a, b) > 0 ? (b - a) / Math.max(a, b) : 0; }); return s / P.length; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Total within-cluster distance and silhouette score against k'), svg = A.svg, fs = A.fs, W = A.W, P = blobs(40 + TK, TK, 120, sd), J = [], Sl = [];
      for (var K = 1; K <= 8; K++) { var best = null; for (var s = 0; s < 4; s++) { var H = kmeans(P, K, 11 + s, true, 15), L = H[H.length - 1]; if (!best || L.J < best.J) best = L; } J.push(best.J); Sl.push(K > 1 ? sil(P, best.A, K) : null); }
      var o = wide({ L: 54, R: W - 64, T: 14, B: 196, x0: 0.5, x1: 8.5, y0: 0, y1: J[0] * 1.05, xl: 'number of clusters k', yl: 'within-cluster sum of squares', xt: [1, 2, 3, 4, 5, 6, 7, 8].map(function (k) { return [k, String(k)]; }), yt: niceTicks(0, J[0] * 1.05, 4) }, W), ax = plotAxes(svg, c, fs, o);
      polyline(svg, J.map(function (j, k) { return [ax.X(k + 1), ax.Y(j)]; }), { stroke: BLUE, 'stroke-width': 2.4 }); J.forEach(function (j, k) { el('circle', { cx: ax.X(k + 1), cy: ax.Y(j), r: 3.5, fill: BLUE }, svg); });
      var Y2 = function (v) { return o.B - (o.B - o.T) * Math.max(0, v); }, bk = 2; for (K = 2; K <= 8; K++) if (Sl[K - 1] > Sl[bk - 1]) bk = K;
      polyline(svg, Sl.slice(1).map(function (v, k) { return [ax.X(k + 2), Y2(v)]; }), { stroke: GREEN, 'stroke-width': 2.4, 'stroke-dasharray': '5 3' }); Sl.slice(1).forEach(function (v, k) { el('circle', { cx: ax.X(k + 2), cy: Y2(v), r: k + 2 === bk ? 6 : 3.5, fill: GREEN }, svg); });
      el('line', { x1: o.R, x2: o.R, y1: o.T, y2: o.B, stroke: GREEN }, svg); [0, 0.5, 1].forEach(function (v) { txt(svg, o.R + 6, Y2(v) + 4, v, { size: fs(9), fill: GREEN, anchor: 'start' }); });
      vleg(svg, [[BLUE, 'sum of squares (left axis)'], [GREEN, 'silhouette (right axis)', '5 3']], o.R - 180, o.T + 8, fs, c.ink2);
      out.innerHTML = 'How many clusters are there? The total squared distance to the nearest centre (blue) always falls as k grows, reaching zero when every point is its own cluster, so its minimum is useless. Look instead for an <strong>elbow</strong> where extra clusters stop helping much. The <strong>silhouette score</strong> (green) compares, for each point, its average distance to its own cluster with the distance to the next nearest cluster; it peaks at <strong>k = ' + bk + '</strong> here, with ' + TK + ' blobs in the data. As the blobs spread and overlap, both signals weaken: sometimes there is no single right number of clusters.' +
        NOTE + 'Best of four k-means++ runs for each k; synthetic data.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Gaussian mixtures and EM
     ----------------------------------------------------------------------- */
  FIG['fig-lw1-gmm'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var meth = 1, it = 30;
    var r0 = rng(9), P = [];
    [[0.33, 0.62, 0.14, 0.028, 0.5], [0.7, 0.62, 0.035, 0.14, 0], [0.6, 0.25, 0.11, 0.035, -0.4]].forEach(function (g, k) { for (var i = 0; i < 70; i++) { var u = gauss(r0) * g[2], v = gauss(r0) * g[3], cs = Math.cos(g[4]), sn = Math.sin(g[4]); P.push([g[0] + u * cs - v * sn, g[1] + u * sn + v * cs, k]); } });
    var svgWrap = div('', container);
    var act = buttons(container, ['k-means', 'Gaussian mixture (EM)'], function (q) { meth = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw1-g-i', label: 'Iterations', min: 0, max: 60, step: 1, value: it, unit: '', onChange: function (x) { it = x; draw(); } });
    var out = readout(container);
    act(meth);
    function em(T) { var K = 3, mu = [[0.3, 0.3], [0.5, 0.5], [0.7, 0.7]], S = mu.map(function () { return [0.02, 0, 0.02]; }), pi = [1 / 3, 1 / 3, 1 / 3], R = null, LL = 0;
      for (var t = 0; t <= T; t++) { LL = 0; R = P.map(function (p) { var w = mu.map(function (m, k) { var a = S[k][0], b = S[k][1], d = S[k][2], det = a * d - b * b, dx = p[0] - m[0], dy = p[1] - m[1], q = (d * dx * dx - 2 * b * dx * dy + a * dy * dy) / det; return pi[k] * Math.exp(-q / 2) / (2 * Math.PI * Math.sqrt(det)); }), s = w.reduce(function (x, y) { return x + y; }, 0) || 1e-300; LL += Math.log(s); return w.map(function (x) { return x / s; }); });
        if (t === T) break;
        for (var k = 0; k < K; k++) { var nk = 0, mx = 0, my = 0; P.forEach(function (p, i) { nk += R[i][k]; mx += R[i][k] * p[0]; my += R[i][k] * p[1]; }); mx /= nk; my /= nk; var a = 0, b = 0, d = 0; P.forEach(function (p, i) { var dx = p[0] - mx, dy = p[1] - my; a += R[i][k] * dx * dx; b += R[i][k] * dx * dy; d += R[i][k] * dy * dy; }); mu[k] = [mx, my]; S[k] = [a / nk + 1e-4, b / nk, d / nk + 1e-4]; pi[k] = nk / P.length; } }
      return { mu: mu, S: S, R: R, LL: LL }; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'Elongated clusters fitted by k-means or a Gaussian mixture'), svg = A.svg, fs = A.fs, W = A.W, F = sqFrame(W, 280, 10);
      el('rect', { x: F.x0, y: F.y0, width: F.s, height: F.s, fill: 'none', stroke: c.border }, svg);
      var lab, wrong = 0, info;
      if (meth === 0) { var H = kmeans(P, 3, 4, true, Math.min(it, 20)), L = H[H.length - 1]; lab = L.A; L.C.forEach(function (q, k) { el('circle', { cx: F.X(q[0]), cy: F.Y(q[1]), r: 6, fill: PAL[k], stroke: c.ink, 'stroke-width': 2 }, svg); }); }
      else { var E = em(it); lab = E.R.map(function (r) { return r.indexOf(Math.max.apply(null, r)); });
        E.mu.forEach(function (m, k) { var a = E.S[k][0], b = E.S[k][1], d = E.S[k][2], tr = (a + d) / 2, df = Math.sqrt(Math.max(0, (a - d) * (a - d) / 4 + b * b)), l1 = tr + df, l2 = Math.max(1e-6, tr - df), ang = Math.atan2(l1 - a, b || 1e-9) * 180 / Math.PI;
          [1, 2].forEach(function (z) { el('ellipse', { cx: F.X(m[0]), cy: F.Y(m[1]), rx: z * Math.sqrt(l1) * F.s, ry: z * Math.sqrt(l2) * F.s, transform: 'rotate(' + (-ang) + ' ' + F.X(m[0]) + ' ' + F.Y(m[1]) + ')', fill: 'none', stroke: PAL[k], 'stroke-width': 2, 'stroke-opacity': z === 1 ? 0.9 : 0.45 }, svg); }); });
        info = E; }
      P.forEach(function (p, i) { el('circle', { cx: F.X(p[0]), cy: F.Y(p[1]), r: 3, fill: PAL[lab[i]], 'fill-opacity': 0.75 }, svg); });
      var perm = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], bestOk = 0; perm.forEach(function (pm) { var ok = 0; P.forEach(function (p, i) { if (pm[lab[i]] === p[2]) ok++; }); bestOk = Math.max(bestOk, ok); }); wrong = P.length - bestOk;
      out.innerHTML = (meth === 0 ? '<strong>k-means</strong> assigns each point to the nearest centre, which implicitly assumes round clusters of similar size. These clusters are long and thin, so it cuts across them: <strong>' + wrong + ' of ' + P.length + ' points</strong> end up with a different group from the one that generated them.' : 'A <strong>Gaussian mixture model</strong> describes the data as a blend of bell-shaped clouds, each with its own centre, shape and orientation (ellipses at one and two standard deviations). The <strong>EM algorithm</strong> alternates between estimating each point’s probability of belonging to each cloud and refitting the clouds to those soft memberships. After ' + it + ' iterations, ' + wrong + ' of ' + P.length + ' points are assigned differently from the clouds that made them; the log-likelihood is ' + num(info.LL, 1) + '.') + ' k-means is in fact a simplified, “hard” version of EM with round clusters.' +
        NOTE + 'Synthetic data from three elongated Gaussian clouds.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: hierarchical clustering
     ----------------------------------------------------------------------- */
  FIG['fig-lw1-hier'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var link = 0, cut = 0.5;
    var r0 = rng(21), P = [];
    [[0.2, 0.7], [0.35, 0.75], [0.75, 0.7], [0.6, 0.25]].forEach(function (cc, k) { for (var i = 0; i < 5; i++) P.push([cc[0] + 0.06 * gauss(r0), cc[1] + 0.06 * gauss(r0)]); });
    for (var i = 0; i < 6; i++) P.push([0.25 + 0.06 * i, 0.4 - 0.02 * i + 0.01 * gauss(r0)]);
    var svgWrap = div('', container);
    var act = buttons(container, ['Single linkage', 'Complete linkage', 'Average linkage'], function (q) { link = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw1-h-c', label: 'Cut height (fraction of the tallest merge)', min: 0.05, max: 1, step: 0.01, value: cut, unit: '', onChange: function (x) { cut = x; draw(); } });
    var out = readout(container);
    act(link);
    function cluster() { var n = P.length, G = P.map(function (p, i) { return { m: [i], id: i, h: 0 }; }), merges = [], nid = n;
      function dist(a, b) { var ds = []; a.m.forEach(function (i) { b.m.forEach(function (j) { ds.push(Math.sqrt(d2(P[i], P[j]))); }); }); return link === 0 ? Math.min.apply(null, ds) : link === 1 ? Math.max.apply(null, ds) : ds.reduce(function (x, y) { return x + y; }, 0) / ds.length; }
      while (G.length > 1) { var bi = 0, bj = 1, bd = Infinity; for (var i = 0; i < G.length; i++) for (var j = i + 1; j < G.length; j++) { var d = dist(G[i], G[j]); if (d < bd) { bd = d; bi = i; bj = j; } } var g = { m: G[bi].m.concat(G[bj].m), id: nid++, h: bd, a: G[bi], b: G[bj] }; merges.push(g); G.splice(bj, 1); G.splice(bi, 1, g); }
      return G[0]; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Points and the dendrogram from hierarchical clustering'), svg = A.svg, fs = A.fs, W = A.W, T = cluster(), hmax = T.h, hc = cut * hmax;
      var narrow = W < 560, sw = narrow ? W : Math.min(270, W * 0.4), F = sqFrame(sw, narrow ? 0 : 270, 10);
      var groups = []; (function g(nd) { if (nd.h <= hc || !nd.a) groups.push(nd.m); else { g(nd.a); g(nd.b); } })(T);
      var col = {}; groups.forEach(function (m, k) { m.forEach(function (i) { col[i] = m.length > 1 ? PAL[k % 8] : c.muted; }); });
      if (!narrow) { el('rect', { x: F.x0, y: F.y0, width: F.s, height: F.s, fill: 'none', stroke: c.border }, svg); P.forEach(function (p, i) { el('circle', { cx: F.X(p[0]), cy: F.Y(p[1]), r: 4.5, fill: col[i] }, svg); }); }
      var dx0 = narrow ? 30 : sw + 40, dx1 = W - 10, dy0 = 14, dy1 = 250, order = []; (function o(nd) { if (!nd.a) order.push(nd.m[0]); else { o(nd.a); o(nd.b); } })(T);
      var step = (dx1 - dx0) / (order.length - 1), Yh = function (h) { return dy1 - (dy1 - dy0) * h / hmax; };
      function pos(nd) { if (!nd.a) return dx0 + order.indexOf(nd.m[0]) * step; return (pos(nd.a) + pos(nd.b)) / 2; }
      (function dr(nd) { if (!nd.a) { el('circle', { cx: pos(nd), cy: dy1, r: 3.5, fill: col[nd.m[0]] }, svg); return; } var xa = pos(nd.a), xb = pos(nd.b), y = Yh(nd.h), ya = Yh(nd.a.h), yb = Yh(nd.b.h), cc = nd.h <= hc ? col[nd.m[0]] : c.ink2;
        el('path', { d: 'M' + xa + ',' + ya + 'V' + y + 'H' + xb + 'V' + yb, fill: 'none', stroke: cc, 'stroke-width': 1.6 }, svg); dr(nd.a); dr(nd.b); })(T);
      el('line', { x1: dx0 - 10, x2: dx1, y1: Yh(hc), y2: Yh(hc), stroke: RED, 'stroke-dasharray': '5 3', 'stroke-width': 1.5 }, svg);
      var big = groups.filter(function (m) { return m.length > 1; }).length;
      out.innerHTML = '<strong>Hierarchical clustering</strong> needs no k in advance. Start with every point on its own, then repeatedly merge the two closest groups. The <strong>dendrogram</strong> records each merge at the height of the distance between the groups; cutting it with a horizontal line (red) gives a clustering, here <strong>' + groups.length + ' groups</strong> (' + big + ' with more than one point). The answer depends on how group distance is defined. ' + ['<strong>Single linkage</strong> uses the closest pair of points, so it follows chains, like the line of points across the middle, and can join distinct blobs through them.', '<strong>Complete linkage</strong> uses the farthest pair, favouring compact groups of similar diameter and breaking up chains.', '<strong>Average linkage</strong> uses the mean distance between all pairs, a compromise between the two.'][link] +
        NOTE + 'Synthetic data: four small blobs and a chain of six points; grey points are on their own.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lw1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Unsupervised learning works with…', options: ['Data without labels', 'Only labelled data', 'Only images', 'Rewards'], answer: 0, explanation: 'It looks for structure.' },
      { question: 'The k-means update step moves each centre to…', options: ['The mean of its points', 'The farthest point', 'A random point', 'The origin'], answer: 0, explanation: 'Hence “means”.' },
      { question: 'Each k-means iteration…', options: ['Never increases the total squared distance', 'Always finds the global best', 'Adds a cluster', 'Removes outliers'], answer: 0, explanation: 'So it converges, possibly to a local optimum.' },
      { question: 'k-means++ improves…', options: ['The starting centres', 'The final number of clusters', 'The distance measure', 'Speed per iteration'], answer: 0, explanation: 'Spread-out starts.' },
      { question: 'The within-cluster sum of squares as k increases…', options: ['Always falls', 'Always rises', 'Peaks at the true k', 'Stays constant'], answer: 0, explanation: 'Look for an elbow instead.' },
      { question: 'A silhouette near 1 means a point is…', options: ['Well inside its cluster', 'Between clusters', 'Misassigned', 'An outlier'], answer: 0, explanation: 'Close to its own, far from others.' },
      { question: 'k-means struggles with clusters that are…', options: ['Long and thin', 'Round and equal', 'Well separated', 'Large'], answer: 0, explanation: 'It assumes round clusters.' },
      { question: 'EM for a Gaussian mixture assigns points…', options: ['Soft probabilities of membership', 'Exactly one cluster', 'Random labels', 'Distances only'], answer: 0, explanation: 'The E step.' },
      { question: 'Single linkage measures group distance by…', options: ['The closest pair of points', 'The farthest pair', 'The centres', 'Group size'], answer: 0, explanation: 'Prone to chaining.' },
      { question: 'Cutting a dendrogram lower gives…', options: ['More clusters', 'Fewer clusters', 'The same clusters', 'One cluster'], answer: 0, explanation: 'Fewer merges are kept.' }
    ]);
  };
})();
