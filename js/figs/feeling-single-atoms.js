/* ==========================================================================
   RNLearn — Seeing the Very Small | Feeling Single Atoms, Part 9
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
  var SER_PART = 9;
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
  var ERAS = [{ name: 'The needle', color: '#d97706' }, { name: 'Forces', color: '#7c3aed' }, { name: 'Building and seeing', color: '#0d9488' }];
  var EVENTS = [
    { year: '1981', icon: '📌', era: 0, sec: 3, title: 'A current through nothing', text: 'In Rüschlikon near Zurich, Gerd Binnig and Heinrich Rohrer measure the tunnel current between a needle and a surface.' },
    { year: '1983', icon: '💠', era: 0, sec: 3, title: 'A riddle solved', text: 'The needle shows the pattern of atoms on silicon that had been disputed for more than twenty years.' },
    { year: '1986', icon: '🤏', era: 1, sec: 5, title: 'Feeling force', text: 'Binnig, Calvin Quate and Christoph Gerber build the atomic force microscope. In the same year comes the Nobel Prize.' },
    { year: '1990', icon: '🔤', era: 2, sec: 6, title: 'Three letters', text: 'Donald Eigler and Erhard Schweizer write the name of their company with 35 xenon atoms.' },
    { year: '1993', icon: '🐎', era: 2, sec: 6, title: 'The quantum corral', text: 'A ring of 48 iron atoms holds electrons captive, and their waves can be seen.' },
    { year: '2009', icon: '🧬', era: 2, sec: 7, title: 'The bonds of a molecule', text: 'With a single molecule at the tip, a force microscope shows the skeleton of pentacene.' }
  ];
  FIG['fig-mi9-timeline'] = function (figEl) {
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
  /* Figure: STM scan */
  FIG['fig-mi9-stm'] = function (figEl) { mk(figEl, function (q) {
    var x = 40, lI = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi9-x', 'Position of the needle', 0, 100, 1, x, '%', function (v) { x = v; draw(); }); sld(ctr, 'mi9-I', 'Current (power of ten)', -2, 1, 0.1, lI, '', function (v) { lI = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 250, 'A needle following a row of atoms'), svg = S.svg, fs = S.fs, W = S.W, a = 0.26, L = W > 560 ? 5.2 : 3.1, k = W / L, y0 = 218, R = 0.13, step = L * 0.55, H = 0.21, gap = 0.5 - 0.1 * lI, h = function (u) { return (u > step ? H * Math.min(1, (u - step) / 0.2) : 0) + 0.018 * Math.cos(2 * Math.PI * u / a); }, i, j, p = [], u = x / 100 * L, cl = clipG(svg, 0, 0, W, 246); for (j = 2; j >= -1; j--) for (i = -1; i <= L / a + 1; i++) { var ax0 = i * a + (Math.abs(j) % 2 ? a / 2 : 0), top = j === -1; if (top && ax0 < step + 0.1) continue; dot(cl, ax0 * k, y0 + (j * H + R) * k - 8, R * k * 0.98, top || (j === 0 && ax0 < step + 0.1) ? AMBER : c.muted, c.surface); } for (i = 0; i <= 200; i++) { var v = i / 200 * L; if (v > u) break; p.push([v * k, y0 - 8 - (h(v) + gap) * k]); } if (p.length > 1) polyline(svg, p, { stroke: RED, 'stroke-width': 2.4 }); var tx = u * k, ty = y0 - 8 - (h(u) + gap) * k; el('path', { d: 'M' + tx + ' ' + ty + ' L' + (tx - 34) + ' ' + (ty - 120) + ' H' + (tx + 34) + ' Z', fill: BLUE, 'fill-opacity': 0.3, stroke: BLUE }, cl); dot(cl, tx, ty - R * k, R * k * 0.95, BLUE, c.surface); el('line', { x1: tx, y1: ty + 1, x2: tx, y2: y0 - 8 - h(u) * k, stroke: PURPLE, 'stroke-width': 1.5 + (lI + 2), 'stroke-dasharray': '3 3' }, svg);
      out.innerHTML = 'The needle hovers <strong>' + num(gap, 2) + ' nm</strong> above the surface, about ' + num(gap / 0.25, 1) + ' atoms wide. A controller moves it up and down so that the current always stays at <strong>' + num(Math.pow(10, lI), lI < -1 ? 3 : 2) + ' nA</strong>. The path it takes (red) is the picture. ' + (x > 62 ? 'On the right it has climbed a step just <strong>one atom</strong> high.' : 'Each bump is an atom.') + ' If it came 0.1 nm closer, ten times as much current would flow. That is why the foremost atom of the needle does nearly all the work.' + NOTE + 'Ten times less current for each 0.1 nm, a typical value for metals. Copper atoms, bumps drawn about twice as high as they are measured.</span>';
    }
    live(draw);
  }); };

  /* Figure: tip shape */
  FIG['fig-mi9-tip'] = function (figEl) { mk(figEl, function (q) {
    var R = 8, g = 14, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi9-R', 'Roundness of the tip', 1, 30, 1, R, 'nm', function (v) { R = v; draw(); }); sld(ctr, 'mi9-g', 'Distance of the two balls', 6, 40, 1, g, 'nm', function (v) { g = v; draw(); }); var out = readout(q);
    function draw() {
      var r = 3, c = C(), S = newSVG(w, q, 230, 'The path of a blunt tip over two small balls'), svg = S.svg, fs = S.fs, W = S.W, L = 80, k = W / L, y0 = 196, z = function (x) { var m = 0; [-g / 2, g / 2].forEach(function (b) { var d = Math.abs(x - b); if (d < R + r) m = Math.max(m, Math.sqrt((R + r) * (R + r) - d * d) + r - R); }); return Math.max(0, m); }, p = [], i, top = z(g / 2), mid = z(0), ky = Math.min(k, 9), cl = clipG(svg, 0, 4, W, 224); k = ky; var cx = W / 2; el('rect', { x: 0, y: y0, width: W, height: 26, fill: c.muted, 'fill-opacity': 0.3 }, svg); [-g / 2, g / 2].forEach(function (b) { el('circle', { cx: cx + b * k, cy: y0 - r * k, r: r * k, fill: AMBER }, svg); }); var tx = g / 2 + 1.0, tz = z(tx); el('path', { d: 'M' + (cx + (tx - R * 0.87) * k) + ' ' + (y0 - (tz + R * 0.5) * k) + ' A' + R * k + ' ' + R * k + ' 0 0 0 ' + (cx + (tx + R * 0.87) * k) + ' ' + (y0 - (tz + R * 0.5) * k) + ' L' + (cx + (tx + R * 0.87) * k + 60) + ' ' + (y0 - (tz + R * 0.5) * k - 104) + ' H' + (cx + (tx - R * 0.87) * k - 60) + ' Z', fill: BLUE, 'fill-opacity': 0.2, stroke: BLUE }, cl); for (i = 0; i <= 400; i++) { var x = (i / 400 - 0.5) * W / k; p.push([i / 400 * W, y0 - z(x) * k]); } polyline(svg, p, { stroke: RED, 'stroke-width': 2.6 }); var wd = 2 * Math.sqrt(Math.max(0, (R + r) * (R + r) - Math.pow(R - r + 0, 2)));
      out.innerHTML = 'Each ball is 6 nm wide. In the picture (red) a single one looks about <strong>' + num(wd, 0) + ' nm</strong> wide, but its height is right. The two are ' + (g <= 6 ? 'touching.' : top - mid < 0.3 ? '<strong>not separated</strong>.' : 'separated by a dip of <strong>' + num(top - mid, 1) + ' nm</strong>.') + ' ' + (R > 15 ? 'So blunt a tip draws <strong>itself</strong> over every small bump.' : R < 4 ? 'A sharp tip gives nearly the true shape.' : 'The picture is always a mixture of sample and tip.') + ' If all grains in a picture have the same odd shape, one is looking at the tip.' + NOTE + 'Hard ball-shaped tip over hard balls. Usual tips have a radius of 5 to 10 nm.</span>';
    }
    live(draw);
  }); };

  /* Figure: force curve */
  FIG['fig-mi9-afm'] = function (figEl) { mk(figEl, function (q) {
    var d = 0.5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi9-d', 'Distance of the tip', 0.3, 1.5, 0.01, d, 'nm', function (v) { d = v; draw(); }); var out = readout(q);
    function draw() {
      var s = 0.3, F = function (r) { var a = Math.pow(s / r, 6); return 24 * 0.0125 / r * (2 * a * a - a) * 1; }, f = F(d), c = C(), pn = panes(q, 2, 230, [1, 1.15]), S = newSVG(w, q, pn.H, 'A spring with a tip above a surface, and the force on it'), svg = S.svg, fs = S.fs, P = pn.P[0], y0 = P.y + 186, k = 62, tx = P.x + P.w * 0.62, ty = y0 - 10 - d * k, bend = Math.max(-34, Math.min(34, f * 60)), i; for (i = 0; i < Math.floor(P.w / 20); i++) dot(svg, P.x + 10 + i * 20, y0, 10, AMBER, c.surface); var by = ty - 34; el('path', { d: 'M' + (P.x + 8) + ' ' + (by + bend) + ' Q' + (P.x + P.w * 0.35) + ' ' + (by + bend) + ' ' + (tx + 16) + ' ' + by, stroke: c.ink2, 'stroke-width': 6, fill: 'none' }, svg); el('rect', { x: P.x, y: by + bend - 14, width: 14, height: 28, fill: c.ink2 }, svg); el('path', { d: 'M' + (tx - 14) + ' ' + (by + 2) + ' L' + tx + ' ' + ty + ' L' + (tx + 14) + ' ' + (by + 2) + ' Z', fill: BLUE }, svg); polyline(svg, [[tx - 30, P.y + 4], [tx + 4, by - 4], [tx + 60, P.y + 4 - bend * 0.3 + 6]], { stroke: RED, 'stroke-width': 1.8 }); txt(svg, tx - 36, P.y + 12, 'laser', { anchor: 'end', size: fs(10), fill: RED });
      var o = ext(pn.P[1], { x0: 0.25, x1: 1.5, y0: -0.13, y1: 0.35, xl: 'distance (nm)', yl: 'force (nN)' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0.5, 1.5, 4), yt: [[-0.1, '−0.1'], [0, '0'], [0.1, '0.1'], [0.2, '0.2'], [0.3, '0.3']] })), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); hline(svg, ax, o, 0, c.muted); fplot(cl, ax, o, F, { stroke: PURPLE, 'stroke-width': 2.8 }, 300); dot(cl, ax.X(d), ax.Y(Math.min(0.34, f)), 6, RED, c.surface);
      out.innerHTML = 'At <strong>' + num(d, 2) + ' nm</strong> the foremost atom feels a force of <strong>' + num(f, Math.abs(f) < 0.01 ? 4 : 2) + ' nanonewtons</strong>. ' + (d > 0.9 ? 'That is almost nothing.' : f < -0.004 ? 'The surface <strong>attracts</strong> it, and the spring bends down.' : f > 0.004 ? 'The electron clouds overlap and <strong>push</strong>. The spring bends up.' : 'Attraction and push just balance.') + ' A laser beam reflected from the spring shows the bending. It needs no current, so it works on glass, plastic and even living cells in water.' + NOTE + 'A usual formula for the force between two atoms, with typical values. A nanonewton is roughly the weight of a grain of dust 50 µm across. A real tip feels additional forces from its whole surface.</span>';
    }
    live(draw);
  }); };

  /* Figure: corral */
  FIG['fig-mi9-cor'] = function (figEl) { mk(figEl, function (q) {
    var N = 48, R = 7.1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi9-n', 'Iron atoms placed', 0, 48, 1, N, '', function (v) { N = v; draw(); }); sld(ctr, 'mi9-r', 'Radius of the ring', 4, 9, 0.1, R, 'nm', function (v) { R = v; draw(); }); var out = readout(q), J = []; for (var z = 0; z <= 400; z++) { var s = 0; for (var t = 0; t < 40; t++) s += Math.cos(z / 10 * Math.sin((t + 0.5) * Math.PI / 40)); J.push(s / 40); }
    function draw() {
      var kF = 2.12, zr = [2.405, 5.52, 8.654, 11.79, 14.93, 18.07, 21.21], E = 0, c = C(), S = newSVG(w, q, 236, 'Waves of electrons inside a ring of atoms'), svg = S.svg, W = S.W, H = 220, n = 74, x0 = (W - H) / 2, V = 20, h = H / n, i, j, fill = N / 48, kn = zr.reduce(function (a, b) { return Math.abs(b / R - kF) < Math.abs(a - kF) ? b / R : a; }, zr[0] / R), nr = zr.filter(function (b) { return b / R <= kn + 1e-9; }).length, amp = Math.pow(fill, 3); void E; for (i = 0; i < n; i++) for (j = 0; j < n; j++) { var x = (i + 0.5 - n / 2) * V / n, y = (j + 0.5 - n / 2) * V / n, r = Math.hypot(x, y), v = 0.42; if (r < R) { var b = J[Math.min(400, Math.floor(kn * r * 10))]; v += amp * (2.2 * b * b * (r < 0.5 ? 0.62 : 1) * Math.sqrt(1 + r) - 0.22); } else v += amp * 0.05 * Math.cos(2 * kF * (r - R)) * Math.exp(-(r - R) / 3); v = Math.max(0.05, Math.min(1, v)); el('rect', { x: x0 + i * h, y: 6 + j * h, width: h + 0.3, height: h + 0.3, 'shape-rendering': 'crispEdges', fill: 'rgb(' + Math.round(25 + 90 * v) + ',' + Math.round(35 + 130 * v) + ',' + Math.round(80 + 165 * v) + ')' }, svg); } for (i = 0; i < N; i++) { var a = -Math.PI / 2 + i / 48 * 2 * Math.PI; dot(svg, x0 + H / 2 + R * Math.cos(a) * H / V, 6 + H / 2 + R * Math.sin(a) * H / V, 4, '#f59e0b', '#7c2d12'); }
      out.innerHTML = '<strong>' + N + '</strong> iron atoms lie on copper. ' + (N < 30 ? 'The ring is open. The electrons on the surface run out, and hardly any waves build up.' : N < 48 ? 'Nearly closed. The first rings of waves appear.' : 'The ring is closed. The electrons of the surface are thrown back by the atoms and form <strong>standing waves</strong>, like water in a round basin that has been knocked.') + ' With a radius of ' + num(R, 1) + ' nm, <strong>' + nr + '</strong> wave rings fit in, counting the hill in the middle. The needle first pushed each atom into place and then photographed the result.' + NOTE + 'Calculated for an ideal round wall and electrons with a wavelength of 3 nm. The strength of the waves in a ring that is not closed is only sketched.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-mi9'] = function (figEl) { quiz(figEl, [
    ['What does a scanning tunnelling microscope measure?', 'A tiny current between needle and surface', 'Light', 'Sound', 'The temperature', 'It flows although they do not touch.'],
    ['How does the current change if the needle comes 0.1 nm closer?', 'It grows about tenfold', 'It stays the same', 'It halves', 'It stops', 'Hence the enormous sharpness.'],
    ['What do Binnig and Rohrer owe their fame to?', 'Pictures of single atoms on surfaces', 'A new lens', 'A stronger laser', 'The X-ray tube', 'Nobel Prize 1986.'],
    ['Which samples does the tunnelling microscope need?', 'Ones that conduct electricity', 'Wet ones', 'Transparent ones', 'Living ones', 'Otherwise no current flows.'],
    ['What does an atomic force microscope feel?', 'The force between tip and surface', 'The colour', 'The current', 'The smell', 'It also works on glass and cells.'],
    ['How is the bending of the spring seen?', 'With a reflected laser beam', 'With the naked eye', 'With a ruler', 'With X-rays', 'A tiny tilt moves the light spot.'],
    ['Why do small things look too wide?', 'The blunt tip is drawn along with them', 'They melt', 'The screen is wrong', 'They grow', 'The height is right, however.'],
    ['What did Eigler and Schweizer write with?', '35 xenon atoms', 'Ink', 'An electron beam', 'Gold wire', 'In 1990, at 4 degrees above absolute zero.'],
    ['What does one see inside the quantum corral?', 'Standing waves of electrons', 'Horses', 'Water', 'Iron rust', 'The electrons are waves on the surface.'],
    ['What made the bonds of pentacene visible?', 'A single carbon monoxide molecule at the tip', 'A brighter lamp', 'A stain', 'A thicker needle', 'It makes the tip extremely sharp and well defined.']
  ]); };
})();
