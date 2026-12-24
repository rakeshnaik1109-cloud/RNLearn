/* ==========================================================================
   RNLearn — Algorithms: How Computers Solve Problems | The Limits of Computation, Part 10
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
  var SER_PART = 10;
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
    { name: 'The question', color: '#b45309' },
    { name: 'The answer', color: '#2563eb' },
    { name: 'Aftermath', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1928', icon: '❓', era: 0, sec: 3, title: 'The decision problem', text: 'David Hilbert and Wilhelm Ackermann ask for a mechanical procedure that decides whether any statement of logic is valid.' },
    { year: '1931', icon: '🪞', era: 0, sec: 8, title: 'Incompleteness', text: 'Kurt Gödel shows that any consistent formal system rich enough for arithmetic has true statements it cannot prove.' },
    { year: '1936', icon: '📼', era: 1, sec: 4, title: 'Turing machines', text: 'Alan Turing defines his machines, proves the halting problem unsolvable, and answers Hilbert’s question: no.' },
    { year: '1936', icon: 'λ', era: 1, sec: 4, title: 'Church', text: 'Alonzo Church reaches the same answer independently with the lambda calculus.' },
    { year: '1953', icon: '🍚', era: 2, sec: 6, title: 'Rice’s theorem', text: 'Henry Rice proves that every non-trivial question about what a program computes is undecidable.' },
    { year: '1962', icon: '🦫', era: 2, sec: 7, title: 'Busy beavers', text: 'Tibor Radó defines the busy beaver function, which grows faster than any computable function.' },
    { year: '1970', icon: '🔢', era: 2, sec: 8, title: 'Hilbert’s tenth problem', text: 'Yuri Matiyasevich completes the proof that no algorithm can decide whether polynomial equations have whole-number solutions.' },
    { year: '2024', icon: '🤝', era: 2, sec: 7, title: 'BB(5) settled', text: 'An online collaboration proves, with computer-checked proofs, that the five-state busy beaver halts after 47 176 870 steps.' }
  ];
  FIG['fig-al10-timeline'] = function (figEl) {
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

  var TMS = [
    { name: 'Add one (binary)', tape: [1, 0, 1, 1], head: 3, spec: { A: [[1, 'L', 'H'], [0, 'L', 'A']] }, blankAs: 0, desc: 'adds one to a binary number: it turns trailing 1s into 0s, moving left, until it finds a 0 or a blank, which it turns into 1.' },
    { name: 'Busy beaver, 2 states', tape: [], head: 0, spec: { A: [[1, 'R', 'B'], [1, 'L', 'B']], B: [[1, 'L', 'A'], [1, 'R', 'H']] }, desc: 'starts on a blank tape and writes as many 1s as any two-state machine can before halting.' },
    { name: 'Busy beaver, 3 states', tape: [], head: 0, spec: { A: [[1, 'R', 'B'], [1, 'R', 'H']], B: [[0, 'R', 'C'], [1, 'R', 'B']], C: [[1, 'L', 'C'], [1, 'L', 'A']] }, desc: 'writes six 1s, the most any three-state machine can write before halting.' },
    { name: 'Busy beaver, 4 states', tape: [], head: 0, spec: { A: [[1, 'R', 'B'], [1, 'L', 'B']], B: [[1, 'L', 'A'], [0, 'L', 'C']], C: [[1, 'R', 'H'], [1, 'L', 'D']], D: [[1, 'R', 'D'], [0, 'R', 'A']] }, desc: 'runs for 107 steps and writes thirteen 1s, the most for four states.' }
  ];
  function tmRun(m, max) { var tape = {}, pos = m.head, st = 'A', hist = []; m.tape.forEach(function (v, i) { tape[i] = v; });
    hist.push({ tape: Object.assign({}, tape), pos: pos, st: st });
    for (var k = 0; k < max && st !== 'H'; k++) { var s = tape[pos] || 0, r = m.spec[st][s]; tape[pos] = r[0]; pos += r[1] === 'R' ? 1 : -1; st = r[2]; hist.push({ tape: Object.assign({}, tape), pos: pos, st: st, rule: [st, s, r] }); }
    return hist; }

  /* -----------------------------------------------------------------------
     Figure: a Turing machine
     ----------------------------------------------------------------------- */
  FIG['fig-al10-tm'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mi = 3, frac = 1, H = TMS.map(function (m) { return tmRun(m, 500); });
    var svgWrap = div('', container);
    var act = buttons(container, TMS.map(function (m) { return m.name; }), function (q) { mi = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al10-t-s', label: 'Steps run', min: 0, max: 100, step: 1, value: 100, unit: '%', onChange: function (x) { frac = x / 100; draw(); } });
    var out = readout(container);
    act(mi);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 200, 'A Turing machine tape, head and rule table'), svg = A.svg, fs = A.fs, W = A.W, h = H[mi], k = Math.round(frac * (h.length - 1)), S = h[k], m = TMS[mi];
      var cw, x0, lo, hi;
      var keys = Object.keys(h[h.length - 1].tape).map(Number); lo = Math.min.apply(null, keys.concat([S.pos])) - 2; hi = Math.max.apply(null, keys.concat([S.pos])) + 2;
      var ncell = hi - lo + 1; cw = Math.min(34, (W - 20) / ncell); x0 = (W - ncell * cw) / 2;
      for (var p = lo; p <= hi; p++) { var v = S.tape[p], x = x0 + (p - lo) * cw; el('rect', { x: x, y: 40, width: cw - 2, height: 34, fill: v ? BLUE : c.surface, 'fill-opacity': v ? 0.8 : 1, stroke: c.border }, svg); txt(svg, x + cw / 2 - 1, 62, v === undefined ? '' : v, { size: fs(13), fill: v ? '#fff' : c.ink, anchor: 'middle', weight: 700 }); }
      var hx = x0 + (S.pos - lo) * cw + cw / 2 - 1; el('path', { d: 'M' + hx + ',36 l-8,-12 l16,0 z', fill: S.st === 'H' ? GREEN : RED }, svg);
      txt(svg, hx, 18, S.st === 'H' ? 'HALT' : 'state ' + S.st, { size: fs(11), fill: S.st === 'H' ? GREEN : RED, anchor: 'middle', weight: 700 });
      var states = Object.keys(m.spec), tw = Math.min(110, (W - 40) / states.length);
      states.forEach(function (st, i) { var x = W / 2 + (i - states.length / 2) * tw; txt(svg, x + tw / 2, 102, 'state ' + st, { size: fs(10), fill: c.ink, anchor: 'middle', weight: 700 });
        [0, 1].forEach(function (s) { var r = m.spec[st][s], on = k > 0 && h[k - 1].st === st && (h[k - 1].tape[h[k - 1].pos] || 0) === s; txt(svg, x + tw / 2, 122 + s * 18, 'read ' + s + ': ' + r[0] + ' ' + r[1] + ' ' + r[2], { size: fs(9), fill: on ? RED : c.ink2, anchor: 'middle', weight: on ? 700 : 400, font: 'monospace' }); }); });
      txt(svg, W / 2, 182, 'Rule format: write, move (L/R), next state (H = halt)', { size: fs(9), fill: c.muted, anchor: 'middle' });
      var ones = 0; Object.keys(S.tape).forEach(function (q) { ones += S.tape[q] || 0; });
      out.innerHTML = 'A <strong>Turing machine</strong> has a tape of cells, a head that reads and writes one cell at a time, and a finite table of rules: in each state, depending on the symbol read, write a symbol, move left or right, and switch state. This one ' + m.desc + ' Step <strong>' + k + '</strong> of ' + (h.length - 1) + (S.st === 'H' ? ', halted' : '') + '; ' + ones + ' ones on the tape. Turing argued that anything a person can compute by following rules, such a machine can compute too: every algorithm in this series could run on one, given enough tape and time.' +
        NOTE + 'Red marks the rule just used; the tape is unbounded in both directions and starts blank except for the input.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the diagonal argument
     ----------------------------------------------------------------------- */
  FIG['fig-al10-diag'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 8, row = 3;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    var rs = FIG.slider(ctr, { id: 'al10-d-r', label: 'Compare D with program', min: 1, max: 8, step: 1, value: row, unit: '', onChange: function (x) { row = x; draw(); } });
    var out = readout(container);
    var r = rng(13), T = []; for (var i = 0; i < 8; i++) { T.push([]); for (var j = 0; j < 8; j++) T[i].push(r() < 0.5); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 320, 'Table of which programs halt on which inputs, with the diagonal flipped'), svg = A.svg, fs = A.fs, W = A.W;
      var cs = Math.min(30, (W - 140) / (n + 1)), x0 = (W - (n + 1) * cs - 60) / 2 + 60, y0 = 28;
      for (var j = 0; j < n; j++) txt(svg, x0 + j * cs + cs / 2, y0 - 8, 'in ' + (j + 1), { size: fs(8), fill: c.muted, anchor: 'middle' });
      for (i = 0; i < n; i++) { txt(svg, x0 - 6, y0 + i * cs + cs * 0.65, 'P' + (i + 1), { size: fs(9), fill: i === row - 1 ? c.ink : c.muted, anchor: 'end', weight: i === row - 1 ? 700 : 400 });
        for (j = 0; j < n; j++) { var d = i === j, v = T[i][j], hl = (i === row - 1 && j === row - 1); el('rect', { x: x0 + j * cs, y: y0 + i * cs, width: cs - 2, height: cs - 2, fill: d ? AMBER : c.surface, 'fill-opacity': d ? 0.35 : 1, stroke: hl ? RED : c.border, 'stroke-width': hl ? 2.5 : 1 }, svg); txt(svg, x0 + j * cs + cs / 2 - 1, y0 + i * cs + cs * 0.62, v ? 'H' : '∞', { size: fs(10), fill: v ? GREEN : PURPLE, anchor: 'middle', weight: 700 }); } }
      var yD = y0 + n * cs + 16; txt(svg, x0 - 6, yD + cs * 0.65, 'D', { size: fs(10), fill: RED, anchor: 'end', weight: 700 });
      for (j = 0; j < n; j++) { var dv = !T[j][j], hl2 = j === row - 1; el('rect', { x: x0 + j * cs, y: yD, width: cs - 2, height: cs - 2, fill: RED, 'fill-opacity': 0.12, stroke: hl2 ? RED : c.border, 'stroke-width': hl2 ? 2.5 : 1 }, svg); txt(svg, x0 + j * cs + cs / 2 - 1, yD + cs * 0.62, dv ? 'H' : '∞', { size: fs(10), fill: dv ? GREEN : PURPLE, anchor: 'middle', weight: 700 }); }
      var pv = T[row - 1][row - 1];
      out.innerHTML = 'Suppose some program H could decide, for any program P and input x, whether P halts on x. List all programs as rows and all inputs as columns: the table says whether each halts (H) or runs forever (∞). Using H, build a new program <strong>D</strong> that, on input i, does the <strong>opposite</strong> of program i on input i: if program i halts there, D loops forever, and vice versa. D is a program, so it must be some row of the table. But it differs from every row on the diagonal: program ' + row + ' on input ' + row + ' ' + (pv ? 'halts' : 'runs forever') + ', while D ' + (pv ? 'runs forever' : 'halts') + '. The contradiction shows that H cannot exist: the <strong>halting problem</strong> is undecidable.' +
        NOTE + 'Only 8 of infinitely many programs and inputs are shown; the entries are illustrative.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Collatz trajectories
     ----------------------------------------------------------------------- */
  FIG['fig-al10-col'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n0 = 27;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al10-c-n', label: 'Starting number', min: 1, max: 1000, step: 1, value: n0, unit: '', onChange: function (x) { n0 = x; draw(); } });
    var out = readout(container);
    function traj(n) { var t = [n]; while (n !== 1) { n = n % 2 ? 3 * n + 1 : n / 2; t.push(n); } return t; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Collatz trajectory from a starting number'), svg = A.svg, fs = A.fs, W = A.W, t = traj(n0), mx = Math.max.apply(null, t);
      var o = wide({ L: 56, R: W - 14, T: 12, B: 192, x0: 0, x1: Math.max(10, t.length - 1), y0: 0, y1: Math.max(1, Math.ceil(Math.log10(mx))), xl: 'step', yl: 'value', xt: niceTicks(0, Math.max(10, t.length - 1), 5), yt: [[0, '1'], [1, '10'], [2, '100'], [3, '10³'], [4, '10⁴'], [5, '10⁵'], [6, '10⁶']].slice(0, Math.max(2, Math.ceil(Math.log10(mx)) + 1)) }, W), ax = plotAxes(svg, c, fs, o);
      polyline(svg, t.map(function (v, k) { return [ax.X(k), ax.Y(Math.log10(v))]; }), { stroke: BLUE, 'stroke-width': 1.8 });
      var im = t.indexOf(mx); el('circle', { cx: ax.X(im), cy: ax.Y(Math.log10(mx)), r: 4, fill: RED }, svg);
      out.innerHTML = 'A tiny program: start with a number; if it is even, halve it; if odd, triple it and add one; stop when you reach 1. From ' + n0 + ' it stops after <strong>' + (t.length - 1) + ' steps</strong>, climbing as high as ' + fmtN(mx) + ' (red) on the way. Does this program halt for every starting number? This is the <strong>Collatz conjecture</strong>. Computers have checked every start up to about 2.95 × 10<sup>20</sup>, yet no one can prove it. If even this one-line loop defeats mathematics, no general method can decide halting for all programs, which is exactly what Turing proved.' +
        NOTE + 'Vertical axis logarithmic.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: why waiting does not work
     ----------------------------------------------------------------------- */
  FIG['fig-al10-wait'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lb = 3;
    var PR = [['Collatz from 27', 111], ['Busy beaver, 4 states', 107], ['Collatz from 837 799', 524], ['Count down from 100 000', 100000], ['Busy beaver, 5 states', 47176870], ['Add 2 until reaching 7, from 0', Infinity], ['Search for a Goldbach counterexample', null]];
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al10-w-b', label: 'Step budget (log₁₀)', min: 1, max: 9, step: 0.1, value: lb, unit: '', onChange: function (x) { lb = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Programs run with a step budget'), svg = A.svg, fs = A.fs, W = A.W, B = Math.pow(10, lb), L = Math.min(250, W * 0.42), R = W - 20, X = function (v) { return L + (R - L) * Math.log10(Math.max(1, v)) / 9; };
      var halted = 0, running = 0;
      PR.forEach(function (p, i) { var y = 14 + i * 30, s = p[1], done = s !== null && isFinite(s) && s <= B; txt(svg, L - 8, y + 13, p[0], { size: fs(10), fill: c.ink, anchor: 'end' });
        el('rect', { x: L, y: y, width: X(done ? s : B) - L, height: 18, rx: 3, fill: done ? GREEN : AMBER, 'fill-opacity': 0.75 }, svg);
        txt(svg, X(done ? s : B) + 5, y + 13, done ? 'halted after ' + fmtN(s) : 'still running…', { size: fs(9), fill: done ? GREEN : AMBER, anchor: 'start', weight: 700 }); if (done) halted++; else running++; });
      el('line', { x1: X(B), x2: X(B), y1: 8, y2: 222, stroke: c.muted, 'stroke-dasharray': '3 3' }, svg);
      out.innerHTML = 'Why not decide halting by running a program and waiting? With a budget of ' + (B < 1e6 ? fmtN(Math.round(B)) : sci(B, 1)) + ' steps, <strong>' + halted + '</strong> of these programs have halted and ' + running + ' are still running. But “still running” proves nothing: the five-state busy beaver runs for 47 176 870 steps and then stops. Adding 2 from 0 will never reach 7, which is easy to see by reasoning, not waiting. Whether the Goldbach search ever stops, finding an even number that is not the sum of two primes, is unknown: checked to 4 × 10<sup>18</sup>, unproved beyond. No finite budget, and no single cleverer method, works for every program.' +
        NOTE + 'Bar lengths on a logarithmic scale; step counts for the busy beavers and Collatz runs were computed exactly.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-al10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A Turing machine’s rules depend on…', options: ['Its state and the symbol read', 'The whole tape', 'A random number', 'The time of day'], answer: 0, explanation: 'Local, finite rules.' },
      { question: 'The halting problem asks whether…', options: ['A program stops on an input', 'A program is fast', 'A program is correct', 'A computer turns off'], answer: 0, explanation: 'Halts or runs forever.' },
      { question: 'Turing proved the halting problem is…', options: ['Undecidable', 'NP-complete', 'In P', 'Easy for short programs'], answer: 0, explanation: 'No algorithm decides it for all programs.' },
      { question: 'The proof uses…', options: ['A diagonal argument', 'Dynamic programming', 'Random sampling', 'Sorting'], answer: 0, explanation: 'D does the opposite on the diagonal.' },
      { question: 'The Church–Turing thesis says…', options: ['Turing machines capture all effective computation', 'P equals NP', 'Every problem is decidable', 'Computers will get faster'], answer: 0, explanation: 'A claim, not a theorem.' },
      { question: 'Rice’s theorem says that deciding any non-trivial property of what programs compute is…', options: ['Undecidable', 'Easy', 'NP-complete', 'Linear time'], answer: 0, explanation: 'Rice, 1953.' },
      { question: 'The busy beaver function grows…', options: ['Faster than any computable function', 'Like 2ⁿ', 'Like n²', 'Slowly'], answer: 0, explanation: 'Radó, 1962.' },
      { question: 'The five-state busy beaver halts after…', options: ['47 176 870 steps', '107 steps', '21 steps', 'Never'], answer: 0, explanation: 'Settled in 2024.' },
      { question: 'The Collatz conjecture is…', options: ['Unproved', 'Proved true', 'Proved false', 'Undecidable by proof'], answer: 0, explanation: 'Checked very far, unproved.' },
      { question: 'Hilbert’s decision problem asked for…', options: ['A procedure deciding validity in logic', 'Faster sorting', 'A computer design', 'A proof of P ≠ NP'], answer: 0, explanation: 'Turing and Church showed none exists.' }
    ]);
  };
})();
