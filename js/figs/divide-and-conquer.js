/* ==========================================================================
   RNLearn — Algorithms: How Computers Solve Problems | Divide and Conquer, Part 4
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
  var SER_PART = 4;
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
    { name: 'Puzzles and powers', color: '#b45309' },
    { name: 'Fast arithmetic', color: '#2563eb' },
    { name: 'Theory', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: 'c. 200 BCE', icon: '🪷', era: 0, sec: 7, title: 'Repeated squaring', text: 'Knuth traces an early form of fast exponentiation to Pingala’s Chandah-sutra in India.' },
    { year: '1883', icon: '🗼', era: 0, sec: 3, title: 'Tower of Hanoi', text: 'Édouard Lucas publishes the Tower of Hanoi puzzle, solved by a recursive strategy.' },
    { year: '1960', icon: '✖️', era: 1, sec: 6, title: 'Karatsuba', text: 'Anatoly Karatsuba, aged 23, multiplies large numbers faster than the school method.' },
    { year: '1965', icon: '〰️', era: 1, sec: 8, title: 'Fast Fourier transform', text: 'James Cooley and John Tukey publish the FFT, a divide-and-conquer algorithm that transformed signal processing.' },
    { year: '1969', icon: '🔲', era: 1, sec: 8, title: 'Strassen', text: 'Volker Strassen multiplies matrices with 7 rather than 8 half-size products.' },
    { year: '1980', icon: '📏', era: 2, sec: 5, title: 'The master method', text: 'Bentley, Haken and Saxe give a general recipe for solving divide-and-conquer recurrences.' },
    { year: '2019', icon: '🏁', era: 2, sec: 6, title: 'n log n multiplication', text: 'David Harvey and Joris van der Hoeven multiply n-digit numbers in O(n log n) time.' }
  ];
  FIG['fig-al4-timeline'] = function (figEl) {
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
     Figure: Tower of Hanoi
     ----------------------------------------------------------------------- */
  FIG['fig-al4-hanoi'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var nd = 4, mv = 0, moves = [];
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    var mvS = null;
    FIG.slider(ctr, { id: 'al4-h-n', label: 'Number of discs', min: 1, max: 8, step: 1, value: nd, unit: '', onChange: function (x) { nd = x; build(); mv = Math.min(mv, moves.length); draw(); } });
    FIG.slider(ctr, { id: 'al4-h-m', label: 'Moves made (% of total)', min: 0, max: 100, step: 1, value: 0, unit: '%', onChange: function (x) { mv = Math.round(x / 100 * moves.length); draw(); } });
    var out = readout(container);
    function build() { moves = []; (function h(n, a, b, c) { if (!n) return; h(n - 1, a, c, b); moves.push([n, a, c]); h(n - 1, b, a, c); })(nd, 0, 1, 2); }
    build();
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 200, 'Three pegs of the Tower of Hanoi with discs'), svg = A.svg, fs = A.fs, W = A.W;
      var pegs = [[], [], []]; for (var d = nd; d >= 1; d--) pegs[0].push(d);
      for (var k = 0; k < mv; k++) { var m = moves[k]; pegs[m[2]].push(pegs[m[1]].pop()); }
      var pw = W / 3, base = 176, dh = Math.min(18, 140 / nd), cols = [RED, AMBER, GREEN, TEAL, BLUE, PURPLE, '#db2777', '#65a30d'];
      for (var p = 0; p < 3; p++) { var cx = pw * (p + 0.5); el('rect', { x: cx - 3, y: base - nd * dh - 16, width: 6, height: nd * dh + 16, fill: c.muted }, svg); el('rect', { x: cx - pw * 0.42, y: base, width: pw * 0.84, height: 6, fill: c.muted }, svg); txt(svg, cx, base + 20, ['start', 'spare', 'goal'][p], { size: fs(10), fill: c.muted, anchor: 'middle' });
        pegs[p].forEach(function (d, i) { var w = (pw * 0.8) * (0.2 + 0.8 * d / nd); el('rect', { x: cx - w / 2, y: base - (i + 1) * dh, width: w, height: dh - 2, rx: 3, fill: cols[(d - 1) % 8], 'fill-opacity': 0.85 }, svg); }); }
      var last = mv ? moves[mv - 1] : null;
      out.innerHTML = 'The Tower of Hanoi asks you to move a stack of discs to another peg, one disc at a time, never placing a larger disc on a smaller one. The recursive solution is short: to move n discs, move the top n − 1 to the spare peg, move the largest disc to the goal, then move the n − 1 discs on top of it. Each of those smaller moves uses the same rule. The number of moves obeys T(n) = 2T(n − 1) + 1, so T(n) = 2<sup>n</sup> − 1: for ' + nd + ' discs, <strong>' + moves.length + ' moves</strong>. ' + (last ? 'Move ' + mv + ' carried disc ' + last[0] + ' from the ' + ['start', 'spare', 'goal'][last[1]] + ' peg to the ' + ['start', 'spare', 'goal'][last[2]] + ' peg.' : '') + ' The legend’s 64 discs would take 2<sup>64</sup> − 1 ≈ 1.8 × 10<sup>19</sup> moves.' +
        NOTE + 'Disc 1 is the smallest; it moves on every other step.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: recursion tree and the master method
     ----------------------------------------------------------------------- */
  FIG['fig-al4-rec'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var a = 2, b = 2, d = 1, n = 64;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al4-r-a', label: 'Subproblems a', min: 1, max: 8, step: 1, value: a, unit: '', onChange: function (x) { a = x; draw(); } });
    FIG.slider(ctr, { id: 'al4-r-b', label: 'Size divided by b', min: 2, max: 4, step: 1, value: b, unit: '', onChange: function (x) { b = x; draw(); } });
    FIG.slider(ctr, { id: 'al4-r-d', label: 'Combining work nᵈ, d =', min: 0, max: 3, step: 0.5, value: d, unit: '', onChange: function (x) { d = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Work at each level of a recursion tree'), svg = A.svg, fs = A.fs, W = A.W;
      var L = Math.floor(Math.log(n) / Math.log(b) + 1e-9), works = []; for (var k = 0; k <= L; k++) works.push(Math.pow(a, k) * Math.pow(n / Math.pow(b, k), d));
      var mx = Math.max.apply(null, works), lw = Math.min(110, W * 0.25), R = W - 70, rh = Math.min(30, 200 / (L + 1));
      works.forEach(function (w, k) { var y = 10 + k * rh, cnt = Math.pow(a, k); txt(svg, lw - 6, y + rh * 0.6, 'level ' + k + ': ' + (cnt > 9999 ? sci(cnt, 2) : cnt) + ' × size ' + num(n / Math.pow(b, k), 0), { size: fs(9), fill: c.ink2, anchor: 'end' }); el('rect', { x: lw, y: y, width: Math.max(1, (R - lw) * w / mx), height: rh * 0.7, fill: BLUE, 'fill-opacity': 0.75 }, svg); txt(svg, lw + Math.max(1, (R - lw) * w / mx) + 4, y + rh * 0.55, w > 9999 ? sci(w, 2) : num(w, 0), { size: fs(9), fill: c.ink, anchor: 'start' }); });
      var crit = Math.log(a) / Math.log(b), cas, res, np = function (q) { return q === 0 ? '1' : q === 1 ? 'n' : 'n<sup>' + num(q, q % 1 ? 2 : 0) + '</sup>'; };
      if (Math.abs(d - crit) < 1e-9) { cas = 'every level does about the same work, so the total is the work per level times the number of levels'; res = d === 0 ? 'Θ(log n)' : 'Θ(' + np(d) + ' log n)'; }
      else if (d > crit) { cas = 'the work shrinks going down, so the top level dominates'; res = 'Θ(' + np(d) + ')'; }
      else { cas = 'the work grows going down, so the many small leaves dominate'; res = 'Θ(' + np(crit) + ')'; }
      out.innerHTML = 'A divide-and-conquer algorithm splits a problem of size n into <strong>a</strong> subproblems of size n/<strong>b</strong>, solves them recursively, and spends n<sup>d</sup> work combining the answers: T(n) = a T(n/b) + n<sup>d</sup>. Drawing the recursion as a tree, level k has a<sup>k</sup> subproblems of size n/b<sup>k</sup>. The key number is log<sub>b</sub> a = ' + num(crit, 2) + '. Here d = ' + d + ', so ' + cas + ': T(n) = <strong>' + res + '</strong>. Merge sort (a = 2, b = 2, d = 1) gives n log n; binary search (a = 1, b = 2, d = 0) gives log n; Karatsuba (a = 3, b = 2, d = 1) gives n<sup>1.585</sup>.' +
        NOTE + 'Bars show the total work at each level for n = 64; this is the master method of Bentley, Haken and Saxe.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Karatsuba multiplication
     ----------------------------------------------------------------------- */
  FIG['fig-al4-kar'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var x = 1234, y = 5678, ln = 3;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al4-k-n', label: 'Digits n (log₁₀)', min: 1, max: 9, step: 0.5, value: ln, unit: '', onChange: function (v) { ln = v; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Single-digit multiplications for the school method and Karatsuba'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 190, x0: 0, x1: 9, y0: 0, y1: 18, xl: 'digits in each number', yl: 'digit multiplications', xt: [[0, '1'], [3, '10³'], [6, '10⁶'], [9, '10⁹']], yt: [[0, '1'], [6, '10⁶'], [12, '10¹²'], [18, '10¹⁸']] }, W), ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (e) { return 2 * e; }, { stroke: RED, 'stroke-width': 2.4 }, 60);
      fplot(svg, ax, o, function (e) { return 1.585 * e; }, { stroke: BLUE, 'stroke-width': 2.4 }, 60);
      vleg(svg, [[RED, 'school method n²'], [BLUE, 'Karatsuba n^1.585']], o.L + 12, o.T + 10, fs, c.ink2);
      el('line', { x1: ax.X(ln), x2: ax.X(ln), y1: o.T, y2: o.B, stroke: c.muted, 'stroke-dasharray': '3 3' }, svg);
      var n = Math.pow(10, ln), s = n * n, k = Math.pow(n, Math.log2(3));
      var a1 = Math.floor(x / 100), a0 = x % 100, b1 = Math.floor(y / 100), b0 = y % 100, z2 = a1 * b1, z0 = a0 * b0, z1 = (a1 + a0) * (b1 + b0) - z2 - z0;
      out.innerHTML = 'The school method multiplies every digit of one number by every digit of the other: n² digit products. In 1960 Anatoly Karatsuba found a shortcut. Split each number in half, x = a₁·10<sup>m</sup> + a₀ and y = b₁·10<sup>m</sup> + b₀. The product needs a₁b₁, a₀b₀ and the middle term a₁b₀ + a₀b₁, which equals (a₁ + a₀)(b₁ + b₀) − a₁b₁ − a₀b₀: <strong>three</strong> half-size multiplications instead of four. For ' + x + ' × ' + y + ': a₁b₁ = ' + z2 + ', a₀b₀ = ' + z0 + ', middle = ' + z1 + ', giving ' + z2 + '·10⁴ + ' + z1 + '·10² + ' + z0 + ' = ' + (x * y).toLocaleString('en-GB') + '. Applied recursively, this takes about n<sup>log₂3</sup> = n<sup>1.585</sup> digit products. For numbers with ' + fmtN(Math.round(n)) + ' digits, that is ' + sci(k, 2) + ' against ' + sci(s, 2) + ', <strong>' + fmtN(Math.round(s / k)) + ' times fewer</strong>.' +
        NOTE + 'Both axes logarithmic; real implementations switch to the school method for small pieces.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: fast exponentiation
     ----------------------------------------------------------------------- */
  FIG['fig-al4-pow'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var e = 45;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al4-p-e', label: 'Exponent n', min: 1, max: 1000, step: 1, value: e, unit: '', onChange: function (v) { e = v; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 180, 'Binary digits of the exponent and the squarings used'), svg = A.svg, fs = A.fs, W = A.W;
      var bits = e.toString(2), nb = bits.length, bw = Math.min(56, (W - 40) / nb), x0 = (W - nb * bw) / 2, sq = nb - 1, ml = (bits.match(/1/g) || []).length - 1;
      bits.split('').forEach(function (bt, i) { var p = nb - 1 - i, x = x0 + i * bw; el('rect', { x: x + 2, y: 30, width: bw - 4, height: 44, rx: 4, fill: bt === '1' ? BLUE : c.raised, 'fill-opacity': bt === '1' ? 0.8 : 1, stroke: c.border }, svg); txt(svg, x + bw / 2, 58, bt, { size: fs(16), fill: bt === '1' ? '#fff' : c.muted, anchor: 'middle', weight: 700 }); txt(svg, x + bw / 2, 92, 'x' + (p < 10 ? sup(Math.pow(2, p)) : ''), { size: fs(9), fill: c.muted, anchor: 'middle' }); });
      txt(svg, W / 2, 18, e + ' in binary', { size: fs(11), fill: c.ink, anchor: 'middle' });
      var used = []; bits.split('').forEach(function (bt, i) { if (bt === '1') used.push('x' + sup(Math.pow(2, nb - 1 - i))); });
      txt(svg, W / 2, 130, 'x' + sup(e) + ' = ' + used.join(' · '), { size: fs(12), fill: c.ink, anchor: 'middle' });
      txt(svg, W / 2, 160, sq + ' squarings + ' + ml + ' multiplications = ' + (sq + ml) + ' steps, against ' + (e - 1) + ' by repeated multiplication', { size: fs(11), fill: BLUE, anchor: 'middle', weight: 700 });
      out.innerHTML = 'To compute x<sup>n</sup>, multiplying by x again and again takes n − 1 steps. Divide and conquer does better: x<sup>n</sup> = (x<sup>n/2</sup>)² when n is even, and x · x<sup>n−1</sup> when n is odd. Equivalently, square repeatedly to get x, x², x⁴, x⁸, … and multiply together the powers matching the 1s in the binary form of n. For n = ' + e + ' that is <strong>' + (sq + ml) + ' multiplications</strong> instead of ' + (e - 1) + '; the cost grows like log n. This trick makes public-key cryptography possible: computers raise numbers to exponents hundreds of digits long using only a few thousand multiplications.' +
        NOTE + 'Blue boxes mark the powers of x that are multiplied together.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-al4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A recursive function…', options: ['Calls itself on a smaller problem', 'Never stops', 'Uses no memory', 'Is always slow'], answer: 0, explanation: 'With a base case to stop.' },
      { question: 'Moving 5 discs in the Tower of Hanoi takes at least…', options: ['31 moves', '25 moves', '10 moves', '32 moves'], answer: 0, explanation: '2⁵ − 1.' },
      { question: 'Merge sort satisfies T(n) = …', options: ['2T(n/2) + n', 'T(n − 1) + 1', '3T(n/2) + n', 'T(n/2) + 1'], answer: 0, explanation: 'Two halves and a linear merge.' },
      { question: 'T(n) = T(n/2) + 1 solves to…', options: ['Θ(log n)', 'Θ(n)', 'Θ(n log n)', 'Θ(1)'], answer: 0, explanation: 'Binary search.' },
      { question: 'Karatsuba uses how many half-size multiplications?', options: ['3', '4', '2', '8'], answer: 0, explanation: 'Instead of four.' },
      { question: 'Karatsuba’s running time is about…', options: ['n^1.585', 'n²', 'n log n', 'n'], answer: 0, explanation: 'log₂ 3 ≈ 1.585.' },
      { question: 'Computing x¹⁰⁰⁰ by repeated squaring needs about…', options: ['15 multiplications', '999 multiplications', '500 multiplications', '2 multiplications'], answer: 0, explanation: 'About 2 log₂ 1000.' },
      { question: 'In T(n) = aT(n/b) + nᵈ, if d > log_b a the cost is dominated by…', options: ['The top level', 'The leaves', 'All levels equally', 'Nothing'], answer: 0, explanation: 'Θ(nᵈ).' },
      { question: 'Strassen multiplies matrices with how many half-size products?', options: ['7', '8', '4', '6'], answer: 0, explanation: 'Giving n^2.81.' },
      { question: 'The FFT is an example of…', options: ['Divide and conquer', 'A greedy algorithm', 'Linear search', 'Brute force'], answer: 0, explanation: 'Cooley and Tukey, 1965.' }
    ]);
  };
})();
