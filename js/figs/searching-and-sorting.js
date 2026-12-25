/* ==========================================================================
   RNLearn — Algorithms: How Computers Solve Problems | Searching and Sorting, Part 3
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
  var SER_PART = 3;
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
    { name: 'First computers', color: '#b45309' },
    { name: 'Classic sorts', color: '#2563eb' },
    { name: 'Engineering', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1945', icon: '🧩', era: 0, sec: 5, title: 'Merge sort', text: 'John von Neumann writes a merge sort for the EDVAC, one of the first programs for a stored-program computer.' },
    { year: '1946', icon: '🔍', era: 0, sec: 3, title: 'Binary search', text: 'John Mauchly describes binary search in lectures on electronic computers.' },
    { year: '1959', icon: '🐚', era: 1, sec: 4, title: 'Shell sort', text: 'Donald Shell speeds up insertion sort by comparing items far apart first.' },
    { year: '1961', icon: '⚡', era: 1, sec: 6, title: 'Quicksort', text: 'Tony Hoare invents quicksort, published in 1962.' },
    { year: '1964', icon: '⛰️', era: 1, sec: 5, title: 'Heapsort', text: 'J. W. J. Williams publishes heapsort, sorting in place in O(n log n) time.' },
    { year: '1993', icon: '🛠️', era: 2, sec: 6, title: 'Engineering a sort', text: 'Jon Bentley and Doug McIlroy publish a carefully tuned quicksort for C libraries.' }
  ];
  FIG['fig-al3-timeline'] = function (figEl) {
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

  function shuffled(n, r) { var a = []; for (var i = 0; i < n; i++) a.push(i + 1); for (i = n - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // traces: array of [state, highlighted indices], comparisons counted
  function traceSort(kind, a0) {
    var a = a0.slice(), T = [[a.slice(), []]], cmp = 0, n = a.length;
    function snap(h) { T.push([a.slice(), h]); }
    if (kind === 0) { for (var i = 0; i < n - 1; i++) { var sw = false; for (var j = 0; j < n - 1 - i; j++) { cmp++; if (a[j] > a[j + 1]) { var t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; sw = true; } snap([j, j + 1]); } if (!sw) break; } }
    else if (kind === 1) { for (i = 1; i < n; i++) { j = i; while (j > 0) { cmp++; if (a[j - 1] > a[j]) { t = a[j]; a[j] = a[j - 1]; a[j - 1] = t; snap([j - 1, j]); j--; } else { snap([j - 1, j]); break; } } } }
    else if (kind === 2) { (function ms(lo, hi) { if (hi - lo < 2) return; var mid = (lo + hi) >> 1; ms(lo, mid); ms(mid, hi); var L = a.slice(lo, mid), R = a.slice(mid, hi), p = 0, q = 0, k = lo; while (p < L.length && q < R.length) { cmp++; a[k++] = L[p] <= R[q] ? L[p++] : R[q++]; snap([k - 1]); } while (p < L.length) { a[k++] = L[p++]; snap([k - 1]); } while (q < R.length) { a[k++] = R[q++]; snap([k - 1]); } })(0, n); }
    else { (function qs(lo, hi) { if (hi - lo < 1) return; var pv = a[hi], i2 = lo; for (var j2 = lo; j2 < hi; j2++) { cmp++; if (a[j2] < pv) { var t2 = a[i2]; a[i2] = a[j2]; a[j2] = t2; i2++; } snap([j2, hi]); } var t3 = a[i2]; a[i2] = a[hi]; a[hi] = t3; snap([i2]); qs(lo, i2 - 1); qs(i2 + 1, hi); })(0, n - 1); }
    snap([]); return { T: T, cmp: cmp };
  }
  var SORTS = ['Bubble sort', 'Insertion sort', 'Merge sort', 'Quicksort'];

  /* -----------------------------------------------------------------------
     Figure: sorting step by step
     ----------------------------------------------------------------------- */
  FIG['fig-al3-sort'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var kind = 2, frac = 0.5, n = 32, a0 = shuffled(n, rng(3)), tr = traceSort(kind, a0);
    var svgWrap = div('', container);
    var act = buttons(container, SORTS, function (q) { kind = q; tr = traceSort(kind, a0); act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al3-s-p', label: 'Progress', min: 0, max: 100, step: 1, value: frac * 100, unit: '%', onChange: function (x) { frac = x / 100; draw(); } });
    var out = readout(container);
    act(kind);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 200, 'Bars being sorted by the chosen algorithm'), svg = A.svg, fs = A.fs, W = A.W;
      var k = Math.round(frac * (tr.T.length - 1)), st = tr.T[k], bw = (W - 20) / n;
      st[0].forEach(function (v, i) { var h = v / n * 170; el('rect', { x: 10 + i * bw + 1, y: 186 - h, width: bw - 2, height: h, fill: st[1].indexOf(i) >= 0 ? RED : BLUE, 'fill-opacity': st[1].indexOf(i) >= 0 ? 1 : 0.6 }, svg); });
      var all = SORTS.map(function (s, i) { return s + ' ' + traceSort(i, a0).cmp; }).join(', ');
      out.innerHTML = 'Sorting puts items in order, and it is one of the most studied problems in computing. ' + ['<strong>Bubble sort</strong> repeatedly swaps neighbours that are out of order, so large items bubble to the end.', '<strong>Insertion sort</strong> takes each item in turn and slides it left into place among the items already sorted, like sorting a hand of cards.', '<strong>Merge sort</strong> sorts each half separately and then merges the two sorted halves by repeatedly taking the smaller front item.', '<strong>Quicksort</strong> picks a pivot, moves smaller items before it and larger ones after, and then sorts the two sides.'][kind] + ' Sorting these ' + n + ' items took <strong>' + tr.cmp + ' comparisons</strong> (step ' + k + ' of ' + (tr.T.length - 1) + ' shown). For the same shuffled list: ' + all + ' comparisons.' +
        NOTE + 'Red bars are the items being compared or written at this step.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: comparisons against n
     ----------------------------------------------------------------------- */
  FIG['fig-al3-cmp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var nmax = 200;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al3-c-n', label: 'Largest list size', min: 20, max: 400, step: 10, value: nmax, unit: '', onChange: function (x) { nmax = x; draw(); } });
    var out = readout(container);
    var cache = {};
    function meas(kind, n) { var key = kind + ':' + n; if (cache[key] === undefined) { var s = 0; for (var t = 0; t < 3; t++) s += traceSort(kind, shuffled(n, rng(n * 7 + t))).cmp; cache[key] = s / 3; } return cache[key]; }
    function lf(n) { var s = 0; for (var k = 2; k <= n; k++) s += Math.log2(k); return s; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Comparisons against list size for four sorting algorithms'), svg = A.svg, fs = A.fs, W = A.W;
      var ymax = nmax * nmax / 2, o = wide({ L: 60, R: W - 16, T: 14, B: 196, x0: 0, x1: nmax, y0: 0, y1: ymax, xl: 'list size n', yl: 'comparisons', xt: niceTicks(0, nmax, 5), yt: niceTicks(0, ymax, 4) }, W), ax = plotAxes(svg, c, fs, o);
      var cols = [PURPLE, AMBER, GREEN, BLUE];
      for (var kind = 0; kind < 4; kind++) { var pts = []; for (var n = 10; n <= nmax; n += Math.max(10, Math.round(nmax / 12))) pts.push([ax.X(n), ax.Y(meas(kind, n))]); polyline(svg, pts, { stroke: cols[kind], 'stroke-width': 2.2 }); pts.forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: 3, fill: cols[kind] }, svg); }); }
      fplot(svg, ax, o, function (n) { return n < 2 ? 0 : lf(Math.round(n)); }, { stroke: c.ink, 'stroke-width': 1.5, 'stroke-dasharray': '5 3' }, 60);
      vleg(svg, SORTS.map(function (s, i) { return [cols[i], s]; }).concat([[c.ink, 'lower bound log₂ n!', '5 3']]), o.L + 12, o.T + 10, fs, c.ink2);
      var nn = nmax;
      out.innerHTML = 'Counting comparisons on shuffled lists shows two families. Bubble and insertion sort make about n²/2 and n²/4 comparisons: for ' + nn + ' items, about ' + fmtN(Math.round(meas(0, nn))) + ' and ' + fmtN(Math.round(meas(1, nn))) + '. Merge sort and quicksort make about n log₂ n: ' + fmtN(Math.round(meas(2, nn))) + ' and ' + fmtN(Math.round(meas(3, nn))) + '. The dashed curve, log₂ n! ≈ ' + fmtN(Math.round(lf(nn))) + ', is the fewest comparisons any comparison-based sort can guarantee, so merge sort is close to the best possible.' +
        NOTE + 'Each point is the average of three random shuffles.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: quicksort and its pivot
     ----------------------------------------------------------------------- */
  FIG['fig-al3-qs'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var inp = 0, piv = 0, n = 200;
    var svgWrap = div('', container);
    var act1 = buttons(container, ['Shuffled input', 'Already sorted input'], function (q) { inp = q; act1(q); draw(); });
    var act2 = buttons(container, ['Pivot: last item', 'Pivot: random item'], function (q) { piv = q; act2(q); draw(); });
    var out = readout(container);
    act1(inp); act2(piv);
    function qsCount(a, r) { var cmp = 0; var st = [[0, a.length - 1]]; while (st.length) { var s = st.pop(), lo = s[0], hi = s[1]; if (hi - lo < 1) continue; if (piv) { var k = lo + Math.floor(r() * (hi - lo + 1)), t = a[k]; a[k] = a[hi]; a[hi] = t; } var pv = a[hi], i = lo; for (var j = lo; j < hi; j++) { cmp++; if (a[j] < pv) { t = a[i]; a[i] = a[j]; a[j] = t; i++; } } t = a[i]; a[i] = a[hi]; a[hi] = t; st.push([lo, i - 1]); st.push([i + 1, hi]); } return cmp; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Histogram of quicksort comparisons over many runs'), svg = A.svg, fs = A.fs, W = A.W, r = rng(11), res = [];
      for (var k = 0; k < 300; k++) { var a = inp ? shuffled(n, r).sort(function (x, y) { return x - y; }) : shuffled(n, r); res.push(qsCount(a, r)); }
      var xmax = n * (n - 1) / 2 * 1.05, bins = 40, H = new Array(bins).fill(0); res.forEach(function (v) { H[Math.min(bins - 1, Math.floor(v / xmax * bins))]++; });
      var o = wide({ L: 50, R: W - 16, T: 14, B: 190, x0: 0, x1: xmax, y0: 0, y1: 300, xl: 'comparisons to sort 200 items', yl: 'runs', xt: niceTicks(0, xmax, 4), yt: [[0, '0'], [100, '100'], [200, '200'], [300, '300']] }, W), ax = plotAxes(svg, c, fs, o);
      H.forEach(function (h, i) { if (h) el('rect', { x: ax.X(i * xmax / bins), y: ax.Y(h), width: ax.X(xmax / bins) - ax.X(0) - 1, height: ax.Y(0) - ax.Y(h), fill: inp && !piv ? RED : BLUE, 'fill-opacity': 0.8 }, svg); });
      var nl = 1.39 * n * Math.log2(n); el('line', { x1: ax.X(nl), x2: ax.X(nl), y1: o.T, y2: o.B, stroke: GREEN, 'stroke-dasharray': '4 3' }, svg); txt(svg, ax.X(nl) + 4, o.T + 10, '≈ 1.39 n log₂ n', { size: fs(9), fill: GREEN, anchor: 'start' });
      var mean = res.reduce(function (x, y) { return x + y; }, 0) / res.length;
      out.innerHTML = 'Quicksort is usually the fastest sort in practice, but its speed depends on the pivot. If the pivot splits the list roughly in half, it needs about 1.39 n log₂ n comparisons on average. But if the pivot is always the largest or smallest item, as when the last item of an already sorted list is chosen, each pass removes only one item and the sort takes n²/2 comparisons. Over 300 runs here, the average was <strong>' + fmtN(Math.round(mean)) + '</strong> comparisons' + (inp && !piv ? ', the worst case every time.' : '.') + ' Choosing the pivot at random makes the bad case vanishingly unlikely for any input: a simple use of randomness to protect an algorithm.' +
        NOTE + 'Lists of 200 distinct items; the worst case is 19 900 comparisons.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: decision tree lower bound
     ----------------------------------------------------------------------- */
  FIG['fig-al3-tree'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var perms = [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]], pi = 3;
    var svgWrap = div('', container);
    var act = buttons(container, perms.map(function (p) { return 'a,b,c = ' + p.join(','); }), function (q) { pi = q; act(q); draw(); });
    var out = readout(container);
    act(pi);
    // tree for insertion-style decisions: node = [label, i, j, left(yes i<j), right]
    var T = ['a<b?', 0, 1, ['b<c?', 1, 2, ['a<b<c'], ['a<c?', 0, 2, ['a<c<b'], ['c<a<b']]], ['a<c?', 0, 2, ['b<a<c'], ['b<c?', 1, 2, ['b<c<a'], ['c<b<a']]]];
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Decision tree for sorting three items'), svg = A.svg, fs = A.fs, W = A.W, p = perms[pi], path = [];
      function nd(node, x, y, dx, on) { var leaf = node.length === 1, col = on ? RED : c.muted;
        if (!leaf) { var yes = p[node[1]] < p[node[2]]; [[3, -1], [4, 1]].forEach(function (b) { var onb = on && ((b[0] === 3) === yes); el('line', { x1: x, y1: y + 10, x2: x + b[1] * dx, y2: y + 50, stroke: onb ? RED : c.border, 'stroke-width': onb ? 2.4 : 1.2 }, svg); txt(svg, x + b[1] * dx * 0.5 + b[1] * 10, y + 32, b[0] === 3 ? 'yes' : 'no', { size: fs(9), fill: c.muted, anchor: 'middle' }); nd(node[b[0]], x + b[1] * dx, y + 60, dx / 2, onb); }); if (on) path.push(node[0]); }
        el('rect', { x: x - 34, y: y - 10, width: 68, height: 20, rx: 4, fill: leaf ? (on ? RED : c.raised) : c.surface, stroke: col, 'fill-opacity': leaf && on ? 0.2 : 1 }, svg);
        txt(svg, x, y + 4, node[0], { size: fs(10), fill: on ? RED : c.ink, anchor: 'middle', weight: on ? 700 : 400 }); }
      nd(T, W / 2, 20, Math.min(W / 4, 220), true);
      out.innerHTML = 'Why can no comparison sort beat n log n? Any such algorithm can be drawn as a decision tree: each node is a comparison, each branch an answer, and each leaf one possible ordering. Sorting three items a, b, c must distinguish all 3! = 6 orderings, so the tree needs at least 6 leaves, and a binary tree with 6 leaves has a path of at least ⌈log₂ 6⌉ = <strong>3 comparisons</strong>. For the input ' + p.join(', ') + ', the highlighted path asks ' + path.length + ' questions. For n items there are n! orderings, so some input needs at least log₂ n! ≈ n log₂ n − 1.44 n comparisons. Merge sort meets this bound; only by using more than comparisons, as radix sort does with digits, can it be beaten.' +
        NOTE + 'This tree uses the decisions of insertion sort on three items.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-al3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Binary search needs the list to be…', options: ['Sorted', 'Short', 'Random', 'Numeric'], answer: 0, explanation: 'Otherwise halving fails.' },
      { question: 'Insertion sort on random data takes…', options: ['O(n²)', 'O(n log n)', 'O(n)', 'O(log n)'], answer: 0, explanation: 'About n²/4 comparisons.' },
      { question: 'Insertion sort on an already sorted list takes…', options: ['O(n)', 'O(n²)', 'O(n log n)', 'O(2ⁿ)'], answer: 0, explanation: 'Each item stays put after one comparison.' },
      { question: 'Merge sort works by…', options: ['Sorting halves and merging', 'Swapping neighbours', 'Picking a pivot', 'Guessing'], answer: 0, explanation: 'Divide and conquer.' },
      { question: 'Merge sort’s worst case is…', options: ['O(n log n)', 'O(n²)', 'O(n)', 'O(n³)'], answer: 0, explanation: 'Always balanced.' },
      { question: 'Quicksort’s worst case is…', options: ['O(n²)', 'O(n log n)', 'O(log n)', 'O(n)'], answer: 0, explanation: 'Bad pivots every time.' },
      { question: 'A random pivot protects quicksort against…', options: ['Bad inputs', 'All slowness', 'Memory use', 'Duplicates'], answer: 0, explanation: 'No input is reliably bad.' },
      { question: 'Any comparison sort needs, in the worst case, at least about…', options: ['n log₂ n comparisons', 'n comparisons', 'log n comparisons', 'n² comparisons'], answer: 0, explanation: 'log₂ n! lower bound.' },
      { question: 'Sorting 3 items needs at least how many comparisons in the worst case?', options: ['3', '2', '6', '1'], answer: 0, explanation: '⌈log₂ 6⌉ = 3.' },
      { question: 'Quicksort was invented by…', options: ['Tony Hoare', 'John von Neumann', 'Donald Knuth', 'Ada Lovelace'], answer: 0, explanation: '1961.' }
    ]);
  };
})();
