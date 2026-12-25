/* ==========================================================================
   RNLearn — Seeing the Very Small | Breaking the Light Barrier, Part 6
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
  var SER_PART = 6;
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
  var ERAS = [{ name: 'One molecule at a time', color: '#d97706' }, { name: 'Beyond Abbe', color: '#7c3aed' }, { name: 'Down to molecules', color: '#0d9488' }];
  var EVENTS = [
    { year: '1989', icon: '🔴', era: 0, sec: 4, title: 'A single molecule', text: 'William Moerner and Lothar Kador detect one single molecule by its absorption, in a crystal near absolute zero.' },
    { year: '1994', icon: '🍩', era: 1, sec: 3, title: 'An idea in Finland', text: 'Stefan Hell and Jan Wichmann propose to switch off the edge of the glowing spot.' },
    { year: '2000', icon: '〰️', era: 1, sec: 5, title: 'Stripes that reveal', text: 'Mats Gustafsson doubles the resolution with striped light.' },
    { year: '2006', icon: '✨', era: 1, sec: 4, title: 'Picture by twinkling', text: 'Three groups publish pictures put together from thousands of single molecules.' },
    { year: '2014', icon: '🏅', era: 1, sec: 4, title: 'Nobel Prize in Chemistry', text: 'For Eric Betzig, Stefan Hell and William Moerner.' },
    { year: '2017', icon: '🎯', era: 2, sec: 7, title: 'A nanometre with light', text: 'Two tricks combined place single molecules to about one nanometre.' }
  ];
  FIG['fig-mi6-timeline'] = function (figEl) {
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
  /* Figure: STED */
  FIG['fig-mi6-sted'] = function (figEl) { mk(figEl, function (q) {
    var s = 0, g = 80, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi6-s', 'Strength of the ring', 0, 100, 1, s, '', function (x) { s = x; draw(); }); sld(ctr, 'mi6-g', 'Distance of two molecules', 20, 300, 5, g, 'nm', function (x) { g = x; draw(); }); var out = readout(q);
    function draw() {
      var d = 220 / Math.sqrt(1 + s), sg = d / 2.355, c = C(), pn = panes(q, 2, 230, [1, 1.25]), S = newSVG(w, q, pn.H, 'A ring of light that shrinks the glowing spot'), svg = S.svg, fs = S.fs, P = pn.P[0], cx = P.x + P.w / 2, cy = P.y + 104, i, R = 96, sc = R / 330; el('rect', { x: cx - 100, y: cy - 100, width: 200, height: 200, fill: '#06060a' }, svg); for (i = 0; i < 30; i++) { var r1 = (i + 0.5) / 30 * 330, D = Math.pow(r1 / 170, 2) * Math.exp(1 - Math.pow(r1 / 170, 2)), G = Math.exp(-r1 * r1 / 2 / sg / sg), a = D * Math.min(0.9, s / 25); el('circle', { cx: cx, cy: cy, r: r1 * sc, fill: 'none', stroke: '#ef4444', 'stroke-width': 330 / 30 * sc + 0.4, 'stroke-opacity': a.toFixed(3) }, svg); if (G > 0.02) el('circle', { cx: cx, cy: cy, r: r1 * sc, fill: 'none', stroke: '#4ade80', 'stroke-width': 330 / 30 * sc + 0.4, 'stroke-opacity': G.toFixed(3) }, svg); }
      var o = ext(pn.P[1], { x0: -300, x1: 300, y0: 0, y1: 1.6, xl: 'position (nm)', yl: 'glow while scanning' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(-300, 300, 4), yt: [] })), F = function (x) { return Math.exp(-Math.pow(x - g / 2, 2) / 2 / sg / sg) + Math.exp(-Math.pow(x + g / 2, 2) / 2 / sg / sg); }, mx = 0; for (i = -300; i <= 300; i += 2) mx = Math.max(mx, F(i)); [-1, 1].forEach(function (k) { vline(svg, ax, o, k * g / 2, c.muted); }); fplot(svg, ax, o, function (x) { return 1.4 * F(x) / mx; }, { stroke: GREEN, 'stroke-width': 2.8 }, 400); var dip = F(0) / mx;
      out.innerHTML = 'The spot that may glow is <strong>' + num(d, 0) + ' nm</strong> wide. ' + (s < 1 ? 'Without the ring it is as wide as Abbe allows.' : 'The red ring switches off all molecules that it hits. Only in its dark centre may they glow. The stronger the ring, the narrower what is left.') + ' Two molecules ' + g + ' nm apart are ' + (dip > 0.95 ? '<strong>one blob</strong>.' : dip > 0.75 ? '<strong>just separated</strong>.' : '<strong>clearly separated</strong>.') + NOTE + 'Width = 220 nm ÷ √(1 + strength). Strength 1 is the light at which half of the molecules are switched off. In practice bleaching sets the limit at some 30 to 50 nm.</span>';
    }
    live(draw);
  }); };

  /* Figure: localisation */
  FIG['fig-mi6-loc'] = function (figEl) { mk(figEl, function (q) {
    var N = 200, ph = 400, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi6-n', 'Molecules found so far', 0, 3000, 10, N, '', function (x) { N = x; draw(); }); sld(ctr, 'mi6-p', 'Photons from each', 20, 5000, 20, ph, '', function (x) { ph = x; draw(); }); var out = readout(q), SEG = [[-420, -130, 420, 60], [-420, -70, 420, 120], [-300, 190, 200, -210], [60, -200, 330, 200]];
    function draw() {
      var sg = 100 / Math.sqrt(ph), pn = panes(q, 2, 226, [1, 1]), c = C(), S = newSVG(w, q, pn.H, 'Fibres in an ordinary picture and built from single molecules'), svg = S.svg, fs = S.fs, i, j; [0, 1].forEach(function (k) { var P = pn.P[k], W = Math.min(P.w - 8, 330), H = 186, x0 = P.x + (P.w - W) / 2, y0 = P.y + 20, sc = W / 900; txt(svg, P.x + P.w / 2, P.y + 13, k ? 'from single molecules' : 'ordinary microscope', { size: fs(11), weight: 600, fill: c.ink2 }); el('rect', { x: x0, y: y0, width: W, height: H, fill: '#07050a' }, svg); var cl = clipG(svg, x0, y0, W, H); if (!k) { var nx = 45, ny = Math.round(nx * H / W), hx = W / nx, hy = H / ny; for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) { var X = (i + 0.5 - nx / 2) * hx / sc, Y = (j + 0.5 - ny / 2) * hy / sc, v = 0; SEG.forEach(function (s) { var dx = s[2] - s[0], dy = s[3] - s[1], L = Math.hypot(dx, dy), t = ((X - s[0]) * dx + (Y - s[1]) * dy) / L, d = ((X - s[0]) * dy - (Y - s[1]) * dx) / L; v += Math.exp(-d * d / 2 / 1e4) * 0.5 * (Math.tanh(t / 100) - Math.tanh((t - L) / 100)); }); v = Math.min(1, v / 3); if (v > 0.03) el('rect', { x: x0 + i * hx, y: y0 + j * hy, width: hx + 0.4, height: hy + 0.4, 'shape-rendering': 'crispEdges', fill: 'rgb(' + Math.round(250 * v) + ',' + Math.round(170 * v * v) + ',' + Math.round(30 * v) + ')' }, cl); } } else { var r = rng(77), gs = function () { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283 * r()); }, d = ''; for (i = 0; i < N; i++) { var s = SEG[Math.floor(r() * 4)], t = Math.round(r() * 110) / 110, x = s[0] + (s[2] - s[0]) * t + gs() * sg, y = s[1] + (s[3] - s[1]) * t + gs() * sg; d += 'M' + (x0 + W / 2 + x * sc).toFixed(1) + ' ' + (y0 + H / 2 + y * sc).toFixed(1) + 'h.01'; } if (d) el('path', { d: d, stroke: '#fbbf24', 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-opacity': 0.8 }, cl); } });
      out.innerHTML = '<strong>' + N + '</strong> molecules, each placed to within <strong>' + num(sg, sg < 10 ? 1 : 0) + ' nm</strong>. ' + (N < 60 ? 'So far just a few dots.' : sg > 14 ? 'With so few photons the dots scatter, and the two parallel fibres run together.' : N < 700 ? 'The fibres begin to appear.' : 'Now one sees that the thick band on the left is really <strong>two fibres</strong> 60 nm apart.') + ' In each picture only a few molecules twinkle, so that their discs do not overlap. For each one the computer finds the centre. After thousands of pictures the points make up the image.' + NOTE + 'Invented fibres, field 900 nm wide. Precision = 100 nm ÷ √photons.</span>';
    }
    live(draw);
  }); };

  /* Figure: moire */
  FIG['fig-mi6-sim'] = function (figEl) { mk(figEl, function (q) {
    var p = 210, a = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi6-P', 'Stripes of the light', 205, 400, 5, p, 'nm', function (x) { p = x; draw(); }); sld(ctr, 'mi6-a', 'Turn the stripes', 0, 30, 1, a, '°', function (x) { a = x; draw(); }); var out = readout(q);
    function draw() {
      var G = 160, c = C(), S = newSVG(w, q, 230, 'Two fine patterns make a coarse one'), svg = S.svg, fs = S.fs, W = S.W, H = 190, sc = 0.05, i, n = Math.ceil(W / G / sc), cl = clipG(svg, 0, 20, W, H); el('rect', { x: 0, y: 20, width: W, height: H, fill: c.surface }, svg); cl = clipG(svg, 0, 20, W, H); for (i = 0; i <= n; i++) el('rect', { x: i * G * sc, y: 20, width: G * sc / 2, height: H * 0.68, fill: c.ink }, cl); var g = el('g', { transform: 'rotate(' + a + ' ' + W / 2 + ' ' + 140 + ')' }, cl); for (i = -Math.ceil(n * 0.7); i <= n * 1.7; i++) el('rect', { x: W / 2 + (i - n / 2) * p * sc, y: -W, width: p * sc / 2, height: 2 * W + 400 + 0, fill: c.ink }, g); el('rect', { x: 0, y: 20, width: W, height: H * 0.0, fill: c.surface }, svg); txt(svg, 4, 13, 'both patterns', { anchor: 'start', size: fs(10.5), fill: c.ink2 }); txt(svg, 4, 224, 'light stripes alone', { anchor: 'start', size: fs(10.5), fill: c.ink2 });
      var fx = 1 / G - Math.cos(rad(a)) / p, fy = Math.sin(rad(a)) / p, M = 1 / Math.hypot(fx, fy);
      out.innerHTML = 'The lines of the object are <strong>160 nm</strong> apart, too fine for the microscope, which needs 200 nm. Light with stripes ' + p + ' nm apart falls on them. Where both overlap, a <strong>coarse pattern of ' + num(M, 0) + ' nm</strong> appears. ' + (M >= 200 ? 'That one the microscope can see. The computer knows the stripes and works out the fine lines from it.' : 'That is again too fine.') + ' You know the effect from two net curtains hanging one behind the other.' + NOTE + 'The stripes cannot be finer than about 200 nm either, since they too are made by a lens. So this method gains a factor of two and no more.</span>';
    }
    live(draw);
  }); };

  /* Figure: expansion */
  FIG['fig-mi6-exp'] = function (figEl) { mk(figEl, function (q) {
    var f = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi6-f', 'Swelling', 1, 20, 0.5, f, '×', function (x) { f = x; draw(); }); var out = readout(q);
    function draw() {
      var pn = panes(q, 2, 226, [1, 1]), c = C(), S = newSVG(w, q, pn.H, 'A ring of eight proteins, swollen with its gel'), svg = S.svg, fs = S.fs, R = 55 * f, V = 1500, n = 50, i, j, k; [0, 1].forEach(function (m) { var P = pn.P[m], H = 190, x0 = P.x + (P.w - H) / 2, y0 = P.y + 20, h = H / n, sc = H / V; txt(svg, P.x + P.w / 2, P.y + 13, m ? 'in the microscope' : 'the gel', { size: fs(11), weight: 600, fill: c.ink2 }); el('rect', { x: x0, y: y0, width: H, height: H, fill: m ? '#04060f' : c.raised, stroke: c.border }, svg); if (!m) { for (k = 0; k <= 10; k++) { var gp = Math.min(H / 2, 12 * Math.sqrt(f)) * (k - 5); if (Math.abs(gp) <= H / 2) { el('line', { x1: x0 + H / 2 + gp, y1: y0, x2: x0 + H / 2 + gp, y2: y0 + H, stroke: TEAL, 'stroke-opacity': 0.4 }, svg); el('line', { x1: x0, y1: y0 + H / 2 + gp, x2: x0 + H, y2: y0 + H / 2 + gp, stroke: TEAL, 'stroke-opacity': 0.4 }, svg); } } } var cl = clipG(svg, x0, y0, H, H); if (!m) for (k = 0; k < 8; k++) dot(cl, x0 + H / 2 + R * Math.min(1, 640 / (55 * 20) * 1 + (1 - 640 / 1100) * (1 - (f - 1) / 19)) * sc * Math.cos(k * Math.PI / 4), y0 + H / 2 + R * Math.min(1, 640 / 1100 + (1 - 640 / 1100) * (1 - (f - 1) / 19)) * sc * Math.sin(k * Math.PI / 4), 3, RED); else { var A = [], mx = 0, Z = Math.min(1, 640 / 1100 + (1 - 640 / 1100) * (1 - (f - 1) / 19)); for (i = 0; i < n; i++) for (j = 0; j < n; j++) { var x = (i + 0.5 - n / 2) * V / n / Z, y = (j + 0.5 - n / 2) * V / n / Z, v = 0; for (k = 0; k < 8; k++) { var dx = x - R * Math.cos(k * Math.PI / 4), dy = y - R * Math.sin(k * Math.PI / 4); v += Math.exp(-(dx * dx + dy * dy) / 2 / 1e4); } A.push(v); mx = Math.max(mx, v); } for (i = 0; i < n; i++) for (j = 0; j < n; j++) { var u = A[i * n + j] / mx; if (u > 0.03) el('rect', { x: x0 + i * h, y: y0 + j * h, width: h + 0.3, height: h + 0.3, 'shape-rendering': 'crispEdges', fill: 'rgb(' + Math.round(70 * u) + ',' + Math.round(190 * u) + ',' + Math.round(255 * u) + ')' }, cl); } } });
      out.innerHTML = 'The gel has swollen to <strong>' + num(f, 1) + ' times</strong> its length and ' + num(f * f * f, 0) + ' times its volume. The ring, 110 nm across, is now ' + num(110 * f, 0) + ' nm wide. The microscope is no better than before, but it now shows details that were <strong>' + num(235 / f, 0) + ' nm</strong> apart. ' + (f < 3 ? 'The ring is just a blob.' : f < 6.2 ? 'A ring with a hole appears.' : 'One can <strong>count the eight</strong> proteins.') + NOTE + 'Invented ring, modelled on the pores in the cell nucleus. Usual gels swell four to five times, special ones ten and more. With more swelling the picture shows a larger field.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-mi6'] = function (figEl) { quiz(figEl, [
    ['How was Abbe’s limit overcome?', 'By letting neighbours glow at different times', 'With perfect glass', 'With more magnification', 'With brighter lamps', 'The law of waves still holds, but it is sidestepped.'],
    ['What does the ring in Hell’s method do?', 'It switches off molecules around the centre', 'It enlarges the picture', 'It holds the sample', 'It filters colours', 'Only the dark centre may glow.'],
    ['How exactly can one place a single glowing molecule?', 'Much more exactly than the width of its disc', 'Not at all', 'To about a millimetre', 'Exactly 200 nm', 'With many photons to a few nanometres.'],
    ['What happens with 100 times as many photons?', 'The position is ten times as exact', 'A hundred times as exact', 'Nothing', 'The molecule moves', 'The error falls with the square root.'],
    ['Why must only a few molecules twinkle at once?', 'So that their discs do not overlap', 'To save power', 'So that the cell stays dark', 'To hear them', 'Otherwise the centres cannot be found.'],
    ['What is a moiré pattern?', 'A coarse pattern from two fine ones', 'A kind of dye', 'A broken lens', 'A type of cell', 'As with two net curtains.'],
    ['How much does striped light gain?', 'About a factor of two', 'A factor of a hundred', 'Nothing', 'A factor of ten', 'The stripes are limited by waves too.'],
    ['What is the idea of expansion microscopy?', 'To swell the sample', 'To enlarge the lens', 'To heat the cell', 'To use longer waves', 'With the stuff in babies’ nappies.'],
    ['Who shared the Nobel Prize of 2014?', 'Betzig, Hell and Moerner', 'Abbe, Zeiss and Schott', 'Watson and Crick', 'Shimomura and Tsien', 'In chemistry.'],
    ['What was found with these methods?', 'Rings of protein along nerve fibres', 'Bacteria', 'The cell nucleus', 'Atoms in a crystal', 'They are about 190 nm apart.']
  ]); };
})();
