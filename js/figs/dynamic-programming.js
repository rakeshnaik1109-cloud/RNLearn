/* ==========================================================================
   RNLearn — Algorithms: How Computers Solve Problems | Dynamic Programming, Part 7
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
  var SER_PART = 7;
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
    { name: 'Origins', color: '#b45309' },
    { name: 'Sequences', color: '#2563eb' },
    { name: 'Everywhere', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1950s', icon: '📐', era: 0, sec: 4, title: 'Bellman names a method', text: 'Richard Bellman at the RAND Corporation develops dynamic programming for multistage decisions; his book appears in 1957.' },
    { year: '1962', icon: '🗺️', era: 0, sec: 8, title: 'Held–Karp', text: 'Michael Held and Richard Karp use dynamic programming for the travelling salesman problem, in O(n² 2ⁿ) time.' },
    { year: '1965', icon: '🔤', era: 1, sec: 7, title: 'Edit distance', text: 'Vladimir Levenshtein defines the distance between strings as the fewest insertions, deletions and substitutions.' },
    { year: '1967', icon: '📡', era: 1, sec: 8, title: 'Viterbi algorithm', text: 'Andrew Viterbi decodes noisy signals with a dynamic-programming search, now in every mobile phone.' },
    { year: '1968', icon: '📝', era: 1, sec: 3, title: 'Memo functions', text: 'Donald Michie proposes functions that remember their previous results.' },
    { year: '1970', icon: '🧬', era: 1, sec: 7, title: 'Sequence alignment', text: 'Saul Needleman and Christian Wunsch align protein sequences by dynamic programming.' },
    { year: '1981', icon: '🔬', era: 2, sec: 7, title: 'Local alignment', text: 'Temple Smith and Michael Waterman find the best-matching parts of two sequences.' }
  ];
  FIG['fig-al7-timeline'] = function (figEl) {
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
     Figure: Fibonacci call tree, naive and memoised
     ----------------------------------------------------------------------- */
  FIG['fig-al7-fib'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 6, memo = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['Plain recursion', 'With memoisation'], function (q) { memo = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al7-f-n', label: 'n', min: 2, max: 7, step: 1, value: n, unit: '', onChange: function (x) { n = x; draw(); } });
    var out = readout(container);
    act(memo);
    function build(n) { var seen = {}; function go(k) { var nd = { k: k, kids: [], cached: false }; if (memo && seen[k]) { nd.cached = true; return nd; } if (k >= 2) { nd.kids.push(go(k - 1)); nd.kids.push(go(k - 2)); } seen[k] = 1; return nd; } return go(n); }
    function naiveCalls(n) { var a = 1, b = 1; for (var i = 2; i <= n; i++) { var c = a + b + 1; a = b; b = c; } return b; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Call tree for computing a Fibonacci number'), svg = A.svg, fs = A.fs, W = A.W;
      var T = build(n), leaves = 0, depth = 0, nodes = [];
      (function lay(nd, d) { depth = Math.max(depth, d); if (!nd.kids.length) { nd.x = leaves++; } else { nd.kids.forEach(function (k) { lay(k, d + 1); }); nd.x = (nd.kids[0].x + nd.kids[nd.kids.length - 1].x) / 2; } nd.d = d; nodes.push(nd); })(T, 0);
      var sx = (W - 40) / Math.max(1, leaves - 1), sy = Math.min(46, 200 / Math.max(1, depth)), r = Math.min(12, sx * 0.42);
      function P(nd) { return [20 + nd.x * sx, 18 + nd.d * sy]; }
      nodes.forEach(function (nd) { nd.kids.forEach(function (k) { var a = P(nd), b = P(k); el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c.border }, svg); }); });
      var cnt = {}; nodes.forEach(function (nd) { if (!nd.cached) cnt[nd.k] = (cnt[nd.k] || 0) + 1; });
      nodes.forEach(function (nd) { var p = P(nd), col = nd.cached ? c.muted : (cnt[nd.k] > 1 ? RED : BLUE); el('circle', { cx: p[0], cy: p[1], r: r, fill: col, 'fill-opacity': nd.cached ? 0.4 : 0.85 }, svg); if (r > 6) txt(svg, p[0], p[1] + 4, nd.k, { size: fs(9), fill: '#fff', anchor: 'middle', weight: 700 }); });
      var calls = nodes.length;
      out.innerHTML = 'The Fibonacci numbers obey F(n) = F(n − 1) + F(n − 2). Written directly as a recursive function, computing F(' + n + ') makes <strong>' + calls + ' calls</strong>, because the same subproblems are solved again and again (red). The number of calls grows like 1.618<sup>n</sup>: F(30) needs ' + fmtN(naiveCalls(30)) + ' calls and F(50) about ' + sci(naiveCalls(50), 1) + '. <strong>Memoisation</strong> stores each answer the first time it is computed, so later calls just look it up (grey): F(n) then needs only 2n − 1 calls. This is the heart of dynamic programming: overlapping subproblems solved once.' +
        NOTE + 'Each circle is one call, labelled with its argument; red marks a subproblem solved more than once.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: making change
     ----------------------------------------------------------------------- */
  FIG['fig-al7-coin'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var set = 0, amt = 6;
    var SETS = [[1, 3, 4], [1, 2, 5, 10, 20, 50], [1, 5, 10, 25], [1, 7, 10]];
    var svgWrap = div('', container);
    var act = buttons(container, SETS.map(function (s) { return 'Coins ' + s.join(', '); }), function (q) { set = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al7-c-a', label: 'Amount', min: 1, max: 40, step: 1, value: amt, unit: '', onChange: function (x) { amt = x; draw(); } });
    var out = readout(container);
    act(set);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 220, 'Fewest coins for each amount'), svg = A.svg, fs = A.fs, W = A.W, S = SETS[set];
      var best = [0], from = [0]; for (var a = 1; a <= 40; a++) { best[a] = Infinity; S.forEach(function (cn) { if (cn <= a && best[a - cn] + 1 < best[a]) { best[a] = best[a - cn] + 1; from[a] = cn; } }); }
      function greedy(a) { var k = 0, used = []; S.slice().sort(function (x, y) { return y - x; }).forEach(function (cn) { while (a >= cn) { a -= cn; k++; used.push(cn); } }); return used; }
      var ym = 0; for (a = 1; a <= 40; a++) ym = Math.max(ym, greedy(a).length); ym = Math.ceil(ym / 2) * 2;
      var o = wide({ L: 40, R: W - 12, T: 12, B: 186, x0: -0.5, x1: 40.5, y0: 0, y1: ym, xl: 'amount', yl: 'coins', xt: [[0, '0'], [10, '10'], [20, '20'], [30, '30'], [40, '40']], yt: niceTicks(0, ym, 4) }, W), ax = plotAxes(svg, c, fs, o), bw = ax.X(1) - ax.X(0);
      for (a = 1; a <= 40; a++) { var g = greedy(a).length, on = a === amt; el('rect', { x: ax.X(a) - bw * 0.4, y: ax.Y(g), width: bw * 0.8, height: ax.Y(0) - ax.Y(g), fill: 'none', stroke: g > best[a] ? RED : c.border, 'stroke-width': g > best[a] ? 1.6 : 1 }, svg); el('rect', { x: ax.X(a) - bw * 0.4, y: ax.Y(best[a]), width: bw * 0.8, height: ax.Y(0) - ax.Y(best[a]), fill: on ? AMBER : BLUE, 'fill-opacity': 0.75 }, svg); }
      var used = [], x = amt; while (x > 0) { used.push(from[x]); x -= from[x]; }
      var gu = greedy(amt), fails = 0; for (a = 1; a <= 40; a++) if (greedy(a).length > best[a]) fails++;
      out.innerHTML = 'What is the fewest coins that make a given amount? Dynamic programming builds a table from the bottom up: the best for amount a is one coin plus the best for a minus that coin, tried for each coin. Every entry uses only smaller, already solved entries. For ' + amt + ' with coins ' + S.join(', ') + ': <strong>' + best[amt] + ' coins</strong> (' + used.join(' + ') + '). The greedy rule, always take the largest coin that fits, gives ' + gu.length + ' (' + gu.join(' + ') + ')' + (gu.length > best[amt] ? ', which is <strong>not optimal</strong>.' : ', which is optimal here.') + ' For this coin set, greedy fails for ' + fails + ' of the amounts 1 to 40.' +
        NOTE + 'Filled bars: the optimum; outlines: greedy, red where greedy uses more coins.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: knapsack
     ----------------------------------------------------------------------- */
  FIG['fig-al7-knap'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var cap = 10, CM = 20;
    var IT = [['Tent', 5, 10], ['Stove', 4, 40], ['Camera', 6, 30], ['Food', 3, 50], ['Book', 2, 12], ['Rope', 7, 42]];
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al7-k-c', label: 'Capacity', min: 1, max: CM, step: 1, value: cap, unit: ' kg', onChange: function (x) { cap = x; draw(); } });
    var out = readout(container);
    var n = IT.length, V = []; for (var i = 0; i <= n; i++) { V.push([]); for (var w = 0; w <= CM; w++) { if (!i || !w) { V[i][w] = 0; continue; } var it = IT[i - 1]; V[i][w] = V[i - 1][w]; if (it[1] <= w) V[i][w] = Math.max(V[i][w], V[i - 1][w - it[1]] + it[2]); } }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Dynamic-programming table for the knapsack problem'), svg = A.svg, fs = A.fs, W = A.W;
      var L = 70, cw = (W - L - 10) / (CM + 1), ch = 26, top = 24, mx = V[n][CM], pick = {}, w = cap;
      for (var i = n; i > 0; i--) if (V[i][w] !== V[i - 1][w]) { pick[i] = 1; w -= IT[i - 1][1]; }
      var trace = {}; w = cap; for (i = n; i >= 0; i--) { trace[i + ',' + w] = 1; if (i && pick[i]) w -= IT[i - 1][1]; }
      for (var x = 0; x <= CM; x++) txt(svg, L + x * cw + cw / 2, top - 6, x, { size: fs(8), fill: x === cap ? c.ink : c.muted, anchor: 'middle', weight: x === cap ? 700 : 400 });
      for (i = 0; i <= n; i++) { txt(svg, L - 6, top + i * ch + ch * 0.65, i ? IT[i - 1][0] + ' ' + IT[i - 1][1] + '/' + IT[i - 1][2] : 'none', { size: fs(9), fill: pick[i] ? GREEN : c.ink2, anchor: 'end', weight: pick[i] ? 700 : 400 });
        for (x = 0; x <= CM; x++) { var on = trace[i + ',' + x]; el('rect', { x: L + x * cw, y: top + i * ch, width: cw - 1, height: ch - 1, fill: on ? AMBER : BLUE, 'fill-opacity': on ? 0.9 : 0.08 + 0.6 * V[i][x] / mx }, svg); if (cw > 18) txt(svg, L + x * cw + cw / 2, top + i * ch + ch * 0.65, V[i][x], { size: fs(8), fill: c.ink, anchor: 'middle' }); } }
      var gw = 0, gv = 0, gl = []; IT.map(function (it, k) { return [it[2] / it[1], k]; }).sort(function (a, b) { return b[0] - a[0]; }).forEach(function (q) { var it = IT[q[1]]; if (gw + it[1] <= cap) { gw += it[1]; gv += it[2]; gl.push(it[0]); } });
      var chosen = IT.filter(function (it, k) { return pick[k + 1]; }).map(function (it) { return it[0]; });
      out.innerHTML = 'The <strong>knapsack problem</strong>: choose items, each with a weight and a value, to carry the most value within a weight limit. The table’s entry in row i and column w is the best value using the first i items with capacity w; each entry is the better of skipping item i or taking it and adding the best for the remaining capacity. For ' + cap + ' kg the best is <strong>' + V[n][cap] + '</strong>, from ' + (chosen.length ? chosen.join(', ') : 'nothing') + '. Taking items greedily by value per kilogram gives ' + gv + (gv < V[n][cap] ? ', <strong>less than the optimum</strong>.' : ', the same here.') + ' The table has n × W entries, so the time is O(nW): fast for small capacities, but W can be exponential in the number of digits used to write it.' +
        NOTE + 'Items show weight/value; amber cells trace back the optimal choice; synthetic items.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: edit distance
     ----------------------------------------------------------------------- */
  FIG['fig-al7-edit'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var PAIRS = [['kitten', 'sitting'], ['sunday', 'saturday'], ['intention', 'execution'], ['GATTACA', 'GCATGCA']], pi = 0;
    var svgWrap = div('', container);
    var act = buttons(container, PAIRS.map(function (p) { return p[0] + ' → ' + p[1]; }), function (q) { pi = q; act(q); draw(); });
    var out = readout(container);
    act(pi);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 290, 'Edit distance table with the optimal path'), svg = A.svg, fs = A.fs, W = A.W, a = PAIRS[pi][0], b = PAIRS[pi][1], m = a.length, n = b.length, D = [], i, j;
      for (i = 0; i <= m; i++) { D.push([]); for (j = 0; j <= n; j++) D[i][j] = !i ? j : !j ? i : Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); }
      var path = {}, ops = []; i = m; j = n; path[i + ',' + j] = 1;
      while (i || j) { if (i && j && D[i][j] === D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { ops.push([a[i - 1], b[j - 1], a[i - 1] === b[j - 1] ? ' ' : '*']); i--; j--; } else if (i && D[i][j] === D[i - 1][j] + 1) { ops.push([a[i - 1], '–', 'd']); i--; } else { ops.push(['–', b[j - 1], 'i']); j--; } path[i + ',' + j] = 1; }
      ops.reverse();
      var cs = Math.min(26, (W * 0.62 - 30) / (n + 2), 200 / (m + 2)), x0 = 20, y0 = 10;
      for (j = 0; j < n; j++) txt(svg, x0 + (j + 2) * cs + cs / 2, y0 + cs * 0.7, b[j], { size: fs(10), fill: c.ink, anchor: 'middle', weight: 700 });
      for (i = 0; i < m; i++) txt(svg, x0 + cs / 2, y0 + (i + 2) * cs + cs * 0.7, a[i], { size: fs(10), fill: c.ink, anchor: 'middle', weight: 700 });
      for (i = 0; i <= m; i++) for (j = 0; j <= n; j++) { var on = path[i + ',' + j]; el('rect', { x: x0 + (j + 1) * cs, y: y0 + (i + 1) * cs, width: cs - 1, height: cs - 1, fill: on ? AMBER : BLUE, 'fill-opacity': on ? 0.8 : 0.06 + 0.04 * D[i][j] }, svg); txt(svg, x0 + (j + 1) * cs + cs / 2, y0 + (i + 1) * cs + cs * 0.68, D[i][j], { size: fs(9), fill: c.ink, anchor: 'middle' }); }
      var ax0 = x0 + (n + 2) * cs + 30, aw = Math.min(22, (W - ax0 - 10) / ops.length);
      ops.forEach(function (op, k) { var x = ax0 + k * aw + aw / 2, col = op[2] === ' ' ? GREEN : op[2] === '*' ? AMBER : RED; txt(svg, x, 70, op[0], { size: fs(13), fill: c.ink, anchor: 'middle', font: 'monospace' }); txt(svg, x, 94, op[2] === ' ' ? '|' : op[2] === '*' ? 's' : op[2], { size: fs(11), fill: col, anchor: 'middle', font: 'monospace', weight: 700 }); txt(svg, x, 118, op[1], { size: fs(13), fill: c.ink, anchor: 'middle', font: 'monospace' }); });
      txt(svg, ax0, 50, 'alignment', { size: fs(10), fill: c.muted, anchor: 'start' });
      var ns = ops.filter(function (o) { return o[2] === '*'; }).length, nd = ops.filter(function (o) { return o[2] === 'd'; }).length, ni = ops.filter(function (o) { return o[2] === 'i'; }).length;
      out.innerHTML = 'The <strong>edit distance</strong> between two strings is the fewest single-letter insertions, deletions and substitutions that turn one into the other. Entry (i, j) of the table is the distance between the first i letters of one word and the first j of the other, found from its three neighbours above and to the left. The bottom-right entry is the answer: <strong>' + D[m][n] + '</strong> for ' + a + ' → ' + b + ' (' + ns + ' substitution' + (ns === 1 ? '' : 's') + ', ' + nd + ' deletion' + (nd === 1 ? '' : 's') + ', ' + ni + ' insertion' + (ni === 1 ? '' : 's') + '). Tracing back the amber cells gives the alignment. The table has (m + 1)(n + 1) entries, so the time is O(mn). Spell checkers, file comparison tools and DNA alignment all use this idea.' +
        NOTE + 'In the alignment, | marks a match, s a substitution, d a deletion and i an insertion.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-al7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Dynamic programming works when subproblems…', options: ['Overlap and combine into optimal solutions', 'Are all different', 'Are random', 'Cannot be stored'], answer: 0, explanation: 'Overlapping subproblems, optimal substructure.' },
      { question: 'Plain recursive Fibonacci takes time that grows…', options: ['Exponentially', 'Linearly', 'Logarithmically', 'Not at all'], answer: 0, explanation: 'Like 1.618ⁿ.' },
      { question: 'Memoised Fibonacci makes about how many calls for F(n)?', options: ['2n', 'n²', '2ⁿ', 'log n'], answer: 0, explanation: '2n − 1.' },
      { question: 'With coins 1, 3, 4, the fewest coins for 6 is…', options: ['2', '3', '4', '6'], answer: 0, explanation: '3 + 3.' },
      { question: 'Greedy change-making is always optimal for…', options: ['Some coin systems only', 'All coin systems', 'No coin systems', 'Only prime coins'], answer: 0, explanation: 'E.g. it fails for 1, 3, 4.' },
      { question: 'The 0/1 knapsack DP takes time…', options: ['O(nW)', 'O(n)', 'O(2ⁿ) always', 'O(log W)'], answer: 0, explanation: 'Items times capacity.' },
      { question: 'The edit distance between kitten and sitting is…', options: ['3', '2', '4', '7'], answer: 0, explanation: 'k→s, e→i, insert g.' },
      { question: 'Edit distance of strings of lengths m and n takes…', options: ['O(mn)', 'O(m + n)', 'O(2ᵐ)', 'O(1)'], answer: 0, explanation: 'Fill the table.' },
      { question: 'Who coined “dynamic programming”?', options: ['Richard Bellman', 'Edsger Dijkstra', 'Alan Turing', 'Donald Knuth'], answer: 0, explanation: 'At RAND, 1950s.' },
      { question: 'The Viterbi algorithm is used for…', options: ['Decoding noisy signals', 'Sorting', 'Hashing', 'Multiplying matrices'], answer: 0, explanation: 'In phones and speech recognition.' }
    ]);
  };
})();
