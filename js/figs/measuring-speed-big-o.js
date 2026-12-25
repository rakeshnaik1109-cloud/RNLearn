/* ==========================================================================
   RNLearn — Algorithms: How Computers Solve Problems | Measuring Speed, Part 2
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
  var SER_PART = 2;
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
    { name: 'Notation', color: '#b45309' },
    { name: 'Complexity', color: '#2563eb' },
    { name: 'Practice', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1894', icon: '🅾️', era: 0, sec: 4, title: 'Bachmann’s O', text: 'Paul Bachmann introduces the O symbol in a book on number theory.' },
    { year: '1909', icon: '📗', era: 0, sec: 4, title: 'Landau', text: 'Edmund Landau popularises O and adds little o.' },
    { year: '1965', icon: '⏱️', era: 1, sec: 3, title: 'Computational complexity', text: 'Juris Hartmanis and Richard Stearns measure the time a computation needs as a function of input size.' },
    { year: '1965', icon: '🌸', era: 1, sec: 6, title: 'Efficient means polynomial', text: 'Jack Edmonds and Alan Cobham propose polynomial time as the mark of an efficient algorithm.' },
    { year: '1976', icon: 'Θ', era: 0, sec: 4, title: 'Big Theta', text: 'Donald Knuth argues for O, Ω and Θ as standard notation for the analysis of algorithms.' },
    { year: '2011', icon: '🔬', era: 2, sec: 7, title: 'Doubling experiments', text: 'Textbooks teach measuring running times as inputs double to estimate growth rates.' }
  ];
  FIG['fig-al2-timeline'] = function (figEl) {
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

  var GROW = [['log n', function (n) { return Math.log2(n); }, TEAL], ['n', function (n) { return n; }, BLUE], ['n log n', function (n) { return n * Math.log2(n); }, GREEN], ['n²', function (n) { return n * n; }, AMBER], ['n³', function (n) { return n * n * n; }, RED], ['2ⁿ', function (n) { return Math.pow(2, n); }, PURPLE]];

  /* -----------------------------------------------------------------------
     Figure: growth rates
     ----------------------------------------------------------------------- */
  FIG['fig-al2-grow'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var nmax = 20, logy = false;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al2-g-n', label: 'Largest n shown', min: 4, max: 100, step: 1, value: nmax, unit: '', onChange: function (x) { nmax = x; draw(); } });
    var act = buttons(container, ['Linear scale', 'Logarithmic scale'], function (q) { logy = q === 1; act(q); draw(); });
    var out = readout(container);
    act(0);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Growth of common running-time functions'), svg = A.svg, fs = A.fs, W = A.W;
      var ymax = logy ? Math.max(3, Math.ceil(Math.log10(Math.pow(2, nmax)))) : nmax * nmax, yt = logy ? niceTicks(0, ymax, 5).map(function (t) { return [t[0], t[0] === 0 ? '1' : '10' + sup(t[0])]; }) : niceTicks(0, ymax, 5);
      var o = wide({ L: 54, R: W - 70, T: 14, B: 206, x0: 1, x1: nmax, y0: 0, y1: ymax, xl: 'input size n', yl: logy ? 'steps (log scale)' : 'steps', xt: niceTicks(0, nmax, 5).filter(function (t) { return t[0] >= 1; }), yt: yt }, W), ax = plotAxes(svg, c, fs, o);
      var clip = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), used = [];
      GROW.forEach(function (g) { var pts = []; for (var i = 0; i <= 200; i++) { var n = 1 + (nmax - 1) * i / 200, v = g[1](n); pts.push([ax.X(n), ax.Y(logy ? Math.log10(Math.max(1, v)) : Math.min(v, ymax * 2))]); } polyline(clip, pts, { stroke: g[2], 'stroke-width': 2.4 });
        var ve = g[1](nmax), yy = logy ? Math.log10(Math.max(1, ve)) : ve; if (yy <= ymax) { var ly = ax.Y(yy) + 4; used.forEach(function (u) { if (Math.abs(u - ly) < 12) ly = u - 12; }); used.push(ly); txt(svg, o.R + 6, ly, g[0], { size: fs(10), fill: g[2], anchor: 'start', weight: 700 }); } else { var nn = 1; for (var k = 1; k <= nmax; k += 0.05) if (g[1](k) <= ymax) nn = k; txt(svg, ax.X(nn), o.T - 2, g[0], { size: fs(10), fill: g[2], anchor: 'middle', weight: 700 }); } });
      out.innerHTML = 'Running times are compared by how they <strong>grow</strong> as the input size n increases. On a linear scale, n² and 2ⁿ soon dwarf everything else; for n = ' + nmax + ', log n is ' + num(Math.log2(nmax), 1) + ', n log n is ' + fmtN(Math.round(nmax * Math.log2(nmax))) + ', n² is ' + fmtN(nmax * nmax) + ' and 2ⁿ is ' + (Math.pow(2, nmax) < 1e7 ? fmtN(Math.pow(2, nmax)) : sci(Math.pow(2, nmax), 2)) + '. On a logarithmic scale, every polynomial bends over while 2ⁿ rises in a straight line: exponential growth eventually beats any polynomial. Big O notation keeps only this growth rate and ignores constant factors.' +
        NOTE + 'log means log base 2; switch to the logarithmic scale to see all six curves at large n.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: constants versus growth
     ----------------------------------------------------------------------- */
  FIG['fig-al2-race'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ca = 50, cb = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al2-r-a', label: 'Constant of A (steps = c·n log n)', min: 1, max: 500, step: 1, value: ca, unit: '', onChange: function (x) { ca = x; draw(); } });
    FIG.slider(ctr, { id: 'al2-r-b', label: 'Constant of B (steps = c·n²)', min: 0.1, max: 10, step: 0.1, value: cb, unit: '', onChange: function (x) { cb = x; draw(); } });
    var out = readout(container);
    function fa(n) { return ca * n * Math.log2(Math.max(2, n)); } function fb(n) { return cb * n * n; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Steps of an n log n and an n squared algorithm'), svg = A.svg, fs = A.fs, W = A.W;
      var cross = null; for (var n = 2; n < 1e7; n *= 1.01) if (fb(n) > fa(n)) { cross = n; break; }
      var xmax = Math.max(4, Math.ceil(Math.log10((cross || 1000) * 20))), ymin = 0, ymax = Math.ceil(Math.log10(Math.max(fa(Math.pow(10, xmax)), fb(Math.pow(10, xmax)))));
      var o = wide({ L: 54, R: W - 16, T: 14, B: 196, x0: 0, x1: xmax, y0: ymin, y1: ymax, xl: 'input size n', yl: 'steps', xt: niceTicks(0, xmax, 5).map(function (t) { return [t[0], t[0] === 0 ? '1' : '10' + sup(t[0])]; }), yt: niceTicks(0, ymax, 4).map(function (t) { return [t[0], t[0] === 0 ? '1' : '10' + sup(t[0])]; }) }, W), ax = plotAxes(svg, c, fs, o);
      [[fa, BLUE, 'A: ' + ca + ' n log n'], [fb, RED, 'B: ' + cb + ' n²']].forEach(function (q) { var pts = []; for (var x = 0.3; x <= xmax; x += xmax / 150) pts.push([ax.X(x), ax.Y(Math.max(0, Math.log10(q[0](Math.pow(10, x)))))]); polyline(svg, pts, { stroke: q[1], 'stroke-width': 2.4 }); });
      vleg(svg, [[BLUE, 'A: ' + ca + ' n log n'], [RED, 'B: ' + num(cb, 1) + ' n²']], o.L + 12, o.T + 12, fs, c.ink2);
      if (cross) { el('line', { x1: ax.X(Math.log10(cross)), x2: ax.X(Math.log10(cross)), y1: o.T, y2: o.B, stroke: c.muted, 'stroke-dasharray': '4 3' }, svg); txt(svg, ax.X(Math.log10(cross)) + 4, o.B - 8, 'crossover n ≈ ' + fmtN(Math.round(cross)), { size: fs(9), fill: c.ink2, anchor: 'start' }); }
      out.innerHTML = 'Big O ignores constant factors, but real programs do not. Algorithm A takes ' + ca + ' n log n steps, perhaps because each step is complicated; B takes ' + num(cb, 1) + ' n² simple steps. For small inputs B can be faster, but ' + (cross ? 'beyond n ≈ <strong>' + fmtN(Math.round(cross)) + '</strong> A always wins, and by n = ' + fmtN(Math.round(cross * 100)) + ' it is ' + num(fb(cross * 100) / fa(cross * 100), 0) + ' times faster' : 'A is faster everywhere shown') + '. This is why big O describes the behaviour for large n, and why practical libraries often switch to a simple quadratic method for small inputs.' +
        NOTE + 'Both axes logarithmic.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: doubling experiment
     ----------------------------------------------------------------------- */
  FIG['fig-al2-dbl'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mys = [['Mystery A', 1, 2e-8], ['Mystery B', 2, 3e-9], ['Mystery C', 3, 4e-10], ['Mystery D', 1.15, 4e-8]], m = 0;
    var svgWrap = div('', container);
    var act = buttons(container, mys.map(function (q) { return q[0]; }), function (q) { m = q; act(q); draw(); });
    var out = readout(container);
    act(m);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Log-log plot of measured running times as the input doubles'), svg = A.svg, fs = A.fs, W = A.W, q = mys[m], r = rng(7 + m);
      var data = []; for (var k = 0; k < 8; k++) { var n = 1000 * Math.pow(2, k), t = q[2] * Math.pow(n, q[1]) * (q[1] === 1.15 ? Math.log2(n) / Math.pow(n, 0.15) : 1) * Math.exp(0.05 * gauss(r)); data.push([n, t]); }
      var lx = data.map(function (d) { return Math.log10(d[0]); }), ly = data.map(function (d) { return Math.log10(d[1]); });
      var x0 = 2.8, x1 = 5.3, y0 = Math.floor(Math.min.apply(null, ly)) - 0.2, y1 = Math.ceil(Math.max.apply(null, ly)) + 0.2;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 196, x0: x0, x1: x1, y0: y0, y1: y1, xl: 'input size n', yl: 'time (s)', xt: [[3, '10³'], [4, '10⁴'], [5, '10⁵']], yt: niceTicks(y0, y1, 5).filter(function (t) { return Math.abs(t[0] - Math.round(t[0])) < 1e-9; }).map(function (t) { return [t[0], '10' + sup(Math.round(t[0]))]; }) }, W), ax = plotAxes(svg, c, fs, o);
      var mx = lx.reduce(function (a, b) { return a + b; }) / 8, my = ly.reduce(function (a, b) { return a + b; }) / 8, sxy = 0, sxx = 0; lx.forEach(function (x, i) { sxy += (x - mx) * (ly[i] - my); sxx += (x - mx) * (x - mx); }); var b = sxy / sxx;
      polyline(svg, [[ax.X(x0), ax.Y(my + b * (x0 - mx))], [ax.X(x1), ax.Y(my + b * (x1 - mx))]], { stroke: c.faint, 'stroke-width': 1.5, 'stroke-dasharray': '5 3' });
      data.forEach(function (d) { el('circle', { cx: ax.X(Math.log10(d[0])), cy: ax.Y(Math.log10(d[1])), r: 5, fill: BLUE }, svg); });
      var ratio = data[7][1] / data[6][1], guess = b < 1.08 ? 'O(n)' : b < 1.5 ? 'O(n log n)' : b < 2.5 ? 'O(n²)' : 'O(n³)';
      out.innerHTML = 'When the code is unknown or too complicated to analyse, we can measure. Run the program on inputs of size n, 2n, 4n, … and look at the ratio of successive times. If doubling n multiplies the time by about 2<sup>b</sup>, the running time grows like n<sup>b</sup>. On a log-log plot, the points fall on a line of slope b. For ' + q[0] + ', the last doubling multiplied the time by <strong>' + num(ratio, 2) + '</strong>, and the fitted slope is <strong>' + num(b, 2) + '</strong>, suggesting <strong>' + guess + '</strong>. An n log n algorithm looks like a slope slightly above 1, which is why it is hard to tell from n by measurement alone.' +
        NOTE + 'Synthetic timings with 5% random noise; the dashed line is a least-squares fit.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: faster computer or better algorithm?
     ----------------------------------------------------------------------- */
  FIG['fig-al2-hw'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ls = 9, lt = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al2-h-s', label: 'Computer speed (log₁₀ steps per second)', min: 6, max: 18, step: 1, value: ls, unit: '', onChange: function (x) { ls = x; draw(); } });
    FIG.slider(ctr, { id: 'al2-h-t', label: 'Time allowed (log₁₀ seconds)', min: 0, max: 7, step: 1, value: lt, unit: '', onChange: function (x) { lt = x; draw(); } });
    var out = readout(container);
    function solve(f, budget) { var lo = 1, hi = 1e30; if (f(2) > budget) return 1; for (var k = 0; k < 200; k++) { var mid = Math.sqrt(lo * hi); if (f(mid) <= budget) lo = mid; else hi = mid; } return lo; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Largest problem size solvable in the time allowed for each growth rate'), svg = A.svg, fs = A.fs, W = A.W;
      var budget = Math.pow(10, ls + lt), L = 90, R = W - 80, X = function (v) { return L + Math.log10(Math.max(1, v)) / 30 * (R - L); };
      var rows = GROW.slice(1).map(function (g) { return [g[0], solve(g[1], budget), g[2]]; });
      [0, 10, 20, 30].forEach(function (e) { el('line', { x1: X(Math.pow(10, e)), x2: X(Math.pow(10, e)), y1: 10, y2: 196, stroke: c.faint, 'stroke-dasharray': '2 3' }, svg); txt(svg, X(Math.pow(10, e)), 212, e ? '10' + sup(e) : '1', { size: fs(9), fill: c.muted, anchor: 'middle' }); });
      rows.forEach(function (q, i) { var y = 14 + i * 36; txt(svg, L - 8, y + 15, q[0], { size: fs(11), fill: c.ink, anchor: 'end', weight: 700 }); el('rect', { x: L, y: y, width: Math.max(2, X(q[1]) - L), height: 22, fill: q[2], 'fill-opacity': 0.8 }, svg); txt(svg, X(q[1]) + 6, y + 15, q[1] < 1e7 ? fmtN(Math.floor(q[1])) : sci(q[1], 2), { size: fs(10), fill: c.ink, anchor: 'start' }); });
      txt(svg, (L + R) / 2, 226, 'largest n that fits (log scale)', { size: fs(9), fill: c.muted, anchor: 'middle' });
      var n2 = rows[2][1], e2 = rows[4][1];
      out.innerHTML = 'Suppose a computer does 10<sup>' + ls + '</sup> steps a second and we can wait ' + duration(Math.pow(10, lt)) + '. An O(n) algorithm can handle about ' + sci(rows[0][1], 2) + ' items, an O(n²) one about ' + (n2 < 1e7 ? fmtN(Math.floor(n2)) : sci(n2, 2)) + ', but an O(2ⁿ) one only about <strong>' + Math.floor(e2) + '</strong>. Making the computer a thousand times faster multiplies the n² limit by about 32, but adds only about <strong>10</strong> to the 2ⁿ limit. Moving the slider through twelve orders of magnitude, from a 1970s machine to the fastest supercomputers, barely helps an exponential algorithm: a better algorithm is worth more than a faster machine.' +
        NOTE + 'Steps per second times time allowed gives the step budget.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-al2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: '3n² + 100n + 7 is…', options: ['O(n²)', 'O(n)', 'O(n³) only', 'O(1)'], answer: 0, explanation: 'Keep the fastest-growing term.' },
      { question: 'Big O ignores…', options: ['Constant factors', 'Growth rates', 'The input', 'Everything'], answer: 0, explanation: 'Only the growth rate matters.' },
      { question: 'Which grows fastest?', options: ['2ⁿ', 'n³', 'n log n', 'n¹⁰⁰ for small n'], answer: 0, explanation: 'Exponentials beat polynomials eventually.' },
      { question: 'log₂ of a billion is about…', options: ['30', '1 000', '9', '500 million'], answer: 0, explanation: '2³⁰ ≈ 10⁹.' },
      { question: 'If doubling n quadruples the time, the algorithm is probably…', options: ['O(n²)', 'O(n)', 'O(log n)', 'O(2ⁿ)'], answer: 0, explanation: '2² = 4.' },
      { question: 'On a log-log plot, an O(n³) algorithm’s times lie on a line of slope…', options: ['3', '1', '1/3', '0'], answer: 0, explanation: 'Slope = exponent.' },
      { question: 'A 1 000× faster computer lets an O(2ⁿ) algorithm handle about…', options: ['10 more items', '1 000 times more items', '32 times more', 'No more'], answer: 0, explanation: '2¹⁰ ≈ 1 000.' },
      { question: 'Polynomial-time algorithms are commonly considered…', options: ['Efficient', 'Impossible', 'Random', 'Exponential'], answer: 0, explanation: 'Cobham and Edmonds, 1965.' },
      { question: 'Θ(f) means…', options: ['Grows exactly as fast as f, up to constants', 'At most f', 'At least f', 'Equal to f'], answer: 0, explanation: 'Upper and lower bound.' },
      { question: 'Why can a quadratic algorithm beat an n log n one?', options: ['Smaller constants at small n', 'It never can', 'It uses less memory always', 'Big O is wrong'], answer: 0, explanation: 'Below the crossover.' }
    ]);
  };
})();
