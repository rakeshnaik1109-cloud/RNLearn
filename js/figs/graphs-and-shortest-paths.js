/* ==========================================================================
   RNLearn — Algorithms: How Computers Solve Problems | Graphs and Shortest Paths, Part 6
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
  /* Algorithms shared helpers */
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

  /* Series map */
  var SER_PART = 6;
  var SER_SLUGS = ['what-is-an-algorithm', 'measuring-speed-big-o', 'searching-and-sorting', 'divide-and-conquer', 'data-structures', 'graphs-and-shortest-paths', 'dynamic-programming', 'greedy-algorithms', 'hard-problems-p-and-np', 'the-limits-of-computation'];
  var SER_PARTS = [
    ['What Is an Algorithm?', 'Step-by-step recipes, Euclid’s algorithm, correctness and counting steps.'],
    ['Measuring Speed: Big O', 'How running time grows with input size, and why growth rates matter more than fast hardware.'],
    ['Searching and Sorting', 'Linear and binary search, simple sorts, merge sort, quicksort and the n log n limit.'],
    ['Divide and Conquer', 'Recursion, recurrence trees, fast multiplication and the Towers of Hanoi.'],
    ['Data Structures', 'Arrays, linked lists, stacks, queues, heaps, search trees and hash tables.'],
    ['Graphs and Shortest Paths', 'Breadth-first search, Dijkstra’s algorithm and A*.'],
    ['Dynamic Programming', 'Memoisation, coin change, knapsacks and edit distance.'],
    ['Greedy Algorithms', 'Making the best local choice: scheduling, Huffman codes and spanning trees.'],
    ['Hard Problems: P and NP', 'Travelling salesmen, satisfiability, NP-completeness and good-enough answers.'],
    ['The Limits of Computation', 'Turing machines, the halting problem and what no algorithm can do.']
  ];
  var SER_SHORT = ['Algorithm', 'Big O', 'Sorting', 'Divide', 'Structures', 'Graphs', 'Dynamic', 'Greedy', 'P and NP', 'Limits'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: foundations (Parts 1–2).'], [2, '#0d9488', 'Teal: classic techniques (3–5).'], [5, '#dc2626', 'Red: optimisation on graphs and tables (6–8).'], [8, '#7c3aed', 'Purple: hardness and limits (9–10).']];
  FIG['fig-al-map'] = function (figEl) {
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
    { name: 'Beginnings', color: '#b45309' },
    { name: 'Shortest paths', color: '#2563eb' },
    { name: 'Search and scale', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1736', icon: '🌉', era: 0, sec: 3, title: 'Bridges of Königsberg', text: 'Leonhard Euler shows that no walk crosses each of the city’s seven bridges exactly once, founding graph theory.' },
    { year: '1956', icon: '☕', era: 1, sec: 6, title: 'Dijkstra’s algorithm', text: 'Edsger Dijkstra designs his shortest-path algorithm in about twenty minutes at a café in Amsterdam; it is published in 1959.' },
    { year: '1958', icon: '🛣️', era: 1, sec: 8, title: 'Bellman–Ford', text: 'Richard Bellman publishes a routing method that also handles negative edge weights.' },
    { year: '1959', icon: '🌀', era: 1, sec: 5, title: 'Breadth-first search', text: 'Edward Moore describes breadth-first search for finding the shortest path through a maze.' },
    { year: '1968', icon: '⭐', era: 2, sec: 7, title: 'A*', text: 'Peter Hart, Nils Nilsson and Bertram Raphael publish A*, guided by an estimate of the remaining distance.' },
    { year: '1972', icon: '🧭', era: 2, sec: 5, title: 'Depth-first search', text: 'Robert Tarjan shows how depth-first search solves many graph problems in linear time.' },
    { year: '1987', icon: '📚', era: 2, sec: 6, title: 'Fibonacci heaps', text: 'Michael Fredman and Robert Tarjan speed up Dijkstra’s algorithm with a new priority queue.' }
  ];
  FIG['fig-al6-timeline'] = function (figEl) {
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

  var GC = 48, GR = 20;
  function makeGrid(seed, dens) { var r = rng(seed), g = []; for (var y = 0; y < GR; y++) for (var x = 0; x < GC; x++) { var wall = r() < dens; g.push(wall ? -1 : 1); }
    // smooth terrain costs
    var r2 = rng(seed + 1), cx = [], k; for (k = 0; k < 5; k++) cx.push([r2() * GC, r2() * GR, 3 + r2() * 5]);
    var cost = g.map(function (v, i) { if (v < 0) return -1; var x = i % GC, y = Math.floor(i / GC), s = 1; cx.forEach(function (q) { var d = Math.hypot(x - q[0], y - q[1]); if (d < q[2]) s += 4 * (1 - d / q[2]); }); return Math.round(s); });
    [0, 1, GC, GC * GR - 1, GC * GR - 2, GC * (GR - 1) - 1, GC + 1, GC * (GR - 1) - 2].forEach(function (i) { g[i] = 1; cost[i] = 1; });
    return { wall: g, cost: cost };
  }
  function gsearch(G, mode, s, t, hw, useCost) {
    var N = GC * GR, dist = new Array(N).fill(Infinity), par = new Array(N).fill(-1), done = new Array(N).fill(false), order = [], open = [s]; dist[s] = 0;
    var tx = t % GC, ty = Math.floor(t / GC);
    function h(i) { return Math.abs(i % GC - tx) + Math.abs(Math.floor(i / GC) - ty); }
    function cst(i) { return useCost ? G.cost[i] : 1; }
    while (open.length) {
      var bi = 0;
      if (mode === 'bfs') bi = 0; else if (mode === 'dfs') bi = open.length - 1; else { var best = Infinity; for (var q = 0; q < open.length; q++) { var f = mode === 'greedy' ? h(open[q]) : dist[open[q]] + hw * h(open[q]); if (f < best - 1e-9) { best = f; bi = q; } } }
      var u = open.splice(bi, 1)[0]; if (done[u]) continue; done[u] = true; order.push(u); if (u === t) break;
      var ux = u % GC, uy = Math.floor(u / GC), nb = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      for (var k = 0; k < 4; k++) { var vx = ux + nb[k][0], vy = uy + nb[k][1]; if (vx < 0 || vy < 0 || vx >= GC || vy >= GR) continue; var v = vy * GC + vx; if (G.wall[v] < 0 || done[v]) continue;
        if (mode === 'bfs' || mode === 'dfs') { if (mode === 'bfs' && par[v] >= 0) continue; if (mode === 'bfs' || !done[v]) { par[v] = u; dist[v] = dist[u] + 1; open.push(v); } }
        else { var nd = dist[u] + cst(v); if (nd < dist[v]) { dist[v] = nd; par[v] = u; open.push(v); } } }
    }
    var path = []; if (done[t]) { for (var p = t; p >= 0; p = par[p]) path.push(p); }
    var pc = 0; path.forEach(function (i, j) { if (j < path.length - 1) pc += cst(i); });
    return { order: order, path: path, cost: pc, par: par };
  }
  function drawGrid(svg, c, W, H, G, showCost, colOf) {
    var cs = Math.min((W - 20) / GC, (H - 10) / GR), x0 = (W - cs * GC) / 2, y0 = 5;
    for (var i = 0; i < GC * GR; i++) { var x = i % GC, y = Math.floor(i / GC), w = G.wall[i] < 0, f = w ? c.ink2 : (colOf && colOf(i)) || (showCost ? 'rgba(180,83,9,' + (0.08 + 0.12 * (G.cost[i] - 1)) + ')' : c.surface);
      el('rect', { x: x0 + x * cs, y: y0 + y * cs, width: cs - 1, height: cs - 1, fill: f }, svg); }
    return { cs: cs, x0: x0, y0: y0, ctr: function (i) { return [x0 + (i % GC + 0.5) * cs, y0 + (Math.floor(i / GC) + 0.5) * cs]; } };
  }

  /* -----------------------------------------------------------------------
     Figure: the bridges of Königsberg
     ----------------------------------------------------------------------- */
  FIG['fig-al6-euler'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var opt = 0;
    var SETS = [[['A', 'C'], ['A', 'C'], ['B', 'C'], ['B', 'C'], ['A', 'D'], ['B', 'D'], ['C', 'D']],
      [['A', 'C'], ['B', 'C'], ['B', 'C'], ['A', 'D'], ['B', 'D'], ['C', 'D']],
      [['A', 'C'], ['B', 'C'], ['A', 'D'], ['B', 'D'], ['C', 'D']],
      [['A', 'C'], ['A', 'C'], ['B', 'C'], ['B', 'C'], ['A', 'D'], ['B', 'D'], ['C', 'D'], ['A', 'B'], ['C', 'D']]];
    var svgWrap = div('', container);
    var act = buttons(container, ['Königsberg, 7 bridges', 'Remove one A–C bridge', 'Remove A–C and B–C', 'Add two bridges'], function (q) { opt = q; act(q); draw(); });
    var out = readout(container);
    act(opt);
    function euler(E) { var deg = { A: 0, B: 0, C: 0, D: 0 }; E.forEach(function (e) { deg[e[0]]++; deg[e[1]]++; }); var odd = Object.keys(deg).filter(function (k) { return deg[k] % 2; });
      if (odd.length > 2) return { deg: deg, odd: odd, walk: null };
      var used = E.map(function () { return false; }), st = [odd.length ? odd[0] : 'A'], walk = [];
      while (st.length) { var v = st[st.length - 1], k = -1; for (var i = 0; i < E.length; i++) if (!used[i] && (E[i][0] === v || E[i][1] === v)) { k = i; break; } if (k < 0) walk.push(st.pop()); else { used[k] = true; st.push(E[k][0] === v ? E[k][1] : E[k][0]); } }
      return { deg: deg, odd: odd, walk: walk.reverse() }; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Land areas and bridges of a city as a graph'), svg = A.svg, fs = A.fs, W = A.W, E = SETS[opt];
      var P = { A: [W * 0.45, 30], B: [W * 0.45, 200], C: [W * 0.3, 115], D: [W * 0.72, 115] }, cnt = {};
      E.forEach(function (e) { var key = [e[0], e[1]].sort().join(''); cnt[key] = (cnt[key] || 0) + 1; var tot = E.filter(function (f) { return [f[0], f[1]].sort().join('') === key; }).length, j = cnt[key] - 1, off = (j - (tot - 1) / 2) * 50;
        var a = P[e[0]], b = P[e[1]], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
        el('path', { d: 'M' + a[0] + ',' + a[1] + ' Q' + (mx - dy / L * off) + ',' + (my + dx / L * off) + ' ' + b[0] + ',' + b[1], fill: 'none', stroke: BLUE, 'stroke-width': 2.4 }, svg); });
      var R = euler(E);
      Object.keys(P).forEach(function (k) { var odd = R.deg[k] % 2; el('circle', { cx: P[k][0], cy: P[k][1], r: 16, fill: odd ? RED : GREEN }, svg); txt(svg, P[k][0], P[k][1] + 5, k, { size: fs(13), fill: '#fff', anchor: 'middle', weight: 700 }); var lo = { A: [22, -4, 'start'], B: [22, 10, 'start'], C: [-22, 4, 'end'], D: [22, 4, 'start'] }[k]; txt(svg, P[k][0] + lo[0], P[k][1] + lo[1], 'degree ' + R.deg[k], { size: fs(10), fill: odd ? RED : GREEN, anchor: lo[2], weight: 700 }); });
      out.innerHTML = 'Euler turned the city into a <strong>graph</strong>: each land area is a vertex and each bridge an edge. A walk that crosses every bridge exactly once must leave each area by a different bridge from the one it arrived on, so every area except the start and end needs an even number of bridges (its <strong>degree</strong>). Here ' + R.odd.length + ' areas have odd degree' + (R.odd.length ? ' (' + R.odd.join(', ') + ')' : '') + '. ' + (R.odd.length > 2 ? '<strong>No such walk exists</strong>, which is what Euler proved for Königsberg in 1736.' : R.odd.length === 2 ? 'A walk exists, starting at one odd area and ending at the other: <strong>' + R.walk.join(' → ') + '</strong>.' : 'Every degree is even, so a closed walk returns to its start: <strong>' + R.walk.join(' → ') + '</strong>.') + ' Notice that distances and shapes do not matter, only what is connected to what.' +
        NOTE + 'Red vertices have odd degree; A and B are the river banks, C the island and D the eastern land.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: breadth-first and depth-first search
     ----------------------------------------------------------------------- */
  FIG['fig-al6-bfs'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, frac = 1, G = makeGrid(7, 0.28), s = 0, t = GC * GR - 1;
    var svgWrap = div('', container);
    var act = buttons(container, ['Breadth-first search', 'Depth-first search'], function (q) { mode = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al6-b-p', label: 'Progress', min: 0, max: 100, step: 1, value: 100, unit: '%', onChange: function (x) { frac = x / 100; draw(); } });
    var out = readout(container);
    act(mode);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'A maze explored by graph search'), svg = A.svg, fs = A.fs, W = A.W;
      var R = gsearch(G, mode ? 'dfs' : 'bfs', s, t, 0, false), k = Math.round(frac * R.order.length), seen = {}, rank = {};
      R.order.slice(0, k).forEach(function (i, j) { seen[i] = 1; rank[i] = j; });
      var showPath = k >= R.order.length, onPath = {}; if (showPath) R.path.forEach(function (i) { onPath[i] = 1; });
      var g = drawGrid(svg, c, W, 260, G, false, function (i) { if (onPath[i]) return AMBER; if (seen[i]) return mode ? 'rgba(124,58,237,' + (0.15 + 0.5 * rank[i] / R.order.length) + ')' : 'rgba(37,99,235,' + (0.15 + 0.5 * rank[i] / R.order.length) + ')'; return null; });
      [[s, GREEN], [t, RED]].forEach(function (q) { var p = g.ctr(q[0]); el('circle', { cx: p[0], cy: p[1], r: g.cs * 0.35, fill: q[1] }, svg); });
      out.innerHTML = 'A grid maze is a graph: each open square is a vertex joined to its open neighbours. <strong>' + (mode ? 'Depth-first search' : 'Breadth-first search') + '</strong> ' + (mode ? 'plunges down one corridor as far as it can, backing up only at dead ends, like a person keeping one hand on the wall. It uses a stack, and the path it finds need not be the shortest.' : 'explores in rings: first every square one step away, then every square two steps away, and so on. It uses a queue, and so the first time it reaches a square it has found the shortest route there.') + ' Squares visited: <strong>' + k + '</strong> of ' + R.order.length + ' needed. ' + (showPath ? 'Path found: <strong>' + (R.path.length - 1) + ' steps</strong>.' : '') + ' Both run in time proportional to the number of vertices plus edges.' +
        NOTE + 'Green: start; red: goal; darker shading was visited later; amber: the path found.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Dijkstra on weighted terrain
     ----------------------------------------------------------------------- */
  FIG['fig-al6-dij'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var frac = 1, wc = 1, G = makeGrid(21, 0.12), s = GC * 9, t = GC * 9 + GC - 1;
    G.wall[s] = 1; G.cost[s] = 1; G.wall[t] = 1; G.cost[t] = 1;
    var svgWrap = div('', container);
    var act = buttons(container, ['Weighted (Dijkstra)', 'Ignore weights (BFS)'], function (q) { wc = q ? 0 : 1; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al6-d-p', label: 'Progress', min: 0, max: 100, step: 1, value: 100, unit: '%', onChange: function (x) { frac = x / 100; draw(); } });
    var out = readout(container);
    act(0);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Shortest path across terrain of varying cost'), svg = A.svg, fs = A.fs, W = A.W;
      var R = gsearch(G, wc ? 'dij' : 'bfs', s, t, 0, true), k = Math.round(frac * R.order.length), seen = {}; R.order.slice(0, k).forEach(function (i) { seen[i] = 1; });
      var g = drawGrid(svg, c, W, 260, G, true, null);
      R.order.slice(0, k).forEach(function (i) { var p = g.ctr(i); el('circle', { cx: p[0], cy: p[1], r: g.cs * 0.14, fill: BLUE, 'fill-opacity': 0.6 }, svg); });
      var Rd = gsearch(G, 'dij', s, t, 0, true), cost = 0; for (var j = 0; j < R.path.length - 1; j++) cost += G.cost[R.path[j]];
      if (k >= R.order.length) polyline(svg, R.path.map(g.ctr), { stroke: wc ? AMBER : RED, 'stroke-width': 3 });
      [[s, GREEN], [t, RED]].forEach(function (q) { var p = g.ctr(q[0]); el('circle', { cx: p[0], cy: p[1], r: g.cs * 0.38, fill: q[1] }, svg); });
      out.innerHTML = 'When edges have different costs, such as travel times on roads, the fewest steps is not the cheapest route. Here darker squares are costlier to enter (1 to 5). <strong>Dijkstra’s algorithm</strong> always settles next the unsettled square with the smallest known total cost, using a priority queue; when a square is settled its cost is final. ' + (wc ? 'Its path costs <strong>' + cost + '</strong> in ' + (R.path.length - 1) + ' steps, the cheapest possible.' : 'Breadth-first search ignores the costs: its path takes ' + (R.path.length - 1) + ' steps but costs <strong>' + cost + '</strong>, against ' + Rd.cost + ' for Dijkstra’s path.') + ' Squares settled: ' + k + '. With a binary heap Dijkstra takes O((V + E) log V) time; it requires costs that are never negative.' +
        NOTE + 'Blue dots mark settled squares; synthetic terrain.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: A* and heuristics
     ----------------------------------------------------------------------- */
  FIG['fig-al6-astar'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var hw = 1, G = makeGrid(33, 0.22), s = GC * 2 + 1, t = GC * (GR - 3) + GC - 2;
    G.wall[s] = 1; G.wall[t] = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al6-a-w', label: 'Heuristic weight w', min: 0, max: 5, step: 0.25, value: hw, unit: '', onChange: function (x) { hw = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Squares expanded by A* search'), svg = A.svg, fs = A.fs, W = A.W;
      var R = gsearch(G, 'astar', s, t, hw, false), R0 = gsearch(G, 'astar', s, t, 0, false), seen = {}; R.order.forEach(function (i) { seen[i] = 1; });
      var g = drawGrid(svg, c, W, 260, G, false, function (i) { return seen[i] ? 'rgba(37,99,235,0.35)' : null; });
      polyline(svg, R.path.map(g.ctr), { stroke: AMBER, 'stroke-width': 3 });
      [[s, GREEN], [t, RED]].forEach(function (q) { var p = g.ctr(q[0]); el('circle', { cx: p[0], cy: p[1], r: g.cs * 0.38, fill: q[1] }, svg); });
      var L = R.path.length - 1, L0 = R0.path.length - 1;
      out.innerHTML = '<strong>A*</strong> adds a guess of the remaining distance to Dijkstra’s known distance, choosing next the square with the smallest d + w·h, where h is the number of moves to the goal if there were no walls. With w = 0 it is Dijkstra, spreading in all directions. With w = 1 the guess never overestimates, so A* still finds the shortest path but explores far less. With w &gt; 1 it rushes toward the goal, faster but no longer guaranteed optimal. Here w = ' + hw + ': <strong>' + R.order.length + ' squares expanded</strong> (Dijkstra: ' + R0.order.length + '), path length ' + L + (L > L0 ? ', ' + (L - L0) + ' steps longer than the shortest' : ', the shortest possible') + '.' +
        NOTE + 'h is the Manhattan distance, which never overestimates on a four-neighbour grid.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-al6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A graph consists of…', options: ['Vertices and edges', 'Axes and curves', 'Rows and columns', 'Keys and buckets'], answer: 0, explanation: 'Things and connections.' },
      { question: 'A walk crossing every edge once is impossible if the number of odd-degree vertices is…', options: ['More than 2', 'Exactly 2', 'Zero', 'Even'], answer: 0, explanation: 'Euler, 1736.' },
      { question: 'Breadth-first search uses a…', options: ['Queue', 'Stack', 'Heap', 'Hash table'], answer: 0, explanation: 'First in, first out.' },
      { question: 'In an unweighted graph, BFS finds…', options: ['Shortest paths', 'Longest paths', 'Random paths', 'Cycles only'], answer: 0, explanation: 'Explores in rings.' },
      { question: 'Depth-first search uses a…', options: ['Stack', 'Queue', 'Heap', 'Sorted list'], answer: 0, explanation: 'Or recursion.' },
      { question: 'Dijkstra’s algorithm requires edge costs that are…', options: ['Never negative', 'All equal', 'Integers', 'Less than 1'], answer: 0, explanation: 'Settled costs must be final.' },
      { question: 'Dijkstra settles next the vertex with…', options: ['Smallest known cost', 'Most edges', 'Largest cost', 'Random choice'], answer: 0, explanation: 'Via a priority queue.' },
      { question: 'A* with a heuristic that never overestimates…', options: ['Finds the shortest path', 'May fail', 'Is slower than Dijkstra', 'Ignores costs'], answer: 0, explanation: 'Admissible.' },
      { question: 'A* with weight w > 1 is…', options: ['Faster but may be suboptimal', 'Always optimal', 'Identical to BFS', 'Exhaustive'], answer: 0, explanation: 'Greedier.' },
      { question: 'Which handles negative edge costs?', options: ['Bellman–Ford', 'Dijkstra', 'BFS', 'A*'], answer: 0, explanation: 'Bellman, 1958.' }
    ]);
  };
})();
