/* ==========================================================================
   RNLearn — Seeing the Very Small | Slicing with Light, Part 5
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
  var SER_PART = 5;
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
  var ERAS = [{ name: 'Ideas ahead of their time', color: '#d97706' }, { name: 'Point by point', color: '#7c3aed' }, { name: 'Sheet by sheet', color: '#0d9488' }];
  var EVENTS = [
    { year: '1931', icon: '👭', era: 0, sec: 5, title: 'Two photons at once', text: 'Maria Göppert-Mayer calculates that an atom can take in two photons together.' },
    { year: '1955', icon: '🕳️', era: 0, sec: 3, title: 'A hole against the fog', text: 'Marvin Minsky builds the first confocal microscope to study the brain.' },
    { year: '1987', icon: '💻', era: 1, sec: 4, title: 'Confocal for all', text: 'With lasers and computers, sharp slices through cells become everyday work.' },
    { year: '1990', icon: '🔦', era: 1, sec: 5, title: 'Two-photon microscope', text: 'Winfried Denk, James Strickler and Watt Webb make only the focus glow.' },
    { year: '2004', icon: '🐟', era: 2, sec: 6, title: 'A sheet of light', text: 'Jan Huisken and colleagues light fish and fly embryos from the side, one thin layer at a time.' },
    { year: '2013', icon: '🧠', era: 2, sec: 7, title: 'A glassy brain', text: 'A whole mouse brain is made clear and photographed in one piece.' }
  ];
  FIG['fig-mi5-timeline'] = function (figEl) {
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
  /* Figure: pinhole */
  FIG['fig-mi5-pin'] = function (figEl) { mk(figEl, function (q) {
    var z = 2, p = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi5-z', 'Depth of the glowing point', -5, 5, 0.1, z, 'µm', function (x) { z = x; draw(); }); sld(ctr, 'mi5-p', 'Width of the hole', 0.2, 10, 0.1, p, '', function (x) { p = x; draw(); }); var out = readout(q);
    function draw() {
      var fr = function (u) { var ww = 1 + Math.pow(u / 0.45, 2); return 1 - Math.exp(-3 * p * p / ww); }, f = fr(z), c = C(), pn = panes(q, 2, 230, [1.35, 1]), S = newSVG(w, q, pn.H, 'A pinhole that stops light from other depths'), svg = S.svg, fs = S.fs, P = pn.P[0], cy = P.y + 100, xl = P.x + P.w * 0.36, xh = P.x + P.w * 0.8, x0 = P.x + P.w * 0.13, xs = x0 + z / 5 * P.w * 0.075, R = 54, cl = clipG(svg, P.x, P.y, P.w, 205), sh = -z / 5 * P.w * 0.15, xi = xh + sh, h = 2 + p * 2.2; el('line', { x1: x0, y1: P.y + 24, x2: x0, y2: P.y + 176, stroke: c.muted, 'stroke-dasharray': '4 3' }, svg); txt(svg, x0, P.y + 16, 'focal plane', { size: fs(10), fill: c.muted }); el('path', { d: 'M' + xl + ' ' + (cy - R - 6) + ' Q' + (xl + 20) + ' ' + cy + ' ' + xl + ' ' + (cy + R + 6) + ' Q' + (xl - 20) + ' ' + cy + ' ' + xl + ' ' + (cy - R - 6), fill: BLUE, 'fill-opacity': 0.18, stroke: BLUE }, svg); [-1, -0.66, -0.33, 0, 0.33, 0.66, 1].forEach(function (a) { var y = a * R, yh = y * (1 - (xh - xl) / (xi - xl)), ok = Math.abs(yh) <= h; polyline(cl, [[xs, cy], [xl, cy + y], [xh, cy + yh]], { stroke: GREEN, 'stroke-width': 1.6 }); if (ok) el('line', { x1: xh, y1: cy + yh, x2: P.x + P.w - 6, y2: cy + y * (1 - (P.x + P.w - 6 - xl) / (xi - xl)), stroke: GREEN, 'stroke-width': 1.6 }, cl); }); el('line', { x1: xh, y1: P.y + 24, x2: xh, y2: cy - h, stroke: c.ink, 'stroke-width': 5 }, svg); el('line', { x1: xh, y1: cy + h, x2: xh, y2: P.y + 176, stroke: c.ink, 'stroke-width': 5 }, svg); dot(svg, xs, cy, 6, GREEN, c.surface); txt(svg, xh, P.y + 194, 'hole', { size: fs(10), fill: c.ink2 }); txt(svg, xl, P.y + 194, 'lens', { size: fs(10), fill: BLUE });
      var o = ext(pn.P[1], { x0: -5, x1: 5, y0: 0, y1: 1.08, xl: 'depth (µm)', yl: 'light through the hole' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(-4, 4, 4), yt: [] })); fplot(svg, ax, o, fr, { stroke: GREEN, 'stroke-width': 2.8 }, 200); dot(svg, ax.X(z), ax.Y(f), 6, RED, c.surface); var hw = 0.45 * Math.sqrt(Math.max(0, 3 * p * p / -Math.log(1 - fr(0) / 2) - 1));
      out.innerHTML = '<strong>' + num(100 * f, f < 0.1 ? 1 : 0) + ' %</strong> of the light from this depth passes the hole. ' + (Math.abs(z) < 0.3 ? 'The point lies in the plane in focus, so its image falls right into the hole.' : f < 0.15 ? 'Its image forms before or behind the hole. There the light is spread wide, and nearly all of it lands on the wall.' : 'The hole is too wide to keep this light out.') + ' The slice is about <strong>' + num(2 * hw, 1) + ' µm</strong> thick. ' + (p < 0.6 ? 'With so small a hole the light of the point itself is lost too, and the picture becomes dark.' : p > 4 ? 'With so wide a hole one has an ordinary microscope.' : 'A hole about as wide as the disc of light is the usual compromise.') + NOTE + 'Width of the hole in units of the disc that a point makes. Beam shape simplified, lens with numerical aperture 1.4. Drawing not to scale.</span>';
    }
    live(draw);
  }); };

  /* Figure: widefield vs confocal image */
  FIG['fig-mi5-img'] = function (figEl) { mk(figEl, function (q) {
    var m = 0, z = 0, w = div('', q), act = buttons(q, ['Ordinary', 'Confocal'], function (i) { m = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'mi5-f', 'Depth in focus', -10, 10, 0.5, z, 'µm', function (x) { z = x; draw(); }); var out = readout(q), O = [], r = rng(21), i; for (i = 0; i < 60; i++) O.push([r() * 2 - 1, r() * 2 - 1, -10 + 5 * Math.floor(r() * 5), 0.5 + r() * 0.5]);
    function draw() {
      var S = newSVG(w, q, 230, 'Glowing spots at different depths'), svg = S.svg, W = Math.min(S.W, 420), x0 = (S.W - W) / 2, nx = 64, ny = 34, sx = W / nx, sy = 214 / ny, V = [], i, j, mx = 0, tot = 0, foc = 0; for (i = 0; i < nx * ny; i++) V.push(0); O.forEach(function (o) { var d = o[2] - z, s = 0.055 * Math.sqrt(1 + d * d / 4), a = o[3] * Math.pow(0.055 / s, 2) * (m ? 1 / (1 + d * d / 1) : 1); if (a < 0.0008) return; for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) { var X = (i + 0.5) / nx * 2 - 1 - o[0], Y = ((j + 0.5) / ny * 2 - 1 - o[1]) * 0.53, e = (X * X + Y * Y) / 2 / s / s; if (e < 7) { var v = a * Math.exp(-e); V[j * nx + i] += v; tot += v; if (Math.abs(d) < 1.6) foc += v; } } }); V.forEach(function (v) { mx = Math.max(mx, v); }); mx = Math.max(mx, m ? 0.25 : 0.3); el('rect', { x: x0, y: 8, width: W, height: 214, fill: '#020a05' }, svg); for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) { var u = V[j * nx + i] / mx; if (u > 0.015) el('rect', { x: x0 + i * sx, y: 8 + j * sy, width: sx + 0.4, height: sy + 0.4, 'shape-rendering': 'crispEdges', fill: 'rgb(' + Math.round(60 * u) + ',' + Math.round(10 + 235 * u) + ',' + Math.round(5 + 90 * u) + ')' }, svg); }
      var sh = 100 * foc / tot, on = Math.abs(z / 5 - Math.round(z / 5)) < 0.25;
      out.innerHTML = (on ? '<strong>' + num(sh, 0) + ' %</strong> of the light in the picture comes from the layer in focus. ' : 'Between two layers there is nothing in focus. ') + (m ? 'Other layers are <strong>cut away</strong>. If you leaf through the depths, you get a stack of slices, and the computer builds a solid picture from them.' : 'The rest is <strong>fog</strong> from above and below. It carries no detail but covers what is sharp.') + NOTE + 'Invented sample with five layers, 5 µm apart. Each picture is adjusted to full brightness.</span>';
    }
    live(draw);
  }); };

  /* Figure: two photons */
  FIG['fig-mi5-two'] = function (figEl) { mk(figEl, function (q) {
    var m = 0, d = 100, w = div('', q), act = buttons(q, ['One photon, blue', 'Two photons, infrared'], function (i) { m = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'mi5-d', 'Depth in the brain', 0, 1000, 10, d, 'µm', function (x) { d = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 240, [1, 1.1]), S = newSVG(w, q, pn.H, 'Glow along a focused beam, and light that reaches the depth'), svg = S.svg, fs = S.fs, P = pn.P[0], cx = P.x + P.w / 2, y0 = P.y + 40, yf = y0 + 86, n = 60, i; el('rect', { x: P.x, y: y0, width: P.w, height: 166, fill: '#f9a8d4', 'fill-opacity': 0.16 }, svg); txt(svg, P.x + 6, y0 + 14, 'tissue', { anchor: 'start', size: fs(10), fill: c.muted }); for (i = 0; i < n; i++) { var y = y0 - 34 + i * 200 / n, t = (y - yf) / 86, h = Math.sqrt(9 + Math.pow(t * 58, 2)), I = Math.pow(3 / h, 2), g = m ? Math.pow(I, 1) * 1 : 1; if (y < y0) { el('rect', { x: cx - h, y: y, width: 2 * h, height: 200 / n + 0.3, fill: m ? '#b91c1c' : '#2563eb', 'fill-opacity': 0.3, 'shape-rendering': 'crispEdges' }, svg); continue; } el('rect', { x: cx - h, y: y, width: 2 * h, height: 200 / n + 0.3, fill: m ? '#b91c1c' : '#2563eb', 'fill-opacity': 0.12, 'shape-rendering': 'crispEdges' }, svg); el('rect', { x: cx - h, y: y, width: 2 * h, height: 200 / n + 0.3, fill: '#22c55e', 'fill-opacity': Math.min(0.95, m ? 0.95 * g * g + (g > 0.9 ? 0.2 : 0) : 0.18 + 0.7 * 3 / h).toFixed(3), 'shape-rendering': 'crispEdges' }, svg); }
      var L = [50, 150], F = function (k) { return function (x) { return -x / L[k] * (k + 1) * 0.4343; }; }, o = ext(pn.P[1], { x0: 0, x1: 1000, y0: -8, y1: 0.4, xl: 'depth (µm)', yl: 'glow at the focus' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 1000, 5), yt: [[0, '1'], [-2, '1/100'], [-4, '10⁻⁴'], [-6, '10⁻⁶'], [-8, '10⁻⁸']] })), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); [0, 1].forEach(function (k) { fplot(cl, ax, o, F(k), { stroke: [BLUE, RED][k], 'stroke-width': m === k ? 3 : 1.5, 'stroke-opacity': m === k ? 1 : 0.5 }, 60); }); dot(cl, ax.X(d), ax.Y(F(m)(d)), 6, [BLUE, RED][m], c.surface); var v = Math.exp(-d / L[m] * (m + 1));
      out.innerHTML = (m ? 'Two infrared photons must arrive together to make a molecule glow. That happens <strong>only at the focus</strong>, where they are most crowded. Above and below nothing glows and nothing bleaches, and no hole is needed.' : 'Blue light makes molecules glow <strong>all along its path</strong>. A hole must sort out the light afterwards, and everything outside the focus is bleached for nothing.') + ' At ' + num(d, 0) + ' µm the focus still glows with <strong>' + (v >= 0.01 ? num(100 * v, 0) + ' %' : 'one ' + (v > 1e-6 ? num(1 / v, 0) + 'th' : 'less than a millionth')) + '</strong> of the strength at the surface. ' + (m ? 'One can make up for this with a stronger laser, down to nearly a millimetre.' : 'Beyond about 100 µm there is little to be seen.') + NOTE + 'Assumed: a scattering length of 50 µm for blue and 150 µm for infrared light, typical for brain. Light that has been scattered counts as lost.</span>';
    }
    live(draw);
  }); };

  /* Figure: light sheet */
  FIG['fig-mi5-sheet'] = function (figEl) { mk(figEl, function (q) {
    var N = 100, k = 40, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi5-N', 'Number of slices', 10, 400, 10, N, '', function (x) { N = x; draw(); }); sld(ctr, 'mi5-k', 'Position of the sheet', 0, 100, 1, k, '%', function (x) { k = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 230, [1.2, 1]), S = newSVG(w, q, pn.H, 'An embryo lit by a sheet of light from the side'), svg = S.svg, fs = S.fs, P = pn.P[0], cx = P.x + P.w * 0.55, cy = P.y + 120, A = Math.min(100, P.w * 0.3), B = 62, y = cy - B * 0.92 + k / 100 * B * 1.84, hx = A * Math.sqrt(Math.max(0, 1 - Math.pow((y - cy) / B, 2))), r = rng(4), i; el('ellipse', { cx: cx, cy: cy, rx: A, ry: B, fill: '#0f2a1b', stroke: c.ink2 }, svg); for (i = 0; i < 260; i++) { var a = r() * 6.283, s = Math.sqrt(r()) * 0.95, x = cx + A * s * Math.cos(a), yy = cy + B * s * Math.sin(a), on = Math.abs(yy - y) < 5; dot(svg, x, yy, on ? 3.4 : 1.8, on ? '#4ade80' : '#3f6b52'); } el('path', { d: 'M' + (P.x + 34) + ' ' + (y - 13) + ' L' + cx + ' ' + (y - 3) + ' L' + (P.x + P.w - 4) + ' ' + (y - 10) + ' L' + (P.x + P.w - 4) + ' ' + (y + 10) + ' L' + cx + ' ' + (y + 3) + ' L' + (P.x + 34) + ' ' + (y + 13) + ' Z', fill: '#3b82f6', 'fill-opacity': 0.35 }, svg); el('rect', { x: P.x + 4, y: y - 17, width: 28, height: 34, rx: 4, fill: BLUE, 'fill-opacity': 0.6 }, svg); el('rect', { x: cx - 44, y: P.y + 2, width: 88, height: 34, rx: 5, fill: c.raised, stroke: c.ink2 }, svg); txt(svg, cx, P.y + 23, 'lens, camera', { size: fs(10), fill: c.ink2 }); if (hx > 5) arrow(svg, cx, y - 8, cx, P.y + 42, GREEN, 2, 7);
      var o = ext(pn.P[1], { x0: 0, x1: 400, y0: 0, y1: 400, xl: 'number of slices', yl: 'light on each cell' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 400, 4), yt: niceTicks(0, 400, 4) })); fplot(svg, ax, o, function (x) { return x; }, { stroke: PURPLE, 'stroke-width': 2.6 }, 10); fplot(svg, ax, o, function () { return 3; }, { stroke: GREEN, 'stroke-width': 2.8 }, 10); dot(svg, ax.X(N), ax.Y(N), 6, PURPLE, c.surface); dot(svg, ax.X(N), ax.Y(3), 6, GREEN, c.surface); txt(svg, ax.X(150), ax.Y(230), 'confocal', { anchor: 'end', size: fs(11), weight: 700, fill: PURPLE }); txt(svg, ax.X(390), ax.Y(26), 'light sheet', { anchor: 'end', size: fs(11), weight: 700, fill: GREEN });
      out.innerHTML = 'For a solid picture of <strong>' + N + ' slices</strong> the confocal microscope lights every cell ' + N + ' times and uses the light only once. The sheet lights only the layer that is being photographed. That spares the embryo a factor of <strong>' + N + '</strong>. It is also fast: the camera takes a whole layer at once, so all ' + N + ' slices need about <strong>' + num(N * 0.01, 1) + ' seconds</strong> in place of ' + (N < 60 ? N + ' seconds' : num(N / 60, 1) + ' minutes') + '.' + NOTE + 'Idealised: 10 ms for a layer with the sheet, 1 s when scanned point by point. The sheet is drawn thicker than it is.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-mi5'] = function (figEl) { quiz(figEl, [
    ['Why are pictures of thick samples foggy?', 'Layers above and below glow too', 'The lens is wet', 'The dye is too weak', 'The sample moves', 'Their light carries no detail.'],
    ['What does the hole in a confocal microscope do?', 'It stops light from outside the focal plane', 'It makes light brighter', 'It cools the lamp', 'It colours the picture', 'That light arrives spread out.'],
    ['How does a confocal microscope make a picture?', 'Point by point', 'All at once', 'With a mirror telescope', 'With electrons', 'The spot of light is moved across the sample.'],
    ['Why did Minsky build it?', 'He wanted to see how nerve cells are connected', 'To look at stars', 'To test lenses', 'To find bacteria', 'He later became a pioneer of artificial intelligence.'],
    ['When does two-photon glow arise?', 'Only where light is extremely concentrated', 'Everywhere in the beam', 'Only at the surface', 'Only in darkness', 'Two photons must arrive together.'],
    ['Why does infrared light reach deeper?', 'It is scattered less', 'It is hotter', 'It is brighter', 'It travels faster', 'Tissue scatters long waves less.'],
    ['Who predicted that two photons can be taken in together?', 'Maria Göppert-Mayer', 'Marie Curie', 'Ernst Abbe', 'Robert Hooke', 'In her doctoral thesis of 1931.'],
    ['What is special about a light sheet?', 'Only the layer being photographed is lit', 'It is made of paper', 'It needs no lens', 'It works only in the dark', 'That spares the sample.'],
    ['How is tissue made clear?', 'Fats are removed and the rest is put in a matching liquid', 'It is frozen', 'It is painted white', 'It is heated', 'Then light no longer scatters.'],
    ['What do astronomers and brain researchers share?', 'Mirrors that correct a disturbed view', 'The same objects', 'The same telescopes', 'Nothing', 'Adaptive optics.']
  ]); };
})();
