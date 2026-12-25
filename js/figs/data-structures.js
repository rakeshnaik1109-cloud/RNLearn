/* ==========================================================================
   RNLearn — Algorithms: How Computers Solve Problems | Data Structures, Part 5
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
  var SER_PART = 5;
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
    { name: 'Early ideas', color: '#b45309' },
    { name: 'Trees', color: '#2563eb' },
    { name: 'Theory and scale', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1953', icon: '#️⃣', era: 0, sec: 6, title: 'Hashing', text: 'Hans Peter Luhn at IBM proposes scattering records into buckets by a computed key.' },
    { year: '1956', icon: '🔗', era: 0, sec: 4, title: 'Linked lists', text: 'Allen Newell, Cliff Shaw and Herbert Simon use linked lists in their Information Processing Language.' },
    { year: '1956', icon: '📇', era: 0, sec: 6, title: 'Hashing in print', text: 'Arnold Dumey publishes the idea of addressing memory by a hash of the key.' },
    { year: '1960', icon: '🌳', era: 1, sec: 5, title: 'Binary search trees', text: 'Several researchers describe storing sorted data in binary trees.' },
    { year: '1962', icon: '⚖️', era: 1, sec: 5, title: 'AVL trees', text: 'Georgy Adelson-Velsky and Evgenii Landis keep search trees balanced automatically.' },
    { year: '1964', icon: '⛰️', era: 1, sec: 7, title: 'Heaps', text: 'J. W. J. Williams introduces the binary heap with heapsort.' },
    { year: '1972', icon: '🗄️', era: 2, sec: 8, title: 'B-trees', text: 'Rudolf Bayer and Edward McCreight design B-trees for data stored on disk.' },
    { year: '1979', icon: '🎲', era: 2, sec: 6, title: 'Universal hashing', text: 'Larry Carter and Mark Wegman choose hash functions at random to guarantee good average behaviour.' }
  ];
  FIG['fig-al5-timeline'] = function (figEl) {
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
     Figure: arrays and linked lists
     ----------------------------------------------------------------------- */
  FIG['fig-al5-arr'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var op = 0, pos = 6, n = 12;
    var ops = ['Read item i', 'Insert at front', 'Insert at position i', 'Find a value'];
    var svgWrap = div('', container);
    var act = buttons(container, ops, function (q) { op = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al5-a-i', label: 'Position i', min: 0, max: n - 1, step: 1, value: pos, unit: '', onChange: function (x) { pos = x; draw(); } });
    var out = readout(container);
    act(op);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 200, 'An array and a linked list with the cells each operation touches'), svg = A.svg, fs = A.fs, W = A.W;
      var cw = Math.min(56, (W - 40) / n), x0 = (W - cw * n) / 2, aTouch = [], lTouch = [];
      if (op === 0) { aTouch = [pos]; for (var i = 0; i <= pos; i++) lTouch.push(i); }
      else if (op === 1) { for (i = 0; i < n; i++) aTouch.push(i); lTouch = [0]; }
      else if (op === 2) { for (i = pos; i < n; i++) aTouch.push(i); for (i = 0; i <= pos; i++) lTouch.push(i); }
      else { for (i = 0; i <= pos; i++) { aTouch.push(i); lTouch.push(i); } }
      txt(svg, x0, 24, 'Array: items side by side in memory', { size: fs(10), fill: c.ink2, anchor: 'start' });
      for (i = 0; i < n; i++) { var on = aTouch.indexOf(i) >= 0; el('rect', { x: x0 + i * cw, y: 32, width: cw, height: 34, fill: on ? RED : c.surface, 'fill-opacity': on ? 0.35 : 1, stroke: c.border }, svg); txt(svg, x0 + i * cw + cw / 2, 54, String(10 * (i + 1) + 3), { size: fs(10), fill: c.ink, anchor: 'middle' }); txt(svg, x0 + i * cw + cw / 2, 80, i, { size: fs(8), fill: c.muted, anchor: 'middle' }); }
      txt(svg, x0, 110, 'Linked list: each item points to the next', { size: fs(10), fill: c.ink2, anchor: 'start' });
      for (i = 0; i < n; i++) { on = lTouch.indexOf(i) >= 0; var lx = x0 + i * cw; el('rect', { x: lx + 2, y: 122, width: cw * 0.62, height: 30, rx: 4, fill: on ? BLUE : c.surface, 'fill-opacity': on ? 0.35 : 1, stroke: c.border }, svg); txt(svg, lx + 2 + cw * 0.31, 142, String(10 * (i + 1) + 3), { size: fs(10), fill: c.ink, anchor: 'middle' }); if (i < n - 1) arrow(svg, lx + 2 + cw * 0.62, 137, lx + cw + 2, 137, c.muted, 1.2); }
      var aS = aTouch.length, lS = lTouch.length;
      var msg = [['Reading item i of an array is one step: its address is computed directly. A linked list must follow ' + (pos + 1) + ' links from the front.', 'O(1)', 'O(n)'], ['Inserting at the front of an array means shifting every item along by one. A linked list just adds a new first node.', 'O(n)', 'O(1)'], ['Inserting in the middle of an array shifts the later items; a linked list must first walk to the position, then relink in one step.', 'O(n)', 'O(n) to find, O(1) to relink'], ['Finding a value in an unsorted structure means checking items one by one in either case.', 'O(n)', 'O(n)']][op];
      out.innerHTML = 'A <strong>data structure</strong> is a way of organising data so that the operations you need are fast. ' + msg[0] + ' Here the array touches <strong>' + aS + '</strong> cells and the list <strong>' + lS + '</strong>. In general: array ' + msg[1] + ', linked list ' + msg[2] + '. No structure is best at everything, so the right choice depends on which operations are common.' +
        NOTE + 'Highlighted cells are read, written or followed by the operation.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: hash table
     ----------------------------------------------------------------------- */
  FIG['fig-al5-hash'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var nk = 60, m = 40, bad = false;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al5-h-n', label: 'Keys stored', min: 5, max: 200, step: 5, value: nk, unit: '', onChange: function (x) { nk = x; draw(); } });
    FIG.slider(ctr, { id: 'al5-h-m', label: 'Buckets', min: 10, max: 80, step: 1, value: m, unit: '', onChange: function (x) { m = x; draw(); } });
    var act = buttons(container, ['Good hash function', 'Poor hash function'], function (q) { bad = q === 1; act(q); draw(); });
    var out = readout(container);
    act(0);
    var r = rng(19), keys = []; for (var k = 0; k < 200; k++) keys.push(1000 + Math.floor(r() * 9000) * 10);
    function h(key) { if (bad) return (key % 100) % m; var x = Math.imul(key ^ (key >>> 16), 0x45d9f3b) >>> 0; x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0; return ((x ^ (x >>> 16)) >>> 0) % m; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 220, 'Buckets of a hash table with chains of keys'), svg = A.svg, fs = A.fs, W = A.W;
      var B = new Array(m).fill(0); keys.slice(0, nk).forEach(function (key) { B[h(key)]++; });
      var mx = Math.max(6, Math.max.apply(null, B)), bw = (W - 40) / m, bh = Math.min(14, 170 / mx);
      B.forEach(function (cnt, i) { for (var j = 0; j < cnt; j++) el('rect', { x: 20 + i * bw + 1, y: 186 - (j + 1) * bh, width: Math.max(1, bw - 2), height: bh - 1, fill: bad ? RED : BLUE, 'fill-opacity': 0.75 }, svg); });
      el('line', { x1: 20, x2: W - 20, y1: 187, y2: 187, stroke: c.border }, svg); txt(svg, W / 2, 206, 'bucket number (0 to ' + (m - 1) + ')', { size: fs(9), fill: c.muted, anchor: 'middle' });
      var alpha = nk / m, probes = 0; B.forEach(function (cnt) { probes += cnt * (cnt + 1) / 2; }); probes /= nk; var empty = B.filter(function (x) { return !x; }).length, longest = Math.max.apply(null, B);
      out.innerHTML = 'A <strong>hash table</strong> stores each key in a bucket chosen by a hash function, which turns the key into a bucket number. To find a key, compute its hash and look only in that bucket. With ' + nk + ' keys in ' + m + ' buckets, the <strong>load factor</strong> is ' + num(alpha, 2) + '. A successful search here checks <strong>' + num(probes, 2) + ' keys</strong> on average (theory for a good hash: 1 + α/2 = ' + num(1 + alpha / 2, 2) + '), the longest chain has ' + longest + ' keys and ' + empty + ' buckets are empty. ' + (bad ? 'This poor hash uses only the last two digits of the key; since every key ends in 0, only a few buckets are used and the chains grow long.' : 'Keeping the load factor below about 1, by growing the table when needed, makes lookups take O(1) time on average.') +
        NOTE + 'Synthetic keys; each stacked block is one key in a bucket’s chain.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: binary search tree
     ----------------------------------------------------------------------- */
  FIG['fig-al5-bst'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 15, ord = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al5-b-n', label: 'Keys inserted', min: 1, max: 31, step: 1, value: n, unit: '', onChange: function (x) { n = x; draw(); } });
    var act = buttons(container, ['Random order', 'Sorted order', 'Balanced (AVL)'], function (q) { ord = q; act(q); draw(); });
    var out = readout(container);
    act(0);
    var R = (function () { var r = rng(5), a = []; for (var i = 1; i <= 31; i++) a.push(i); for (i = 30; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; })();
    function ins(t, k) { if (!t) return { k: k, l: null, r: null }; if (k < t.k) t.l = ins(t.l, k); else t.r = ins(t.r, k); return t; }
    function hgt(t) { return t ? 1 + Math.max(hgt(t.l), hgt(t.r)) : 0; }
    function bal(a, lo, hi) { if (lo > hi) return null; var mid = (lo + hi) >> 1; return { k: a[mid], l: bal(a, lo, mid - 1), r: bal(a, mid + 1, hi) }; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'A binary search tree'), svg = A.svg, fs = A.fs, W = A.W;
      var keys = ord === 1 ? R.slice(0, n).sort(function (x, y) { return x - y; }) : R.slice(0, n), t = null;
      if (ord === 2) t = bal(keys.slice().sort(function (x, y) { return x - y; }), 0, n - 1); else keys.forEach(function (k) { t = ins(t, k); });
      var H = hgt(t), dy = Math.min(40, 210 / Math.max(1, H)), cnt = 0, sum = 0;
      (function dr(t, x, y, dx, d) { if (!t) return; cnt++; sum += d; [[t.l, -1], [t.r, 1]].forEach(function (q) { if (q[0]) { el('line', { x1: x, y1: y, x2: x + q[1] * dx, y2: y + dy, stroke: c.border, 'stroke-width': 1.4 }, svg); dr(q[0], x + q[1] * dx, y + dy, dx / 2, d + 1); } }); el('circle', { cx: x, cy: y, r: Math.min(11, dy * 0.32), fill: ord === 1 ? RED : ord === 2 ? GREEN : BLUE, 'fill-opacity': 0.85 }, svg); if (dy > 22) txt(svg, x, y + 4, t.k, { size: fs(9), fill: '#fff', anchor: 'middle', weight: 700 }); })(t, W / 2, 16, W / 4, 1);
      out.innerHTML = 'A <strong>binary search tree</strong> stores keys so that everything in a node’s left subtree is smaller and everything in its right subtree is larger. Searching walks down from the root, going left or right at each node, so the cost is the height of the tree. Here ' + n + ' keys give a tree of height <strong>' + H + '</strong>, with an average search depth of ' + num(sum / cnt, 1) + ' (a perfectly balanced tree needs ' + Math.ceil(Math.log2(n + 1)) + ' levels). ' + (ord === 1 ? 'Inserting keys in sorted order makes every new key the largest, so the tree degenerates into a list: O(n) searches.' : ord === 2 ? 'Self-balancing trees such as AVL trees rotate nodes after insertions to keep the height O(log n) whatever the order.' : 'Random insertion orders give heights close to the best possible, about 2–3 log n on average.') +
        NOTE + 'Keys 1 to 31 in a fixed random order; the balanced tree is built directly to show the target shape.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: binary heap
     ----------------------------------------------------------------------- */
  FIG['fig-al5-heap'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Hp = [], r = rng(23), last = '', moved = [];
    function up(i) { moved = [i]; var s = 0; while (i > 0) { var p = (i - 1) >> 1; s++; if (Hp[p] <= Hp[i]) break; var t = Hp[p]; Hp[p] = Hp[i]; Hp[i] = t; i = p; moved.push(i); } return s; }
    function down(i) { moved = [i]; var s = 0; for (;;) { var l = 2 * i + 1, rr = l + 1, m = i; if (l < Hp.length) { s++; if (Hp[l] < Hp[m]) m = l; } if (rr < Hp.length) { s++; if (Hp[rr] < Hp[m]) m = rr; } if (m === i) break; var t = Hp[m]; Hp[m] = Hp[i]; Hp[i] = t; i = m; moved.push(i); } return s; }
    for (var k = 0; k < 10; k++) { Hp.push(1 + Math.floor(r() * 99)); up(Hp.length - 1); } moved = [];
    var svgWrap = div('', container);
    var act = buttons(container, ['Insert a random number', 'Remove the smallest', 'Reset'], function (q) {
      if (q === 0 && Hp.length < 31) { var v = 1 + Math.floor(r() * 99); Hp.push(v); var s = up(Hp.length - 1); last = 'Inserted ' + v + ' at the bottom and sifted it up with ' + s + (s === 1 ? ' comparison.' : ' comparisons.'); }
      else if (q === 1 && Hp.length) { var mn = Hp[0], e = Hp.pop(); if (Hp.length) { Hp[0] = e; var s2 = down(0); } else moved = []; last = 'Removed ' + mn + '; moved the last item to the top and sifted it down with ' + (s2 || 0) + ((s2 || 0) === 1 ? ' comparison.' : ' comparisons.'); }
      else if (q === 2) { Hp = []; r = rng(23); for (var k2 = 0; k2 < 10; k2++) { Hp.push(1 + Math.floor(r() * 99)); up(Hp.length - 1); } moved = []; last = 'Reset to ten random numbers.'; }
      act(-1); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'A binary heap shown as a tree and as an array'), svg = A.svg, fs = A.fs, W = A.W;
      var pos = []; Hp.forEach(function (v, i) { var d = Math.floor(Math.log2(i + 1)), j = i + 1 - Math.pow(2, d), x = W * (j + 0.5) / Math.pow(2, d), y = 18 + d * 40; pos.push([x, y]); });
      Hp.forEach(function (v, i) { if (i) { var p = pos[(i - 1) >> 1]; el('line', { x1: p[0], y1: p[1], x2: pos[i][0], y2: pos[i][1], stroke: c.border }, svg); } });
      Hp.forEach(function (v, i) { var on = moved.indexOf(i) >= 0; el('circle', { cx: pos[i][0], cy: pos[i][1], r: 12, fill: on ? AMBER : i === 0 ? GREEN : BLUE, 'fill-opacity': 0.85 }, svg); txt(svg, pos[i][0], pos[i][1] + 4, v, { size: fs(9), fill: '#fff', anchor: 'middle', weight: 700 }); });
      var cw = Math.min(28, (W - 20) / Math.max(1, Hp.length)); Hp.forEach(function (v, i) { el('rect', { x: 10 + i * cw, y: 210, width: cw, height: 22, fill: moved.indexOf(i) >= 0 ? AMBER : c.surface, 'fill-opacity': 0.6, stroke: c.border }, svg); txt(svg, 10 + i * cw + cw / 2, 225, v, { size: fs(8), fill: c.ink, anchor: 'middle' }); });
      out.innerHTML = 'A <strong>binary heap</strong> keeps the smallest item at the top: every parent is no larger than its children. It is stored compactly in an array, with the children of position i at 2i + 1 and 2i + 2, so no pointers are needed. Inserting adds an item at the bottom and swaps it upward; removing the smallest moves the last item to the top and swaps it downward. Each takes O(log n) steps, since the tree of ' + Hp.length + ' items has ' + (Hp.length ? Math.floor(Math.log2(Hp.length)) + 1 : 0) + ' levels. ' + (last ? '<strong>' + last + '</strong> ' : '') + 'Heaps implement priority queues, used to schedule tasks and, in the next part, to find shortest paths.' +
        NOTE + 'Amber marks the positions touched by the last operation; the array below holds the same items level by level.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-al5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Reading item i of an array takes…', options: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], answer: 0, explanation: 'Direct address.' },
      { question: 'Inserting at the front of a linked list takes…', options: ['O(1)', 'O(n)', 'O(log n)', 'O(n log n)'], answer: 0, explanation: 'Relink one pointer.' },
      { question: 'A hash table’s average lookup with a good hash and load factor below 1 takes…', options: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], answer: 0, explanation: 'Short chains.' },
      { question: 'The load factor is…', options: ['Keys divided by buckets', 'Buckets divided by keys', 'Longest chain', 'Hash size'], answer: 0, explanation: 'α = n/m.' },
      { question: 'A poor hash function causes…', options: ['Long chains in few buckets', 'Faster lookups', 'Sorted output', 'No collisions'], answer: 0, explanation: 'Uneven spreading.' },
      { question: 'In a binary search tree, keys in the left subtree are…', options: ['Smaller', 'Larger', 'Equal', 'Random'], answer: 0, explanation: 'Ordering property.' },
      { question: 'Inserting sorted keys into a plain BST gives…', options: ['A tree like a list', 'A balanced tree', 'A heap', 'A hash table'], answer: 0, explanation: 'Height n.' },
      { question: 'AVL trees keep their height…', options: ['O(log n)', 'O(n)', 'O(1)', 'O(n²)'], answer: 0, explanation: 'By rotations.' },
      { question: 'In a min-heap, the smallest item is…', options: ['At the root', 'At a leaf', 'Anywhere', 'At the end of the array'], answer: 0, explanation: 'Heap property.' },
      { question: 'Heap insert and remove-min take…', options: ['O(log n)', 'O(1)', 'O(n)', 'O(n log n)'], answer: 0, explanation: 'Tree height.' }
    ]);
  };
})();
