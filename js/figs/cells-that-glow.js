/* ==========================================================================
   RNLearn — Seeing the Very Small | Cells That Glow, Part 4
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
  var SER_PART = 4;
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
  var ERAS = [{ name: 'Strange glow', color: '#d97706' }, { name: 'Glowing labels', color: '#7c3aed' }, { name: 'The jellyfish gene', color: '#0d9488' }];
  var EVENTS = [
    { year: '1852', icon: '🧪', era: 0, sec: 3, title: 'Light changes colour', text: 'George Gabriel Stokes shows that some liquids turn invisible ultraviolet light into blue.' },
    { year: '1941', icon: '🧷', era: 1, sec: 4, title: 'Antibodies with a lamp', text: 'Albert Coons fastens a glowing dye to antibodies, which then seek out a single kind of molecule.' },
    { year: '1948', icon: '📐', era: 1, sec: 7, title: 'A ruler for molecules', text: 'Theodor Förster explains how energy leaps from one dye to another nearby.' },
    { year: '1962', icon: '🪼', era: 2, sec: 5, title: 'Ten thousand jellyfish', text: 'Osamu Shimomura and colleagues describe glowing proteins from Aequorea victoria.' },
    { year: '1994', icon: '🪱', era: 2, sec: 5, title: 'A green worm', text: 'Martin Chalfie and colleagues let bacteria and a worm make the green protein themselves.' },
    { year: '2008', icon: '🏅', era: 2, sec: 5, title: 'Nobel Prize for a glow', text: 'Shimomura, Chalfie and Roger Tsien share the prize in chemistry.' }
  ];
  FIG['fig-mi4-timeline'] = function (figEl) {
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
  /* Figure: filters */
  FIG['fig-mi4-spec'] = function (figEl) { mk(figEl, function (q) {
    var L = 470, F = 500, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi4-L', 'Colour of the lamp', 400, 560, 2, L, 'nm', function (x) { L = x; draw(); }); sld(ctr, 'mi4-F', 'Filter lets through from', 420, 620, 2, F, 'nm', function (x) { F = x; draw(); }); var out = readout(q);
    function ex(l) { return l < 488 ? Math.exp(-Math.pow((l - 488) / 30, 2)) * 0.75 + 0.25 * Math.exp(-Math.pow((l - 488) / 48, 2)) : Math.exp(-Math.pow((l - 488) / 13, 2)); } function em(l) { return l < 509 ? Math.exp(-Math.pow((l - 509) / 13, 2)) : 0.72 * Math.exp(-Math.pow((l - 509) / 22, 2)) + 0.28 * Math.exp(-Math.pow((l - 540) / 28, 2)) + 0.28 * (Math.exp(-Math.pow((l - 509) / 22, 2)) - 1) * 0 + (0.28 - 0.28 * Math.exp(-Math.pow(31 / 28, 2))) * Math.exp(-Math.pow((l - 509) / 12, 2)); }
    function draw() {
      var c = C(), S = newSVG(w, q, 240, 'Light taken in and given off by a green fluorescent protein'), svg = S.svg, fs = S.fs, o = wide({ L: 34, R: S.W - 14, T: 22, B: 198, x0: 390, x1: 640, y0: 0, y1: 1.12, xl: 'wavelength (nm)', yl: '' }, S.W), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(400, 640, 5), yt: [] })), p = [], q2 = [], l, tot = 0, got = 0; for (l = 390; l <= 640; l += 2) { p.push([ax.X(l), ax.Y(ex(l))]); q2.push([ax.X(l), ax.Y(em(l))]); tot += em(l); if (l >= F) got += em(l); } el('rect', { x: ax.X(F), y: o.T, width: o.R - ax.X(F), height: o.B - o.T, fill: AMBER, 'fill-opacity': 0.13 }, svg); var a = []; for (l = Math.max(390, F); l <= 640; l += 2) a.push([ax.X(l), ax.Y(em(l))]); el('path', { d: 'M' + ax.X(F) + ' ' + ax.Y(0) + ' L' + a.map(function (v) { return v[0].toFixed(1) + ' ' + v[1].toFixed(1); }).join(' L') + ' L' + ax.X(640) + ' ' + ax.Y(0) + ' Z', fill: GREEN, 'fill-opacity': 0.35 }, svg); polyline(svg, p, { stroke: BLUE, 'stroke-width': 2.4, 'stroke-dasharray': '6 4' }); polyline(svg, q2, { stroke: GREEN, 'stroke-width': 2.8 }); vline(svg, ax, o, L, PURPLE); txt(svg, ax.X(L), 14, 'lamp', { size: fs(11), weight: 700, fill: PURPLE }); txt(svg, o.R - 4, 34, 'let through', { anchor: 'end', size: fs(10.5), fill: AMBER, weight: 600 }); txt(svg, ax.X(438), ax.Y(0.55), 'takes in', { anchor: 'end', size: fs(10.5), fill: BLUE, weight: 600 }); txt(svg, ax.X(546), ax.Y(0.55), 'gives off', { anchor: 'start', size: fs(10.5), fill: GREEN, weight: 600 }); var e = ex(L), k = got / tot, leak = L >= F - 4;
      out.innerHTML = 'The lamp excites the protein with <strong>' + num(100 * e, 0) + ' %</strong> of the best possible strength, and the filter lets <strong>' + num(100 * k, 0) + ' %</strong> of its glow through. ' + (leak ? '<strong>But the lamp itself shines through the filter.</strong> It is a million times brighter than the glow. One sees nothing but glare.' : e * k > 0.45 ? 'A good choice: a bright glow on a black ground.' : 'That works, but light is wasted.') + ' The trick rests on the fact that the light given off has a longer wavelength than that taken in.' + NOTE + 'Simplified curves for enhanced green fluorescent protein, with peaks at 488 and 509 nm.</span>';
    }
    live(draw);
  }); };

  /* Figure: channels */
  FIG['fig-mi4-tag'] = function (figEl) { mk(figEl, function (q) {
    var m = 3, w = div('', q), act = buttons(q, ['Nucleus', 'Skeleton', 'Power stations', 'All together'], function (i) { m = i; act(i); draw(); }), ctr = div('fig-controls', q); act(3); sld(ctr, 'mi4-b', 'Dye in the wrong place', 0, 60, 1, 0, '%', function (x) { bg = x; draw(); }); var bg = 0, out = readout(q);
    function draw() {
      var S = newSVG(w, q, 240, 'A cell with three glowing labels'), svg = S.svg, W = S.W, cx = W / 2, cy = 120, r = rng(12), i, A = Math.min(W * 0.44, 230), B = 98; el('rect', { x: 0, y: 4, width: W, height: 232, fill: '#050508' }, svg); var d = 'M'; for (i = 0; i <= 60; i++) { var a = i / 60 * 2 * Math.PI, R = 1 + 0.07 * Math.sin(3 * a) + 0.05 * Math.sin(5 * a + 1); d += (i ? 'L' : '') + (cx + A * R * Math.cos(a)).toFixed(1) + ' ' + (cy + B * R * Math.sin(a)).toFixed(1); } if (bg) [['#60a5fa', 0], ['#4ade80', 1], ['#f87171', 2]].forEach(function (k) { if (m === 3 || m === k[1]) el('path', { d: d + 'Z', fill: k[0], 'fill-opacity': bg / 100 * (m === 3 ? 0.35 : 0.8) }, svg); }); if (m === 1 || m === 3) for (i = 0; i < 44; i++) { var a1 = r() * 6.283, a2 = a1 + 0.5 + r() * 1.6, f = 0.94; el('path', { d: 'M' + (cx + A * f * Math.cos(a1)) + ' ' + (cy + B * f * Math.sin(a1)) + ' Q' + (cx + A * 0.35 * Math.cos((a1 + a2) / 2)) + ' ' + (cy + B * 0.35 * Math.sin((a1 + a2) / 2)) + ' ' + (cx + A * f * Math.cos(a2)) + ' ' + (cy + B * f * Math.sin(a2)), stroke: '#4ade80', 'stroke-width': 1.3, 'stroke-opacity': 0.75, fill: 'none' }, svg); } r = rng(33); if (m >= 2) for (i = 0; i < 46; i++) { var b = r() * 6.283, s = 0.42 + r() * 0.42, x = cx + A * s * Math.cos(b), y = cy + B * s * Math.sin(b), t = r() * 3.14, h = 5 + r() * 6; el('path', { d: 'M' + (x - h * Math.cos(t)) + ' ' + (y - h * Math.sin(t)) + ' Q' + (x + 4) + ' ' + (y - 4) + ' ' + (x + h * Math.cos(t)) + ' ' + (y + h * Math.sin(t)), stroke: '#f87171', 'stroke-width': 3.6, 'stroke-linecap': 'round', fill: 'none' }, svg); } if (m === 0 || m === 3) { el('ellipse', { cx: cx, cy: cy, rx: A * 0.27, ry: B * 0.36, fill: '#3b82f6', 'fill-opacity': 0.85 }, svg); [[-0.1, -0.08], [0.09, 0.1]].forEach(function (v) { el('ellipse', { cx: cx + A * v[0], cy: cy + B * v[1], rx: 9, ry: 7, fill: '#1e3a8a' }, svg); }); }
      out.innerHTML = ['<strong>Blue:</strong> a dye that lodges in DNA. It shows the nucleus and leaves out the small bodies in it, where there is little DNA.', '<strong>Green:</strong> a dye on the fibres that give the cell its shape.', '<strong>Red:</strong> antibodies with a red lamp on the mitochondria, the power stations of the cell.', 'Three pictures, taken one after the other with different lamps and filters, laid over each other. The colours are <strong>added by the computer</strong>, since the camera sees only grey.'][m] + (bg > 5 ? ' Dye in the wrong place fills the cell with haze. <strong>' + (bg > 30 ? 'Fine fibres drown in it.' : 'Contrast suffers.') + '</strong> That is why one makes a control without the antibody.' : ' All the rest of the cell stays black, though it is full of other things. One sees only what one has asked for.') + NOTE + 'Drawing of an invented cell.</span>';
    }
    live(draw);
  }); };

  /* Figure: bleaching */
  FIG['fig-mi4-ble'] = function (figEl) { mk(figEl, function (q) {
    var P = 20, n = 100, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi4-P', 'Light per picture', 1, 100, 1, P, '', function (x) { P = x; draw(); }); sld(ctr, 'mi4-n', 'Picture number', 1, 500, 1, n, '', function (x) { n = x; draw(); }); var out = readout(q);
    function draw() {
      var f = P * 4e-4, B = 5000, N0 = 20, sig = function (i) { return N0 * B * f * Math.exp(-f * i) / 25; }, s = sig(n), c = C(), pn = panes(q, 2, 230, [1, 1.3]), S = newSVG(w, q, pn.H, 'A glowing cell fades with each picture'), svg = S.svg, fs = S.fs, Q = pn.P[0], k = 34, H = 200, r = rng(n + 7), i, j, h = H / k, px = Q.x + (Q.w - H) / 2, py = Q.y + 4, mx = Math.max(6, sig(0) * 1.3); for (i = 0; i < k; i++) for (j = 0; j < k; j++) { var x = (i + 0.5) / k * 2 - 1, y = (j + 0.5) / k * 2 - 1, R = Math.hypot(x, y), v = R < 0.82 ? 0.35 + 0.65 * Math.pow(Math.sin(5 * x + 2 * Math.sin(4 * y)), 2) : 0; if (Math.hypot(x - 0.1, y) < 0.27) v *= 0.25; var u = v * s + 1.5, g = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283 * r()), z = Math.max(0, Math.min(1, (u + g * Math.sqrt(u)) / mx)); el('rect', { x: px + i * h, y: py + j * h, width: h + 0.3, height: h + 0.3, 'shape-rendering': 'crispEdges', fill: 'rgb(' + Math.round(40 * z) + ',' + Math.round(12 + 230 * z) + ',' + Math.round(60 * z) + ')' }, svg); }
      var o = ext(pn.P[1], { x0: 0, x1: 500, y0: 0, y1: 1.1, xl: 'picture', yl: 'molecules still glowing' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 500, 5), yt: [[0, '0'], [0.5, '50 %'], [1, '100 %']] })); fplot(svg, ax, o, function (i) { return Math.exp(-f * i); }, { stroke: GREEN, 'stroke-width': 2.8 }, 150); dot(svg, ax.X(n), ax.Y(Math.exp(-f * n)), 6, RED, c.surface); var snr = s / Math.sqrt(s + 1.5);
      out.innerHTML = 'After ' + n + ' pictures <strong>' + num(100 * Math.exp(-f * n), 0) + ' %</strong> of the molecules still glow. Signal to noise in the brightest spots: <strong>' + num(snr, 1) + '</strong>. ' + (snr < 3 ? 'The cell is lost in the grain. ' : snr > 9 ? 'A beautiful picture. ' : 'Good enough to follow what happens. ') + 'Each molecule gives only a certain number of photons before light destroys it. One can spend them on a few beautiful pictures or on many grainy ones, but not on both.' + NOTE + 'Assumed: 5,000 detected photons per molecule in all, 20 molecules spread over 25 pixels in the brightest spots.</span>';
    }
    live(draw);
  }); };

  /* Figure: FRET */
  FIG['fig-mi4-fret'] = function (figEl) { mk(figEl, function (q) {
    var d = 5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi4-r', 'Distance of the two dyes', 1, 12, 0.1, d, 'nm', function (x) { d = x; draw(); }); var out = readout(q);
    function draw() {
      var R0 = 5.2, E = function (r) { return 1 / (1 + Math.pow(r / R0, 6)); }, e = E(d), c = C(), pn = panes(q, 2, 220, [1.1, 1]), S = newSVG(w, q, pn.H, 'Energy passing between two dye molecules'), svg = S.svg, fs = S.fs, P = pn.P[0], cx = P.x + P.w / 2, cy = P.y + 100, g = 14 + d / 12 * (P.w / 2 - 46), xa = cx - g, xb = cx + g; el('path', { d: 'M' + xa + ' ' + cy + ' Q' + cx + ' ' + (cy + 90 - d * 3) + ' ' + xb + ' ' + cy, stroke: c.muted, 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round', 'stroke-opacity': 0.5 }, svg); el('circle', { cx: xa, cy: cy, r: 32, fill: '#22c55e', 'fill-opacity': (0.45 * (1 - e)).toFixed(3) }, svg); el('circle', { cx: xb, cy: cy, r: 32, fill: '#ef4444', 'fill-opacity': (0.45 * e).toFixed(3) }, svg); dot(svg, xa, cy, 11, GREEN, c.surface); dot(svg, xb, cy, 11, RED, c.surface); if (e > 0.05 && g > 28) arrow(svg, xa + 14, cy, xb - 14, cy, AMBER, 1 + 4 * e, 8); arrow(svg, xa - 6, P.y + 10, xa - 2, cy - 38, BLUE, 2.5, 7); txt(svg, xa + 6, P.y + 16, 'blue light', { anchor: 'start', size: fs(10), fill: BLUE }); 
      var o = ext(pn.P[1], { x0: 0, x1: 12, y0: 0, y1: 1.08, xl: 'distance (nm)', yl: 'energy passed on' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 12, 4), yt: [[0, '0'], [0.5, '50 %'], [1, '100 %']] })); fplot(svg, ax, o, E, { stroke: AMBER, 'stroke-width': 2.8 }, 200); dot(svg, ax.X(d), ax.Y(e), 6, RED, c.surface);
      out.innerHTML = 'At <strong>' + num(d, 1) + ' nm</strong> the green dye passes on <strong>' + num(100 * e, 0) + ' %</strong> of its energy without sending any light. ' + (e > 0.8 ? 'The pair shines <strong>red</strong>: the two ends are together.' : e < 0.2 ? 'The pair shines <strong>green</strong>: the two ends are apart.' : 'Here the colour changes most strongly with distance. A shift of half a nanometre is measurable.') + ' No microscope could separate two points so close. But their <strong>colour</strong> tells the distance.' + NOTE + 'Theory of Förster: the share falls with the sixth power of the distance. Half is passed on at 5.2 nm, a typical value.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-mi4'] = function (figEl) { quiz(figEl, [
    ['What is fluorescence?', 'Taking in light and giving off light of longer wavelength', 'Reflecting light', 'Glowing from heat', 'Splitting white light', 'Blue in, green out.'],
    ['Why is the background black?', 'A filter blocks the light of the lamp', 'The cell is dead', 'The room is dark', 'The dye is black', 'Only the longer waves pass.'],
    ['What did Coons fasten to a dye?', 'Antibodies', 'Gold', 'Sugar', 'Bacteria', 'They find one kind of molecule.'],
    ['Where does the green fluorescent protein come from?', 'A jellyfish', 'A firefly', 'A mushroom', 'A frog', 'Aequorea victoria.'],
    ['Why was its gene so useful?', 'Living cells can make the label themselves', 'It makes cells grow faster', 'It kills bacteria', 'It needs no light', 'It is joined to the gene of the protein of interest.'],
    ['What is bleaching?', 'Light destroys the glowing molecules', 'The cell is washed', 'The lens turns white', 'The filter breaks', 'Each molecule gives a limited number of photons.'],
    ['What does the camera see?', 'Shades of grey, coloured later', 'The true colours of the cell', 'Only blue', 'X-rays', 'Each label is photographed separately.'],
    ['What can energy transfer between two dyes measure?', 'Distances of a few nanometres', 'Temperatures of stars', 'The weight of a cell', 'The age of a sample', 'It falls with the sixth power of distance.'],
    ['What do glowing pictures not show?', 'Everything that has no label', 'Anything green', 'Anything small', 'Anything alive', 'The rest of the cell stays dark.'],
    ['Why is a control sample needed?', 'To see whether the label sticks in wrong places', 'To save money', 'To clean the lens', 'To make it brighter', 'Haze can deceive.']
  ]); };
})();
