/* ==========================================================================
   RNLearn — Learning Without a Teacher | Markov Decision Processes, Part 6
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
  var SER_PART = 6;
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
    { name: 'Chains', color: '#b45309' },
    { name: 'Dynamic programming', color: '#2563eb' },
    { name: 'Uncertain worlds', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1906', icon: '⛓️', era: 0, sec: 3, title: 'Markov chains', text: 'Andrey Markov studies sequences in which the next state depends only on the present one.' },
    { year: '1953', icon: '♟️', era: 1, sec: 4, title: 'Stochastic games', text: 'Lloyd Shapley analyses games whose state moves at random, with values found by iteration.' },
    { year: '1957', icon: '📘', era: 1, sec: 6, title: 'Bellman', text: 'Richard Bellman publishes Dynamic Programming and his paper on Markovian decision processes.' },
    { year: '1960', icon: '🔁', era: 1, sec: 8, title: 'Policy iteration', text: 'Ronald Howard’s book introduces policy iteration for Markov decision processes.' },
    { year: '1994', icon: '📗', era: 1, sec: 8, title: 'The standard text', text: 'Martin Puterman’s book gathers the theory of Markov decision processes.' },
    { year: '1998', icon: '🌫️', era: 2, sec: 8, title: 'Hidden states', text: 'Leslie Kaelbling, Michael Littman and Anthony Cassandra survey planning when the state cannot be seen.' }
  ];
  FIG['fig-lw6-timeline'] = function (figEl) {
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
     Figure: a recycling robot (policy evaluation)
     ----------------------------------------------------------------------- */
  FIG['fig-lw6-robot'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var pH = 0, pL = 2, g = 0.9, al = 0.8, be = 0.6, RS = 2, RW = 1, RR = -3;
    var svgWrap = div('', container);
    var aH = buttons(container, ['High: search', 'High: wait'], function (q) { pH = q; aH(q); draw(); });
    var aL = buttons(container, ['Low: search', 'Low: wait', 'Low: recharge'], function (q) { pL = q; aL(q); draw(); });
    var out = readout(container);
    aH(pH); aL(pL);
    function trans(s, a) { /* returns [[p, next, r]] ; s 0 high 1 low ; a 0 search 1 wait 2 recharge */
      if (a === 1) return [[1, s, RW]];
      if (a === 2) return [[1, 0, 0]];
      if (s === 0) return [[al, 0, RS], [1 - al, 1, RS]];
      return [[be, 1, RS], [1 - be, 0, RR]]; }
    function evalP(ph, pl) { var T = [trans(0, ph), trans(1, pl)], A = [[1, 0], [0, 1]], b = [0, 0];
      for (var s = 0; s < 2; s++) T[s].forEach(function (q) { A[s][q[1]] -= g * q[0]; b[s] += q[0] * q[2]; });
      var det = A[0][0] * A[1][1] - A[0][1] * A[1][0]; return [(b[0] * A[1][1] - A[0][1] * b[1]) / det, (A[0][0] * b[1] - b[0] * A[1][0]) / det]; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'A two-state robot with actions and transition probabilities'), svg = A.svg, fs = A.fs, W = A.W, V = evalP(pH, pL);
      var best = null, bv = -Infinity; for (var h = 0; h < 2; h++) for (var l = 0; l < 3; l++) { var v = evalP(h, l); if (v[0] + v[1] > bv) { bv = v[0] + v[1]; best = [h, l, v]; } }
      var xH = W * 0.28, xL = W * 0.72, y = 120, R = 46;
      [[xH, 'battery high', V[0]], [xL, 'battery low', V[1]]].forEach(function (q) { el('circle', { cx: q[0], cy: y, r: R, fill: c.raised, stroke: c.ink2, 'stroke-width': 1.5 }, svg); txt(svg, q[0], y - 6, q[1], { size: fs(10), fill: c.ink, weight: 700, anchor: 'middle' }); txt(svg, q[0], y + 14, 'V = ' + num(q[2], 2), { size: fs(11), fill: BLUE, weight: 700, anchor: 'middle' }); });
      var labH = ['search', 'wait'][pH], labL = ['search', 'wait', 'recharge'][pL];
      if (pH === 0) { arrow(svg, xH + R * 0.7, y - R * 0.7, xL - R * 0.7, y - R * 0.7, AMBER, 2); txt(svg, W / 2, y - R * 0.7 - 8, 'search: ' + Math.round((1 - al) * 100) + ' % runs low, +' + RS, { size: fs(9), fill: AMBER, anchor: 'middle' }); txt(svg, xH, y - R - 22, 'search: ' + Math.round(al * 100) + ' % stays high, +' + RS, { size: fs(9), fill: AMBER, anchor: 'middle' }); }
      else txt(svg, xH, y - R - 22, 'wait: stays high, +' + RW, { size: fs(9), fill: AMBER, anchor: 'middle' });
      if (pL === 0) { arrow(svg, xL - R * 0.7, y + R * 0.7, xH + R * 0.7, y + R * 0.7, RED, 2); txt(svg, W / 2, y + R * 0.7 + 16, 'search: ' + Math.round((1 - be) * 100) + ' % battery dies, rescued: ' + RR, { size: fs(9), fill: RED, anchor: 'middle' }); txt(svg, xL, y + R + 30, 'search: ' + Math.round(be * 100) + ' % stays low, +' + RS, { size: fs(9), fill: RED, anchor: 'middle' }); }
      else if (pL === 1) txt(svg, xL, y + R + 30, 'wait: stays low, +' + RW, { size: fs(9), fill: RED, anchor: 'middle' });
      else { arrow(svg, xL - R * 0.7, y + R * 0.7, xH + R * 0.7, y + R * 0.7, GREEN, 2); txt(svg, W / 2, y + R * 0.7 + 16, 'recharge: back to high, 0', { size: fs(9), fill: GREEN, anchor: 'middle' }); }
      out.innerHTML = 'A recycling robot is either well charged or low. In each state it chooses an action: <strong>search</strong> for cans (reward ' + RS + ', but it drains the battery), <strong>wait</strong> for someone to bring one (reward ' + RW + '), or, when low, <strong>recharge</strong>. If it searches on a low battery it may run flat and need rescuing (reward ' + RR + '). A rule giving the action in each state is a <strong>policy</strong>. With future rewards discounted by γ = ' + g + ' per step, this policy (' + labH + ' when high, ' + labL + ' when low) is worth <strong>' + num(V[0], 2) + '</strong> starting high and ' + num(V[1], 2) + ' starting low: these are its <strong>values</strong>, found by solving two linear equations, one per state. The best of the six policies is to ' + ['search', 'wait'][best[0]] + ' when high and ' + ['search', 'wait', 'recharge'][best[1]] + ' when low.' +
        NOTE + 'Example in the style of Sutton and Barto’s recycling robot, with invented numbers.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: discounting along a corridor
     ----------------------------------------------------------------------- */
  FIG['fig-lw6-disc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var g = 0.8, n = 13, start = 4;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw6-d-g', label: 'Discount factor γ', min: 0.5, max: 0.99, step: 0.01, value: g, unit: '', onChange: function (x) { g = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 200, 'A corridor with a small reward nearby and a large one far away'), svg = A.svg, fs = A.fs, W = A.W, cw = (W - 20) / n, x0 = 10, y = 90;
      var V = []; for (var i = 0; i < n; i++) { var dl = i, dr = n - 1 - i; V.push(i === 0 ? 1 : i === n - 1 ? 10 : Math.max(Math.pow(g, dl - 1) * 1, Math.pow(g, dr - 1) * 10)); }
      var vm = 10;
      for (i = 0; i < n; i++) { var X = x0 + i * cw, term = i === 0 || i === n - 1;
        el('rect', { x: X + 1, y: y, width: cw - 2, height: 40, rx: 4, fill: term ? (i === 0 ? AMBER : GREEN) : BLUE, 'fill-opacity': term ? 0.7 : 0.1 + 0.6 * V[i] / vm, stroke: i === start ? c.ink : c.border, 'stroke-width': i === start ? 2.5 : 1 }, svg);
        txt(svg, X + cw / 2, y + 25, term ? (i === 0 ? '+1' : '+10') : num(V[i], 1), { size: fs(term ? 12 : 9), fill: c.ink, weight: term ? 700 : 400, anchor: 'middle' });
        if (!term) { var left = Math.pow(g, i - 1) * 1 >= Math.pow(g, n - 2 - i) * 10; txt(svg, X + cw / 2, y + 62, left ? '←' : '→', { size: fs(16), fill: left ? AMBER : GREEN, weight: 700, anchor: 'middle' }); } }
      txt(svg, x0 + (start + 0.5) * cw, y - 12, '🤖 start', { size: fs(10), fill: c.ink, anchor: 'middle' });
      var wts = []; for (var k = 0; k < 12; k++) wts.push(Math.pow(g, k));
      txt(svg, x0, 30, 'weight of a reward k steps ahead: ' + wts.slice(0, 6).map(function (w) { return num(w, 2); }).join(', ') + ' …   effective horizon ≈ 1/(1 − γ) = ' + num(1 / (1 - g), 1) + ' steps', { size: fs(9), fill: c.muted, anchor: 'start' });
      var goLeft = Math.pow(g, start - 1) >= Math.pow(g, n - 2 - start) * 10;
      out.innerHTML = 'Rewards that come later are worth less: a reward k steps ahead is multiplied by γ<sup>k</sup>, the <strong>discount factor</strong> raised to the k-th power. This keeps total reward finite over an endless future and expresses impatience or the risk that the future never comes. In this corridor a reward of 1 lies ' + start + ' steps to the left of the robot and a reward of 10 lies ' + (n - 1 - start) + ' steps to the right. Each cell shows its value, the discounted reward reachable from it, and the arrow shows the better direction. With γ = ' + g + ', the robot goes <strong>' + (goLeft ? 'left, for the small quick reward' : 'right, for the large distant reward') + '</strong>. Discounting sets how far ahead an agent effectively plans.' +
        NOTE + 'Deterministic moves; the value counts the reward on arrival.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* gridworld */
  var GW = { C: 6, R: 4, walls: { '2,1': 1, '2,2': 1 }, term: { '5,0': 1, '5,1': -1 }, start: [0, 3] };
  function gwStep(x, y, a) { var d = [[0, -1], [1, 0], [0, 1], [-1, 0]][a], nx = x + d[0], ny = y + d[1]; if (nx < 0 || ny < 0 || nx >= GW.C || ny >= GW.R || GW.walls[nx + ',' + ny]) return [x, y]; return [nx, ny]; }
  function gwOutcomes(x, y, a, slip) { return [[1 - slip, gwStep(x, y, a)], [slip / 2, gwStep(x, y, (a + 1) % 4)], [slip / 2, gwStep(x, y, (a + 3) % 4)]]; }
  function gwSweep(V, g, slip, step) { var NV = V.map(function (r) { return r.slice(); }), pol = V.map(function (r) { return r.map(function () { return -1; }); }), delta = 0;
    for (var y = 0; y < GW.R; y++) for (var x = 0; x < GW.C; x++) { var k = x + ',' + y; if (GW.walls[k]) continue; if (GW.term[k] !== undefined) { NV[y][x] = GW.term[k]; continue; }
      var best = -Infinity, ba = 0; for (var a = 0; a < 4; a++) { var q = 0; gwOutcomes(x, y, a, slip).forEach(function (o) { q += o[0] * (step + g * V[o[1][1]][o[1][0]]); }); if (q > best + 1e-12) { best = q; ba = a; } }
      NV[y][x] = best; pol[y][x] = ba; delta = Math.max(delta, Math.abs(best - V[y][x])); }
    return { V: NV, pol: pol, delta: delta }; }
  function gwZero() { var V = []; for (var y = 0; y < GW.R; y++) { V.push([]); for (var x = 0; x < GW.C; x++) V[y].push(0); } return V; }

  /* -----------------------------------------------------------------------
     Figure: value iteration in a gridworld
     ----------------------------------------------------------------------- */
  FIG['fig-lw6-vi'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var g = 0.95, slip = 0.2, step = -0.02, V, pol, it, delta;
    function reset() { V = gwZero(); pol = null; it = 0; delta = 0; }
    function sweep(n) { for (var k = 0; k < n; k++) { var r = gwSweep(V, g, slip, step); V = r.V; pol = r.pol; delta = r.delta; it++; } }
    reset();
    var svgWrap = div('', container);
    buttons(container, ['1 sweep', '10 sweeps', 'Solve', 'Start again'], function (q) { if (q === 3) reset(); else sweep([1, 10, 200][q]); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw6-v-s', label: 'Chance of slipping sideways', min: 0, max: 0.6, step: 0.05, value: slip, unit: '', onChange: function (x) { slip = x; var n = it; reset(); sweep(n); draw(); } });
    FIG.slider(ctr, { id: 'lw6-v-c', label: 'Reward per step', min: -0.5, max: 0, step: 0.01, value: step, unit: '', onChange: function (x) { step = x; var n = it; reset(); sweep(n); draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Gridworld values and policy arrows'), svg = A.svg, fs = A.fs, W = A.W, cs = Math.min(70, (W - 20) / GW.C, 230 / GW.R), x0 = (W - cs * GW.C) / 2, y0 = 10;
      for (var y = 0; y < GW.R; y++) for (var x = 0; x < GW.C; x++) { var k = x + ',' + y, X = x0 + x * cs, Y = y0 + y * cs, v = V[y][x];
        if (GW.walls[k]) { el('rect', { x: X, y: Y, width: cs, height: cs, fill: c.ink2, 'fill-opacity': 0.7 }, svg); continue; }
        var term = GW.term[k];
        el('rect', { x: X + 1, y: Y + 1, width: cs - 2, height: cs - 2, rx: 4, fill: term !== undefined ? (term > 0 ? GREEN : RED) : (v >= 0 ? GREEN : RED), 'fill-opacity': term !== undefined ? 0.75 : Math.min(0.6, Math.abs(v) * 0.6), stroke: c.border }, svg);
        txt(svg, X + cs / 2, Y + cs - 8, term !== undefined ? (term > 0 ? '+1' : '−1') : (it ? num(v, 2) : ''), { size: fs(term !== undefined ? 13 : 9), fill: c.ink, weight: term !== undefined ? 700 : 400, anchor: 'middle' });
        if (pol && pol[y][x] >= 0) { var d = [[0, -1], [1, 0], [0, 1], [-1, 0]][pol[y][x]], cx = X + cs / 2, cy = Y + cs / 2 - 6, L = cs * 0.22; arrow(svg, cx - d[0] * L, cy - d[1] * L, cx + d[0] * L, cy + d[1] * L, c.ink, 2); }
        if (x === GW.start[0] && y === GW.start[1]) txt(svg, X + 10, Y + 14, '🤖', { size: fs(10), anchor: 'middle' }); }
      out.innerHTML = '<strong>Value iteration</strong> applies Bellman’s idea: the value of a square is the best, over actions, of the immediate reward plus the discounted value of where you may end up. Starting from all zeros, each sweep updates every square from its neighbours, so values spread outwards from the +1 exit. ' + (it ? 'After ' + it + ' sweep' + (it === 1 ? '' : 's') + ', the largest change in the last sweep was ' + num(delta, 4) + (delta < 1e-4 ? ': converged.' : '.') : 'Press a button to sweep.') + ' Moves go the intended way with probability ' + Math.round((1 - slip) * 100) + ' % and slip sideways otherwise. With a risk of slipping, the policy (arrows) ' + (slip >= 0.2 ? 'takes the long way round, keeping clear of the −1 square.' : 'can afford the short route past the −1 square.') + ' A large cost per step makes the robot hurry, even into risk.' +
        NOTE + 'Discount factor γ = 0.95; grey squares are walls; the robot starts at bottom left.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: value iteration vs policy iteration convergence
     ----------------------------------------------------------------------- */
  FIG['fig-lw6-conv'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var g = 0.95;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw6-c-g', label: 'Discount factor γ', min: 0.5, max: 0.99, step: 0.01, value: g, unit: '', onChange: function (x) { g = x; draw(); } });
    var out = readout(container);
    function solve() { var V = gwZero(); for (var k = 0; k < 3000; k++) { var r = gwSweep(V, g, 0.2, -0.02); V = r.V; if (r.delta < 1e-12) break; } return V; }
    function err(V, Vs) { var e = 0; for (var y = 0; y < GW.R; y++) for (var x = 0; x < GW.C; x++) e = Math.max(e, Math.abs(V[y][x] - Vs[y][x])); return e; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Error against iteration for value and policy iteration'), svg = A.svg, fs = A.fs, W = A.W, Vs = solve(), K = 60;
      var V = gwZero(), ev = [err(V, Vs)]; for (var k = 0; k < K; k++) { V = gwSweep(V, g, 0.2, -0.02).V; ev.push(err(V, Vs)); }
      /* policy iteration: start with always-up policy; evaluate exactly by many sweeps under fixed policy */
      var pol = gwZero().map(function (r) { return r.map(function () { return 0; }); }), ep = [], Vp = gwZero(), npi = 0;
      for (var round = 0; round < 12; round++) { for (var e2 = 0; e2 < 3000; e2++) { var NV = Vp.map(function (r) { return r.slice(); }), dd = 0; for (var y = 0; y < GW.R; y++) for (var x = 0; x < GW.C; x++) { var kk = x + ',' + y; if (GW.walls[kk]) continue; if (GW.term[kk] !== undefined) { NV[y][x] = GW.term[kk]; continue; } var q = 0; gwOutcomes(x, y, pol[y][x], 0.2).forEach(function (o) { q += o[0] * (-0.02 + g * Vp[o[1][1]][o[1][0]]); }); NV[y][x] = q; dd = Math.max(dd, Math.abs(q - Vp[y][x])); } Vp = NV; if (dd < 1e-12) break; }
        ep.push(err(Vp, Vs)); var r2 = gwSweep(Vp, g, 0.2, -0.02), changed = false; for (y = 0; y < GW.R; y++) for (x = 0; x < GW.C; x++) if (r2.pol[y][x] >= 0 && r2.pol[y][x] !== pol[y][x]) { pol[y][x] = r2.pol[y][x]; changed = true; } npi = round + 1; if (!changed) break; }
      var lo = -12, o = wide({ L: 50, R: W - 14, T: 14, B: 185, x0: 0, x1: K, y0: lo, y1: 1, xl: 'iteration', yl: 'error (log scale)', xt: niceTicks(0, K, 6), yt: [[0, '1'], [-4, '10⁻⁴'], [-8, '10⁻⁸'], [-12, '10⁻¹²']] }, W), ax = plotAxes(svg, c, fs, o);
      function ly(v) { return Math.max(lo, Math.log10(Math.max(v, 1e-14))); }
      polyline(svg, ev.map(function (v, k2) { return [ax.X(k2), ax.Y(ly(v))]; }), { stroke: BLUE, 'stroke-width': 2.4, fill: 'none' });
      polyline(svg, ep.map(function (v, k2) { return [ax.X(k2 + 1), ax.Y(ly(v))]; }), { stroke: RED, 'stroke-width': 2.4, fill: 'none' }); ep.forEach(function (v, k2) { el('circle', { cx: ax.X(k2 + 1), cy: ax.Y(ly(v)), r: 4, fill: RED }, svg); });
      vleg(svg, [[BLUE, 'value iteration (one sweep each)'], [RED, 'policy iteration (one round each)']], o.R - 240, o.T + 8, fs, c.ink2);
      var need = 0; while (need < K && ev[need] > 1e-6) need++;
      out.innerHTML = '<strong>Value iteration</strong> shrinks the error by roughly a factor γ per sweep, so with γ = ' + g + ' it needs ' + (need < K ? '<strong>' + need + ' sweeps</strong>' : 'more than ' + K + ' sweeps') + ' to get within a millionth. <strong>Policy iteration</strong> alternates between evaluating the current policy exactly and switching each state to its best action; here it found the optimal policy in <strong>' + npi + ' rounds</strong>, though each round costs more. Both rest on the <strong>Bellman equation</strong>, and both need a full model of the world, every transition probability and reward. The next part drops that requirement.' +
        NOTE + 'The gridworld of Figure 5 with a 20 % slip and −0.02 per step; error is the largest difference from the true optimal values.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lw6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The Markov property says the future depends on…', options: ['The present state only', 'The whole past', 'Nothing', 'The reward only'], answer: 0, explanation: 'The state summarises the past.' },
      { question: 'An MDP adds to a Markov chain…', options: ['Actions and rewards', 'More states', 'Labels', 'Time travel'], answer: 0, explanation: 'Choices with consequences.' },
      { question: 'A policy is…', options: ['A rule choosing an action in each state', 'A reward', 'A transition', 'A discount'], answer: 0, explanation: 'What to do where.' },
      { question: 'With γ = 0.9, a reward 2 steps ahead counts…', options: ['0.81 of its value', '0.9', '0.18', '1'], answer: 0, explanation: '0.9².' },
      { question: 'The effective horizon with γ = 0.99 is about…', options: ['100 steps', '10 steps', '1 step', '1000 steps'], answer: 0, explanation: '1/(1 − γ).' },
      { question: 'The Bellman equation relates a state’s value to…', options: ['Rewards and values of next states', 'Its neighbours’ labels', 'The start state only', 'Random numbers'], answer: 0, explanation: 'Recursive structure.' },
      { question: 'Value iteration converges because each sweep…', options: ['Shrinks errors by a factor γ', 'Doubles values', 'Changes the policy randomly', 'Uses more data'], answer: 0, explanation: 'A contraction.' },
      { question: 'Policy iteration alternates…', options: ['Evaluation and improvement', 'Exploration and exploitation', 'Training and testing', 'Encoding and decoding'], answer: 0, explanation: 'Howard, 1960.' },
      { question: 'Slippery moves make the best policy…', options: ['Keep away from hazards', 'Rush past hazards', 'Stand still', 'Ignore rewards'], answer: 0, explanation: 'Risk changes plans.' },
      { question: 'Dynamic programming for MDPs requires…', options: ['A model of transitions and rewards', 'No knowledge', 'Labels', 'A neural network'], answer: 0, explanation: 'Part 7 removes this.' }
    ]);
  };
})();
