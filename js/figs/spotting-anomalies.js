/* ==========================================================================
   RNLearn — Learning Without a Teacher | Spotting Anomalies, Part 3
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
  var SER_PART = 3;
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
    { name: 'Discordant observations', color: '#b45309' },
    { name: 'Robust statistics', color: '#2563eb' },
    { name: 'Machine learning', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1852', icon: '🔭', era: 0, sec: 4, title: 'Peirce’s criterion', text: 'Benjamin Peirce proposes a rule for rejecting doubtful astronomical observations.' },
    { year: '1950', icon: '🧪', era: 0, sec: 4, title: 'Grubbs’ test', text: 'Frank Grubbs gives a test for a single outlier in normally distributed data.' },
    { year: '1977', icon: '📦', era: 1, sec: 4, title: 'Tukey’s fences', text: 'John Tukey’s Exploratory Data Analysis flags points far beyond the quartiles.' },
    { year: '1980', icon: '📖', era: 1, sec: 3, title: 'A definition', text: 'Douglas Hawkins defines an outlier as an observation that seems to come from a different mechanism.' },
    { year: '1987', icon: '🛡️', era: 1, sec: 8, title: 'Intrusion detection', text: 'Dorothy Denning proposes detecting computer intrusions as departures from normal behaviour.' },
    { year: '2000', icon: '🏘️', era: 2, sec: 5, title: 'Local outlier factor', text: 'Markus Breunig and colleagues compare each point’s density with its neighbours’.' },
    { year: '2008', icon: '🌲', era: 2, sec: 6, title: 'Isolation forest', text: 'Fei Tony Liu, Kai Ming Ting and Zhi-Hua Zhou isolate anomalies with random splits.' }
  ];
  FIG['fig-lw3-timeline'] = function (figEl) {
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
     Figure: z-scores and robust scores
     ----------------------------------------------------------------------- */
  FIG['fig-lw3-z'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var robust = 0, thr = 3, nOut = 3;
    var svgWrap = div('', container);
    var act = buttons(container, ['Mean and standard deviation', 'Median and MAD'], function (q) { robust = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw3-z-t', label: 'Threshold (scores)', min: 1.5, max: 5, step: 0.1, value: thr, unit: '', onChange: function (x) { thr = x; draw(); } });
    FIG.slider(ctr, { id: 'lw3-z-n', label: 'Gross errors added', min: 0, max: 12, step: 1, value: nOut, unit: '', onChange: function (x) { nOut = x; draw(); } });
    var out = readout(container);
    var r = rng(4), base = []; for (var i = 0; i < 60; i++) base.push(20 + 2 * gauss(r)); var bad = []; for (i = 0; i < 12; i++) bad.push(31 + 6 * r());
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 170, 'Measurements on a line with flagged outliers'), svg = A.svg, fs = A.fs, W = A.W, X = base.concat(bad.slice(0, nOut)), n = X.length;
      var mean = X.reduce(function (a, b) { return a + b; }, 0) / n, sd = Math.sqrt(X.reduce(function (a, b) { return a + (b - mean) * (b - mean); }, 0) / (n - 1)), s = X.slice().sort(function (a, b) { return a - b; }), med = s[Math.floor(n / 2)], mad = 1.4826 * X.map(function (x) { return Math.abs(x - med); }).sort(function (a, b) { return a - b; })[Math.floor(n / 2)];
      var ctrv = robust ? med : mean, sc = robust ? mad : sd, o = { L: 30, R: W - 20 }, Xs = function (v) { return o.L + (o.R - o.L) * (v - 10) / 30; };
      el('line', { x1: o.L, x2: o.R, y1: 110, y2: 110, stroke: c.border }, svg); for (var v = 10; v <= 40; v += 5) { el('line', { x1: Xs(v), x2: Xs(v), y1: 110, y2: 115, stroke: c.border }, svg); txt(svg, Xs(v), 130, v, { size: fs(9), fill: c.muted, anchor: 'middle' }); }
      el('rect', { x: Xs(ctrv - thr * sc), y: 40, width: Xs(ctrv + thr * sc) - Xs(ctrv - thr * sc), height: 60, fill: robust ? GREEN : BLUE, 'fill-opacity': 0.08 }, svg);
      [ctrv - thr * sc, ctrv + thr * sc].forEach(function (b) { el('line', { x1: Xs(b), x2: Xs(b), y1: 34, y2: 104, stroke: robust ? GREEN : BLUE, 'stroke-dasharray': '4 3' }, svg); });
      el('line', { x1: Xs(ctrv), x2: Xs(ctrv), y1: 34, y2: 104, stroke: robust ? GREEN : BLUE, 'stroke-width': 2 }, svg); txt(svg, Xs(ctrv), 26, robust ? 'median' : 'mean', { size: fs(9), fill: robust ? GREEN : BLUE, anchor: 'middle' });
      var caught = 0, falseA = 0; X.forEach(function (x, k) { var flag = Math.abs(x - ctrv) > thr * sc, isBad = k >= 60, jit = ((k * 37) % 11) * 4; if (flag && isBad) caught++; if (flag && !isBad) falseA++; el('circle', { cx: Xs(x), cy: 50 + jit, r: 4, fill: flag ? RED : c.ink2, stroke: isBad ? AMBER : 'none', 'stroke-width': 2 }, svg); });
      txt(svg, W / 2, 158, 'measured value', { size: fs(9), fill: c.muted, anchor: 'middle' });
      out.innerHTML = 'The simplest anomaly detector flags values more than a few “standard units” from the centre. With the <strong>mean and standard deviation</strong>, the outliers themselves drag the mean and inflate the standard deviation, so they can hide one another: this is called <strong>masking</strong>. The <strong>median</strong> and the <strong>median absolute deviation (MAD)</strong> barely move when a few values are wild. With ' + nOut + ' gross errors (amber rings) and a threshold of ' + thr + ': centre ' + num(ctrv, 1) + ', spread ' + num(sc, 2) + '; <strong>' + caught + ' of ' + nOut + '</strong> errors caught and ' + falseA + ' normal value' + (falseA === 1 ? '' : 's') + ' wrongly flagged.' +
        NOTE + 'Synthetic data: 60 values around 20, plus gross errors between 31 and 37; red points are flagged. MAD is scaled by 1.4826 to match the standard deviation for normal data.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: distance and density scores
     ----------------------------------------------------------------------- */
  FIG['fig-lw3-lof'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var meth = 1, k = 10, top = 8;
    var r = rng(12), P = [];
    for (var i = 0; i < 120; i++) P.push([0.3 + 0.1 * gauss(r), 0.55 + 0.1 * gauss(r), 0]);
    for (i = 0; i < 60; i++) P.push([0.75 + 0.025 * gauss(r), 0.6 + 0.025 * gauss(r), 0]);
    [[0.75, 0.75], [0.62, 0.52], [0.05, 0.1], [0.9, 0.2], [0.55, 0.9]].forEach(function (q) { P.push([q[0], q[1], 1]); });
    var svgWrap = div('', container);
    var act = buttons(container, ['Distance to k-th neighbour', 'Local outlier factor'], function (q) { meth = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw3-l-k', label: 'Neighbours k', min: 3, max: 30, step: 1, value: k, unit: '', onChange: function (x) { k = x; draw(); } });
    var out = readout(container);
    act(meth);
    function scores() { var n = P.length, D = P.map(function (a) { return P.map(function (b) { return Math.sqrt(d2(a.slice(0, 2), b.slice(0, 2))); }); }), N = D.map(function (row, i2) { return row.map(function (d, j) { return [d, j]; }).filter(function (q) { return q[1] !== i2; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, k); }), kd = N.map(function (nb) { return nb[k - 1][0]; });
      if (!meth) return kd;
      var lrd = N.map(function (nb, i2) { var s = 0; nb.forEach(function (q) { s += Math.max(kd[q[1]], q[0]); }); return 1 / (s / k + 1e-12); });
      return N.map(function (nb, i2) { var s = 0; nb.forEach(function (q) { s += lrd[q[1]]; }); return s / k / lrd[i2]; }); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'Points shaded by anomaly score'), svg = A.svg, fs = A.fs, W = A.W, F = sqFrame(W, 280, 10), S = scores();
      el('rect', { x: F.x0, y: F.y0, width: F.s, height: F.s, fill: 'none', stroke: c.border }, svg);
      var idx = S.map(function (s, i2) { return [s, i2]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, top).map(function (q) { return q[1]; }), mx = Math.max.apply(null, S), mn = Math.min.apply(null, S);
      P.forEach(function (p, i2) { var f = (S[i2] - mn) / (mx - mn || 1), flag = idx.indexOf(i2) >= 0; el('circle', { cx: F.X(p[0]), cy: F.Y(p[1]), r: flag ? 6 : 3.2, fill: flag ? RED : 'rgb(' + Math.round(60 + 180 * f) + ',' + Math.round(110 - 60 * f) + ',' + Math.round(220 - 160 * f) + ')', 'fill-opacity': flag ? 0.9 : 0.6, stroke: p[2] ? AMBER : 'none', 'stroke-width': 2.5 }, svg); });
      var hit = idx.filter(function (i2) { return P[i2][2]; }).length;
      out.innerHTML = (meth ? 'The <strong>local outlier factor</strong> compares each point’s local density with that of its neighbours. A point in a sparse cluster is not unusual if its neighbours are equally sparse; a point near a dense cluster but not in it is. A score near 1 is normal; well above 1 is suspicious.' : 'Scoring each point by the <strong>distance to its k-th nearest neighbour</strong> flags isolated points, but it treats the whole wide cluster on the left as more suspicious than the tight cluster on the right, because its points are naturally farther apart.') + ' The ' + top + ' highest-scoring points (red) include <strong>' + hit + ' of the 5</strong> planted anomalies (amber rings), using k = ' + k + '. Look at the two planted points just outside the tight cluster: they are anomalous only relative to their surroundings.' +
        NOTE + 'Synthetic data: a wide cluster, a tight cluster and five planted anomalies.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: isolation forest
     ----------------------------------------------------------------------- */
  FIG['fig-lw3-iso'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var seed = 1, target = 0;
    var r = rng(33), P = []; for (var i = 0; i < 100; i++) P.push([0.45 + 0.12 * gauss(r), 0.5 + 0.12 * gauss(r)]); P.push([0.9, 0.15]);
    var IDX = [P.length - 1, 0];
    var svgWrap = div('', container);
    var act = buttons(container, ['Isolate the odd point', 'Isolate a normal point', 'Grow a new tree'], function (q) { if (q < 2) { target = q; act(q); } else seed++; draw(); });
    var out = readout(container);
    act(0);
    function isolate(pt, rr) { var lo = [0, 0], hi = [1, 1], pts = P.slice(), cuts = [], depth = 0; while (pts.length > 1 && depth < 40) { var a = rr() < 0.5 ? 0 : 1, mn = Math.min.apply(null, pts.map(function (p) { return p[a]; })), mx = Math.max.apply(null, pts.map(function (p) { return p[a]; })); if (mx - mn < 1e-9) break; var cut = mn + rr() * (mx - mn); cuts.push([a, cut, lo.slice(), hi.slice()]); if (pt[a] < cut) { hi[a] = cut; pts = pts.filter(function (p) { return p[a] < cut; }); } else { lo[a] = cut; pts = pts.filter(function (p) { return p[a] >= cut; }); } depth++; } return { cuts: cuts, depth: depth }; }
    function avgDepth(pt) { var rr = rng(999), s = 0; for (var t = 0; t < 200; t++) s += isolate(pt, rr).depth; return s / 200; }
    var avg = IDX.map(function (i2) { return avgDepth(P[i2]); });
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'Random cuts isolating one point'), svg = A.svg, fs = A.fs, W = A.W, F = sqFrame(W, 280, 10), pt = P[IDX[target]], R = isolate(pt, rng(seed * 13 + target));
      el('rect', { x: F.x0, y: F.y0, width: F.s, height: F.s, fill: 'none', stroke: c.border }, svg);
      R.cuts.forEach(function (q, k) { var a = q[0], v = q[1], lo = q[2], hi = q[3]; if (a === 0) el('line', { x1: F.X(v), x2: F.X(v), y1: F.Y(lo[1]), y2: F.Y(hi[1]), stroke: PURPLE, 'stroke-opacity': 0.35 + 0.65 * (k + 1) / R.cuts.length, 'stroke-width': 1.5 }, svg); else el('line', { x1: F.X(lo[0]), x2: F.X(hi[0]), y1: F.Y(v), y2: F.Y(v), stroke: PURPLE, 'stroke-opacity': 0.35 + 0.65 * (k + 1) / R.cuts.length, 'stroke-width': 1.5 }, svg); });
      P.forEach(function (p, i2) { el('circle', { cx: F.X(p[0]), cy: F.Y(p[1]), r: i2 === IDX[target] ? 6 : 3, fill: i2 === IDX[target] ? RED : c.ink2, 'fill-opacity': 0.8 }, svg); });
      out.innerHTML = 'An <strong>isolation forest</strong> turns the question around: instead of describing normal data, it asks how easy each point is to separate from the rest. Each tree keeps cutting the space at a random position along a random axis, keeping the side that contains the point, until the point is alone. This tree needed <strong>' + R.depth + ' cuts</strong> to isolate the ' + (target ? 'normal' : 'odd') + ' point (purple lines, darker for later cuts). Averaged over 200 random trees, the odd point needs ' + num(avg[0], 1) + ' cuts and the normal point ' + num(avg[1], 1) + '. Anomalies are few and different, so they are isolated quickly; a short average path means a high anomaly score. The method is fast and needs no distances.' +
        NOTE + 'Synthetic data: 100 points in a cloud and one point outside it.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: thresholds and base rates
     ----------------------------------------------------------------------- */
  FIG['fig-lw3-base'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var thr = 2.5, lb = -3;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lw3-b-t', label: 'Alarm threshold', min: 0, max: 5, step: 0.05, value: thr, unit: '', onChange: function (x) { thr = x; draw(); } });
    FIG.slider(ctr, { id: 'lw3-b-r', label: 'Share of events that are anomalies (log₁₀)', min: -5, max: -1, step: 0.1, value: lb, unit: '', onChange: function (x) { lb = x; draw(); } });
    var out = readout(container);
    function Phi(z) { var t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 220, 'Score distributions of normal events and anomalies with a threshold'), svg = A.svg, fs = A.fs, W = A.W, mu1 = 3.5;
      var o = wide({ L: 40, R: W - 14, T: 14, B: 180, x0: -3, x1: 7, y0: 0, y1: 0.45, xl: 'anomaly score', yl: 'density', xt: niceTicks(-3, 7, 5), yt: [[0, '0']] }, W), ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (x) { return npdf(x, 0, 1); }, { stroke: BLUE, 'stroke-width': 2.2 }, 160);
      fplot(svg, ax, o, function (x) { return npdf(x, mu1, 1); }, { stroke: RED, 'stroke-width': 2.2 }, 160);
      el('line', { x1: ax.X(thr), x2: ax.X(thr), y1: o.T, y2: o.B, stroke: c.ink, 'stroke-width': 2 }, svg); txt(svg, ax.X(thr) + 4, o.T + 12, 'alarm →', { size: fs(9), fill: c.ink, anchor: 'start' });
      vleg(svg, [[BLUE, 'normal events'], [RED, 'anomalies']], o.L + 10, o.T + 8, fs, c.ink2);
      var rate = Math.pow(10, lb), tpr = 1 - Phi(thr - mu1), fpr = 1 - Phi(thr), N = 1e6, TP = N * rate * tpr, FP = N * (1 - rate) * fpr, prec = TP / (TP + FP || 1);
      out.innerHTML = 'No detector separates anomalies perfectly: their scores (red) overlap those of normal events (blue). A threshold trades misses against false alarms. Here it catches <strong>' + Math.round(tpr * 100) + ' %</strong> of anomalies (the <strong>recall</strong>) and wrongly flags ' + num(fpr * 100, 2) + ' % of normal events. That sounds good, but anomalies are rare: with 1 in ' + fmtN(Math.round(1 / rate)) + ' events anomalous, a million events give about ' + fmtN(Math.round(TP)) + ' true alarms and ' + fmtN(Math.round(FP)) + ' false ones, so only <strong>' + num(prec * 100, 1) + ' %</strong> of alarms are real (the <strong>precision</strong>). This base-rate effect is why fraud and intrusion detectors drown analysts in false alarms unless thresholds are set with care.' +
        NOTE + 'Both score distributions are normal with unit spread; anomalies average 3.5.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lw3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Masking happens when…', options: ['Outliers inflate the spread and hide each other', 'Data are sorted', 'k is too small', 'The median is used'], answer: 0, explanation: 'Mean and SD are not robust.' },
      { question: 'The median absolute deviation is…', options: ['Robust to a few wild values', 'Sensitive to every outlier', 'The same as the range', 'Always zero'], answer: 0, explanation: 'Up to half the data can be bad.' },
      { question: 'Distance to the k-th neighbour flags points that are…', options: ['Isolated', 'In dense clusters', 'Near the mean', 'Labelled'], answer: 0, explanation: 'Large distances.' },
      { question: 'The local outlier factor compares a point’s density with…', options: ['Its neighbours’ densities', 'The global mean', 'A threshold of 3', 'Labels'], answer: 0, explanation: 'Local context.' },
      { question: 'An LOF score near 1 means…', options: ['Normal', 'Highly anomalous', 'Missing', 'Duplicate'], answer: 0, explanation: 'Same density as neighbours.' },
      { question: 'An isolation forest flags points that are…', options: ['Isolated by few random cuts', 'Hard to isolate', 'At the centre', 'Labelled anomalies'], answer: 0, explanation: 'Short path length.' },
      { question: 'Recall is…', options: ['The share of anomalies caught', 'The share of alarms that are real', 'The false alarm rate', 'The threshold'], answer: 0, explanation: 'Detection rate.' },
      { question: 'Precision is…', options: ['The share of alarms that are real', 'The share of anomalies caught', 'The accuracy', 'The base rate'], answer: 0, explanation: 'TP/(TP + FP).' },
      { question: 'When anomalies are very rare, even a small false alarm rate gives…', options: ['Mostly false alarms', 'Perfect precision', 'No alarms', 'High recall'], answer: 0, explanation: 'Base-rate effect.' },
      { question: 'Hawkins described an outlier as an observation that seems…', options: ['Generated by a different mechanism', 'Wrongly typed', 'Always an error', 'Exactly average'], answer: 0, explanation: 'Hawkins, 1980.' }
    ]);
  };
})();
