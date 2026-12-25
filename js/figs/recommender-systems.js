/* ==========================================================================
   RNLearn — Learning Without a Teacher | Recommender Systems, Part 4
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
  var SER_PART = 4;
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
    { name: 'Neighbourhoods', color: '#2563eb' },
    { name: 'Latent factors', color: '#b45309' },
    { name: 'Deep and at scale', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1992', icon: '📬', era: 0, sec: 3, title: 'Tapestry', text: 'Researchers at Xerox PARC coin “collaborative filtering” for a system that filters email using other people’s reactions.' },
    { year: '1994', icon: '📰', era: 0, sec: 4, title: 'GroupLens', text: 'Paul Resnick and colleagues predict news ratings from the ratings of like-minded readers.' },
    { year: '1997', icon: '🎬', era: 0, sec: 4, title: 'MovieLens', text: 'The GroupLens group launches MovieLens, whose rating data become a standard test set.' },
    { year: '2003', icon: '🛒', era: 0, sec: 4, title: 'Item-to-item', text: 'Amazon describes recommending items similar to those a customer already bought.' },
    { year: '2006', icon: '🏆', era: 1, sec: 5, title: 'Netflix Prize', text: 'Netflix offers a million dollars for a 10 % improvement on its rating predictions.' },
    { year: '2009', icon: '🧩', era: 1, sec: 5, title: 'Prize won', text: 'A team blending many models, with matrix factorisation at the core, wins the Netflix Prize.' },
    { year: '2016', icon: '📺', era: 2, sec: 8, title: 'Deep recommenders', text: 'YouTube describes deep neural networks that pick candidate videos from millions.' }
  ];
  FIG['fig-lw4-timeline'] = function (figEl) {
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

  /* synthetic ratings from two hidden tastes */
  var FILMS = ['Star Drift', 'Moon Base', 'Robot Dawn', 'Laugh Lane', 'Silly Street', 'Tea for Two', 'Rain in May', 'Last Waltz'];
  var USERS = ['Ana', 'Ben', 'Chen', 'Dita', 'Eli', 'Femi', 'Gus', 'Hana', 'Ivo', 'Jo'];
  function makeRatings() { var r = rng(21), U = [], V = [], R = [];
    for (var u = 0; u < USERS.length; u++) U.push([gauss(r), gauss(r)]);
    var genre = [[1.2, -0.3], [1.0, 0], [1.1, -0.5], [-0.4, 1.2], [-0.2, 1.0], [0.1, 0.8], [-1.0, -0.7], [-0.9, -0.9]];
    for (var i = 0; i < FILMS.length; i++) V.push(genre[i]);
    for (u = 0; u < U.length; u++) { var row = []; for (i = 0; i < V.length; i++) { var x = 3 + 1.1 * (U[u][0] * V[i][0] + U[u][1] * V[i][1]) + 0.3 * gauss(r); row.push(Math.max(1, Math.min(5, Math.round(x)))); } R.push(row); }
    var M = R.map(function (row, u2) { return row.map(function (v, i2) { return ((u2 * 7 + i2 * 3) % 5 === 0) ? null : v; }); });
    return { R: R, M: M }; }

  /* -----------------------------------------------------------------------
     Figure: user-based collaborative filtering
     ----------------------------------------------------------------------- */
  FIG['fig-lw4-cf'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var me = 0, K = 3, D = makeRatings(), M = D.M, R = D.R;
    var svgWrap = div('', container);
    var act = buttons(container, USERS.slice(0, 5), function (q) { me = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw4-c-k', label: 'Neighbours used', min: 1, max: 9, step: 1, value: K, unit: '', onChange: function (x) { K = x; draw(); } });
    var out = readout(container);
    act(me);
    function mean(row) { var s = 0, n = 0; row.forEach(function (v) { if (v != null) { s += v; n++; } }); return n ? s / n : 3; }
    function sim(a, b) { var ma = mean(a), mb = mean(b), s = 0, sa = 0, sb = 0, n = 0; for (var i = 0; i < a.length; i++) if (a[i] != null && b[i] != null) { s += (a[i] - ma) * (b[i] - mb); sa += (a[i] - ma) * (a[i] - ma); sb += (b[i] - mb) * (b[i] - mb); n++; } return n < 2 || !sa || !sb ? 0 : s / Math.sqrt(sa * sb); }
    function draw() {
      var c = C(), n = USERS.length, m = FILMS.length, W0 = svgWrap.clientWidth || container.clientWidth || 600, narrow = W0 < 560, H = 30 + n * 24 + (narrow ? 70 : 10), A = newSVG(svgWrap, container, H, 'Rating table with predicted ratings'), svg = A.svg, fs = A.fs, W = A.W;
      var sims = M.map(function (row, u) { return u === me ? -2 : sim(M[me], row); }), order = sims.map(function (s, u) { return [s, u]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, K).map(function (q) { return q[1]; });
      var lw = narrow ? 44 : 60, cw = Math.min(64, (W - lw - 70) / m), x0 = lw, y0 = narrow ? 80 : 30, err = 0, ne = 0;
      FILMS.forEach(function (f, i) { if (narrow) txt(svg, x0 + (i + 0.5) * cw, y0 - 6, (i + 1) + '', { size: fs(9), fill: c.muted, anchor: 'middle' }); else txt(svg, x0 + (i + 0.5) * cw, y0 - 8, f, { size: fs(8), fill: c.muted, anchor: 'middle' }); });
      if (narrow) txt(svg, 4, 14, FILMS.map(function (f, i) { return (i + 1) + ' ' + f; }).slice(0, 4).join(' · '), { size: fs(8), fill: c.muted, anchor: 'start' }), txt(svg, 4, 30, FILMS.map(function (f, i) { return (i + 1) + ' ' + f; }).slice(4).join(' · '), { size: fs(8), fill: c.muted, anchor: 'start' });
      txt(svg, x0 + m * cw + 34, y0 - 8, 'similarity', { size: fs(8), fill: c.muted, anchor: 'middle' });
      var mm = mean(M[me]);
      for (var u = 0; u < n; u++) { var y = y0 + u * 24, isN = order.indexOf(u) >= 0;
        txt(svg, x0 - 6, y + 16, USERS[u], { size: fs(10), fill: u === me ? c.ink : (isN ? GREEN : c.ink2), weight: u === me || isN ? 700 : 400, anchor: 'end' });
        for (var i = 0; i < m; i++) { var v = M[u][i], X = x0 + i * cw, pred = null;
          if (u === me && v == null) { var s = 0, w = 0; order.forEach(function (o) { if (M[o][i] != null) { s += sims[o] * (M[o][i] - mean(M[o])); w += Math.abs(sims[o]); } }); pred = Math.max(1, Math.min(5, mm + (w ? s / w : 0))); err += Math.abs(pred - R[u][i]); ne++; }
          el('rect', { x: X + 1, y: y + 1, width: cw - 2, height: 22, rx: 3, fill: v != null ? BLUE : (pred != null ? AMBER : c.surface), 'fill-opacity': v != null ? 0.12 + 0.16 * v : (pred != null ? 0.35 : 1), stroke: u === me ? c.ink : (isN ? GREEN : c.border), 'stroke-width': u === me || isN ? 1.5 : 0.5 }, svg);
          txt(svg, X + cw / 2, y + 16, v != null ? v : (pred != null ? num(pred, 1) : '?'), { size: fs(10), fill: pred != null ? c.ink : (v != null ? c.ink : c.faint), weight: pred != null ? 700 : 400, anchor: 'middle' }); }
        if (u !== me) txt(svg, x0 + m * cw + 34, y + 16, (sims[u] >= 0 ? '+' : '−') + num(Math.abs(sims[u]), 2), { size: fs(9), fill: isN ? GREEN : c.muted, anchor: 'middle' }); }
      out.innerHTML = '<strong>Collaborative filtering</strong> predicts what you will think of a film from people whose past ratings resemble yours. For ' + USERS[me] + ', the similarity (a correlation of ratings on films both have seen) picks the ' + K + ' most like-minded user' + (K === 1 ? '' : 's') + ' (green). Each missing rating (amber) is ' + USERS[me] + '’s average plus the neighbours’ weighted opinion of how much better or worse than <em>their</em> average the film is. Against the hidden true ratings, the predictions are off by <strong>' + num(err / (ne || 1), 2) + ' stars</strong> on average. Nothing about the films themselves is used: only the pattern of who liked what.' +
        NOTE + 'Synthetic ratings for invented films, generated from two hidden tastes (space adventure versus comedy) plus noise.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* matrix factorisation by SGD */
  function mfData() { var r = rng(55), nu = 200, ni = 60, k = 3, U = [], V = [], obs = []; for (var u = 0; u < nu; u++) { var a = []; for (var j = 0; j < k; j++) a.push(gauss(r)); U.push(a); } for (var i = 0; i < ni; i++) { var b = []; for (j = 0; j < k; j++) b.push(gauss(r) * 0.8); V.push(b); }
    for (u = 0; u < nu; u++) for (i = 0; i < ni; i++) if (r() < 0.3) { var x = 3.3; for (j = 0; j < k; j++) x += U[u][j] * V[i][j]; obs.push([u, i, x + 0.35 * gauss(r), r() < 0.8]); } return { nu: nu, ni: ni, obs: obs, trueV: V }; }
  function mfFit(D, k, lam, epochs, seed) { var r = rng(seed || 3), P = [], Q = [], mu = 0, tr = D.obs.filter(function (o) { return o[3]; }); tr.forEach(function (o) { mu += o[2] / tr.length; });
    for (var u = 0; u < D.nu; u++) { var a = []; for (var j = 0; j < k; j++) a.push(0.1 * gauss(r)); P.push(a); } for (var i = 0; i < D.ni; i++) { var b = []; for (j = 0; j < k; j++) b.push(0.1 * gauss(r)); Q.push(b); }
    var lr = 0.02; for (var e = 0; e < epochs; e++) tr.forEach(function (o) { var p = P[o[0]], q = Q[o[1]], pr = mu; for (var j2 = 0; j2 < k; j2++) pr += p[j2] * q[j2]; var er = o[2] - pr; for (j2 = 0; j2 < k; j2++) { var pj = p[j2]; p[j2] += lr * (er * q[j2] - lam * pj); q[j2] += lr * (er * pj - lam * q[j2]); } });
    function rmse(set) { var s = 0; set.forEach(function (o) { var pr = mu; for (var j2 = 0; j2 < k; j2++) pr += P[o[0]][j2] * Q[o[1]][j2]; s += (o[2] - pr) * (o[2] - pr); }); return Math.sqrt(s / set.length); }
    return { P: P, Q: Q, mu: mu, train: rmse(tr), test: rmse(D.obs.filter(function (o) { return !o[3]; })) }; }

  /* -----------------------------------------------------------------------
     Figure: matrix factorisation
     ----------------------------------------------------------------------- */
  FIG['fig-lw4-mf'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lam = 0.05, D = mfData(), cache = {};
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw4-m-l', label: 'Regularisation λ', min: 0, max: 0.3, step: 0.01, value: lam, unit: '', onChange: function (x) { lam = x; draw(); } });
    var out = readout(container);
    function get(k) { var key = k + '_' + lam; if (!cache[key]) cache[key] = mfFit(D, k, lam, 80); return cache[key]; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Training and test error against number of latent factors'), svg = A.svg, fs = A.fs, W = A.W, ks = [1, 2, 3, 4, 6, 8, 12], res = ks.map(get);
      var ym = Math.max(1.2, Math.max.apply(null, res.map(function (q) { return q.test; })) * 1.05);
      var o = wide({ L: 50, R: W - 14, T: 14, B: 205, x0: 0, x1: 12.5, y0: 0, y1: ym, xl: 'number of latent factors k', yl: 'error (stars)', xt: [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [6, '6'], [8, '8'], [12, '12']], yt: niceTicks(0, ym, 4) }, W), ax = plotAxes(svg, c, fs, o);
      el('line', { x1: ax.X(0), x2: ax.X(12.5), y1: ax.Y(0.35), y2: ax.Y(0.35), stroke: c.faint, 'stroke-dasharray': '4 3' }, svg); txt(svg, ax.X(12.4), ax.Y(0.35) - 4, 'noise floor', { size: fs(9), fill: c.muted, anchor: 'end' });
      [['train', BLUE], ['test', RED]].forEach(function (q) { polyline(svg, ks.map(function (k, j) { return [ax.X(k), ax.Y(res[j][q[0]])]; }), { stroke: q[1], 'stroke-width': 2.2, fill: 'none' }); ks.forEach(function (k, j) { el('circle', { cx: ax.X(k), cy: ax.Y(res[j][q[0]]), r: 3.5, fill: q[1] }, svg); }); });
      vleg(svg, [[BLUE, 'error on ratings used for training'], [RED, 'error on held-out ratings']], o.R - 230, o.T + 8, fs, c.ink2);
      var best = 0; res.forEach(function (q, j) { if (q.test < res[best].test) best = j; });
      out.innerHTML = '<strong>Matrix factorisation</strong> explains each rating as a dot product: every user gets a short list of k numbers (their tastes) and every item k numbers (how much it has of each quality), learned by gradient descent so that the products match the known ratings. The hidden tastes are found without anyone naming them. Here 200 synthetic users rated 30 % of 60 items, from three hidden factors. Training error keeps falling as k grows, but error on held-out ratings is lowest at <strong>k = ' + ks[best] + '</strong> (' + num(res[best].test, 2) + ' stars). With λ = ' + lam + (lam < 0.02 ? ', little regularisation lets large k fit the noise: the gap between the curves is overfitting.' : ', regularisation shrinks the factors and keeps extra ones from fitting noise.') +
        NOTE + 'Synthetic ratings; 80 % used for training, 20 % held out; 80 passes of stochastic gradient descent.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: cold start
     ----------------------------------------------------------------------- */
  FIG['fig-lw4-cold'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var nr = 3, D = mfData(), F = null;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw4-c-n', label: 'Ratings from the new user', min: 0, max: 30, step: 1, value: nr, unit: '', onChange: function (x) { nr = x; draw(); } });
    var out = readout(container);
    function curve() { if (!F) F = mfFit(D, 3, 0.05, 80); var r = rng(77), res = []; for (var n = 0; n <= 30; n++) res.push(0);
      var pop = []; for (var i = 0; i < D.ni; i++) { var s = 0, cnt = 0; D.obs.forEach(function (o) { if (o[1] === i && o[3]) { s += o[2]; cnt++; } }); pop.push(cnt ? s / cnt : F.mu); }
      var popErr = 0;
      for (var t = 0; t < 40; t++) { var u = []; for (var j = 0; j < 3; j++) u.push(gauss(r)); var truth = D.trueV.map(function (v) { var x = 3.3; for (var j2 = 0; j2 < 3; j2++) x += u[j2] * v[j2]; return x; }), perm = truth.map(function (_, i2) { return i2; }); for (i = perm.length - 1; i > 0; i--) { var q = Math.floor(r() * (i + 1)), tmp = perm[i]; perm[i] = perm[q]; perm[q] = tmp; }
        var test = perm.slice(30); var pe = 0; test.forEach(function (i2) { pe += (pop[i2] - truth[i2]) * (pop[i2] - truth[i2]); }); popErr += Math.sqrt(pe / test.length) / 40;
        for (n = 0; n <= 30; n++) { var seen = perm.slice(0, n), A2 = [[0.3, 0, 0], [0, 0.3, 0], [0, 0, 0.3]], b = [0, 0, 0]; seen.forEach(function (i2) { var q2 = F.Q[i2], y = truth[i2] + 0.35 * gauss(r) - F.mu; for (var a = 0; a < 3; a++) { b[a] += q2[a] * y; for (var c2 = 0; c2 < 3; c2++) A2[a][c2] += q2[a] * q2[c2]; } });
          var x = solve3(A2, b), e = 0; test.forEach(function (i2) { var pr = F.mu; for (var a = 0; a < 3; a++) pr += x[a] * F.Q[i2][a]; e += (pr - truth[i2]) * (pr - truth[i2]); }); res[n] += Math.sqrt(e / test.length) / 40; } }
      return { res: res, pop: popErr }; }
    function solve3(A, b) { var M = A.map(function (row, i) { return row.concat([b[i]]); }); for (var i = 0; i < 3; i++) { var p = i; for (var j = i + 1; j < 3; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; var t = M[i]; M[i] = M[p]; M[p] = t; for (j = 0; j < 3; j++) if (j !== i) { var f = M[j][i] / M[i][i]; for (var k = i; k < 4; k++) M[j][k] -= f * M[i][k]; } } return [M[0][3] / M[0][0], M[1][3] / M[1][1], M[2][3] / M[2][2]]; }
    var CV = null;
    function draw() {
      if (!CV) CV = curve();
      var c = C(), A = newSVG(svgWrap, container, 230, 'Prediction error for a new user against number of ratings given'), svg = A.svg, fs = A.fs, W = A.W, ym = Math.max.apply(null, CV.res.concat([CV.pop])) * 1.1;
      var o = wide({ L: 50, R: W - 14, T: 14, B: 185, x0: 0, x1: 30, y0: 0, y1: ym, xl: 'ratings the new user has given', yl: 'error (stars)', xt: niceTicks(0, 30, 6), yt: niceTicks(0, ym, 4) }, W), ax = plotAxes(svg, c, fs, o);
      el('line', { x1: ax.X(0), x2: ax.X(30), y1: ax.Y(CV.pop), y2: ax.Y(CV.pop), stroke: AMBER, 'stroke-dasharray': '5 4', 'stroke-width': 2 }, svg); txt(svg, ax.X(30), ax.Y(CV.pop) - 5, 'recommend what is popular', { size: fs(9), fill: AMBER, anchor: 'end' });
      polyline(svg, CV.res.map(function (v, n) { return [ax.X(n), ax.Y(v)]; }), { stroke: BLUE, 'stroke-width': 2.4, fill: 'none' });
      el('circle', { cx: ax.X(nr), cy: ax.Y(CV.res[nr]), r: 6, fill: RED }, svg);
      out.innerHTML = 'A newcomer has rated nothing, so collaborative filtering has nothing to go on: the <strong>cold-start problem</strong>. After ' + nr + ' rating' + (nr === 1 ? '' : 's') + ', fitting the new user’s taste vector against the learned item factors gives predictions off by <strong>' + num(CV.res[nr], 2) + ' stars</strong>, against ' + num(CV.pop, 2) + ' for simply recommending each item’s average rating. ' + (CV.res[nr] > CV.pop ? 'With so few ratings, the personal guess is worse than the crowd’s: sites therefore start newcomers with popular items or ask them to rate a few on sign-up.' : 'A handful of ratings already beats the crowd, and the error keeps falling as the system learns more.') + ' New items face the same problem; descriptions of their content can fill the gap.' +
        NOTE + 'Synthetic users from the same three-factor model; averages over 40 simulated newcomers.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: popularity feedback loop
     ----------------------------------------------------------------------- */
  FIG['fig-lw4-loop'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var expl = 0.1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw4-l-e', label: 'Share of recommendations chosen at random', min: 0, max: 0.8, step: 0.05, value: expl, unit: '', onChange: function (x) { expl = x; draw(); } });
    var out = readout(container);
    function sim(e, sd) { var r = rng(sd), n = 100, q = [], cnt = []; for (var i = 0; i < n; i++) { q.push(r()); cnt.push(1); }
      for (var t = 0; t < 20000; t++) { var i2; if (r() < e) i2 = Math.floor(r() * n); else { var wts = cnt.map(function (x) { return Math.pow(x, 1.2); }), tot = 0; wts.forEach(function (x) { tot += x; }); var z = r() * tot; i2 = 0; while (z > wts[i2] && i2 < n - 1) { z -= wts[i2]; i2++; } } if (r() < q[i2]) cnt[i2]++; }
      var s = cnt.slice().sort(function (a, b) { return b - a; }), tot2 = s.reduce(function (a, b) { return a + b; }, 0), top = s.slice(0, 10).reduce(function (a, b) { return a + b; }, 0) / tot2;
      var best = q.map(function (v, i3) { return [v, i3]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 10).map(function (x) { return x[1]; }), rank = cnt.map(function (v, i3) { return [v, i3]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 10).map(function (x) { return x[1]; }), hit = best.filter(function (b) { return rank.indexOf(b) >= 0; }).length;
      return { s: s, top: top, hit: hit, q: q, cnt: cnt }; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Likes per item ranked, after a popularity feedback loop'), svg = A.svg, fs = A.fs, W = A.W, S = sim(expl, 1), ym = S.s[0] * 1.05, avTop = S.top / 5, avHit = S.hit / 5;
      for (var sd = 2; sd <= 5; sd++) { var S2 = sim(expl, sd); avTop += S2.top / 5; avHit += S2.hit / 5; }
      var o = wide({ L: 50, R: W - 14, T: 14, B: 185, x0: 0, x1: 100, y0: 0, y1: ym, xl: 'items ranked by likes', yl: 'likes', xt: [[1, '1'], [25, '25'], [50, '50'], [75, '75'], [100, '100']], yt: niceTicks(0, ym, 4) }, W), ax = plotAxes(svg, c, fs, o), bw = (ax.X(100) - ax.X(0)) / 100;
      var ordr = S.cnt.map(function (v, i) { return [v, i]; }).sort(function (a, b) { return b[0] - a[0]; });
      ordr.forEach(function (p, k) { el('rect', { x: ax.X(k) + 0.5, y: ax.Y(p[0]), width: Math.max(1, bw - 1), height: ax.Y(0) - ax.Y(p[0]), fill: 'hsl(' + Math.round(10 + 120 * S.q[p[1]]) + ',65%,48%)' }, svg); });
      out.innerHTML = 'Recommenders learn from what people click, and people click what they are shown. In this simulation 100 items of varying true appeal (colour: red low, green high) start equal. Each round the system shows one item, mostly favouring items already liked (a little more than in proportion to their likes), and the user likes it with probability equal to its appeal. With ' + Math.round(expl * 100) + ' % of recommendations random, the top 10 items collect <strong>' + Math.round(avTop * 100) + ' %</strong> of all likes, and on average only <strong>' + num(avHit, 1) + ' of the 10</strong> most appealing items make the top 10. ' + (expl < 0.3 ? 'Early luck is amplified: a rich-get-richer loop concentrates attention on whichever items got ahead first.' : 'Exploration lets good items be discovered, at the cost of showing more weak ones; this is the explore–exploit trade-off of Part 5.') +
        NOTE + 'Toy model: 20 000 rounds; bars show one run, numbers average five runs.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lw4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Collaborative filtering predicts from…', options: ['Other users’ ratings', 'Film plots', 'Prices', 'Release dates'], answer: 0, explanation: 'The pattern of who liked what.' },
      { question: 'User-based CF finds…', options: ['Users with similar ratings', 'Items with similar titles', 'The most popular item', 'Random users'], answer: 0, explanation: 'Like-minded neighbours.' },
      { question: 'Item-to-item recommendation suggests…', options: ['Items similar to those you liked', 'Items nobody bought', 'Only new items', 'The cheapest items'], answer: 0, explanation: 'Amazon, 2003.' },
      { question: 'Matrix factorisation gives each user and item…', options: ['A short vector of latent factors', 'A label', 'A cluster', 'A price'], answer: 0, explanation: 'Ratings ≈ dot products.' },
      { question: 'As the number of factors grows, held-out error…', options: ['Falls then rises', 'Always falls', 'Always rises', 'Stays constant'], answer: 0, explanation: 'Overfitting.' },
      { question: 'Regularisation…', options: ['Shrinks factors to curb overfitting', 'Adds more data', 'Removes users', 'Sorts items'], answer: 0, explanation: 'Penalises large values.' },
      { question: 'The cold-start problem concerns…', options: ['New users and items', 'Slow servers', 'Winter sales', 'Old ratings'], answer: 0, explanation: 'No history yet.' },
      { question: 'The Netflix Prize asked for an improvement of…', options: ['10 %', '1 %', '50 %', '100 %'], answer: 0, explanation: 'Won in 2009.' },
      { question: 'A popularity feedback loop tends to…', options: ['Concentrate attention on early winners', 'Spread attention evenly', 'Favour the best items always', 'Have no effect'], answer: 0, explanation: 'Rich get richer.' },
      { question: 'Showing some random recommendations helps…', options: ['Discover good unseen items', 'Reduce variety', 'Hide new items', 'Nothing'], answer: 0, explanation: 'Exploration.' }
    ]);
  };
})();
