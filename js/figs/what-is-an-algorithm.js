/* ==========================================================================
   RNLearn — Algorithms: How Computers Solve Problems | What Is an Algorithm?, Part 1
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
  var SER_PART = 1;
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
    { name: 'Ancient recipes', color: '#b45309' },
    { name: 'Machines', color: '#2563eb' },
    { name: 'A science', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: 'c. 1800 BCE', icon: '🧮', era: 0, sec: 6, title: 'Babylonian square roots', text: 'A clay tablet, YBC 7289, records √2 to about six decimal places.' },
    { year: 'c. 300 BCE', icon: '📐', era: 0, sec: 4, title: 'Euclid’s algorithm', text: 'Euclid’s Elements describes a method for the greatest common divisor that is still used.' },
    { year: 'c. 825', icon: '📜', era: 0, sec: 3, title: 'al-Khwarizmi', text: 'A book on Hindu–Arabic numerals by al-Khwarizmi spreads written calculation; his name gives us the word “algorithm”.' },
    { year: '1843', icon: '⚙️', era: 1, sec: 3, title: 'Ada Lovelace', text: 'Lovelace publishes a step-by-step method for Babbage’s Analytical Engine to compute Bernoulli numbers.' },
    { year: '1844', icon: '🔢', era: 1, sec: 4, title: 'Lamé’s bound', text: 'Gabriel Lamé shows that Euclid’s algorithm needs at most about five steps per decimal digit.' },
    { year: '1936', icon: '📼', era: 1, sec: 3, title: 'Turing machines', text: 'Alan Turing defines precisely what it means to compute by following rules.' },
    { year: '1968', icon: '📚', era: 2, sec: 7, title: 'The Art of Computer Programming', text: 'Donald Knuth begins his series analysing algorithms mathematically.' }
  ];
  FIG['fig-al1-timeline'] = function (figEl) {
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
     Figure: Euclid's algorithm
     ----------------------------------------------------------------------- */
  FIG['fig-al1-gcd'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var a = 42, b = 30;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al1-g-a', label: 'First number a', min: 2, max: 120, step: 1, value: a, unit: '', onChange: function (x) { a = x; draw(); } });
    FIG.slider(ctr, { id: 'al1-g-b', label: 'Second number b', min: 1, max: 120, step: 1, value: b, unit: '', onChange: function (x) { b = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'A rectangle filled with squares by Euclid’s algorithm'), svg = A.svg, fs = A.fs, W = A.W;
      var big = Math.max(a, b), small = Math.min(a, b), boxW = Math.min(W * 0.55, 420), sc = Math.min(boxW / big, 220 / small), x0 = 14, y0 = 14;
      var cols = [BLUE, TEAL, AMBER, PURPLE, RED, GREEN];
      var x = 0, y = 0, w = big, h = small, k = 0, steps = [], subs = 0;
      el('rect', { x: x0, y: y0, width: big * sc, height: small * sc, fill: 'none', stroke: c.ink, 'stroke-width': 1.5 }, svg);
      while (w > 0 && h > 0) {
        if (w >= h) { var q = Math.floor(w / h); for (var i = 0; i < q; i++) { el('rect', { x: x0 + (x + i * h) * sc, y: y0 + y * sc, width: h * sc, height: h * sc, fill: cols[k % 6], 'fill-opacity': 0.35, stroke: cols[k % 6] }, svg); subs++; } steps.push(w + ' = ' + q + ' × ' + h + ' + ' + (w - q * h)); x += q * h; w -= q * h; }
        else { var q2 = Math.floor(h / w); for (var j = 0; j < q2; j++) { el('rect', { x: x0 + x * sc, y: y0 + (y + j * w) * sc, width: w * sc, height: w * sc, fill: cols[k % 6], 'fill-opacity': 0.35, stroke: cols[k % 6] }, svg); subs++; } steps.push(h + ' = ' + q2 + ' × ' + w + ' + ' + (h - q2 * w)); y += q2 * w; h -= q2 * w; }
        k++;
      }
      var g = w || h, tx = x0 + big * sc + 20;
      if (W - tx > 140) { txt(svg, tx, 26, 'division steps', { size: fs(10), fill: c.muted, anchor: 'start' }); steps.slice(0, 11).forEach(function (s, i) { txt(svg, tx, 46 + i * 18, s, { size: fs(11), fill: c.ink, anchor: 'start', font: 'monospace' }); }); if (steps.length > 11) txt(svg, tx, 46 + 11 * 18, '…', { size: fs(11), fill: c.ink, anchor: 'start' }); }
      out.innerHTML = 'An <strong>algorithm</strong> is a finite list of precise steps that solves a problem. Euclid’s algorithm finds the greatest common divisor of two numbers: divide the larger by the smaller, keep the remainder, and repeat until the remainder is zero. Geometrically, it tiles a ' + a + ' × ' + b + ' rectangle with the largest squares that fit, then the leftover strip, and so on; the last square’s side is the answer. Here gcd(' + a + ', ' + b + ') = <strong>' + g + '</strong>, found in <strong>' + steps.length + ' division steps</strong> (' + subs + ' squares, which is how many steps the older method of repeated subtraction would take). The remainders always shrink, so the algorithm must stop.' +
        NOTE + 'Each colour is one division step; squares of the same colour are cut off together.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: guessing game
     ----------------------------------------------------------------------- */
  FIG['fig-al1-guess'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ln = 3, secret = 0.37;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al1-s-n', label: 'Numbers to search (log₁₀)', min: 1, max: 9, step: 1, value: ln, unit: '', onChange: function (x) { ln = x; draw(); } });
    FIG.slider(ctr, { id: 'al1-s-s', label: 'Where the secret lies', min: 0, max: 100, step: 1, value: secret * 100, unit: '%', onChange: function (x) { secret = x / 100; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Intervals of a binary search halving towards a secret number'), svg = A.svg, fs = A.fs, W = A.W;
      var n = Math.pow(10, ln), s = Math.max(1, Math.min(n, Math.round(secret * n) || 1)), lo = 1, hi = n, rows = [], L = 70, R = W - 20, X = function (v) { return L + (v - 1) / Math.max(1, n - 1) * (R - L); };
      while (lo <= hi) { var mid = Math.floor((lo + hi) / 2); rows.push([lo, hi, mid]); if (mid === s) break; if (mid < s) lo = mid + 1; else hi = mid - 1; }
      var shown = rows.slice(0, 10), rh = Math.min(20, 200 / shown.length);
      shown.forEach(function (q, i) { var y = 12 + i * rh; el('rect', { x: X(q[0]), y: y, width: Math.max(2, X(q[1]) - X(q[0])), height: rh * 0.6, fill: BLUE, 'fill-opacity': 0.3 }, svg); el('line', { x1: X(q[2]), x2: X(q[2]), y1: y - 1, y2: y + rh * 0.6 + 1, stroke: RED, 'stroke-width': 2 }, svg); txt(svg, L - 8, y + rh * 0.5, 'guess ' + (i + 1), { size: fs(9), fill: c.muted, anchor: 'end' }); });
      el('line', { x1: X(s), x2: X(s), y1: 8, y2: 12 + shown.length * rh, stroke: GREEN, 'stroke-dasharray': '3 2' }, svg);
      txt(svg, L, 226, '1', { size: fs(9), fill: c.muted, anchor: 'start' }); txt(svg, R, 226, fmtN(n), { size: fs(9), fill: c.muted, anchor: 'end' });
      out.innerHTML = 'I am thinking of a number between 1 and ' + fmtN(n) + '. Guessing 1, 2, 3, … in order, a <strong>linear search</strong>, would take ' + fmtN(s) + ' guesses for the secret ' + fmtN(s) + ', and up to ' + fmtN(n) + '. Guessing the middle and asking “higher or lower?” halves the range each time: this <strong>binary search</strong> found it in <strong>' + rows.length + ' guesses</strong>, and never needs more than ' + Math.ceil(Math.log2(n + 1)) + ', the number of times ' + fmtN(n) + ' can be halved. Multiplying the range by ten adds only about 3.3 guesses. The choice of algorithm matters far more than the speed of the person or machine running it.' +
        NOTE + 'Blue bars show the range still possible before each guess; red lines show the guesses (first 10 shown).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: counting steps
     ----------------------------------------------------------------------- */
  FIG['fig-al1-count'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 20;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al1-c-n', label: 'Number of items n', min: 1, max: 60, step: 1, value: n, unit: '', onChange: function (x) { n = x; draw(); } });
    var out = readout(container);
    var tasks = [['Find the largest item', function (n) { return n; }, BLUE], ['Compare every pair', function (n) { return n * (n - 1) / 2; }, AMBER], ['Try every subset', function (n) { return Math.pow(2, n); }, RED]];
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 200, 'Bars of the number of steps for three tasks'), svg = A.svg, fs = A.fs, W = A.W;
      var L = Math.min(170, W * 0.36), R = W - 16, mx = 18, X = function (v) { return L + Math.log10(Math.max(1, v)) / mx * (R - L); };
      [0, 3, 6, 9, 12, 15, 18].forEach(function (e) { el('line', { x1: X(Math.pow(10, e)), x2: X(Math.pow(10, e)), y1: 10, y2: 160, stroke: c.faint, 'stroke-dasharray': '2 3' }, svg); txt(svg, X(Math.pow(10, e)), 176, e === 0 ? '1' : '10' + sup(e), { size: fs(9), fill: c.muted, anchor: 'middle' }); });
      tasks.forEach(function (t, i) { var v = t[1](n), y = 24 + i * 46; txt(svg, L - 8, y + 14, t[0], { size: fs(10), fill: c.ink, anchor: 'end' }); el('rect', { x: L, y: y, width: Math.max(2, X(v) - L), height: 22, fill: t[2], 'fill-opacity': 0.8 }, svg); txt(svg, Math.min(R - 4, X(v) + 6), y + 15, v < 1e7 ? fmtN(Math.round(v)) : sci(v, 1), { size: fs(10), fill: c.ink, anchor: X(v) + 60 > R ? 'end' : 'start', weight: 700 }); });
      txt(svg, (L + R) / 2, 194, 'steps (logarithmic scale)', { size: fs(9), fill: c.muted, anchor: 'middle' });
      var sec = Math.pow(2, n) / 1e9;
      out.innerHTML = 'To compare algorithms we count their basic steps as the input grows. With n = ' + n + ' items, finding the largest takes ' + n + ' steps, comparing every pair takes ' + fmtN(n * (n - 1) / 2) + ', and trying every subset takes 2<sup>' + n + '</sup> = ' + (Math.pow(2, n) < 1e7 ? fmtN(Math.pow(2, n)) : sci(Math.pow(2, n), 2)) + '. At a billion steps a second, the subsets would take ' + duration(sec) + '. Linear and quadratic tasks stay manageable as n grows; exponential ones quickly become impossible, however fast the computer.' +
        NOTE + 'Logarithmic scale: each grid line is a thousand times the last.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Babylonian square root
     ----------------------------------------------------------------------- */
  FIG['fig-al1-sqrt'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var S = 2, g0 = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al1-r-s', label: 'Number S', min: 2, max: 1000, step: 1, value: S, unit: '', onChange: function (x) { S = x; draw(); } });
    FIG.slider(ctr, { id: 'al1-r-g', label: 'First guess', min: 1, max: 500, step: 1, value: g0, unit: '', onChange: function (x) { g0 = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Error of the Babylonian square root method at each step'), svg = A.svg, fs = A.fs, W = A.W;
      var t = Math.sqrt(S), x = g0, it = [[0, x]]; for (var k = 1; k <= 10; k++) { x = (x + S / x) / 2; it.push([k, x]); }
      var o = wide({ L: 54, R: W - 16, T: 14, B: 190, x0: 0, x1: 10, y0: -16, y1: 3, xl: 'step', yl: 'error', xt: [[0, '0'], [2, '2'], [4, '4'], [6, '6'], [8, '8'], [10, '10']], yt: [[-15, '10⁻¹⁵'], [-10, '10⁻¹⁰'], [-5, '10⁻⁵'], [0, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      var pts = it.map(function (p) { return [ax.X(p[0]), ax.Y(Math.max(-16, Math.log10(Math.abs(p[1] - t) / t + 1e-17)))]; });
      polyline(svg, pts, { stroke: BLUE, 'stroke-width': 2 }); pts.forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: 4, fill: BLUE }, svg); });
      var good = 0; for (k = 0; k < it.length; k++) if (Math.abs(it[k][1] - t) / t < 1e-12) { good = k; break; }
      out.innerHTML = 'Babylonian scribes computed square roots by a method that is still used. To find √S, start with any guess x; if x is too big, S/x is too small, so average them: x → (x + S/x)/2. Repeat. For S = ' + S + ', starting from ' + g0 + ', the guesses are ' + it.slice(1, 5).map(function (p) { return num(p[1], 6); }).join(', ') + ', … approaching √' + S + ' = ' + num(t, 10) + '. Once close, the number of correct digits roughly <strong>doubles at every step</strong>' + (good ? ', reaching the limit of the computer’s precision after <strong>' + good + ' steps</strong>' : '') + '. A good algorithm must be correct, must finish, and should be fast; this one is all three for any positive S.' +
        NOTE + 'Relative error on a logarithmic scale; double-precision arithmetic limits it to about 10⁻¹⁶.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-al1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'An algorithm is…', options: ['A finite list of precise steps that solves a problem', 'A computer', 'A programming language', 'A number'], answer: 0, explanation: 'Independent of any machine.' },
      { question: 'The word “algorithm” comes from…', options: ['al-Khwarizmi', 'Euclid', 'Algebra Street', 'Alan Turing'], answer: 0, explanation: 'A 9th-century scholar in Baghdad.' },
      { question: 'gcd(48, 18) is…', options: ['6', '3', '9', '18'], answer: 0, explanation: '48 = 2·18 + 12, 18 = 12 + 6, 12 = 2·6.' },
      { question: 'Euclid’s algorithm always stops because…', options: ['The remainders keep shrinking', 'Computers are fast', 'Numbers are small', 'It uses squares'], answer: 0, explanation: 'Non-negative integers cannot shrink forever.' },
      { question: 'Binary search on a million sorted items needs at most about…', options: ['20 guesses', '1 000 guesses', '500 000 guesses', '1 guess'], answer: 0, explanation: '2²⁰ ≈ 10⁶.' },
      { question: 'Binary search requires the items to be…', options: ['Sorted', 'Random', 'Numbers only', 'Small'], answer: 0, explanation: 'Higher or lower must make sense.' },
      { question: 'Comparing every pair of n items takes about…', options: ['n²/2 steps', 'n steps', 'log n steps', '2ⁿ steps'], answer: 0, explanation: 'n(n−1)/2 pairs.' },
      { question: 'Trying every subset of 60 items is…', options: ['Infeasible', 'Instant', 'A few seconds', 'Linear'], answer: 0, explanation: '2⁶⁰ ≈ 10¹⁸ steps.' },
      { question: 'The Babylonian method replaces x with…', options: ['(x + S/x)/2', 'x/2', 'x²', 'S − x'], answer: 0, explanation: 'Averaging over- and under-estimates.' },
      { question: 'Near the answer, the Babylonian method’s correct digits…', options: ['Roughly double each step', 'Grow by one each step', 'Stay the same', 'Halve'], answer: 0, explanation: 'Quadratic convergence.' }
    ]);
  };
})();
