/* ==========================================================================
   RNLearn — Algorithms: How Computers Solve Problems | Greedy Algorithms, Part 8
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
  var SER_PART = 8;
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
    { name: 'Networks', color: '#b45309' },
    { name: 'Codes and trees', color: '#2563eb' },
    { name: 'Theory', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1926', icon: '⚡', era: 0, sec: 6, title: 'Borůvka', text: 'Otakar Borůvka finds the cheapest way to connect towns in Moravia to an electricity network: the first minimum spanning tree algorithm.' },
    { year: '1930', icon: '🌲', era: 0, sec: 6, title: 'Jarník', text: 'Vojtěch Jarník publishes the method later rediscovered by Prim and Dijkstra.' },
    { year: '1952', icon: '🗜️', era: 1, sec: 5, title: 'Huffman coding', text: 'David Huffman, a graduate student at MIT, finds optimal prefix codes by repeatedly merging the two rarest symbols.' },
    { year: '1956', icon: '🔗', era: 1, sec: 6, title: 'Kruskal', text: 'Joseph Kruskal builds a minimum spanning tree by adding the cheapest edges that do not form a cycle.' },
    { year: '1957', icon: '📞', era: 1, sec: 6, title: 'Prim', text: 'Robert Prim at Bell Labs grows a spanning tree outward from one vertex.' },
    { year: '1971', icon: '🧱', era: 2, sec: 8, title: 'Matroids', text: 'Jack Edmonds characterises exactly when the greedy method is guaranteed optimal.' },
    { year: '1979', icon: '📡', era: 2, sec: 7, title: 'Greedy set cover', text: 'Vašek Chvátal proves that greedy set cover is within a logarithmic factor of the best.' }
  ];
  FIG['fig-al8-timeline'] = function (figEl) {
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
     Figure: interval scheduling
     ----------------------------------------------------------------------- */
  FIG['fig-al8-sched'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var rule = 0, seed = 4, nI = 16;
    var RULES = ['Earliest finish', 'Shortest first', 'Earliest start', 'Fewest overlaps'];
    var svgWrap = div('', container);
    var act = buttons(container, RULES, function (q) { rule = q; act(q); draw(); });
    var act2 = buttons(container, ['New requests'], function () { seed++; draw(); });
    var out = readout(container);
    act(rule);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Booking requests on a timeline with the chosen ones highlighted'), svg = A.svg, fs = A.fs, W = A.W, r = rng(seed), I = [];
      for (var k = 0; k < nI; k++) { var s = r() * 20, L = 1 + r() * 5; I.push([s, Math.min(24, s + L), k]); }
      function ov(a, b) { return a[0] < b[1] && b[0] < a[1]; }
      var key = [function (x) { return x[1]; }, function (x) { return x[1] - x[0]; }, function (x) { return x[0]; }, function (x) { return I.filter(function (y) { return y !== x && ov(x, y); }).length; }][rule];
      var srt = I.slice().sort(function (a, b) { return key(a) - key(b); }), pick = [];
      srt.forEach(function (x) { if (pick.every(function (y) { return !ov(x, y); })) pick.push(x); });
      var opt = 0, end = -1; I.slice().sort(function (a, b) { return a[1] - b[1]; }).forEach(function (x) { if (x[0] >= end) { opt++; end = x[1]; } });
      var o = { L: 20, R: W - 20 }, X = function (t) { return o.L + (o.R - o.L) * t / 24; }, rows = [];
      I.slice().sort(function (a, b) { return a[0] - b[0]; }).forEach(function (x) { var row = 0; while (rows[row] !== undefined && rows[row] > x[0]) row++; rows[row] = x[1]; var on = pick.indexOf(x) >= 0, y = 12 + row * 26;
        el('rect', { x: X(x[0]), y: y, width: X(x[1]) - X(x[0]), height: 18, rx: 4, fill: on ? GREEN : c.raised, stroke: on ? GREEN : c.border, 'fill-opacity': on ? 0.8 : 1 }, svg); });
      el('line', { x1: X(0), x2: X(24), y1: 226, y2: 226, stroke: c.border }, svg); for (var h = 0; h <= 24; h += 4) txt(svg, X(h), 242, h + ':00', { size: fs(9), fill: c.muted, anchor: 'middle' });
      out.innerHTML = 'A <strong>greedy algorithm</strong> builds a solution step by step, always making the choice that looks best right now and never reconsidering. Here a room has ' + nI + ' booking requests and we want to accept as many as possible without overlaps. The rule “<strong>' + RULES[rule] + '</strong>” accepts <strong>' + pick.length + '</strong>; the best possible is ' + opt + '. ' + (rule === 0 ? 'Choosing the request that finishes earliest is always optimal: it leaves the most time for everything else, and an exchange argument shows no other choice can do better.' : pick.length < opt ? 'This plausible rule is beaten here, so it cannot be relied on.' : 'This rule happens to match the optimum for these requests, but other request sets defeat it.') +
        NOTE + 'Green bars are accepted; synthetic requests over one day.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Huffman coding
     ----------------------------------------------------------------------- */
  FIG['fig-al8-huff'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var TX = ['abracadabra', 'mississippi river', 'she sells sea shells', 'aaaaaaaabbbbccde'], ti = 0;
    var svgWrap = div('', container);
    var act = buttons(container, TX, function (q) { ti = q; act(q); draw(); });
    var out = readout(container);
    act(ti);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Huffman code tree for a short text'), svg = A.svg, fs = A.fs, W = A.W, t = TX[ti], f = {};
      t.split('').forEach(function (ch) { f[ch] = (f[ch] || 0) + 1; });
      var Q = Object.keys(f).sort().map(function (ch, i) { return { w: f[ch], ch: ch, id: i }; }), uid = 100;
      while (Q.length > 1) { Q.sort(function (a, b) { return a.w - b.w || a.id - b.id; }); var a = Q.shift(), b = Q.shift(); Q.push({ w: a.w + b.w, l: a, r: b, id: uid++ }); }
      var root = Q[0], codes = {}, leaves = 0, depth = 0, nodes = [];
      (function go(nd, code, d) { nd.d = d; depth = Math.max(depth, d); if (nd.ch !== undefined) { codes[nd.ch] = code || '0'; nd.x = leaves++; } else { go(nd.l, code + '0', d + 1); go(nd.r, code + '1', d + 1); nd.x = (nd.l.x + nd.r.x) / 2; } nodes.push(nd); })(root, '', 0);
      var sx = (W - 60) / Math.max(1, leaves - 1), sy = Math.min(44, 190 / Math.max(1, depth));
      function P(nd) { return [30 + nd.x * sx, 18 + nd.d * sy]; }
      nodes.forEach(function (nd) { if (nd.l) [[nd.l, '0'], [nd.r, '1']].forEach(function (q) { var p = P(nd), k = P(q[0]); el('line', { x1: p[0], y1: p[1], x2: k[0], y2: k[1], stroke: c.border, 'stroke-width': 1.4 }, svg); txt(svg, (p[0] + k[0]) / 2 + (q[1] === '0' ? -7 : 7), (p[1] + k[1]) / 2, q[1], { size: fs(9), fill: c.muted, anchor: 'middle' }); }); });
      nodes.forEach(function (nd) { var p = P(nd), leaf = nd.ch !== undefined; el('circle', { cx: p[0], cy: p[1], r: leaf ? 13 : 10, fill: leaf ? BLUE : c.raised, stroke: leaf ? BLUE : c.border, 'fill-opacity': leaf ? 0.85 : 1 }, svg); txt(svg, p[0], p[1] + 4, leaf ? (nd.ch === ' ' ? '␣' : nd.ch) : nd.w, { size: fs(leaf ? 11 : 8), fill: leaf ? '#fff' : c.ink2, anchor: 'middle', weight: 700 });
        if (leaf) { txt(svg, p[0], p[1] + 28, codes[nd.ch], { size: fs(9), fill: c.ink, anchor: 'middle', font: 'monospace' }); txt(svg, p[0], p[1] + 40, '×' + nd.w, { size: fs(8), fill: c.muted, anchor: 'middle' }); } });
      var bits = 0; Object.keys(f).forEach(function (ch) { bits += f[ch] * codes[ch].length; });
      var fixed = Math.max(1, Math.ceil(Math.log2(Object.keys(f).length))) * t.length;
      out.innerHTML = '<strong>Huffman coding</strong> gives common symbols short codes and rare ones long codes. The greedy step: take the two rarest symbols (or groups), join them under a new node whose count is their sum, and repeat until one tree remains. Reading 0 for left and 1 for right gives each symbol’s code, and no code is the start of another, so the bits can be decoded without separators. “' + t + '” takes <strong>' + bits + ' bits</strong> (' + num(bits / t.length, 2) + ' per symbol), against ' + fixed + ' with a fixed-length code. Huffman proved that no symbol-by-symbol code does better.' +
        NOTE + 'Each leaf shows its code and its count; ␣ is a space.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: minimum spanning tree (Kruskal)
     ----------------------------------------------------------------------- */
  FIG['fig-al8-mst'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var frac = 1, seed = 8, np = 18;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al8-m-p', label: 'Edges considered', min: 0, max: 100, step: 1, value: 100, unit: '%', onChange: function (x) { frac = x / 100; draw(); } });
    var act = buttons(container, ['New towns'], function () { seed++; draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Towns joined by a minimum spanning tree'), svg = A.svg, fs = A.fs, W = A.W, r = rng(seed), P = [];
      for (var i = 0; i < np; i++) P.push([30 + r() * (W - 60), 20 + r() * 210]);
      var E = []; for (i = 0; i < np; i++) for (var j = i + 1; j < np; j++) E.push([Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]), i, j]);
      E.sort(function (a, b) { return a[0] - b[0]; });
      var par = []; for (i = 0; i < np; i++) par.push(i);
      function f(x) { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; }
      var lastNeeded = 0, used = [], tmp = par.slice(); E.forEach(function (e, k) { var a = f(e[1]), b = f(e[2]); if (a !== b) { par[a] = b; lastNeeded = k; } }); par = tmp;
      var K = Math.round(frac * (lastNeeded + 1)), rej = 0, tot = 0, nT = 0;
      for (var k = 0; k < K; k++) { var e = E[k], a = f(e[1]), b = f(e[2]); if (a !== b) { par[a] = b; used.push(e); tot += e[0]; nT++; } else { rej++; if (k >= K - 3) el('line', { x1: P[e[1]][0], y1: P[e[1]][1], x2: P[e[2]][0], y2: P[e[2]][1], stroke: RED, 'stroke-dasharray': '3 3' }, svg); } }
      used.forEach(function (e) { el('line', { x1: P[e[1]][0], y1: P[e[1]][1], x2: P[e[2]][0], y2: P[e[2]][1], stroke: GREEN, 'stroke-width': 2.6 }, svg); });
      P.forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: 5, fill: c.ink }, svg); });
      var star = 0; for (i = 1; i < np; i++) star += Math.hypot(P[i][0] - P[0][0], P[i][1] - P[0][1]);
      out.innerHTML = 'To connect ' + np + ' towns with cables of least total length, any network that joins them all without loops is a <strong>spanning tree</strong> with ' + (np - 1) + ' links. <strong>Kruskal’s algorithm</strong> is greedy: go through all possible links from shortest to longest, and add each one unless it would close a loop. So far ' + K + ' links have been considered, ' + nT + ' accepted and ' + rej + ' rejected for closing a loop. ' + (nT === np - 1 ? 'The tree is complete: total length <strong>' + fmtN(Math.round(tot)) + '</strong> units, against ' + fmtN(Math.round(star)) + ' for joining every town directly to the first one.' : 'The forest has ' + (np - nT) + ' separate pieces.') + ' A cut argument proves the result is always a minimum spanning tree.' +
        NOTE + 'Green: accepted links; red dashes: recent links rejected because they would close a loop; synthetic towns, length in screen units.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: greedy set cover
     ----------------------------------------------------------------------- */
  FIG['fig-al8-cover'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var rad = 105, seed = 3;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'al8-c-r', label: 'Station range', min: 50, max: 130, step: 1, value: rad, unit: '', onChange: function (x) { rad = x; draw(); } });
    var act = buttons(container, ['New villages'], function () { seed++; draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Villages and the radio stations chosen to cover them'), svg = A.svg, fs = A.fs, W = A.W, r = rng(seed), V = [], S = [];
      var sc = Math.min(1, W / 600), w = Math.min(W, 600), x0 = (W - w) / 2, NS = 16, NV = 30;
      for (var i = 0; i < NV; i++) V.push([x0 + 15 + r() * (w - 30), 15 + r() * 220]);
      for (i = 0; i < NS; i++) S.push([x0 + 25 + r() * (w - 50), 25 + r() * 200]);
      var R = rad * sc, M = S.map(function (s) { var m = 0; V.forEach(function (v, k) { if (Math.hypot(v[0] - s[0], v[1] - s[1]) <= R) m |= (1 << k); }); return m >>> 0; });
      var all = 0; M.forEach(function (m) { all |= m; }); all >>>= 0;
      function pc(x) { x = x >>> 0; var n = 0; while (x) { n += x & 1; x >>>= 1; } return n; }
      var left = all, gp = [];
      while (left) { var bi = -1, bc = 0; M.forEach(function (m, k) { var n = pc(m & left); if (n > bc) { bc = n; bi = k; } }); gp.push(bi); left = (left & ~M[bi]) >>> 0; }
      var best = 99, bestSet = 0; for (var m = 1; m < (1 << NS); m++) { var cnt = pc(m); if (cnt >= best) continue; var u = 0; for (var k = 0; k < NS; k++) if ((m >> k) & 1) u |= M[k]; if ((u >>> 0) === all) { best = cnt; bestSet = m; } }
      var cg = clipG(svg, 0, 0, W, 250);
      gp.forEach(function (k) { var st = S[k]; el('circle', { cx: st[0], cy: st[1], r: R, fill: BLUE, 'fill-opacity': 0.1, stroke: BLUE }, cg); });
      V.forEach(function (v, k) { el('circle', { cx: v[0], cy: v[1], r: 3.5, fill: (all >>> k) & 1 ? c.ink : RED }, svg); });
      S.forEach(function (st, k) { var on = gp.indexOf(k) >= 0, opt = (bestSet >> k) & 1; el('rect', { x: st[0] - 6, y: st[1] - 6, width: 12, height: 12, fill: on ? BLUE : c.raised, stroke: opt ? AMBER : c.border, 'stroke-width': opt ? 2.5 : 1 }, svg); if (on) txt(svg, st[0], st[1] + 20, '#' + (gp.indexOf(k) + 1), { size: fs(9), fill: BLUE, anchor: 'middle', weight: 700 }); });
      var need = pc(all);
      out.innerHTML = 'Which of ' + NS + ' possible radio stations should be built so that every village is in range of one? This is the <strong>set cover</strong> problem. The greedy rule picks, again and again, the station that reaches the most villages not yet covered. Here it chooses <strong>' + gp.length + ' stations</strong> (numbered in the order picked); checking all ' + fmtN((1 << NS) - 1) + ' combinations shows the true minimum is <strong>' + best + '</strong> (amber outlines). ' + (gp.length > best ? 'Greedy is close but not optimal.' : 'Greedy matches the optimum this time.') + ' Set cover is NP-hard, but greedy is guaranteed to use at most about ln n times the minimum, where n is the number of villages: a good, fast <strong>approximation</strong>. ' + (need < NV ? (NV - need) + ' villages (red) are out of range of every station.' : '') +
        NOTE + 'Squares: possible stations; filled: chosen by greedy; synthetic positions.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-al8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A greedy algorithm…', options: ['Makes the locally best choice and never undoes it', 'Tries all possibilities', 'Uses a table of subproblems', 'Chooses randomly'], answer: 0, explanation: 'Commit and move on.' },
      { question: 'For interval scheduling, the optimal greedy rule is…', options: ['Earliest finish', 'Shortest first', 'Earliest start', 'Longest first'], answer: 0, explanation: 'Leaves the most room.' },
      { question: 'Huffman’s algorithm repeatedly merges…', options: ['The two rarest symbols', 'The two commonest symbols', 'Adjacent symbols', 'Random pairs'], answer: 0, explanation: 'Bottom-up tree.' },
      { question: 'In a prefix code…', options: ['No code is the start of another', 'All codes have equal length', 'Codes are sorted', 'Codes repeat'], answer: 0, explanation: 'So decoding is unambiguous.' },
      { question: 'A spanning tree of n vertices has…', options: ['n − 1 edges', 'n edges', 'n² edges', 'n/2 edges'], answer: 0, explanation: 'Connected, no cycles.' },
      { question: 'Kruskal’s algorithm rejects an edge if it…', options: ['Closes a cycle', 'Is too short', 'Is the longest', 'Touches a leaf'], answer: 0, explanation: 'Keeps a forest.' },
      { question: 'Prim’s algorithm…', options: ['Grows one tree from a start vertex', 'Sorts all edges first', 'Uses dynamic programming', 'Finds shortest paths'], answer: 0, explanation: 'Like Dijkstra.' },
      { question: 'Greedy set cover is…', options: ['An approximation within about ln n', 'Always optimal', 'Exponential time', 'Never useful'], answer: 0, explanation: 'Chvátal, 1979.' },
      { question: 'Greedy is guaranteed optimal for problems with the structure of…', options: ['A matroid', 'Any graph', 'Any list', 'A hash table'], answer: 0, explanation: 'Edmonds, 1971.' },
      { question: 'Who first solved the minimum spanning tree problem?', options: ['Otakar Borůvka', 'Joseph Kruskal', 'David Huffman', 'Leonhard Euler'], answer: 0, explanation: '1926, for electrifying Moravia.' }
    ]);
  };
})();
