/* ==========================================================================
   RNLearn — Algorithms: How Computers Solve Problems | Hard Problems, Part 9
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
  var SER_PART = 9;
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
    { name: 'Early hints', color: '#b45309' },
    { name: 'The theory', color: '#2563eb' },
    { name: 'Living with hardness', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1954', icon: '🗺️', era: 0, sec: 3, title: '49 cities', text: 'George Dantzig, Ray Fulkerson and Selmer Johnson solve a 49-city travelling salesman problem with linear programming.' },
    { year: '1956', icon: '✉️', era: 0, sec: 5, title: 'Gödel’s letter', text: 'Kurt Gödel asks John von Neumann, in a letter, whether proofs could be found in time proportional to their length or its square.' },
    { year: '1965', icon: '🧭', era: 0, sec: 4, title: 'Good algorithms', text: 'Jack Edmonds argues that polynomial-time algorithms are the “good” ones, and conjectures that the travelling salesman problem has none.' },
    { year: '1971', icon: '🔑', era: 1, sec: 6, title: 'Cook’s theorem', text: 'Stephen Cook proves that satisfiability is NP-complete.' },
    { year: '1972', icon: '🕸️', era: 1, sec: 6, title: 'Karp’s 21 problems', text: 'Richard Karp shows that 21 well-known problems are NP-complete.' },
    { year: '1973', icon: '🇷🇺', era: 1, sec: 6, title: 'Levin', text: 'Leonid Levin independently publishes the same theory in the Soviet Union.' },
    { year: '1979', icon: '📕', era: 2, sec: 8, title: 'Garey and Johnson', text: 'Michael Garey and David Johnson’s book catalogues hundreds of NP-complete problems.' },
    { year: '2000', icon: '🏆', era: 2, sec: 5, title: 'Millennium Prize', text: 'The Clay Mathematics Institute offers one million dollars for settling P versus NP.' }
  ];
  FIG['fig-al9-timeline'] = function (figEl) {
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
     Figure: travelling salesman
     ----------------------------------------------------------------------- */
  FIG['fig-al9-tsp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 9, meth = 0, seed = 2;
    var svgWrap = div('', container);
    var act = buttons(container, ['Nearest neighbour', 'Nearest neighbour + 2-opt', 'Exact (try every tour)'], function (q) { meth = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al9-t-n', label: 'Cities', min: 5, max: 40, step: 1, value: n, unit: '', onChange: function (x) { n = x; draw(); } });
    var out = readout(container);
    act(meth);
    function fact(k) { var f = 1; for (var i = 2; i <= k; i++) f *= i; return f; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Cities and a tour through them'), svg = A.svg, fs = A.fs, W = A.W, r = rng(seed), P = [];
      for (var i = 0; i < 40; i++) P.push([30 + r() * (W - 60), 20 + r() * 210]); P = P.slice(0, n);
      function d(a, b) { return Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]); }
      function len(t) { var s = 0; for (var k = 0; k < t.length; k++) s += d(t[k], t[(k + 1) % t.length]); return s; }
      var nn = [0], used = { 0: 1 }; while (nn.length < n) { var last = nn[nn.length - 1], bj = -1, bd = Infinity; for (var j = 0; j < n; j++) if (!used[j] && d(last, j) < bd) { bd = d(last, j); bj = j; } nn.push(bj); used[bj] = 1; }
      function twoOpt(t) { t = t.slice(); var imp = true; while (imp) { imp = false; for (var a = 0; a < n - 1; a++) for (var b = a + 2; b < n; b++) { if (a === 0 && b === n - 1) continue; var p = t[a], q = t[a + 1], u = t[b], v = t[(b + 1) % n]; if (d(p, u) + d(q, v) < d(p, q) + d(u, v) - 1e-9) { var seg = t.slice(a + 1, b + 1).reverse(); for (var k = 0; k < seg.length; k++) t[a + 1 + k] = seg[k]; imp = true; } } } return t; }
      var tour, note = '', exact = null;
      if (n <= 10) { var best = Infinity, bt = null, rest = []; for (i = 1; i < n; i++) rest.push(i);
        (function perm(arr, k) { if (k === arr.length) { if (arr[0] < arr[arr.length - 1]) { var t = [0].concat(arr), L = len(t); if (L < best) { best = L; bt = t; } } return; } for (var q = k; q < arr.length; q++) { var tmp = arr[k]; arr[k] = arr[q]; arr[q] = tmp; perm(arr, k + 1); tmp = arr[k]; arr[k] = arr[q]; arr[q] = tmp; } })(rest, 0); exact = bt; }
      if (meth === 0) tour = nn; else if (meth === 1) tour = twoOpt(nn); else tour = exact || twoOpt(nn);
      polyline(svg, tour.concat([tour[0]]).map(function (k) { return P[k]; }), { stroke: meth === 2 && exact ? GREEN : BLUE, 'stroke-width': 2.2 });
      P.forEach(function (p, k) { el('circle', { cx: p[0], cy: p[1], r: 5, fill: k === 0 ? RED : c.ink }, svg); });
      var tours = fact(n - 1) / 2, secs = tours / 1e9;
      out.innerHTML = 'The <strong>travelling salesman problem</strong>: find the shortest round trip visiting every city once. There are (n − 1)!/2 different tours, so ' + n + ' cities give <strong>' + (tours < 1e6 ? fmtN(tours) : sci(tours, 2)) + ' tours</strong>; checking a billion per second would take ' + duration(secs) + '. Tour length here: <strong>' + fmtN(Math.round(len(tour))) + '</strong>' + (exact ? ' (the optimum is ' + fmtN(Math.round(len(exact))) + ')' : '') + '. ' + (meth === 0 ? 'Nearest neighbour, always going to the closest unvisited city, is fast but typically about 25 % too long.' : meth === 1 ? '2-opt then repeatedly uncrosses pairs of edges until no swap helps, usually getting within a few per cent of the best.' : exact ? 'Trying every tour guarantees the best, but only for small n.' : 'Beyond 10 cities, trying every tour is hopeless here, so the 2-opt tour is shown instead.') + ' No algorithm is known that always finds the best tour in polynomial time.' +
        NOTE + 'Red: the starting city; synthetic cities, lengths in screen units.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: checking is easy, finding is hard (subset sum)
     ----------------------------------------------------------------------- */
  FIG['fig-al9-cert'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var show = false, n = 30;
    var NUMS = [267, 493, 869, 961, 1000, 1153, 1246, 1598, 1766, 1922, 2109, 2333], PICK = [1, 3, 6, 9, 11], TARGET = 0; PICK.forEach(function (k) { TARGET += NUMS[k]; });
    var svgWrap = div('', container);
    var act = buttons(container, ['Hide the certificate', 'Show a certificate'], function (q) { show = q === 1; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al9-c-n', label: 'Numbers in the list n', min: 5, max: 80, step: 1, value: n, unit: '', onChange: function (x) { n = x; draw(); } });
    var out = readout(container);
    act(0);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'A subset-sum puzzle and the cost of checking against searching'), svg = A.svg, fs = A.fs, W = A.W, half = W < 560 ? W : W * 0.48;
      var cw = Math.min(64, (half - 20) / 4);
      NUMS.forEach(function (v, k) { var x = 10 + (k % 4) * cw, y = 30 + Math.floor(k / 4) * 40, on = show && PICK.indexOf(k) >= 0; el('rect', { x: x, y: y, width: cw - 6, height: 30, rx: 5, fill: on ? GREEN : c.raised, stroke: c.border, 'fill-opacity': on ? 0.8 : 1 }, svg); txt(svg, x + (cw - 6) / 2, y + 20, v, { size: fs(11), fill: on ? '#fff' : c.ink, anchor: 'middle', weight: 700 }); });
      txt(svg, 10, 18, 'Which numbers add up to ' + fmtN(TARGET) + '?', { size: fs(11), fill: c.ink, anchor: 'start', weight: 700 });
      if (show) txt(svg, 10, 175, PICK.map(function (k) { return NUMS[k]; }).join(' + ') + ' = ' + fmtN(TARGET) + ' ✓', { size: fs(10), fill: GREEN, anchor: 'start' });
      if (W >= 560) { var o = { L: half + 50, R: W - 14, T: 14, B: 210, x0: 5, x1: 80, y0: 0, y1: 25, xl: 'list size n', yl: 'steps (log₁₀)', xt: [[20, '20'], [40, '40'], [60, '60'], [80, '80']], yt: [[0, '1'], [5, '10⁵'], [10, '10¹⁰'], [15, '10¹⁵'], [20, '10²⁰'], [25, '10²⁵']] }, ax = plotAxes(svg, c, fs, o);
        fplot(svg, ax, o, function (x) { return x * Math.log10(2); }, { stroke: RED, 'stroke-width': 2.4 }, 80);
        fplot(svg, ax, o, function (x) { return Math.log10(x); }, { stroke: GREEN, 'stroke-width': 2.4 }, 80);
        el('line', { x1: ax.X(n), x2: ax.X(n), y1: o.T, y2: o.B, stroke: c.muted, 'stroke-dasharray': '3 3' }, svg);
        vleg(svg, [[RED, 'search all subsets: 2ⁿ'], [GREEN, 'check one answer: n']], o.L + 10, o.T + 8, fs, c.ink2); }
      out.innerHTML = 'Finding numbers in a list that add up to a target, the <strong>subset-sum</strong> problem, seems to require searching through subsets: a list of n numbers has 2<sup>n</sup> of them, ' + sci(Math.pow(2, n), 2) + ' for n = ' + n + '. But if someone hands you an answer, a <strong>certificate</strong>, checking it takes just n additions. Problems whose answers can be checked quickly form the class <strong>NP</strong>; those that can be solved quickly form <strong>P</strong>. Every problem in P is in NP. Whether the reverse holds, whether quick checking always implies quick finding, is the <strong>P versus NP</strong> question.' +
        NOTE + 'Synthetic numbers; smarter searches exist but no known method is polynomial in general.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the web of reductions
     ----------------------------------------------------------------------- */
  FIG['fig-al9-red'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NODES = { SAT: [0.5, 0.08, null, 'Satisfiability: can true/false values be chosen to make a logical formula true? Cook proved every NP problem reduces to it.'], '3-SAT': [0.5, 0.3, 'SAT', 'Satisfiability with three literals per clause; any formula can be rewritten this way.'], Clique: [0.15, 0.55, '3-SAT', 'Does a network contain k people who all know each other?'], 'Vertex cover': [0.15, 0.82, 'Clique', 'Can k vertices touch every edge? Guards watching every corridor.'], '3-colouring': [0.4, 0.55, '3-SAT', 'Can a map be coloured with three colours so neighbours differ?'], 'Hamiltonian cycle': [0.65, 0.55, '3-SAT', 'Is there a round trip visiting every vertex exactly once?'], TSP: [0.65, 0.82, 'Hamiltonian cycle', 'Is there a tour shorter than a given length? Hamiltonian cycle is the special case with equal distances.'], 'Subset sum': [0.88, 0.55, '3-SAT', 'Do some of these numbers add up to the target?'], Knapsack: [0.88, 0.82, 'Subset sum', 'Can items within a weight limit reach a given value?'] };
    var names = Object.keys(NODES), sel = 'TSP';
    var svgWrap = div('', container);
    var act = buttons(container, names, function (q) { sel = names[q]; act(q); draw(); });
    var out = readout(container);
    act(names.indexOf(sel));
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'A tree of reductions between NP-complete problems'), svg = A.svg, fs = A.fs, W = A.W, chain = {}, k = sel;
      while (k) { chain[k] = 1; k = NODES[k][2]; }
      function P(nm) { return [W * NODES[nm][0], 240 * NODES[nm][1] + 6]; }
      names.forEach(function (nm) { var p = NODES[nm][2]; if (p) { var a = P(p), b = P(nm), on = chain[nm] && chain[p]; arrow(svg, a[0], a[1] + 12, b[0], b[1] - 12, on ? RED : c.muted, on ? 2.4 : 1.2); } });
      names.forEach(function (nm) { var p = P(nm), on = chain[nm], w = Math.min(130, W * 0.2); el('rect', { x: p[0] - w / 2, y: p[1] - 12, width: w, height: 24, rx: 6, fill: on ? RED : c.surface, stroke: on ? RED : c.border, 'fill-opacity': on ? 0.15 : 1 }, svg); txt(svg, p[0], p[1] + 4, nm, { size: fs(10), fill: on ? RED : c.ink, anchor: 'middle', weight: on ? 700 : 400 }); });
      var path = []; k = sel; while (k) { path.unshift(k); k = NODES[k][2]; }
      out.innerHTML = '<strong>' + sel + '.</strong> ' + NODES[sel][3] + ' A <strong>reduction</strong> turns any instance of one problem into an instance of another, quickly, so that the answers agree. An arrow from A to B means that a fast method for B would give a fast method for A, so B is at least as hard. Following ' + path.join(' → ') + ', every problem in NP reduces to ' + sel + ', which makes it <strong>NP-complete</strong>: if any one of these problems had a polynomial-time algorithm, they all would, and P would equal NP.' +
        NOTE + 'Simplified from the reductions of Cook (1971) and Karp (1972); the decision versions of TSP and knapsack are shown.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: SAT phase transition
     ----------------------------------------------------------------------- */
  FIG['fig-al9-sat'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ratio = 4.3, NV = [8, 12], RS = [], DATA = null;
    for (var q = 2; q <= 7.001; q += 0.25) RS.push(q);
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al9-s-r', label: 'Clauses per variable', min: 2, max: 7, step: 0.25, value: ratio, unit: '', onChange: function (x) { ratio = x; draw(); } });
    var out = readout(container);
    function solve(nv, cl) { var cnt = 0; function rec(asg, k) { cnt++; for (var i = 0; i < cl.length; i++) { var c0 = cl[i], sat = false, open = false; for (var j = 0; j < 3; j++) { var v = Math.abs(c0[j]) - 1; if (v >= k) { open = true; continue; } if ((c0[j] > 0) === !!((asg >> v) & 1)) { sat = true; break; } } if (!sat && !open) return false; } if (k === nv) return true; return rec(asg, k + 1) || rec(asg | (1 << k), k + 1); } var res = rec(0, 0); return [res, cnt]; }
    function compute() { DATA = NV.map(function (nv, ni) { var r = rng(77 + ni); return RS.map(function (ra) { var m = Math.round(ra * nv), ok = 0, work = 0, T = 50; for (var t = 0; t < T; t++) { var cl = []; for (var i = 0; i < m; i++) { var vs = []; while (vs.length < 3) { var v = 1 + Math.floor(r() * nv); if (vs.indexOf(v) < 0) vs.push(v); } cl.push(vs.map(function (v) { return r() < 0.5 ? v : -v; })); } var s = solve(nv, cl); if (s[0]) ok++; work += s[1]; } return [ok / T, work / T]; }); }); }
    function draw() {
      if (!DATA) compute();
      var c = C(), A = newSVG(svgWrap, container, 240, 'Fraction of random formulas that are satisfiable'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 50, R: W - 20, T: 14, B: 196, x0: 2, x1: 7, y0: 0, y1: 1, xl: 'clauses per variable', yl: 'fraction satisfiable', xt: [[2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6'], [7, '7']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      var cols = [BLUE, PURPLE];
      DATA.forEach(function (D, ni) { polyline(svg, D.map(function (d, k) { return [ax.X(RS[k]), ax.Y(d[0])]; }), { stroke: cols[ni], 'stroke-width': 2.4 });
      });
      el('line', { x1: ax.X(ratio), x2: ax.X(ratio), y1: o.T, y2: o.B, stroke: c.muted, 'stroke-dasharray': '3 3' }, svg);
      el('line', { x1: ax.X(4.27), x2: ax.X(4.27), y1: o.T, y2: o.B, stroke: AMBER, 'stroke-width': 1.5 }, svg); txt(svg, ax.X(4.27) + 4, o.B - 6, '4.27', { size: fs(9), fill: AMBER, anchor: 'start' });
      vleg(svg, [[BLUE, '8 variables'], [PURPLE, '12 variables']], o.R - 120, o.T + 8, fs, c.ink2);
      var k = Math.round((ratio - 2) / 0.25), f8 = DATA[0][k][0], f12 = DATA[1][k][0];
      out.innerHTML = 'NP-complete does not mean every instance is hard. For random 3-SAT formulas, the ratio of clauses to variables decides. With few clauses, almost every formula is satisfiable and a search quickly finds a solution; with many, contradictions appear fast. For large formulas there is a sharp switch near 4.27 clauses per variable, from almost all satisfiable to almost all unsatisfiable, and experiments show that the instances needing the most search sit at this <strong>phase transition</strong>. At ' + ratio + ' clauses per variable, ' + Math.round(f8 * 100) + ' % of formulas with 8 variables and ' + Math.round(f12 * 100) + ' % with 12 are satisfiable. For small formulas like these the switch is spread out and sits a little above 4.27; with more variables it becomes sharper and moves toward it.' +
        NOTE + '50 random formulas per point, each decided by backtracking search.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-al9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'P is the class of problems that can be…', options: ['Solved in polynomial time', 'Checked in polynomial time', 'Never solved', 'Solved by guessing'], answer: 0, explanation: 'Efficiently solvable.' },
      { question: 'NP is the class of problems whose answers can be…', options: ['Checked in polynomial time', 'Found in polynomial time', 'Proved impossible', 'Computed exactly'], answer: 0, explanation: 'Given a certificate.' },
      { question: 'NP stands for…', options: ['Nondeterministic polynomial', 'Not polynomial', 'Numerical problem', 'Network path'], answer: 0, explanation: 'Not “not polynomial”.' },
      { question: 'The first problem proved NP-complete was…', options: ['Satisfiability', 'TSP', 'Sorting', 'Shortest path'], answer: 0, explanation: 'Cook, 1971.' },
      { question: 'If one NP-complete problem had a polynomial algorithm…', options: ['P would equal NP', 'Nothing would change', 'Sorting would get faster', 'NP would vanish'], answer: 0, explanation: 'All reduce to it.' },
      { question: 'How many tours are there for 10 cities?', options: ['181 440', '3 628 800', '100', '1 024'], answer: 0, explanation: '9!/2.' },
      { question: 'A reduction from A to B shows that…', options: ['B is at least as hard as A', 'A is harder than B', 'They are unrelated', 'B is in P'], answer: 0, explanation: 'Solving B solves A.' },
      { question: 'The 2-opt heuristic…', options: ['Uncrosses tour edges', 'Tries all tours', 'Sorts cities', 'Is exact'], answer: 0, explanation: 'Local improvement.' },
      { question: 'Random 3-SAT is hardest near…', options: ['4.27 clauses per variable', '1 clause per variable', '10 clauses per variable', 'Any ratio equally'], answer: 0, explanation: 'Phase transition.' },
      { question: 'The prize for settling P versus NP is…', options: ['One million dollars', 'A Turing Award only', 'Nothing', 'One billion dollars'], answer: 0, explanation: 'Clay Millennium Prize.' }
    ]);
  };
})();
