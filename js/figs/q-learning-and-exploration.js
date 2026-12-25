/* ==========================================================================
   RNLearn — Learning Without a Teacher | Q-Learning and Exploration, Part 7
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
  var SER_PART = 7;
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
    { name: 'Early learning machines', color: '#b45309' },
    { name: 'Temporal differences', color: '#2563eb' },
    { name: 'Deep reinforcement learning', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1959', icon: '🏁', era: 0, sec: 3, title: 'Samuel’s checkers', text: 'Arthur Samuel’s program improves at checkers by adjusting its evaluation towards later positions.' },
    { year: '1988', icon: '⏱️', era: 1, sec: 3, title: 'TD learning', text: 'Richard Sutton formalises learning to predict from temporal differences.' },
    { year: '1989', icon: '🧮', era: 1, sec: 4, title: 'Q-learning', text: 'Christopher Watkins introduces Q-learning in his doctoral thesis.' },
    { year: '1994', icon: '🧭', era: 1, sec: 5, title: 'SARSA', text: 'Gavin Rummery and Mahesan Niranjan describe the on-policy method later named SARSA.' },
    { year: '1995', icon: '🎲', era: 1, sec: 8, title: 'TD-Gammon', text: 'Gerald Tesauro’s network, trained by self-play, plays backgammon close to the best humans.' },
    { year: '2015', icon: '🕹️', era: 2, sec: 8, title: 'Deep Q-networks', text: 'DeepMind’s network learns dozens of Atari games from pixels and scores.' },
    { year: '2016', icon: '⚫', era: 2, sec: 8, title: 'AlphaGo', text: 'AlphaGo defeats Lee Sedol at Go, combining learning with tree search.' }
  ];
  FIG['fig-lw7-timeline'] = function (figEl) {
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

  function argmaxR(a, r) { var m = -Infinity, idx = []; for (var i = 0; i < a.length; i++) { if (a[i] > m + 1e-12) { m = a[i]; idx = [i]; } else if (Math.abs(a[i] - m) <= 1e-12) idx.push(i); } return idx[Math.floor(r() * idx.length)]; }

  /* -----------------------------------------------------------------------
     Figure: TD versus Monte Carlo on a random walk
     ----------------------------------------------------------------------- */
  FIG['fig-lw7-td'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var alpha = 0.1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw7-t-a', label: 'Learning rate α', min: 0.01, max: 0.3, step: 0.01, value: alpha, unit: '', onChange: function (x) { alpha = x; draw(); } });
    var out = readout(container);
    var TRUE = [1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6], EP = 100, RUNS = 100;
    function run(kind) { var err = new Array(EP + 1).fill(0), last = null;
      for (var rr = 0; rr < RUNS; rr++) { var r = rng(40 + rr), V = [0.5, 0.5, 0.5, 0.5, 0.5]; err[0] += rms(V) / RUNS;
        for (var e = 1; e <= EP; e++) { var s = 2, traj = [], z = 0; for (;;) { traj.push(s); var ns = s + (r() < 0.5 ? -1 : 1); if (ns < 0) { z = 0; break; } if (ns > 4) { z = 1; break; } if (kind === 'td') V[s] += alpha * (V[ns] - V[s]); s = ns; }
          if (kind === 'td') V[traj[traj.length - 1]] += alpha * (z - V[traj[traj.length - 1]]); else traj.forEach(function (q) { V[q] += alpha * (z - V[q]); });
          err[e] += rms(V) / RUNS; }
        if (rr === 0) last = V.slice(); }
      return { err: err, V: last }; }
    function rms(V) { var s = 0; V.forEach(function (v, i) { s += (v - TRUE[i]) * (v - TRUE[i]); }); return Math.sqrt(s / 5); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Error of TD and Monte Carlo value estimates over episodes'), svg = A.svg, fs = A.fs, W = A.W, td = run('td'), mc = run('mc'), ym = 0.25;
      var o = wide({ L: 50, R: W - 14, T: 64, B: 205, x0: 0, x1: EP, y0: 0, y1: ym, xl: 'episodes', yl: 'RMS error', xt: niceTicks(0, EP, 5), yt: niceTicks(0, ym, 5) }, W), ax = plotAxes(svg, c, fs, o);
      [[td.err, BLUE], [mc.err, RED]].forEach(function (q) { polyline(svg, q[0].map(function (v, e) { return [ax.X(e), ax.Y(Math.min(ym, v))]; }), { stroke: q[1], 'stroke-width': 2.4, fill: 'none' }); });
      vleg(svg, [[BLUE, 'TD(0): update from the next state'], [RED, 'Monte Carlo: update from the final outcome']], o.R - 270, o.T + 6, fs, c.ink2);
      var bw = Math.min(46, (W - 120) / 7), bx = (W - 7 * bw) / 2; ['0', 'A', 'B', 'C', 'D', 'E', '1'].forEach(function (l, i) { var term = i === 0 || i === 6; el('rect', { x: bx + i * bw + 2, y: 8, width: bw - 4, height: 30, rx: 15, fill: term ? (i ? GREEN : c.faint) : c.raised, stroke: c.border }, svg); txt(svg, bx + (i + 0.5) * bw, 28, l, { size: fs(10), fill: c.ink, weight: 700, anchor: 'middle' }); if (!term) txt(svg, bx + (i + 0.5) * bw, 52, num(td.V[i - 1], 2), { size: fs(9), fill: BLUE, anchor: 'middle' }); });
      out.innerHTML = 'A token starts at C and steps left or right at random until it falls off an end; falling off the right pays 1. The true values of A to E, the chance of ending on the right, are 1/6, 2/6 … 5/6. <strong>Monte Carlo</strong> learning waits until the episode ends and nudges each visited state towards the final outcome. <strong>Temporal-difference</strong> learning updates a state straight away towards the current estimate of the next state: it learns a guess from a guess. With α = ' + alpha + ', after ' + EP + ' episodes the errors are <strong>' + num(td.err[EP], 3) + '</strong> for TD and <strong>' + num(mc.err[EP], 3) + '</strong> for Monte Carlo. TD usually learns faster here, and it can learn during an episode, which matters when episodes are long or never end. The blue numbers are TD’s estimates after one run.' +
        NOTE + 'The five-state random walk of Sutton and Barto; errors averaged over ' + RUNS + ' runs, estimates starting at 0.5.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* maze for Q-learning */
  var MZ = ['S....#....', '.##..#.##.', '.#.....#..', '.#.###.#.#', '...#...#.G'];
  function mzOK(x, y) { return y >= 0 && y < MZ.length && x >= 0 && x < MZ[0].length && MZ[y][x] !== '#'; }
  var DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];

  /* -----------------------------------------------------------------------
     Figure: Q-learning in a maze
     ----------------------------------------------------------------------- */
  FIG['fig-lw7-maze'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var alpha = 0.5, eps = 0.1, g = 0.95, Q, ep, r, steps, lastPath;
    var Wd = MZ[0].length, Hd = MZ.length;
    function reset() { Q = []; for (var y = 0; y < Hd; y++) { Q.push([]); for (var x = 0; x < Wd; x++) Q[y].push([0, 0, 0, 0]); } ep = 0; r = rng(5); steps = []; lastPath = []; }
    function episode() { var x = 0, y = 0, n = 0, path = [[0, 0]]; while (n < 5000) { var a = r() < eps ? Math.floor(r() * 4) : argmaxR(Q[y][x], r), nx = x + DIRS[a][0], ny = y + DIRS[a][1]; if (!mzOK(nx, ny)) { nx = x; ny = y; } var goal = MZ[ny][nx] === 'G', rew = goal ? 1 : 0, target = rew + (goal ? 0 : g * Math.max.apply(null, Q[ny][nx])); Q[y][x][a] += alpha * (target - Q[y][x][a]); x = nx; y = ny; n++; path.push([x, y]); if (goal) break; } ep++; steps.push(n); lastPath = path; }
    reset();
    var svgWrap = div('', container);
    buttons(container, ['1 episode', '10 episodes', '100 episodes', 'Start again'], function (q) { if (q === 3) reset(); else for (var k = 0; k < [1, 10, 100][q]; k++) episode(); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw7-m-a', label: 'Learning rate α', min: 0.05, max: 1, step: 0.05, value: alpha, unit: '', onChange: function (x) { alpha = x; } });
    FIG.slider(ctr, { id: 'lw7-m-e', label: 'Exploration ε', min: 0, max: 0.5, step: 0.05, value: eps, unit: '', onChange: function (x) { eps = x; } });
    var out = readout(container);
    function draw() {
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 600) < 560, H = narrow ? 330 : 220, A = newSVG(svgWrap, container, H, 'Maze with learned values and the agent’s latest route'), svg = A.svg, fs = A.fs, W = A.W;
      var mw = narrow ? W - 20 : W * 0.55, cs = Math.min(mw / Wd, 200 / Hd), x0 = 10, y0 = 10, vm = 1e-9, x, y;
      for (y = 0; y < Hd; y++) for (x = 0; x < Wd; x++) if (MZ[y][x] !== '#') vm = Math.max(vm, Math.max.apply(null, Q[y][x]));
      for (y = 0; y < Hd; y++) for (x = 0; x < Wd; x++) { var X = x0 + x * cs, Y = y0 + y * cs, ch = MZ[y][x];
        if (ch === '#') { el('rect', { x: X, y: Y, width: cs, height: cs, fill: c.ink2, 'fill-opacity': 0.75 }, svg); continue; }
        var v = Math.max.apply(null, Q[y][x]); el('rect', { x: X + 0.5, y: Y + 0.5, width: cs - 1, height: cs - 1, fill: ch === 'G' ? GREEN : BLUE, 'fill-opacity': ch === 'G' ? 0.8 : 0.05 + 0.6 * v / vm, stroke: c.border }, svg);
        if (ch === 'G') txt(svg, X + cs / 2, Y + cs / 2 + 4, '🏁', { size: fs(11), anchor: 'middle' });
        else if (v > 0) { var a = argmaxR(Q[y][x], function () { return 0; }), cx = X + cs / 2, cy = Y + cs / 2, L = cs * 0.25; arrow(svg, cx - DIRS[a][0] * L, cy - DIRS[a][1] * L, cx + DIRS[a][0] * L, cy + DIRS[a][1] * L, c.ink, 1.5); } }
      if (lastPath.length > 1) polyline(svg, lastPath.map(function (p) { return [x0 + (p[0] + 0.5) * cs, y0 + (p[1] + 0.5) * cs]; }), { stroke: AMBER, 'stroke-width': 2, fill: 'none', 'stroke-opacity': 0.8 });
      txt(svg, x0 + cs / 2, y0 + cs / 2 + 4, '🤖', { size: fs(10), anchor: 'middle' });
      var px0 = narrow ? 50 : W * 0.6 + 30, py0 = narrow ? y0 + Hd * cs + 30 : 20, pw = (narrow ? W - 14 : W - 14) - px0, ph = narrow ? H - py0 - 30 : 150, sm = Math.max(30, Math.max.apply(null, steps.concat([30])));
      el('line', { x1: px0, x2: px0 + pw, y1: py0 + ph, y2: py0 + ph, stroke: c.border }, svg); el('line', { x1: px0, x2: px0, y1: py0, y2: py0 + ph, stroke: c.border }, svg);
      txt(svg, px0 + pw / 2, py0 + ph + 16, 'episode (' + ep + ' so far)', { size: fs(9), fill: c.muted, anchor: 'middle' }); txt(svg, px0 - 6, py0 + 8, sm, { size: fs(8), fill: c.muted, anchor: 'end' }); txt(svg, px0 - 6, py0 + ph, '0', { size: fs(8), fill: c.muted, anchor: 'end' }); txt(svg, px0 + 4, py0 - 4, 'steps to reach the flag', { size: fs(9), fill: c.muted, anchor: 'start' });
      if (steps.length) polyline(svg, steps.map(function (s, i) { return [px0 + pw * (steps.length === 1 ? 0.5 : i / (steps.length - 1)), py0 + ph - ph * Math.min(s, sm) / sm]; }), { stroke: PURPLE, 'stroke-width': 1.8, fill: 'none' });
      out.innerHTML = '<strong>Q-learning</strong> learns, for every square and every move, a value Q: how good it is to make that move there. After each step it nudges Q towards the reward received plus the discounted best Q of the square it landed in. It needs no map of the maze: only experience. At first the agent wanders (orange route) until it stumbles on the flag; then value seeps backwards, one step per visit, and the routes shorten. ' + (ep ? 'Episode ' + ep + ' took <strong>' + steps[steps.length - 1] + ' steps</strong>; the shortest possible is 19.' : 'Press a button to run episodes.') + ' Arrows show the best move learned so far; shading shows the value. The agent explores with probability ε, so even a good route is occasionally wasted on a random move.' +
        NOTE + 'Reward 1 at the flag, 0 elsewhere; γ = 0.95; slider changes apply to later episodes.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: cliff walking, Q-learning vs SARSA
     ----------------------------------------------------------------------- */
  FIG['fig-lw7-cliff'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var eps = 0.1, cache = {};
    var CW = 12, CH = 4;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw7-c-e', label: 'Exploration ε', min: 0, max: 0.3, step: 0.01, value: eps, unit: '', onChange: function (x) { eps = x; draw(); } });
    var out = readout(container);
    function stepC(x, y, a) { var nx = Math.max(0, Math.min(CW - 1, x + DIRS[a][0])), ny = Math.max(0, Math.min(CH - 1, y + DIRS[a][1])); if (ny === CH - 1 && nx > 0 && nx < CW - 1) return [0, CH - 1, -100, false]; return [nx, ny, -1, ny === CH - 1 && nx === CW - 1]; }
    function learn(kind) { var key = kind + eps; if (cache[key]) return cache[key]; var EPN = 500, RUNS = 20, rew = new Array(EPN).fill(0), Qk = null;
      for (var rr = 0; rr < RUNS; rr++) { var r = rng(90 + rr), Q = []; for (var i = 0; i < CW * CH; i++) Q.push([0, 0, 0, 0]);
        function pick(s) { return r() < eps ? Math.floor(r() * 4) : argmaxR(Q[s], r); }
        for (var e = 0; e < EPN; e++) { var x = 0, y = CH - 1, s = y * CW + x, a = pick(s), tot = 0, n = 0;
          while (n++ < 1000) { var o = stepC(x, y, a), ns = o[1] * CW + o[0], na = pick(ns), tgt = o[3] ? o[2] : o[2] + (kind === 'q' ? Math.max.apply(null, Q[ns]) : Q[ns][na]); Q[s][a] += 0.5 * (tgt - Q[s][a]); tot += o[2]; x = o[0]; y = o[1]; s = ns; a = na; if (o[3]) break; }
          rew[e] += Math.max(-150, tot) / RUNS; }
        if (rr === 0) Qk = Q; }
      cache[key] = { rew: rew, Q: Qk }; return cache[key]; }
    function path(Q) { var x = 0, y = CH - 1, P = [[x, y]], n = 0; while (n++ < 60) { var a = argmaxR(Q[y * CW + x], function () { return 0; }), o = stepC(x, y, a); x = o[0]; y = o[1]; P.push([x, y]); if (o[3] || o[2] === -100) break; } return P; }
    function draw() {
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 600) < 560, H = narrow ? 360 : 240, A = newSVG(svgWrap, container, H, 'Cliff world with routes learned by Q-learning and SARSA, and reward per episode'), svg = A.svg, fs = A.fs, W = A.W, LQ = learn('q'), LS = learn('s');
      var gw = narrow ? W - 20 : W * 0.48, cs = gw / CW, x0 = 10, y0 = 20;
      for (var y = 0; y < CH; y++) for (var x = 0; x < CW; x++) { var cliff = y === CH - 1 && x > 0 && x < CW - 1; el('rect', { x: x0 + x * cs, y: y0 + y * cs, width: cs, height: cs, fill: cliff ? RED : c.surface, 'fill-opacity': cliff ? 0.55 : 1, stroke: c.border }, svg); }
      txt(svg, x0 + cs * CW / 2, y0 + cs * (CH - 0.4), 'the cliff: −100, back to start', { size: fs(9), fill: '#fff', weight: 700, anchor: 'middle' });
      txt(svg, x0 + cs / 2, y0 + cs * (CH - 0.35), 'S', { size: fs(11), fill: c.ink, weight: 700, anchor: 'middle' }); txt(svg, x0 + cs * (CW - 0.5), y0 + cs * (CH - 0.35), 'G', { size: fs(11), fill: c.ink, weight: 700, anchor: 'middle' });
      [[LQ, BLUE, 0.35], [LS, GREEN, 0.65]].forEach(function (q) { polyline(svg, path(q[0].Q).map(function (p) { return [x0 + (p[0] + q[2]) * cs, y0 + (p[1] + q[2]) * cs]; }), { stroke: q[1], 'stroke-width': 3, fill: 'none' }); });
      var px0 = narrow ? 56 : W * 0.55 + 40, py0 = narrow ? y0 + CH * cs + 40 : 20, pw = W - 14 - px0, ph = narrow ? H - py0 - 34 : 170;
      var o = { L: px0, R: px0 + pw, T: py0, B: py0 + ph, x0: 0, x1: 500, y0: -100, y1: 0, xl: 'episode', yl: 'reward per episode', xt: [[0, '0'], [250, '250'], [500, '500']], yt: [[-100, '−100'], [-50, '−50'], [0, '0']] }, ax = plotAxes(svg, c, fs, o);
      [[LQ, BLUE], [LS, GREEN]].forEach(function (q) { var pts = []; for (var e = 0; e < 500; e += 5) { var m = 0; for (var k = e; k < e + 5; k++) m += q[0].rew[k] / 5; pts.push([ax.X(e + 2.5), ax.Y(Math.max(-100, m))]); } polyline(svg, pts, { stroke: q[1], 'stroke-width': 2, fill: 'none' }); });
      vleg(svg, [[BLUE, 'Q-learning'], [GREEN, 'SARSA']], px0 + 10, py0 + ph - 40, fs, c.ink2);
      var mQ = 0, mS = 0; for (var e2 = 400; e2 < 500; e2++) { mQ += LQ.rew[e2] / 100; mS += LS.rew[e2] / 100; }
      out.innerHTML = 'Walking from S to G costs 1 per step; stepping off the cliff costs 100. Both learners explore with probability ε = ' + eps + '. <strong>Q-learning</strong> learns the value of acting <em>best</em> from the next square, whatever it will actually do, so it finds the shortest path along the cliff edge (blue), the right answer if exploration were switched off. <strong>SARSA</strong> learns the value of what it actually does next, random moves included, so it learns that the edge is dangerous for an exploring agent and takes the safer route (green). While exploring, SARSA earns more: an average of <strong>' + num(mS, 1) + '</strong> per episode over the last 100 episodes against <strong>' + num(mQ, 1) + '</strong> for Q-learning. ' + (eps === 0 ? 'With ε = 0 neither explores, and both settle on the edge path once they find it.' : 'Learning “off-policy” or “on-policy” is a real design choice.') +
        NOTE + 'Cliff walking from Sutton and Barto; α = 0.5, no discount; rewards averaged over 20 runs.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: exploration in a long chain
     ----------------------------------------------------------------------- */
  FIG['fig-lw7-chain'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var L = 8, cache = {};
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw7-ch-l', label: 'Length of the chain', min: 3, max: 16, step: 1, value: L, unit: '', onChange: function (x) { L = x; draw(); } });
    var out = readout(container);
    function trial(kind, len, seed) { var r = rng(seed), Q = []; for (var i = 0; i < len; i++) Q.push(kind === 'opt' ? [10, 10] : [0, 0]);
      for (var e = 0; e < 100; e++) { var s = 0; for (var t = 0; t < len + 10; t++) { var a = kind === 'eps' && r() < 0.1 ? (r() < 0.5 ? 0 : 1) : argmaxR(Q[s], r), ns, rw;
          if (a === 1) { ns = s + 1; rw = ns === len ? 10 : 0; } else { ns = 0; rw = 0.05; }
          var done = ns === len, tgt = rw + (done ? 0 : 0.95 * Math.max.apply(null, Q[ns])); Q[s][a] += 0.2 * (tgt - Q[s][a]); if (done) return e + 1; s = ns; } }
      return null; }
    function stats(kind, len) { var key = kind + len; if (cache[key]) return cache[key]; var found = 0, eps = []; for (var k = 0; k < 40; k++) { var e = trial(kind, len, 700 + k); if (e) { found++; eps.push(e); } } cache[key] = found / 40; return cache[key]; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Chance of finding a distant reward against chain length'), svg = A.svg, fs = A.fs, W = A.W, Ls = []; for (var l = 3; l <= 16; l++) Ls.push(l);
      var bw = Math.min(34, (W - 40) / (L + 2)), bx = 20; for (var i = 0; i <= L; i++) { el('circle', { cx: bx + i * bw + bw / 2, cy: 24, r: Math.min(11, bw / 2 - 2), fill: i === L ? GREEN : c.raised, stroke: c.border }, svg); }
      txt(svg, bx + bw / 2, 48, 'start', { size: fs(8), fill: c.muted, anchor: 'middle' }); txt(svg, bx + L * bw + bw / 2, 48, '+10', { size: fs(9), fill: GREEN, weight: 700, anchor: 'middle' });
      var o = wide({ L: 50, R: W - 14, T: 70, B: 210, x0: 3, x1: 16, y0: 0, y1: 1, xl: 'chain length', yl: 'runs finding the +10', xt: niceTicks(3, 16, 6), yt: [[0, '0'], [0.5, '50 %'], [1, '100 %']] }, W), ax = plotAxes(svg, c, fs, o);
      [['eps', RED, 'ε-greedy (ε = 0.1), values start at 0'], ['opt', GREEN, 'greedy, optimistic values start at 10']].forEach(function (q) { polyline(svg, Ls.map(function (l2) { return [ax.X(l2), ax.Y(stats(q[0], l2))]; }), { stroke: q[1], 'stroke-width': 2.4, fill: 'none' }); });
      el('line', { x1: ax.X(L), x2: ax.X(L), y1: o.T, y2: o.B, stroke: c.faint, 'stroke-dasharray': '4 3' }, svg);
      vleg(svg, [[RED, 'ε-greedy (ε = 0.1), values start at 0'], [GREEN, 'greedy, optimistic values start at 10']], o.L + 14, o.T + 8, fs, c.ink2);
      out.innerHTML = 'In this chain, moving right earns nothing until the far end pays 10, while moving left returns to the start with a small immediate reward of 0.05. An agent exploring by random moves must string together ' + L + ' rights in a row: with ε-greedy exploration the chance of that shrinks exponentially with length, and within 100 episodes only <strong>' + Math.round(stats('eps', L) * 100) + ' %</strong> of runs find the prize. Starting all values <strong>optimistically</strong> high instead makes every untried action look attractive, so the agent systematically tries them: <strong>' + Math.round(stats('opt', L) * 100) + ' %</strong> of runs succeed. Random dithering is a poor way to explore when rewards are distant; directed exploration, like the optimism of UCB in <a href="learning-by-trial-and-error.html">Part 5</a>, scales far better.' +
        NOTE + '40 runs per length; Q-learning with α = 0.2 and γ = 0.95; each episode lasts the chain length plus 10 steps.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lw7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'TD learning updates an estimate towards…', options: ['Reward plus the next state’s estimate', 'The final outcome only', 'A label', 'Zero'], answer: 0, explanation: 'Learning a guess from a guess.' },
      { question: 'Monte Carlo methods must wait for…', options: ['The end of the episode', 'The next step', 'A teacher', 'Nothing'], answer: 0, explanation: 'They use the full return.' },
      { question: 'Q(s, a) is…', options: ['The value of taking action a in state s', 'A probability', 'A reward', 'A state'], answer: 0, explanation: 'Action value.' },
      { question: 'Q-learning needs…', options: ['Only experience, no model', 'A full model', 'Labels', 'A dataset of images'], answer: 0, explanation: 'Model-free.' },
      { question: 'Q-learning is “off-policy” because it learns…', options: ['The value of acting best, while exploring', 'Only from others', 'Without rewards', 'Only offline'], answer: 0, explanation: 'Its target uses the max.' },
      { question: 'On the cliff, SARSA takes the safe route because…', options: ['It counts its own exploratory slips', 'It is slower', 'It has no rewards', 'It cannot see the cliff'], answer: 0, explanation: 'On-policy values.' },
      { question: 'Optimistic initial values encourage…', options: ['Trying untried actions', 'Staying put', 'Random moves', 'Ignoring rewards'], answer: 0, explanation: 'Disappointment drives exploration.' },
      { question: 'TD-Gammon learned backgammon by…', options: ['Self-play', 'Reading books', 'Human labels', 'Brute force search'], answer: 0, explanation: 'Tesauro, 1995.' },
      { question: 'DQN combined Q-learning with…', options: ['A deep neural network and replay', 'A lookup table only', 'Genetic algorithms', 'Clustering'], answer: 0, explanation: 'Mnih and colleagues, 2015.' },
      { question: 'AlphaGo combined learning with…', options: ['Tree search', 'Only random play', 'Handwritten rules', 'Nothing else'], answer: 0, explanation: 'Monte Carlo tree search.' }
    ]);
  };
})();
