/* ==========================================================================
   RNLearn — Seeing the Very Small | How Small Can Light See?, Part 2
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
  /* Seeing the Very Small shared helpers */
  function vleg(svg, items, x, y, fs, col) { items.forEach(function (q, i) { var yy = y + i * 16; el('line', { x1: x, y1: yy, x2: x + 18, y2: yy, stroke: q[0], 'stroke-width': 2.4, 'stroke-dasharray': q[2] || 'none' }, svg); txt(svg, x + 24, yy + 4, q[1], { size: fs(9), fill: col, anchor: 'start' }); }); }
  function wide(o, W, pw, l) { if (W > 700) { pw = pw || 640; o.L = (W - pw) / 2 + (l || 50); o.R = o.L + pw - (l || 50) - 14; } return o; }
  function pct(x, d) { return (100 * x).toFixed(d === undefined ? 1 : d) + '%'; }
  function npdf(x, m, s) { return Math.exp(-0.5 * (x - m) * (x - m) / (s * s)) / (s * Math.sqrt(2 * Math.PI)); }
  function polyline(svg, pts, attrs) { var a = attrs || {}; a.points = pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); a.fill = a.fill || 'none'; return el('polyline', a, svg); }
  function mk(figEl, fn) { var q = figEl.querySelector('.fig-container'); if (!q) return; q.innerHTML = ''; fn(q); }
  function live(draw) { draw(); onResize(draw); onTheme(draw); }
  function sld(ctr, id, label, mn, mx, st, v, unit, cb) { FIG.slider(ctr, { id: id, label: label, min: mn, max: mx, step: st, value: v, unit: unit, onChange: cb }); }
  // n plot panes of height h, side by side, or stacked on narrow screens: {H, P: [{L,R,T,B}]}
  function panes(q, n, h, wts) { var W = Math.max(300, Math.round(q.clientWidth || 700)), st = W < 560, P = [], i, x = 0, s = 0; for (i = 0; i < n; i++) s += wts ? wts[i] : 1; for (i = 0; i < n; i++) { if (st) P.push({ L: 52, R: W - 14, T: 18 + i * h, B: (i + 1) * h - 44, x: 0, y: i * h, w: W, h: h }); else { var w = W * (wts ? wts[i] : 1) / s; P.push({ L: x + 54, R: x + w - 14, T: 18, B: h - 44, x: x, y: 0, w: w, h: h }); x += w; } } return { H: st ? n * h : h, P: P, st: st }; }
  function ext(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }
  function dot(svg, x, y, r, col, st) { return el('circle', { cx: x, cy: y, r: r, fill: col, stroke: st || 'none', 'stroke-width': 1.5 }, svg); }
  function vline(svg, ax, o, x, col) { el('line', { x1: ax.X(x), y1: o.T, x2: ax.X(x), y2: o.B, stroke: col, 'stroke-dasharray': '4 3' }, svg); }
  function hline(svg, ax, o, y, col) { el('line', { x1: o.L, y1: ax.Y(y), x2: o.R, y2: ax.Y(y), stroke: col, 'stroke-dasharray': '4 3' }, svg); }
  function logT(a, b, st) { var t = []; for (var k = a; k <= b; k += st || 1) t.push([k, k === 0 ? '1' : k === 1 ? '10' : '10' + sup(k)]); return t; }
  function warm(seed) { var r = rng(seed * 7919 + 104729); for (var k = 0; k < 12; k++) r(); return r; }
  function poisson(m, r) { if (m > 60) return Math.max(0, Math.round(m + Math.sqrt(m) * gauss(r))); var L = Math.exp(-m), k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1; }
  function binom(n, p, r) { if (n > 200 && n * p * (1 - p) > 25) return Math.max(0, Math.min(n, Math.round(n * p + Math.sqrt(n * p * (1 - p)) * gauss(r)))); var k = 0; for (var i = 0; i < n; i++) if (r() < p) k++; return k; }
  function hist(a, lo, hi, nb) { var h = new Array(nb).fill(0); a.forEach(function (v) { var k = Math.floor((v - lo) / (hi - lo) * nb); if (k >= 0 && k < nb) h[k]++; }); return h; }
  function bars(svg, ax, h, lo, hi, scale, col, op) { var n = h.length, d = (hi - lo) / n; h.forEach(function (v, i) { if (v) el('rect', { x: ax.X(lo + i * d) + 0.5, y: ax.Y(v * scale), width: Math.max(0.5, ax.X(lo + d) - ax.X(lo) - 1), height: ax.Y(0) - ax.Y(v * scale), fill: col, 'fill-opacity': op || 0.6 }, svg); }); }
  function quiz(figEl, Q) { mk(figEl, function (q) { FIG.quiz(q, Q.map(function (a) { return { question: a[0], options: [a[1], a[2], a[3], a[4]], answer: 0, explanation: a[5] }; })); }); }
  function cmul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
  function cadd(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function cabs2(a) { return a[0] * a[0] + a[1] * a[1]; }

  /* Series map */
  var SER_PART = 2;
  var SER_SLUGS = ['the-first-microscopes', 'how-small-can-light-see', 'making-the-invisible-visible', 'cells-that-glow', 'slicing-with-light', 'breaking-the-light-barrier', 'seeing-with-electrons', 'molecules-in-ice', 'feeling-single-atoms', 'the-newest-eyes'];
  var SER_PARTS = [
    ['The First Microscopes', 'A glass bead opens a new world.'],
    ['How Small Can Light See?', 'Why more magnification does not help.'],
    ['Making the Invisible Visible', 'Seeing things as clear as water.'],
    ['Cells That Glow', 'A lamp for a single molecule.'],
    ['Slicing with Light', 'Sharp pictures from deep inside.'],
    ['Breaking the Light Barrier', 'Two tricks that beat the limit.'],
    ['Seeing with Electrons', 'Waves a hundred thousand times shorter.'],
    ['Molecules in Ice', 'A hundred thousand bad pictures make a good one.'],
    ['Feeling Single Atoms', 'Needles in place of lenses.'],
    ['The Newest Eyes', 'Computers, films of atoms, and trust.']
  ];
  var SER_SHORT = ['Lenses', 'Limit', 'Contrast', 'Glow', 'Slices', 'Beyond', 'Electrons', 'Ice', 'Needles', 'New eyes'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: ordinary light (Parts 1–3).'], [3, '#0d9488', 'Teal: molecules that glow (4–6).'], [6, '#7c3aed', 'Purple: beyond light (7–10).']];
  FIG['fig-mi-map'] = function (figEl) {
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
      out.innerHTML = '<strong>Part ' + sel + ': ' + SER_PARTS[sel - 1][0] + (/\?$/.test(SER_PARTS[sel - 1][0]) ? '' : '.') + '</strong> ' + SER_PARTS[sel - 1][1] + link + NOTE + SER_GROUPS.map(function (q) { return q[2]; }).join(' ') + '</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Timeline */
  var ERAS = [{ name: 'Light as a wave', color: '#d97706' }, { name: 'The limit', color: '#7c3aed' }, { name: 'Using it fully', color: '#0d9488' }];
  var EVENTS = [
    { year: '1835', icon: '⭐', era: 0, sec: 4, title: 'A star is a disc', text: 'George Airy calculates the pattern that a round lens makes of a point of light.' },
    { year: '1866', icon: '🏭', era: 1, sec: 1, title: 'A physicist in the workshop', text: 'Carl Zeiss engages Ernst Abbe in Jena.' },
    { year: '1873', icon: '📏', era: 1, sec: 3, title: 'The limit is found', text: 'Abbe publishes that light cannot show details much finer than half its wavelength.' },
    { year: '1878', icon: '💧', era: 2, sec: 5, title: 'A drop of oil', text: 'Abbe and Zeiss build a lens that dips into oil with the same refraction as glass.' },
    { year: '1893', icon: '💡', era: 2, sec: 7, title: 'Good lighting', text: 'August Köhler shows how to light a microscope evenly. It is still done his way.' },
    { year: '1896', icon: '👀', era: 1, sec: 4, title: 'Two points', text: 'Lord Rayleigh works out the theory for objects that shine by themselves.' },
    { year: '1906', icon: '🔬', era: 1, sec: 3, title: 'Abbe’s theory on the bench', text: 'Albert Porter shows with simple gratings how blocking light changes the image.' }
  ];
  FIG['fig-mi2-timeline'] = function (figEl) {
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
  /* Figure: Abbe's grating */
  FIG['fig-mi2-abb'] = function (figEl) { mk(figEl, function (q) {
    var d = 1000, NA = 0.65, l = 550, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi2-d', 'Distance between the lines', 200, 3000, 20, d, 'nm', function (x) { d = x; draw(); }); sld(ctr, 'mi2-n', 'Numerical aperture', 0.1, 0.95, 0.05, NA, '', function (x) { NA = x; draw(); }); sld(ctr, 'mi2-l', 'Wavelength', 400, 700, 10, l, 'nm', function (x) { l = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), col = l < 450 ? '#7c3aed' : l < 495 ? '#2563eb' : l < 570 ? '#16a34a' : l < 590 ? '#ca8a04' : l < 620 ? '#ea580c' : '#dc2626', pn = panes(q, 2, 240, [1, 1]), S = newSVG(w, q, pn.H, 'Beams from a fine grating, a lens, and the image'), svg = S.svg, fs = S.fs, P = pn.P[0], x0 = P.x + 26, cy = P.y + 104, xl = P.x + P.w * 0.66, hw = (xl - x0) * Math.tan(Math.asin(NA)), top = Math.min(96, hw), sc = top / hw, m, i, cl = clipG(svg, P.x, P.y, P.w, 208), got = 0; for (i = -16; i <= 16; i++) if (i % 2) el('rect', { x: x0 - 3, y: cy + i * 3.2 - 1.6, width: 6, height: 3.2, fill: c.ink2 }, svg); el('path', { d: 'M' + xl + ' ' + (cy - top) + ' Q' + (xl + 20) + ' ' + cy + ' ' + xl + ' ' + (cy + top) + ' Q' + (xl - 20) + ' ' + cy + ' ' + xl + ' ' + (cy - top), fill: BLUE, 'fill-opacity': 0.18, stroke: BLUE }, svg); for (m = -5; m <= 5; m++) { var s = m * l / d; if (Math.abs(s) >= 0.999) continue; var ok = Math.abs(s) <= NA; if (ok && m > 0) got = m; var y = (xl - x0) * Math.tan(Math.asin(s)) * sc, e = ok ? 1 : 1.5; el('line', { x1: x0 + 4, y1: cy, x2: x0 + 4 + (xl - x0 - 4) * e, y2: cy + y * e, stroke: ok ? col : c.muted, 'stroke-width': m ? 2 : 3, 'stroke-dasharray': ok ? 'none' : '4 4' }, cl); if (ok) el('line', { x1: xl, y1: cy + y, x2: P.x + P.w - 6, y2: cy - y * 0.12, stroke: col, 'stroke-width': m ? 2 : 3, 'stroke-opacity': 0.6 }, cl); } txt(svg, x0, P.y + 222, 'object', { size: fs(10), anchor: 'start', fill: c.muted }); txt(svg, xl, P.y + 222, 'lens', { size: fs(10), fill: c.muted });
      var o = ext(pn.P[1], { x0: 0, x1: 3000, y0: 0, y1: 1.5, xl: 'position (nm)', yl: 'brightness' }), ax = axes(svg, c, fs, ext(o, { xt: [[0, '0'], [1000, '1000'], [2000, '2000'], [3000, '3000']], yt: [] })), p = []; for (i = 0; i <= 3000; i += 5) p.push([ax.X(i), ax.Y((((i / d) % 1) + 1) % 1 < 0.5 ? 1 : 0.02)]); polyline(svg, p, { stroke: c.muted, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }); fplot(svg, ax, o, function (x) { var a = 0.5; for (var k = 1; k <= got; k++) if (k % 2) a += 2 / Math.PI / k * Math.sin(2 * Math.PI * k * x / d); return Math.min(1.5, a * a); }, { stroke: col, 'stroke-width': 2.6 }, 600);
      out.innerHTML = 'Fine lines throw the light far to the side, the first beams to <strong>' + (l / d < 1 ? num(deg(Math.asin(l / d)), 0) + '°' : 'no angle at all') + '</strong>. The lens takes in up to ' + num(deg(Math.asin(NA)), 0) + '°. ' + (got === 0 ? 'So only the straight beam gets in. It knows nothing of the lines, and the image is <strong>evenly grey</strong>. No magnification will help.' : got < 3 ? 'The first side beams get in, and the lines are <strong>visible</strong>, though rounded.' : 'Several orders get in, and the lines become more and more like the original (dashed).') + ' The limit for this lens is <strong>' + num(l / NA, 0) + ' nm</strong>. With light coming from the side as well it is half that, ' + num(l / 2 / NA, 0) + ' nm.' + NOTE + 'Light falls straight on the grating. The dark and bright lines are equally wide.</span>';
    }
    live(draw);
  }); };

  /* Figure: two points */
  FIG['fig-mi2-two'] = function (figEl) { mk(figEl, function (q) {
    var s = 260, NA = 1.4, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi2-s', 'Distance of the two points', 0, 800, 10, s, 'nm', function (x) { s = x; draw(); }); sld(ctr, 'mi2-N', 'Numerical aperture', 0.4, 1.45, 0.05, NA, '', function (x) { NA = x; draw(); }); var out = readout(q);
    function J1(x) { var n = 40, a = 0; for (var i = 0; i < n; i++) { var t = (i + 0.5) * Math.PI / n; a += Math.cos(t - x * Math.sin(t)); } return a / n; } var TB = []; for (var z = 0; z <= 3000; z++) { var v = z / 100; TB.push(v < 0.01 ? 1 : Math.pow(2 * J1(v) / v, 2)); } function A(r) { var x = 2 * Math.PI * NA * r / 520 * 100; return x >= 3000 ? 0 : TB[Math.floor(x)]; }
    function draw() {
      var c = C(), R = 0.61 * 520 / NA, pn = panes(q, 2, 230, [1, 1.3]), S = newSVG(w, q, pn.H, 'Image of two glowing points'), svg = S.svg, fs = S.fs, P = pn.P[0], n = 50, H = 200, px = Math.round(P.x + (P.w - H) / 2), py = Math.round(P.y + 4), k = 1600 / H, i, j, st = H / n; el('rect', { x: px, y: py, width: H, height: H, fill: '#04140b' }, svg); for (i = 0; i < n; i++) for (j = 0; j < n; j++) { var x = (i + 0.5 - n / 2) * st * k, y = (j + 0.5 - n / 2) * st * k, I = A(Math.hypot(x - s / 2, y)) + A(Math.hypot(x + s / 2, y)); if (I > 0.02) el('rect', { x: px + i * st, y: py + j * st, width: st, height: st, 'shape-rendering': 'crispEdges', fill: '#4ade80', 'fill-opacity': Math.min(1, Math.pow(I / Math.max(1, A(s / 2) * 2), 0.8)).toFixed(3) }, svg); } var o = ext(pn.P[1], { x0: -800, x1: 800, y0: 0, y1: 2.1, xl: 'position (nm)', yl: 'brightness' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(-800, 800, 4), yt: [] })); [-1, 1].forEach(function (g) { fplot(svg, ax, o, function (x) { return A(Math.abs(x - g * s / 2)); }, { stroke: c.muted, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, 200); }); fplot(svg, ax, o, function (x) { return A(Math.abs(x - s / 2)) + A(Math.abs(x + s / 2)); }, { stroke: GREEN, 'stroke-width': 2.8 }, 300); var dip = 2 * A(s / 2) / Math.max(1e-6, A(0) + A(s));
      out.innerHTML = 'Each point, however small, becomes a disc <strong>' + num(2 * R, 0) + ' nm</strong> across, up to its first dark ring. ' + (s < 10 ? 'Here both lie on the same spot.' : dip > 0.99 ? 'The two discs melt into <strong>one spot</strong>. Nobody could tell that there are two.' : s < R * 1.02 ? 'A slight dip shows that there are two, though barely.' : 'The two are clearly <strong>separate</strong>.') + ' By Rayleigh’s rule two points count as separated from <strong>' + num(R, 0) + ' nm</strong> on.' + NOTE + 'Green light of 520 nm from points that glow independently. Rule: 0.61 × wavelength ÷ numerical aperture.</span>';
    }
    live(draw);
  }); };

  /* Figure: oil */
  FIG['fig-mi2-oil'] = function (figEl) { mk(figEl, function (q) {
    var a = 35, m = 0, M = [['Air', 1], ['Water', 1.33], ['Oil', 1.515]], w = div('', q), act = buttons(q, M.map(function (x) { return x[0]; }), function (i) { m = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'mi2-a', 'Angle of the ray in the glass', 0, 70, 1, a, '°', function (x) { a = x; draw(); }); var out = readout(q);
    function draw() {
      var n = M[m][1], g = 1.515, sn = g * Math.sin(rad(a)), t = sn / n, c = C(), S = newSVG(w, q, 250, 'Rays passing from a cover glass to the lens'), svg = S.svg, fs = S.fs, cx = S.W / 2, yo = 200, yg = 166, yl = 136, hb = Math.min(190, S.W / 2 - 4), i, cl = clipG(svg, 0, 0, S.W, 250); el('rect', { x: 0, y: yg, width: S.W, height: yo - yg, fill: BLUE, 'fill-opacity': 0.14 }, svg); el('rect', { x: 0, y: yl, width: S.W, height: yg - yl, fill: [c.surface, TEAL, AMBER][m], 'fill-opacity': m ? 0.18 : 0 }, svg); el('path', { d: 'M' + (cx - hb) + ' ' + yl + ' H' + (cx + hb) + ' V92 Q' + cx + ' -10 ' + (cx - hb) + ' 92 Z', fill: BLUE, 'fill-opacity': 0.2, stroke: BLUE }, cl); el('line', { x1: 0, y1: yg, x2: S.W, y2: yg, stroke: c.ink2 }, svg); txt(svg, 8, yo - 6, 'cover glass', { anchor: 'start', size: fs(10), fill: c.muted }); txt(svg, 8, yg - 8, M[m][0].toLowerCase(), { anchor: 'start', size: fs(10), fill: c.muted }); txt(svg, cx, 72, 'front lens', { size: fs(10), fill: BLUE, weight: 600 }); [0.33, 0.66, 1].forEach(function (f, k) { [-1, 1].forEach(function (d) { var b = rad(a * f), s2 = g * Math.sin(b) / n, x1 = cx + d * (yo - yg) * Math.tan(b); el('line', { x1: cx, y1: yo, x2: x1, y2: yg, stroke: RED, 'stroke-width': k === 2 ? 2.4 : 1.2 }, cl); if (s2 < 1) { var x2 = x1 + d * (yg - yl) * Math.tan(Math.asin(s2)); el('line', { x1: x1, y1: yg, x2: x2, y2: yl, stroke: RED, 'stroke-width': k === 2 ? 2.4 : 1.2 }, cl); } else el('line', { x1: x1, y1: yg, x2: x1 + d * (yo - yg) * Math.tan(b), y2: yo, stroke: RED, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, cl); }); }); dot(svg, cx, yo, 6, GREEN, c.surface);
      out.innerHTML = 'Rays that leave the object at ' + a + '° in the glass ' + (t >= 1 ? '<strong>never reach the lens</strong>. They are thrown back at the surface of the glass, and with them the finest details are lost.' : (m === 2 ? 'go <strong>straight on</strong>, since oil bends light just like glass.' : 'are bent outwards to ' + num(deg(Math.asin(t)), 0) + '°.') + ' A lens that catches them has a numerical aperture of <strong>' + num(sn, 2) + '</strong> and separates about <strong>' + num(550 / 2 / Math.max(0.05, sn), 0) + ' nm</strong>.') + ' The largest value possible in ' + M[m][0].toLowerCase() + ' is ' + num(n, 2) + '. ' + (m === 0 ? 'Above 41° no ray gets out into air at all.' : m === 1 ? 'Lenses for water are good for living cells.' : 'The best oil lenses reach 1.4 to 1.49.') + NOTE + 'Glass and oil 1.515. Resolution after Abbe for light of 550 nm.</span>';
    }
    live(draw);
  }); };

  /* Figure: empty magnification / sampling */
  FIG['fig-mi2-pix'] = function (figEl) { mk(figEl, function (q) {
    var M = 100, p = 6.5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi2-M', 'Magnification on the camera', 5, 200, 1, M, '×', function (x) { M = x; draw(); }); sld(ctr, 'mi2-p', 'Width of a camera pixel', 2, 16, 0.5, p, 'µm', function (x) { p = x; draw(); }); var out = readout(q);
    function draw() {
      var s = p * 1000 / M, R = 200, c = C(), S = newSVG(w, q, 240, 'Fine lines sampled by the pixels of a camera'), svg = S.svg, fs = S.fs, o = wide({ L: 34, R: S.W - 14, T: 24, B: 196, x0: 0, x1: 2400, y0: 0, y1: 1.1, xl: 'position on the object (nm)', yl: 'brightness' }, S.W), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 2400, 6), yt: [] })), i, f = function (x) { return 0.5 + 0.35 * Math.cos(2 * Math.PI * x / R); }, av = function (a, b) { return 0.5 + 0.35 * R / 2 / Math.PI / (b - a) * (Math.sin(2 * Math.PI * b / R) - Math.sin(2 * Math.PI * a / R)); }; for (i = 0; i * s < 2400; i++) { var b = Math.min(2400, (i + 1) * s); el('rect', { x: ax.X(i * s), y: ax.Y(av(i * s, (i + 1) * s)), width: Math.max(0.5, ax.X(b) - ax.X(i * s) - (s > 40 ? 1 : 0)), height: ax.Y(0) - ax.Y(av(i * s, (i + 1) * s)), fill: BLUE, 'fill-opacity': 0.4 }, svg); } fplot(svg, ax, o, f, { stroke: RED, 'stroke-width': 1.8 }, 500);
      out.innerHTML = 'One pixel covers <strong>' + num(s, 0) + ' nm</strong> of the object. The lens (red) shows lines 200 nm apart. ' + (s > R / 2 ? 'The pixels are <strong>too coarse</strong>. The lines are lost, or false, wider stripes appear.' : s > R / 5 ? 'Two to five pixels for each line: <strong>just right</strong>.' : '<strong>Empty magnification.</strong> More pixels show the same blur in greater detail. The picture becomes larger and darker, not better.') + ' As a rule of thumb the total magnification should be 500 to 1,000 times the numerical aperture. That is why the best light microscopes stop at about 1,400.' + NOTE + 'The sampling rule is that of Nyquist and Shannon: at least two pixels for the finest line.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-mi2'] = function (figEl) { quiz(figEl, [
    ['What limits a perfect light microscope?', 'The wavelength of light', 'The weight of the lens', 'The length of the tube', 'The price', 'About half a wavelength is the end.'],
    ['How fine are the smallest details visible with green light?', 'About 200 nanometres', 'About 1 nanometre', 'About 1 millimetre', 'There is no limit', 'With the best oil lenses.'],
    ['What do fine structures do to light?', 'They throw it far to the side', 'They swallow it', 'They make it faster', 'They colour it green', 'The finer the structure, the wider the angle.'],
    ['When does a fine grating become visible?', 'When the lens catches at least the first side beam', 'When it is magnified enough', 'When it is warm', 'When it is thick', 'Otherwise the image is evenly grey.'],
    ['What is numerical aperture?', 'A measure of how wide a cone of light the lens takes in', 'The number of lenses', 'The magnification', 'The weight of the objective', 'Refractive index times the sine of the angle.'],
    ['Why put oil between object and lens?', 'Rays pass straight from glass to lens and more of them are caught', 'To keep it clean', 'To cool it', 'To stop it squeaking', 'Oil bends light like glass.'],
    ['What is empty magnification?', 'Enlargement that shows no new details', 'Looking at nothing', 'A lens without glass', 'Magnification of air', 'As with a photograph blown up too much.'],
    ['What does a point of light become in a microscope?', 'A small disc with faint rings', 'A perfect point', 'A square', 'A line', 'The Airy disc.'],
    ['Which light shows finer details?', 'Blue', 'Red', 'Both the same', 'Infrared', 'It has a shorter wavelength.'],
    ['How many pixels does the finest line need?', 'At least two', 'One is enough', 'Exactly ten', 'A thousand', 'The rule of Nyquist.']
  ]); };
})();
