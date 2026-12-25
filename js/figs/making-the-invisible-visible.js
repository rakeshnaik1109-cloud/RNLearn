/* ==========================================================================
   RNLearn — Seeing the Very Small | Making the Invisible Visible, Part 3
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
  var SER_PART = 3;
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
  var ERAS = [{ name: 'Dyes', color: '#d97706' }, { name: 'Tricks with light', color: '#7c3aed' }, { name: 'Phase made visible', color: '#0d9488' }];
  var EVENTS = [
    { year: '1858', icon: '🪨', era: 1, sec: 6, title: 'Stone under the microscope', text: 'Henry Clifton Sorby grinds rocks thinner than paper and studies them in polarised light.' },
    { year: '1873', icon: '🧠', era: 0, sec: 3, title: 'The black reaction', text: 'Camillo Golgi finds a stain that colours a few nerve cells completely and leaves the rest alone.' },
    { year: '1882', icon: '🫁', era: 0, sec: 3, title: 'The germ of tuberculosis', text: 'Robert Koch makes the bacterium visible with a dye.' },
    { year: '1903', icon: '✨', era: 1, sec: 4, title: 'Dust in a sunbeam', text: 'Henry Siedentopf and Richard Zsigmondy see gold particles far smaller than the wavelength of light.' },
    { year: '1934', icon: '🌗', era: 2, sec: 5, title: 'Phase contrast', text: 'Frits Zernike publishes a method that turns the delay of light into brightness.' },
    { year: '1953', icon: '🏅', era: 2, sec: 5, title: 'A Nobel Prize for a ring', text: 'Zernike is honoured. Living cells can now be watched for days.' }
  ];
  FIG['fig-mi3-timeline'] = function (figEl) {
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
  /* Figure: staining */
  FIG['fig-mi3-stain'] = function (figEl) { mk(figEl, function (q) {
    var dye = 0, t = 5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi3-d', 'Amount of dye', 0, 100, 1, dye, '', function (x) { dye = x; draw(); }); sld(ctr, 'mi3-t', 'Thickness of the slice', 1, 50, 1, t, 'µm', function (x) { t = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 230, 'A slice of tissue seen through a microscope'), svg = S.svg, W = S.W, r = rng(5), T = function (a) { return Math.pow(10, -a * dye * t / 100 * 0.2); }, i, g, n = Math.max(1, Math.round(t / 5)); el('rect', { x: 0, y: 8, width: W, height: 214, fill: '#fbfaf5' }, svg); el('rect', { x: 0, y: 8, width: W, height: 214, fill: '#d9779a', 'fill-opacity': (1 - T(0.12)).toFixed(3) }, svg); g = clipG(svg, 0, 8, W, 214);
      for (var L = 0; L < Math.min(n, 8); L++) for (i = 0; i < W / 74 + 1; i++) for (var j = 0; j < 4; j++) { var x = i * 74 + (j % 2) * 36 + (r() - 0.5) * 24 + L * 13 - 20, y = 34 + j * 58 + (r() - 0.5) * 18 + L * 9, a = 26 + r() * 7; el('ellipse', { cx: x, cy: y, rx: a, ry: a * 0.82, fill: 'none', stroke: '#c9c4b4', 'stroke-width': 1, 'stroke-opacity': 0.55 }, g); el('ellipse', { cx: x + 4, cy: y - 2, rx: 11, ry: 9.5, fill: '#3b2a8c', 'fill-opacity': Math.max(0.03, 1 - Math.pow(10, -dye * Math.min(t, 6) / 100 * 0.2)).toFixed(3) }, g); }
      var N = Math.pow(10, -dye * Math.min(t, 6) / 100 * 0.2), k = 100 * (1 - N) / (1 + N);
      out.innerHTML = (dye < 3 ? 'Without dye <strong>almost nothing</strong> can be seen. A cell consists of two thirds water and lets all light through.' : 'The dye sits in the nuclei and swallows <strong>' + num(100 * (1 - N), 0) + ' %</strong> of the light there. Contrast: ' + num(k, 0) + ' %. ') + (t > 12 ? ' But the slice is <strong>too thick</strong>. Several layers of cells lie on top of each other, and the picture is a muddle.' : dye >= 3 ? ' The slice is about one layer of cells thick, so each nucleus stands alone.' : '') + NOTE + 'Invented tissue. The dye follows the usual law of absorption: twice the dye or twice the path squares the fraction of light that is left.</span>';
    }
    live(draw);
  }); };

  /* Figure: dark field */
  FIG['fig-mi3-dark'] = function (figEl) { mk(figEl, function (q) {
    var d = 60, g = 1, dk = 0, w = div('', q), a1 = buttons(q, ['Bright field', 'Dark field'], function (i) { dk = i; a1(i); draw(); }), a2 = buttons(q, ['Plastic', 'Gold'], function (i) { g = i; a2(i); draw(); }), ctr = div('fig-controls', q); a1(0); a2(1); sld(ctr, 'mi3-p', 'Width of the particles', 10, 100, 2, d, 'nm', function (x) { d = x; draw(); }); var out = readout(q);
    function draw() {
      var a = d / 2, k = 2 * Math.PI * 1.33 / 550, sc = 8 / 3 * Math.PI * Math.pow(k, 4) * Math.pow(a, 6) * (g ? 6.7 : 0.01565), ab = g ? 4 * Math.PI * k * a * a * a * 1.795 : 0, A = Math.PI * 250 * 250, dim = (sc + ab) / A, sig = sc / A / 1e-4, c = C(), S = newSVG(w, q, 220, 'Tiny particles in bright and dark field'), svg = S.svg, W = S.W, r = rng(9), i, op = dk ? Math.min(1, Math.log10(1 + sig * 1.5) / 2) : Math.min(1, dim * 4); el('rect', { x: 0, y: 6, width: W, height: 206, fill: dk ? '#07070c' : '#f3efe2' }, svg); for (i = 0; i < 26; i++) { var x = 20 + r() * (W - 40), y = 24 + r() * 170; if (op < 0.02) continue; if (dk) { el('circle', { cx: x, cy: y, r: 9, fill: g ? '#4ade80' : '#dbeafe', 'fill-opacity': (op * 0.3).toFixed(3) }, svg); el('circle', { cx: x, cy: y, r: 4.5, fill: g ? '#86efac' : '#fff', 'fill-opacity': op.toFixed(3) }, svg); } else el('circle', { cx: x, cy: y, r: 7, fill: g ? '#7f1d1d' : '#44403c', 'fill-opacity': op.toFixed(3) }, svg); }
      out.innerHTML = (dk ? 'Lit from the side, only the light thrown off by the particles enters the lens. Each shines <strong>' + (sig < 0.1 ? 'less than a tenth as' : num(sig, sig < 10 ? 1 : 0) + ' times as') + ' bright</strong> as the dark background. ' + (sig > 3 ? 'They stand out like stars at night.' : sig > 0.5 ? 'Just visible.' : 'Too faint.') : 'Seen against the light, each particle darkens its spot by <strong>' + num(100 * dim, dim < 0.001 ? 3 : dim < 0.1 ? 2 : 0) + ' %</strong>. ' + (dim < 0.02 ? 'The eye does not notice less than about 2 %.' : 'One can make them out.')) + ' All are far below the 200 nm limit. One sees <em>that</em> something is there, and where, but not its shape.' + NOTE + 'Theory for particles much smaller than the wavelength, in water, light of 550 nm, spot 500 nm wide. For gold above 80 nm it is only rough. Stray light assumed to be a ten-thousandth of the lamp.</span>';
    }
    live(draw);
  }); };

  /* Figure: phase contrast */
  FIG['fig-mi3-phase'] = function (figEl) { mk(figEl, function (q) {
    var t = 2, m = 0, w = div('', q), act = buttons(q, ['Ordinary microscope', 'Phase contrast'], function (i) { m = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'mi3-h', 'Thickness of the cell', 0, 8, 0.1, t, 'µm', function (x) { t = x; draw(); }); var out = readout(q);
    function I(p) { if (!m) return 1; var re = Math.cos(p) - 1, im = Math.sin(p) - 1; return re * re + im * im; }
    function draw() {
      var K = 2 * Math.PI * 0.02 / 0.55, ph = K * t, c = C(), pn = panes(q, 2, 230, [1.2, 1]), S = newSVG(w, q, pn.H, 'A transparent cell and the waves behind it'), svg = S.svg, fs = S.fs, P = pn.P[0], nx = 60, H = 200, ny = Math.round(nx * H / P.w), sx = P.w / nx, sy = H / ny, i, j; el('rect', { x: P.x, y: P.y + 4, width: P.w, height: H, fill: 'rgb(128,128,128)' }, svg); for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) { var x = (i + 0.5) / nx * 2 - 1, y = ((j + 0.5) / ny * 2 - 1), a = Math.atan2(y, x), R = 0.72 + 0.09 * Math.sin(3 * a + 1), r = Math.hypot(x, y) / R, z = r < 1 ? Math.pow(1 - r * r, 0.6) * 0.62 : 0, nu = Math.hypot(x - 0.12, (y + 0.05) * 0.9); if (nu < 0.24) z += 0.38 * Math.sqrt(1 - nu * nu / 0.0576); if (Math.hypot(x + 0.36, y - 0.1) < 0.07 || Math.hypot(x + 0.2, y + 0.38) < 0.06 || Math.hypot(x - 0.1, y - 0.42) < 0.06) z += 0.2; if (z <= 0) continue; var v = Math.round(Math.max(0, Math.min(255, 128 * I(ph * z)))); if (v !== 128) el('rect', { x: P.x + i * sx, y: P.y + 4 + j * sy, width: sx + 0.4, height: sy + 0.4, 'shape-rendering': 'crispEdges', fill: 'rgb(' + v + ',' + v + ',' + v + ')' }, svg); }
      var Q = pn.P[1], cx = Q.x + Q.w / 2 - 20, cy = Q.y + 118, L = 78, X = function (a) { return cx + a * L; }, Y = function (b) { return cy + b * L; }; if (!m) { el('circle', { cx: cx, cy: cy, r: L, fill: 'none', stroke: c.border, 'stroke-dasharray': '4 4' }, svg); arrow(svg, X(0), Y(0), X(1), Y(0), BLUE, 3, 9); arrow(svg, X(0), Y(0), X(Math.cos(ph)), Y(Math.sin(ph)), RED, 3, 9); if (ph > 0.12) arrow(svg, X(1), Y(0), X(Math.cos(ph)), Y(Math.sin(ph)), AMBER, 2.4, 7); } else { arrow(svg, X(0), Y(0), X(0), Y(-1), BLUE, 3, 9); var ex = Math.cos(ph) - 1, ey = Math.sin(ph) - 1; if (Math.hypot(ex, ey) > 0.12) arrow(svg, X(0), Y(0), X(ex), Y(ey), RED, 3, 9); if (ph > 0.12) arrow(svg, X(0), Y(-1), X(ex), Y(ey), AMBER, 2.4, 7); } [['beside the cell', BLUE], ['through the cell', RED], ['bent by the cell', AMBER]].forEach(function (l, i) { el('rect', { x: Q.x + 6, y: Q.y + 4 + i * 16, width: 12, height: 4, fill: l[1] }, svg); txt(svg, Q.x + 23, Q.y + 9 + i * 16, l[0], { anchor: 'start', size: fs(10.5), fill: c.ink2 }); });
      out.innerHTML = 'At its thickest point the cell delays the light by <strong>' + num(ph / 2 / Math.PI, 2) + ' of a wavelength</strong>. ' + (m ? 'The ring in the lens turns the undisturbed light by a quarter of a wavelength. Now the two parts work against each other, and brightness behind the cell is <strong>' + num(100 * I(ph), 0) + ' %</strong> of the surroundings. ' + (ph > 1.05 ? 'With so thick a cell the brightness no longer follows the thickness. Phase contrast suits thin cells.' : 'A delay has become a shadow.') : 'The red arrow is turned, but it is <strong>as long as</strong> the blue one. Eye and camera notice only the length, that is, the brightness. So the cell is invisible.') + NOTE + 'Invented cell, refractive index 0.02 above water, light of 550 nm. The arrows show strength (length) and timing (direction) of the waves. Real rings also dim the undisturbed light, which strengthens the contrast.</span>';
    }
    live(draw);
  }); };

  /* Figure: polarised light */
  FIG['fig-mi3-pol'] = function (figEl) { mk(figEl, function (q) {
    var a = 30, t = 45, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi3-a', 'Angle of the crystal', 0, 90, 1, a, '°', function (x) { a = x; draw(); }); sld(ctr, 'mi3-k', 'Thickness of the crystal', 0, 200, 1, t, 'µm', function (x) { t = x; draw(); }); var out = readout(q);
    function draw() {
      var G = t * 9, s2 = Math.pow(Math.sin(2 * rad(a)), 2), I = function (l) { return s2 * Math.pow(Math.sin(Math.PI * G / l), 2); }, col = 'rgb(' + [610, 550, 465].map(function (l) { return Math.round(255 * Math.pow(I(l), 0.6)); }).join(',') + ')', c = C(), pn = panes(q, 2, 230, [1, 1.1]), S = newSVG(w, q, pn.H, 'A crystal between crossed polarisers'), svg = S.svg, fs = S.fs, P = pn.P[0], cx = P.x + P.w / 2, cy = P.y + 104; el('rect', { x: P.x, y: P.y + 4, width: P.w, height: 200, fill: '#08080b' }, svg); var g = el('g', { transform: 'rotate(' + (-a) + ' ' + cx + ' ' + cy + ')' }, svg); el('path', { d: 'M' + (cx - 78) + ' ' + cy + ' L' + (cx - 48) + ' ' + (cy - 34) + ' L' + (cx + 48) + ' ' + (cy - 34) + ' L' + (cx + 78) + ' ' + cy + ' L' + (cx + 48) + ' ' + (cy + 34) + ' L' + (cx - 48) + ' ' + (cy + 34) + ' Z', fill: col, stroke: '#6b7280', 'stroke-width': 0.8 }, g); arrow(svg, P.x + 14, P.y + 188, P.x + 50, P.y + 188, '#93c5fd', 2, 6); arrow(svg, P.x + 14, P.y + 188, P.x + 14, P.y + 152, '#fca5a5', 2, 6);
      var o = ext(pn.P[1], { x0: 420, x1: 680, y0: 0, y1: 1.05, xl: 'wavelength (nm)', yl: 'light let through' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(420, 680, 5), yt: [] })); fplot(svg, ax, o, I, { stroke: PURPLE, 'stroke-width': 2.8 }, 200);
      out.innerHTML = 'The two filters are crossed (arrows), so without a crystal all is black. ' + (s2 < 0.02 ? 'In this position the crystal changes nothing and is <strong>dark</strong>. That happens every quarter turn, and geologists use it to recognise minerals.' : G < 60 ? 'So thin a crystal hardly changes the light.' : 'The crystal splits the light into two waves, one of which lags by <strong>' + num(G, 0) + ' nm</strong>. For some colours they cancel behind the second filter, for others they add up. The colour thus tells the <strong>thickness and kind</strong> of the crystal.') + ' Brightest at 45°.' + NOTE + 'Quartz, whose two refractive indices differ by 0.009. Rock slices are ground to 30 µm, where quartz appears pale grey to white. The colour is worked out from three wavelengths.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-mi3'] = function (figEl) { quiz(figEl, [
    ['Why is a living cell hard to see?', 'It lets nearly all light through', 'It moves too fast', 'It is too small for any lens', 'It is black', 'It is mostly water.'],
    ['What does a stain do?', 'It colours some parts of a cell more than others', 'It makes cells larger', 'It keeps cells alive', 'It cools the slide', 'That creates contrast.'],
    ['What is a drawback of most stains?', 'The cells must usually be killed first', 'They make cells invisible', 'They cost more than gold', 'They need no light', 'Fixing stops all movement.'],
    ['How does dark field work?', 'Only light scattered by the object enters the lens', 'The lamp is switched off', 'The object is painted black', 'It uses X-rays', 'Like dust in a sunbeam.'],
    ['Can one see a particle smaller than the wavelength?', 'Yes, as a point, but not its shape', 'No, never', 'Yes, with all details', 'Only in winter', 'It needs only to scatter enough light.'],
    ['What does a transparent cell do to light?', 'It delays it a little', 'It stops it', 'It colours it red', 'Nothing at all', 'Its refractive index is slightly higher than that of water.'],
    ['What did Zernike’s ring do?', 'It turned delay into brightness', 'It removed all colours', 'It enlarged the image', 'It cooled the lens', 'It shifts the undisturbed light by a quarter wave.'],
    ['Why did phase contrast matter to biology?', 'Living cells could be watched without stain', 'It was cheaper than a bead', 'It showed atoms', 'It needed no lens', 'Cell division could be filmed.'],
    ['What do geologists see in crossed polarisers?', 'Minerals in bright colours', 'Only black', 'Fossils moving', 'Nothing but dust', 'The colour depends on kind and thickness.'],
    ['What did Golgi’s stain show?', 'Single nerve cells with all their branches', 'Atoms', 'Blood groups', 'Viruses', 'It colours only a few cells, but those completely.']
  ]); };
})();
