/* ==========================================================================
   RNLearn — Seeing the Very Small | The First Microscopes, Part 1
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
  var SER_PART = 1;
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
  var ERAS = [{ name: 'Curious glass', color: '#d97706' }, { name: 'A new world', color: '#7c3aed' }, { name: 'Better lenses', color: '#0d9488' }];
  var EVENTS = [
    { year: '1625', icon: '🐝', era: 0, sec: 5, title: 'The word microscope', text: 'Giovanni Faber, a member of the Accademia dei Lincei in Rome, gives the instrument its name.' },
    { year: '1661', icon: '🫁', era: 1, sec: 5, title: 'The missing link', text: 'Marcello Malpighi sees the tiny vessels through which blood passes from arteries to veins.' },
    { year: '1665', icon: '📖', era: 1, sec: 5, title: 'Micrographia', text: 'Robert Hooke shows a flea as large as a cat and gives the cell its name.' },
    { year: '1677', icon: '🦠', era: 1, sec: 4, title: 'Little animals', text: 'Antoni van Leeuwenhoek’s letter on living things in water is printed in London.' },
    { year: '1830', icon: '🔍', era: 2, sec: 6, title: 'Colour under control', text: 'Joseph Jackson Lister shows how to combine lenses so that their errors cancel.' },
    { year: '1839', icon: '🧫', era: 2, sec: 7, title: 'All life is cells', text: 'Theodor Schwann extends to animals what Matthias Schleiden had said of plants.' }
  ];
  FIG['fig-mi1-timeline'] = function (figEl) {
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
  /* Figure: the scale of small things */
  FIG['fig-mi1-size'] = function (figEl) { mk(figEl, function (q) {
    var D = [['Width of a hair', 7e-5], ['Pollen grain', 3e-5], ['Red blood cell', 7.5e-6], ['Bacterium', 2e-6], ['Mitochondrion, width', 5e-7], ['Influenza virus', 1e-7], ['Ribosome', 2.5e-8], ['Haemoglobin molecule', 5.5e-9], ['Width of DNA', 2e-9], ['Distance of atoms in copper', 2.56e-10]], T = [['naked eye', 1e-4, 1, BLUE], ['light microscope', 2e-7, 1e-3, GREEN], ['super-resolution', 1e-8, 1e-5, TEAL], ['electron microscope', 5e-11, 1e-4, PURPLE], ['probe microscope', 5e-11, 1e-4, AMBER]], s = 3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi1-s', 'Object', 1, 10, 1, 4, '', function (x) { s = x - 1; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 250, 'Sizes of small things and the reach of microscopes'), svg = S.svg, fs = S.fs, o = wide({ L: 16, R: S.W - 16, T: 14, B: 210, x0: -10.4, x1: -2.6, y0: 0, y1: 1, xl: 'size', yl: '' }, S.W), ax = axes(svg, c, fs, ext(o, { xt: [[-10, '0.1 nm'], [-9, '1'], [-8, '10'], [-7, '100'], [-6, '1 µm'], [-5, '10'], [-4, '100'], [-3, '1 mm']], yt: [] })), l = Math.log10(D[s][1]); T.forEach(function (t, i) { var y = 34 + i * 27, a = ax.X(Math.max(-10.4, Math.log10(t[1]))), b = ax.X(Math.min(-2.6, Math.log10(t[2]))), on = D[s][1] >= t[1]; el('rect', { x: a, y: y, width: b - a, height: 14, rx: 4, fill: t[3], 'fill-opacity': on ? 0.7 : 0.2 }, svg); txt(svg, b - 2, y - 3, t[0], { anchor: 'end', size: fs(10), weight: on ? 700 : 400, fill: on ? c.ink : c.muted }); }); vline(svg, ax, o, l, RED); D.forEach(function (d, i) { dot(svg, ax.X(Math.log10(d[1])), 188, i === s ? 7 : 4, i === s ? RED : c.muted, c.surface); });
      var d = D[s][1], u = d >= 1e-6 ? num(d * 1e6, d < 1e-5 ? 1 : 0) + ' µm' : num(d * 1e9, d < 1e-8 ? 2 : 0) + ' nm';
      out.innerHTML = '<strong>' + D[s][0] + '</strong>: about <strong>' + u + '</strong>. On a hair enlarged to the width of a road (7 metres) it would measure ' + (d * 1e5 >= 1 ? num(d * 1e5, 0) + ' metres' : d * 1e7 >= 1 ? num(d * 1e7, d * 1e7 < 10 ? 1 : 0) + ' centimetres' : num(d * 1e8, 2) + ' millimetres') + '. ' + (d >= 1e-4 ? '' : d >= 5e-5 ? 'The naked eye can just make it out.' : d >= 2e-7 ? 'An ordinary microscope shows it.' : d >= 1e-8 ? 'Too small for an ordinary light microscope, but glowing molecules and electrons reveal it.' : 'Here one needs electrons, or a needle.') + NOTE + 'Typical sizes. The bars show the smallest details each instrument can separate under good conditions and the largest things it is used for.</span>';
    }
    live(draw);
  }); };

  /* Figure: ball lens */
  FIG['fig-mi1-ball'] = function (figEl) { mk(figEl, function (q) {
    var D = 1.5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi1-D', 'Width of the glass bead', 0.8, 12, 0.1, D, 'mm', function (x) { D = x; draw(); }); var out = readout(q);
    function draw() {
      var n = 1.52, f = n * D / 4 / (n - 1), wd = f - D / 2, M = 250 / f, c = C(), S = newSVG(w, q, 230, 'A glass bead as a magnifier'), svg = S.svg, fs = S.fs, cx = S.W * 0.42, cy = 110, R = 62, F = 2 * R * n / 4 / (n - 1), ox = cx - F, i; el('line', { x1: 14, y1: cy, x2: S.W - 14, y2: cy, stroke: c.border, 'stroke-dasharray': '4 4' }, svg); el('circle', { cx: cx, cy: cy, r: R, fill: BLUE, 'fill-opacity': 0.15, stroke: BLUE, 'stroke-width': 1.6 }, svg); for (i = -3; i <= 3; i++) { if (!i) continue; var a = i * 0.075, px = ox, py = cy, dx = Math.cos(a), dy = Math.sin(a), b = (px - cx) * dx + (py - cy) * dy, cc = Math.pow(px - cx, 2) - R * R, t = -b - Math.sqrt(b * b - cc), x1 = px + t * dx, y1 = py + t * dy, nx = (x1 - cx) / R, ny = (y1 - cy) / R, th = Math.asin((dx * ny - dy * nx) / n * -1), base = Math.atan2(-ny, -nx), a2 = base - th, d2x = Math.cos(a2), d2y = Math.sin(a2), t2 = -2 * ((x1 - cx) * d2x + (y1 - cy) * d2y), x2 = x1 + t2 * d2x, y2 = y1 + t2 * d2y, out2 = a2 + (a2 - a); var L = S.W - 40 - x2; polyline(svg, [[px, py], [x1, y1], [x2, y2], [x2 + L, y2 + L * Math.tan(out2)]], { stroke: RED, 'stroke-width': 1.6 }); } arrow(svg, ox, cy + 12, ox, cy - 14, GREEN, 3, 7); txt(svg, ox, cy + 32, 'object', { size: fs(10.5), fill: GREEN, weight: 600 }); el('ellipse', { cx: S.W - 24, cy: cy, rx: 9, ry: 20, fill: c.raised, stroke: c.ink2 }, svg); dot(svg, S.W - 28, cy, 4, c.ink); txt(svg, S.W - 24, cy + 38, 'eye', { size: fs(10.5), fill: c.ink2 }); txt(svg, cx, 206, 'drawn enlarged, ' + num(D, 1) + ' mm in reality', { size: fs(10), fill: c.muted });
      out.innerHTML = 'A bead of <strong>' + num(D, 1) + ' mm</strong> magnifies about <strong>' + Math.round(M) + ' times</strong>. The object must lie only <strong>' + num(wd, 2) + ' mm</strong> from the glass, and the eye close behind it. ' + (M > 250 ? 'That is the region of van Leeuwenhoek’s best surviving lens, about 270 times.' : M > 100 ? 'Bacteria begin to appear as specks.' : 'Good for the legs of a flea.') + ' The smaller the bead, the stronger it magnifies, and the harder it is to use: tiny field, little light, a strained eye.' + NOTE + 'Glass with refractive index 1.52. Magnification compared with looking from 25 cm. Focal length: ' + num(f, 2) + ' mm.</span>';
    }
    live(draw);
  }); };

  /* Figure: compound microscope */
  FIG['fig-mi1-comp'] = function (figEl) { mk(figEl, function (q) {
    var fo = 8, fe = 25, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi1-o', 'Objective: focal length', 2, 40, 0.5, fo, 'mm', function (x) { fo = x; draw(); }); sld(ctr, 'mi1-e', 'Eyepiece: focal length', 10, 60, 1, fe, 'mm', function (x) { fe = x; draw(); }); var out = readout(q);
    function draw() {
      var m = 160 / fo, e = 250 / fe, M = m * e, c = C(), S = newSVG(w, q, 230, 'Path of light in a microscope with two lenses'), svg = S.svg, fs = S.fs, W = S.W, cy = 104, xo = W * 0.24, xi = W * 0.66, xe = W * 0.8, fd = 14 + fo * 0.7, d = Math.min(xo - 20, fd * 1.25), x0 = xo - d, h = 11, H = Math.min(66, h * (0.8 + 1.4 * Math.log(m))), k = H / h; el('line', { x1: 8, y1: cy, x2: W - 8, y2: cy, stroke: c.border, 'stroke-dasharray': '4 4' }, svg); function lens(x, r, t) { el('path', { d: 'M' + x + ' ' + (cy - r) + ' Q' + (x + 13) + ' ' + cy + ' ' + x + ' ' + (cy + r) + ' Q' + (x - 13) + ' ' + cy + ' ' + x + ' ' + (cy - r), fill: BLUE, 'fill-opacity': 0.25, stroke: BLUE }, svg); txt(svg, x, 206, t, { size: fs(10.5), weight: 600, fill: BLUE }); } [-22, 0, 22].forEach(function (y) { var ye = cy + H + (cy + H - (cy + y)) * (xe - xi) / (xi - xo), sl = -(ye - cy) / 60 + (cy + H - cy) / 200; polyline(svg, [[x0, cy - h], [xo, cy + y], [xi, cy + H], [xe, ye]], { stroke: RED, 'stroke-width': 1.3 }); polyline(svg, [[xe, ye], [W - 8, ye - (W - 8 - xe) * (H / (xe - xi) * 0.5)]], { stroke: RED, 'stroke-width': 1.3 }); }); lens(xo, 34, 'objective'); lens(xe, 78, 'eyepiece'); arrow(svg, x0, cy, x0, cy - h, GREEN, 3, 6); arrow(svg, xi, cy, xi, cy + H, GREEN, 3, 8); txt(svg, xi - 6, cy - 8, 'first image', { size: fs(10), anchor: 'middle', fill: GREEN, weight: 600 }); txt(svg, x0, cy + 22, 'object', { size: fs(10), fill: GREEN, weight: 600 });
      out.innerHTML = 'The objective makes an image <strong>' + num(m, 0) + ' times</strong> as large, upside down, inside the tube. The eyepiece is a magnifying glass through which you look at this image, <strong>' + String(Math.round(e * 10) / 10) + ' times</strong> enlarged. Together: <strong>' + Math.round(M) + ' times</strong>. ' + (M > 1000 ? 'So much looks impressive but shows no new details, as Part 2 explains.' : 'The two numbers are engraved on every microscope, for example 40× and 10×.') + ' The advantage over a bead is comfort: a wide view, more distance, and an eye that is not strained. The drawback: the errors of both lenses are multiplied as well.' + NOTE + 'Tube of 160 mm. Drawing not to scale.</span>';
    }
    live(draw);
  }); };

  /* Figure: achromat */
  FIG['fig-mi1-ach'] = function (figEl) { mk(figEl, function (q) {
    var p = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi1-p', 'Strength of the flint lens', 0, 2, 0.01, p, '', function (x) { p = x; draw(); }); var out = readout(q);
    function n1(l) { return 1.5045 + 0.00424 / l / l; } function n2(l) { return 1.5941 + 0.00895 / l / l; } function f(l) { return 1 / ((1 + p) * (n1(l) - 1) / 0.5168 - p * (n2(l) - 1) / 0.62); }
    function draw() {
      var c = C(), pn = panes(q, 2, 230, [1.2, 1]), S = newSVG(w, q, pn.H, 'Focus of red, green and blue light'), svg = S.svg, fs = S.fs, P = pn.P[0], cy = P.y + 95, xl = P.x + 46, xf = P.x + P.w * 0.72, cl = clipG(svg, P.x, P.y, P.w, 200), L = [[0.65, RED], [0.546, GREEN], [0.45, BLUE]]; el('line', { x1: P.x + 6, y1: cy, x2: P.x + P.w - 6, y2: cy, stroke: c.border }, svg); L.forEach(function (l) { var F = xf - xl, g = F * (1 + (f(l[0]) - 1) * 9); [-52, 52].forEach(function (h) { polyline(cl, [[P.x + 6, cy + h], [xl, cy + h], [xl + g * 2, cy - h]], { stroke: l[1], 'stroke-width': 1.7, 'stroke-opacity': 0.85 }); }); dot(cl, xl + g, cy, 4, l[1], c.surface); }); el('path', { d: 'M' + xl + ' ' + (cy - 62) + ' Q' + (xl + 18) + ' ' + cy + ' ' + xl + ' ' + (cy + 62) + ' Q' + (xl - 18) + ' ' + cy + ' ' + xl + ' ' + (cy - 62), fill: BLUE, 'fill-opacity': 0.2, stroke: BLUE }, svg); if (p > 0.05) { var b = 4 + p * 7; el('path', { d: 'M' + (xl + 1) + ' ' + (cy - 62) + ' Q' + (xl + 18) + ' ' + cy + ' ' + (xl + 1) + ' ' + (cy + 62) + ' L' + (xl + 13 + b) + ' ' + (cy + 62) + ' Q' + (xl + 13) + ' ' + cy + ' ' + (xl + 13 + b) + ' ' + (cy - 62) + ' Z', fill: AMBER, 'fill-opacity': 0.35, stroke: AMBER }, svg); }
      var o = ext(pn.P[1], { x0: 0.42, x1: 0.7, y0: -3, y1: 3, xl: 'wavelength (nm)', yl: 'shift of focus (%)' }), ax = axes(svg, c, fs, ext(o, { xt: [[0.45, '450'], [0.55, '550'], [0.65, '650']], yt: niceTicks(-2, 2, 2) })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); hline(svg, ax, o, 0, c.muted); fplot(g, ax, o, function (l) { return 100 * (f(l) - f(0.546)); }, { stroke: PURPLE, 'stroke-width': 2.8 }, 120); L.forEach(function (l) { dot(g, ax.X(l[0]), ax.Y(100 * (f(l[0]) - f(0.546))), 5, l[1], c.surface); }); var s = 0, lo = 9, hi = -9; for (s = 0.45; s <= 0.651; s += 0.01) { lo = Math.min(lo, f(s)); hi = Math.max(hi, f(s)); }
      out.innerHTML = 'From blue to red the focus is spread over <strong>' + num(100 * (hi - lo), 2) + ' %</strong> of the focal length. ' + (p < 0.3 ? 'Glass bends blue more than red. A single lens therefore surrounds everything with coloured fringes, and the picture is never sharp in all colours.' : Math.abs(p - 1.31) < 0.13 ? '<strong>Blue and red now meet in the same point.</strong> The weakening lens of heavy flint glass undoes the colour error of the other, but only part of its strength.' : p < 1.31 ? 'The lens of flint glass spreads the light and removes part of the error. Continue.' : 'Too much. Now blue is focused further away than red.') + NOTE + 'Crown glass BK7 with flint glass F2. The crown lens is made stronger as needed, so that the pair always has the same focal length. Shifts in the drawing enlarged ninefold.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-mi1'] = function (figEl) { quiz(figEl, [
    ['How large is a typical bacterium?', 'A few thousandths of a millimetre', 'A millimetre', 'A nanometre', 'The width of a hair', 'About 2 micrometres.'],
    ['Why does a small glass bead magnify strongly?', 'It has a very short focal length', 'It is heavy', 'It is coloured', 'It glows', 'The eye can go very close to the object.'],
    ['Who saw bacteria first?', 'Antoni van Leeuwenhoek', 'Isaac Newton', 'Louis Pasteur', 'Galileo Galilei', 'A draper from Delft.'],
    ['What did Robert Hooke name?', 'The cell', 'The atom', 'The virus', 'The lens', 'The pores in cork reminded him of the rooms of monks.'],
    ['What does the eyepiece do?', 'It enlarges the image made by the objective', 'It lights the object', 'It holds the tube', 'It removes dust', 'It is a magnifying glass.'],
    ['How is total magnification found?', 'Multiply objective and eyepiece', 'Add them', 'Subtract them', 'Take the larger', '40 × 10 = 400.'],
    ['Why were early microscopes with two lenses worse than a bead?', 'The errors of the lenses multiplied', 'They were too large', 'They had no light', 'They were made of wood', 'Above all colour fringes.'],
    ['How does an achromat work?', 'Two kinds of glass whose colour errors cancel', 'It uses one colour only', 'It is painted black', 'It has no lenses', 'Crown and flint glass.'],
    ['What did Malpighi find?', 'The tiny blood vessels between arteries and veins', 'Bacteria', 'Viruses', 'DNA', 'He looked at the lung of a frog.'],
    ['What is the smallest thing an ordinary light microscope separates?', 'About 200 nanometres', 'One atom', 'One millimetre', 'One nanometre', 'The next part tells why.']
  ]); };
})();
