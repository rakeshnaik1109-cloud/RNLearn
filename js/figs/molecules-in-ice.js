/* ==========================================================================
   RNLearn — Seeing the Very Small | Molecules in Ice, Part 8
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
  var SER_PART = 8;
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
  var ERAS = [{ name: 'From flat to solid', color: '#d97706' }, { name: 'Cold and patient', color: '#7c3aed' }, { name: 'The revolution', color: '#0d9488' }];
  var EVENTS = [
    { year: '1968', icon: '🧊', era: 0, sec: 5, title: 'A solid from flat pictures', text: 'David De Rosier and Aaron Klug work out the shape of a virus’s tail from electron pictures.' },
    { year: '1981', icon: '📚', era: 1, sec: 4, title: 'Sorting the shadows', text: 'Marin van Heel and Joachim Frank sort noisy pictures of molecules by computer.' },
    { year: '1984', icon: '❄️', era: 1, sec: 3, title: 'Viruses in glassy water', text: 'Jacques Dubochet’s group shows viruses in water frozen so fast that no crystals form.' },
    { year: '1990', icon: '🟣', era: 1, sec: 6, title: 'A protein atom by atom', text: 'Richard Henderson and colleagues publish a model of a protein from electron pictures.' },
    { year: '2013', icon: '📷', era: 2, sec: 6, title: 'A better camera', text: 'Cameras that count single electrons start the resolution revolution.' },
    { year: '2017', icon: '🏅', era: 2, sec: 6, title: 'Nobel Prize in Chemistry', text: 'For Jacques Dubochet, Joachim Frank and Richard Henderson.' },
    { year: '2020', icon: '🦠', era: 2, sec: 7, title: 'The spike', text: 'The key protein of the new coronavirus is solved within weeks. In the same year single atoms of a protein appear.' }
  ];
  FIG['fig-mi8-timeline'] = function (figEl) {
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
  /* the invented molecule: blobs [x, y, width, weight] */
  var MOL = [[-0.42, -0.3, 0.17, 1], [0.38, -0.36, 0.15, 1], [0, 0.02, 0.2, 0.8], [-0.36, 0.38, 0.13, 1], [0.34, 0.34, 0.18, 0.9], [0.02, -0.58, 0.1, 1.1], [0.02, 0.62, 0.09, 1.2], [0.64, 0, 0.09, 1.1]];
  function molAt(x, y) { var v = 0; MOL.forEach(function (b) { v += b[3] * Math.exp(-(Math.pow(x - b[0], 2) + Math.pow(y - b[1], 2)) / 2 / b[2] / b[2]); }); return v; }

  /* Figure: vitrification */
  FIG['fig-mi8-ice'] = function (figEl) { mk(figEl, function (q) {
    var r = 3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi8-r', 'Cooling rate (power of ten)', 0, 6, 0.1, r, '', function (x) { r = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 230, 'Molecules in slowly and quickly frozen water'), svg = S.svg, fs = S.fs, W = S.W, cl = clipG(svg, 0, 6, W, 216), R = rng(8), i, j, gl = r >= 5.2, part = r > 4.4 && !gl, L = 14 + (4.8 - Math.min(4.8, r)) * 26, dm = Math.max(0, Math.min(1, (5.2 - r) / 2.2)); el('rect', { x: 0, y: 6, width: W, height: 216, fill: '#dbe9f4' }, svg); cl = clipG(svg, 0, 6, W, 216); if (!gl) { var n = Math.round((part ? 0.35 : 1.6) * W * 216 / L / L); n = Math.min(n, 900); for (i = 0; i < n; i++) { var x = R() * W, y = 6 + R() * 216, a = R() * 60, s = L * (0.5 + R() * 0.4), p = ''; for (j = 0; j < 6; j++) p += (j ? 'L' : 'M') + (x + s * Math.cos(rad(a + 60 * j))).toFixed(1) + ' ' + (y + s * Math.sin(rad(a + 60 * j))).toFixed(1); el('path', { d: p + 'Z', fill: ['#9cc3df', '#b7d5ea', '#c9e0ef', '#86b3d3'][i % 4], 'fill-opacity': 0.75, stroke: '#f8fbff', 'stroke-width': 1 }, cl); } } var m = Math.round(W / 62); for (i = 0; i < m; i++) for (j = 0; j < 3; j++) { var X = (i + 0.5) * W / m + (R() - 0.5) * 18, Y = 42 + j * 70 + (R() - 0.5) * 18, th = R() * 6.28; [[0, 0, 11], [13, 3, 8], [-8, 11, 7], [-3, -13, 6]].forEach(function (b) { var k = 1 + dm * (R() - 0.3) * 1.6, bx = b[0] * k + dm * (R() - 0.5) * 16, by = b[1] * k * (1 - 0.4 * dm) + dm * (R() - 0.5) * 16; el('circle', { cx: X + bx * Math.cos(th) - by * Math.sin(th), cy: Y + bx * Math.sin(th) + by * Math.cos(th), r: b[2] * (1 - 0.35 * dm), fill: '#7c3aed', 'fill-opacity': 0.75 }, cl); }); }
      var t = 100 / Math.pow(10, r), tt = t >= 60 ? num(t / 60, 1) + ' minutes' : t >= 1 ? num(t, 0) + ' seconds' : t >= 0.05 ? num(t, 1) + ' seconds' : t >= 1e-3 ? num(t * 1000, t < 0.01 ? 1 : 0) + ' thousandths of a second' : num(t * 1e6, 0) + ' millionths of a second';
      out.innerHTML = 'At <strong>' + Math.round(Math.pow(10, r)).toLocaleString('en-US') + '</strong> degree' + (r < 0.1 ? '' : 's') + ' per second the water passes the dangerous range within about <strong>' + tt + '</strong>. ' + (gl ? 'The molecules of water have no time to line up. They stop where they are: <strong>glassy ice</strong>, clear and without crystals. The proteins (purple) are as they were in water.' : part ? 'Almost. Here and there crystals still grow.' : '<strong>Crystals</strong> grow. They push the proteins aside, press and tear them, and scatter the electrons.') + ' ' + (r < 1 ? 'That is how a freezer does it.' : r < 3 ? 'That is like dipping into liquid nitrogen, which boils and wraps itself in insulating vapour.' : gl ? 'It works with films thinner than a thousandth of a millimetre, shot into liquid ethane.' : '') + NOTE + 'Range of 100 degrees. Pure water at normal pressure needs roughly 100,000 to a million degrees per second. Drawing invented.</span>';
    }
    live(draw);
  }); };

  /* Figure: averaging */
  FIG['fig-mi8-avg'] = function (figEl) { mk(figEl, function (q) {
    var e = 0, al = 0, w = div('', q), act = buttons(q, ['Lined up', 'Not lined up'], function (i) { al = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'mi8-n', 'Pictures: 10 to the power', 0, 5, 0.1, e, '', function (x) { e = x; draw(); }); var out = readout(q);
    function draw() {
      var N = Math.round(Math.pow(10, e)), sd = 5 / Math.sqrt(N), pn = panes(q, 2, 226, [1, 1]), c = C(), S = newSVG(w, q, pn.H, 'A single noisy picture and the average of many'), svg = S.svg, fs = S.fs, n = 44, i, j, m; [0, 1].forEach(function (k) { var P = pn.P[k], H = 190, x0 = P.x + (P.w - H) / 2, y0 = P.y + 20, h = H / n, r = rng(k ? 100 + N % 997 : 3), g = function () { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283 * r()); }, s = k ? sd : 5, lo = -0.4 - 2 * s, hi = 1.3 + 2 * s; txt(svg, P.x + P.w / 2, P.y + 13, k ? 'average of ' + N.toLocaleString('en-US') : 'one picture', { size: fs(11), weight: 600, fill: c.ink2 }); for (i = 0; i < n; i++) for (j = 0; j < n; j++) { var x = (i + 0.5) / n * 2.2 - 1.1, y = (j + 0.5) / n * 2.2 - 1.1, v = 0; if (k && al) { var R = Math.hypot(x, y); for (m = 0; m < 16; m++) v += molAt(R * Math.cos(m * Math.PI / 8), R * Math.sin(m * Math.PI / 8)) / 16; } else v = molAt(x, y); v += s * g(); var b = Math.round(255 * (1 - Math.max(0, Math.min(1, (v - lo) / (hi - lo))))); el('rect', { x: x0 + i * h, y: y0 + j * h, width: h + 0.3, height: h + 0.3, 'shape-rendering': 'crispEdges', fill: 'rgb(' + b + ',' + b + ',' + b + ')' }, svg); } });
      out.innerHTML = 'In a single picture the noise is <strong>five times as strong</strong> as the molecule. Averaging <strong>' + N.toLocaleString('en-US') + '</strong> pictures makes it ' + num(Math.sqrt(N), N < 100 ? 1 : 0) + ' times weaker. ' + (al ? 'But the molecules lie turned in every direction. If one simply adds them up, only a <strong>round smear</strong> remains, however many one takes. First each must be turned to fit the others.' : N < 30 ? 'Still nothing to see.' : N < 300 ? 'A shape begins to show.' : N < 5000 ? 'Now the parts can be told apart.' : 'The molecule stands there as if drawn.') + NOTE + 'Invented molecule. Noise falls with the square root of the number of pictures.</span>';
    }
    live(draw);
  }); };

  /* Figure: back projection */
  FIG['fig-mi8-proj'] = function (figEl) { mk(figEl, function (q) {
    var N = 6, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi8-k', 'Number of directions', 1, 60, 1, N, '', function (x) { N = x; draw(); }); var out = readout(q);
    function prj(a, s) { var v = 0; MOL.forEach(function (b) { var u = b[0] * Math.cos(a) + b[1] * Math.sin(a); v += b[3] * b[2] * Math.sqrt(2 * Math.PI) * Math.exp(-Math.pow(s - u, 2) / 2 / b[2] / b[2]); }); return v; }
    function draw() {
      var pn = panes(q, 2, 236, [1, 1]), c = C(), S = newSVG(w, q, pn.H, 'A shape worked out from its shadows'), svg = S.svg, fs = S.fs, n = 46, H = 170, i, j, k, a, P = pn.P[0], cx = P.x + P.w / 2, cy = P.y + 116, sc = 56; txt(svg, cx, P.y + 13, 'molecule and its shadows', { size: fs(11), weight: 600, fill: c.ink2 }); MOL.forEach(function (b) { el('circle', { cx: cx + b[0] * sc, cy: cy + b[1] * sc, r: b[2] * sc * 1.25, fill: PURPLE, 'fill-opacity': 0.55 }, svg); }); for (k = 0; k < N; k++) { a = k * Math.PI / N; var pts = [], ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux; for (i = -20; i <= 20; i++) { var s = i / 20, v = prj(a, s) * 24; pts.push([cx + ux * s * sc + nx * (74 + v), cy + uy * s * sc + ny * (74 + v)]); } if (N <= 12) polyline(svg, pts, { stroke: BLUE, 'stroke-width': 1.6 }); else el('line', { x1: cx + nx * 74, y1: cy + ny * 74, x2: cx + nx * 88, y2: cy + ny * 88, stroke: BLUE, 'stroke-width': 1.5 }, svg); }
      var ns = 96, ds = 3 / ns, F = [], A = [], mx = 0; for (k = 0; k < N; k++) { a = k * Math.PI / N; var p = [], f = []; for (i = 0; i < ns; i++) p.push(prj(a, -1.5 + (i + 0.5) * ds)); for (i = 0; i < ns; i++) { var v2 = p[i] / 4; for (j = (i + 1) % 2; j < ns; j += 2) v2 -= p[j] / Math.PI / Math.PI / (i - j) / (i - j); f.push(v2 / ds); } F.push(f); } for (i = 0; i < n; i++) for (j = 0; j < n; j++) { var x = (i + 0.5) / n * 2 - 1, y = (j + 0.5) / n * 2 - 1, t = 0; for (k = 0; k < N; k++) { a = k * Math.PI / N; var u = (x * Math.cos(a) + y * Math.sin(a) + 1.5) / ds - 0.5, i0 = Math.floor(u), fr = u - i0; if (i0 >= 0 && i0 < ns - 1) t += F[k][i0] * (1 - fr) + F[k][i0 + 1] * fr; } t *= Math.PI / N; A.push(t); mx = Math.max(mx, t); } var Q = pn.P[1], x0 = Q.x + (Q.w - H - 14) / 2, h = (H + 14) / n; txt(svg, Q.x + Q.w / 2, Q.y + 13, 'worked out from them', { size: fs(11), weight: 600, fill: c.ink2 }); for (i = 0; i < n; i++) for (j = 0; j < n; j++) { var z = Math.max(0, Math.min(1, A[i * n + j] / mx)); el('rect', { x: x0 + i * h, y: Q.y + 24 + j * h, width: h + 0.3, height: h + 0.3, 'shape-rendering': 'crispEdges', fill: 'rgb(' + Math.round(250 - 126 * z) + ',' + Math.round(249 - 191 * z) + ',' + Math.round(252 - 15 * z) + ')' }, svg); }
      out.innerHTML = '<strong>' + N + '</strong> ' + (N === 1 ? 'shadow tells' : 'shadows tell') + ' how the molecule looks from ' + (N === 1 ? 'one side' : 'different sides') + '. The computer smears each shadow back along its direction and adds everything up. ' + (N < 4 ? 'With so few, only streaks.' : N < 12 ? 'The blobs appear, crossed by streaks.' : N < 30 ? 'The shape is clear, with faint streaks at the edge.' : 'The shape is <strong>complete</strong>.') + ' A hospital scanner works in the same way. In the frozen film nobody needs to turn anything, since the molecules lie in all directions already.' + NOTE + 'Drawn in a plane. In reality flat shadows give a solid body. Each shadow is sharpened before it is smeared back.</span>';
    }
    live(draw);
  }); };

  /* Figure: dose */
  FIG['fig-mi8-dose'] = function (figEl) { mk(figEl, function (q) {
    var D = 30, d = 3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi8-D', 'Electrons per square ångström', 1, 100, 1, D, '', function (x) { D = x; draw(); }); sld(ctr, 'mi8-d', 'Size of the detail', 2, 20, 0.5, d, 'Å', function (x) { d = x; draw(); }); var out = readout(q);
    function draw() {
      var Ne = 0.245 * Math.pow(1 / d, -1.665) + 2.81, sg = function (x) { return Math.exp(-x / 2 / Ne); }, I = function (x) { return 2 * Ne / Math.sqrt(x) * (1 - Math.exp(-x / 2 / Ne)); }, mx = 0, best = 1, x, c = C(), S = newSVG(w, q, 240, 'Signal lost to damage and gained by more electrons'), svg = S.svg, fs = S.fs; for (x = 0.5; x <= 100; x += 0.5) if (I(x) > mx) { mx = I(x); best = x; } var o = wide({ L: 46, R: S.W - 14, T: 18, B: 198, x0: 0, x1: 100, y0: 0, y1: 1.1, xl: 'electrons per square ångström', yl: '' }, S.W), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 100, 5), yt: [[0, '0'], [0.5, '50 %'], [1, '100 %']] })); fplot(svg, ax, o, sg, { stroke: RED, 'stroke-width': 2.4, 'stroke-dasharray': '6 4' }, 120); fplot(svg, ax, o, function (v) { return v < 0.05 ? 0 : I(v) / mx; }, { stroke: GREEN, 'stroke-width': 2.8 }, 240); vline(svg, ax, o, D, PURPLE); dot(svg, ax.X(D), ax.Y(I(D) / mx), 6, GREEN, c.surface); dot(svg, ax.X(D), ax.Y(sg(D)), 6, RED, c.surface); txt(svg, o.R - 4, o.B - 8, 'detail still intact', { anchor: 'end', size: fs(10.5), fill: RED, weight: 600 }); txt(svg, o.R - 4, o.T + 6, 'clearness of the picture', { anchor: 'end', size: fs(10.5), fill: GREEN, weight: 600 });
      out.innerHTML = 'After ' + D + ' electrons per square ångström only <strong>' + num(100 * sg(D), 0) + ' %</strong> of the details of ' + num(d, 1) + ' Å are still there. The picture reaches <strong>' + num(100 * I(D) / mx, 0) + ' %</strong> of the best possible clearness. The best dose for this size is about ' + num(best, 0) + '. ' + (d < 4 ? 'Fine details die first.' : d > 9 ? 'Coarse shapes survive much longer.' : 'Medium details last a while.') + ' So one films the exposure and uses the <strong>early</strong> pictures for the fine details and the later ones only for the coarse outline.' + NOTE + 'Damage modelled on measurements by Grant and Grigorieff (2015) on a virus protein at 300 kV. 1 Å = 0.1 nm, about the size of an atom.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-mi8'] = function (figEl) { quiz(figEl, [
    ['Why are proteins frozen for the electron microscope?', 'So that they stay in water and keep their shape', 'To make them heavier', 'To colour them', 'To kill bacteria', 'In a vacuum liquid water would boil away.'],
    ['Why must freezing be so fast?', 'So that no ice crystals form', 'To save time', 'So that nobody sees it', 'To make snow', 'Glassy ice is as clear as liquid water.'],
    ['Into what is the sample shot?', 'Liquid ethane', 'Boiling oil', 'Sand', 'Salt water', 'It carries heat away faster than liquid nitrogen.'],
    ['Why is a single picture so noisy?', 'One may use only few electrons', 'The camera is old', 'The protein moves too fast', 'The lens is dirty', 'More would destroy the molecule.'],
    ['What does averaging 10,000 pictures do to noise?', 'It makes it 100 times weaker', '10,000 times weaker', 'Nothing', 'It doubles it', 'The square root.'],
    ['What must be done before averaging?', 'The pictures must be turned to match', 'They must be coloured', 'They must be printed', 'They must be deleted', 'Otherwise one gets a smear.'],
    ['How does one get a solid shape from flat pictures?', 'From shadows in many directions', 'By guessing', 'By weighing', 'With two eyes', 'As in a hospital scanner.'],
    ['What started the resolution revolution about 2013?', 'Cameras that count single electrons', 'Colder ice', 'Larger proteins', 'A new law of physics', 'And better computer programs.'],
    ['What was solved within weeks in early 2020?', 'The spike of the coronavirus', 'The structure of DNA', 'The atom', 'The brain', 'It was the basis for vaccines.'],
    ['What is an advantage over X-ray crystals?', 'No crystals are needed', 'It is always cheaper', 'It needs no computer', 'It works at room temperature', 'Many proteins refuse to form crystals.']
  ]); };
})();
