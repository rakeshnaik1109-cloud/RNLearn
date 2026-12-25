/* ==========================================================================
   RNLearn — Seeing the Very Small | Seeing with Electrons, Part 7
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
  var SER_PART = 7;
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
  var ERAS = [{ name: 'Waves and lenses', color: '#d97706' }, { name: 'New sights', color: '#7c3aed' }, { name: 'Down to the atom', color: '#0d9488' }];
  var EVENTS = [
    { year: '1924', icon: '🌊', era: 0, sec: 3, title: 'Matter has a wavelength', text: 'Louis de Broglie claims in his thesis that every moving particle is also a wave.' },
    { year: '1926', icon: '🧲', era: 0, sec: 4, title: 'A coil is a lens', text: 'Hans Busch calculates that a short magnetic coil bends electrons as glass bends light.' },
    { year: '1933', icon: '🔬', era: 0, sec: 4, title: 'Finer than light', text: 'Ernst Ruska’s second instrument beats the light microscope.' },
    { year: '1938', icon: '🐜', era: 1, sec: 5, title: 'Scanning with a beam', text: 'Manfred von Ardenne builds a microscope that moves a fine electron beam over the sample.' },
    { year: '1970', icon: '⚛️', era: 2, sec: 6, title: 'Single atoms', text: 'Albert Crewe and colleagues show single heavy atoms on a thin film of carbon.' },
    { year: '1998', icon: '👓', era: 2, sec: 6, title: 'Glasses for the electron microscope', text: 'Maximilian Haider and colleagues correct the main fault of magnetic lenses.' }
  ];
  FIG['fig-mi7-timeline'] = function (figEl) {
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
  function lamE(kV) { var V = kV * 1000; return 1226.43 / Math.sqrt(V * (1 + 0.978476e-6 * V)); } /* pm */
  function vE(kV) { var g = 1 + kV / 511; return Math.sqrt(1 - 1 / g / g); }

  /* Figure: wavelength */
  FIG['fig-mi7-wave'] = function (figEl) { mk(figEl, function (q) {
    var U = 100, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi7-U', 'Voltage', 1, 300, 1, U, 'kV', function (x) { U = x; draw(); }); var out = readout(q);
    function draw() {
      var l = lamE(U), c = C(), pn = panes(q, 2, 240, [1, 1.15]), S = newSVG(w, q, pn.H, 'Waves compared with the distance of atoms'), svg = S.svg, fs = S.fs, P = pn.P[0], k = (P.w - 20) / 1000, x0 = P.x + 10, i, p = []; txt(svg, x0, P.y + 14, 'atoms, 250 pm apart', { anchor: 'start', size: fs(10.5), fill: c.ink2 }); for (i = 0; i < 4; i++) dot(svg, x0 + (i + 0.5) * 250 * k, P.y + 50, Math.min(24, 90 * k), AMBER, c.surface); txt(svg, x0, P.y + 100, 'electron wave', { anchor: 'start', size: fs(10.5), fill: PURPLE }); for (i = 0; i <= 1600; i++) p.push([x0 + i / 1600 * 1000 * k, P.y + 128 + 14 * Math.sin(2 * Math.PI * i / 1.6 / l)]); polyline(svg, p, { stroke: PURPLE, 'stroke-width': l < 8 ? 0.7 : 1.5 }); txt(svg, x0, P.y + 174, 'green light', { anchor: 'start', size: fs(10.5), fill: GREEN }); el('line', { x1: x0, y1: P.y + 200, x2: x0 + 1000 * k, y2: P.y + 199, stroke: GREEN, 'stroke-width': 2.4 }, svg);
      var o = ext(pn.P[1], { x0: 0, x1: 300, y0: 0, y1: 5.9, xl: 'voltage (kV)', yl: '' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 300, 5), yt: [[0, '1 pm'], [1, '10 pm'], [2, '100 pm'], [3, '1 nm'], [5, '100 nm']] })); hline(svg, ax, o, Math.log10(550000), GREEN); txt(svg, o.R - 4, ax.Y(5.74) + 14, 'green light', { anchor: 'end', size: fs(10.5), fill: GREEN, weight: 600 }); hline(svg, ax, o, Math.log10(250), AMBER); txt(svg, o.R - 4, ax.Y(2.4) - 5, 'distance of atoms', { anchor: 'end', size: fs(10.5), fill: AMBER, weight: 600 }); fplot(svg, ax, o, function (x) { return x < 0.3 ? NaN : Math.log10(lamE(x)); }, { stroke: PURPLE, 'stroke-width': 2.8 }, 200); dot(svg, ax.X(U), ax.Y(Math.log10(l)), 6, RED, c.surface);
      out.innerHTML = 'At ' + U + ' kV electrons fly at <strong>' + num(100 * vE(U), 0) + ' %</strong> of the speed of light, and their wavelength is <strong>' + num(l, l < 10 ? 2 : 1) + ' pm</strong>. That is ' + (Math.round(5500 / l) * 100).toLocaleString('en-US') + ' times shorter than green light and ' + num(250 / l, 0) + ' times smaller than the distance between atoms. On this scale green light (left, below) is a flat line. ' + (U < 6 ? 'Even so slow an electron would have waves short enough to show atoms.' : 'The wavelength has long ceased to be the obstacle.') + NOTE + 'With the theory of relativity, which matters from about 50 kV. 1 pm = a thousandth of a nanometre.</span>';
    }
    live(draw);
  }); };

  /* Figure: magnetic lens */
  FIG['fig-mi7-lens'] = function (figEl) { mk(figEl, function (q) {
    var I = 5, U = 100, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi7-I', 'Current in the coil', 2, 10, 0.1, I, 'A', function (x) { I = x; draw(); }); sld(ctr, 'mi7-V', 'Voltage', 20, 300, 5, U, 'kV', function (x) { U = x; draw(); }); var out = readout(q);
    function draw() {
      var Ur = U * (1 + 0.978476e-3 * U), f = 0.45 * Ur / I / I, a = 3, b = f < a ? 1 / (1 / f - 1 / a) : Infinity, M = b / a, c = C(), S = newSVG(w, q, 240, 'Electron paths through a magnetic coil'), svg = S.svg, fs = S.fs, W = S.W, xl = W * 0.3, x0 = W * 0.08, k = (xl - x0) / a, cy = 112, cl = clipG(svg, 0, 0, W, 232), R = 46; [-1, 1].forEach(function (s) { el('rect', { x: xl - 20, y: cy + (s > 0 ? R + 4 : -R - 38), width: 40, height: 34, rx: 5, fill: AMBER, 'fill-opacity': 0.3, stroke: AMBER }, svg); [-11, 0, 11].forEach(function (d) { [-9, 3].forEach(function (e) { dot(svg, xl + d, cy + (s > 0 ? R + 24 : -R - 18) + e, 3, AMBER); }); }); }); el('line', { x1: 6, y1: cy, x2: W - 6, y2: cy, stroke: c.border, 'stroke-dasharray': '4 4' }, svg); txt(svg, xl, 226, 'coil', { size: fs(10.5), fill: AMBER, weight: 600 }); [-1, -0.5, 0.5, 1].forEach(function (t) { var y = t * R * 0.85, L = W - xl, y2 = b === Infinity || b * k > 1e5 ? y : y * (1 - L / (b * k)); if (b === Infinity) y2 = y + L * (y / (a * k) - y / (f * k)); polyline(cl, [[x0, cy], [xl, cy + y], [W, cy + y2]], { stroke: PURPLE, 'stroke-width': 1.7 }); }); dot(svg, x0, cy, 5, GREEN, c.surface); txt(svg, x0, cy + 20, 'object', { size: fs(10), fill: GREEN, weight: 600 }); var xi = xl + b * k; if (xi < W - 8) { el('line', { x1: xi, y1: cy - 46, x2: xi, y2: cy + 46, stroke: RED, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, svg); txt(svg, Math.min(W - 26, xi), cy - 54, 'image', { size: fs(10), fill: RED, weight: 600 }); }
      out.innerHTML = 'The focal length is <strong>' + num(f, 1) + ' mm</strong>. ' + (f >= a ? 'The coil is too weak. The rays do not come together at all.' : xi < W - 8 ? 'The rays meet again, and an image <strong>' + num(M, 1) + ' times</strong> as large arises.' : 'The image lies far to the right, outside the drawing, and is <strong>' + num(M, 0) + ' times</strong> as large.') + ' To focus, one does not move the lens. One turns a knob that changes the <strong>current</strong>. Faster electrons need more current.' + NOTE + 'Focal length grows with voltage and falls with the square of the current. Invented coil, object 3 mm in front of it. In reality the paths also wind about the axis, and the image is turned.</span>';
    }
    live(draw);
  }); };

  /* Figure: penetration */
  FIG['fig-mi7-sem'] = function (figEl) { mk(figEl, function (q) {
    var E = 15, m = 0, M = [['Carbon', 0.0305, 2.2, 0.06], ['Iron', 0.0276 * 55.85 / Math.pow(26, 0.89) / 7.87, 7.9, 0.3], ['Gold', 0.00575, 19.3, 0.5]], w = div('', q), act = buttons(q, M.map(function (x) { return x[0]; }), function (i) { m = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'mi7-E', 'Voltage', 1, 30, 1, E, 'kV', function (x) { E = x; draw(); }); var out = readout(q);
    function draw() {
      var D = M[m], R = D[1] * Math.pow(E, 1.67), c = C(), S = newSVG(w, q, 250, 'Paths of electrons in a solid'), svg = S.svg, fs = S.fs, W = S.W, cx = W / 2, y0 = 62, full = R > 4.6 ? 10 : R > 1.4 ? 5 : R > 0.35 ? 1.6 : 0.4, k = 178 / full, r = rng(11), i, j, cl = clipG(svg, 0, 0, W, 246), back = 0, n = 60; el('rect', { x: 0, y: y0, width: W, height: 186, fill: [c.muted, BLUE, AMBER][m], 'fill-opacity': 0.13 }, svg); arrow(svg, cx, 4, cx, y0 - 2, PURPLE, 3, 9); for (i = 0; i < n; i++) { var x = 0, y = 0, a = Math.PI / 2, L = R / 9, p = [[cx, y0]], e = 1; for (j = 0; j < 40 && e > 0.04; j++) { var st = L * (0.4 + 1.2 * r()) * (0.35 + e); x += st * Math.cos(a); y += st * Math.sin(a); e -= 0.055; p.push([cx + x * k, y0 + y * k]); if (y < 0) { x += 0.3 * full * Math.cos(a); y += 0.3 * full * Math.sin(a); p[p.length - 1] = [cx + x * k, y0 + y * k]; back++; break; } a += (r() - 0.5) * (0.9 + 5.2 * D[3]) + (r() < D[3] * 0.25 ? 2.4 * (r() < 0.5 ? -1 : 1) : 0); } polyline(cl, p, { stroke: y < 0 ? RED : PURPLE, 'stroke-width': y < 0 ? 1.3 : 0.9, 'stroke-opacity': 0.6 }); } el('line', { x1: 0, y1: y0, x2: W, y2: y0, stroke: c.ink2, 'stroke-width': 1.5 }, svg); var sb = full >= 10 ? 2 : full >= 5 ? 1 : full > 1 ? 0.5 : 0.1; el('line', { x1: 16, y1: 236, x2: 16 + sb * k, y2: 236, stroke: c.ink, 'stroke-width': 3 }, svg); txt(svg, 16, 228, sb < 1 ? sb * 1000 + ' nm' : sb + ' µm', { anchor: 'start', size: fs(10.5), fill: c.ink });
      out.innerHTML = 'In ' + D[0].toLowerCase() + ' electrons of ' + E + ' kV get about <strong>' + (R < 1 ? num(R * 1000, 0) + ' nm' : num(R, 1) + ' µm') + '</strong> deep. ' + back + ' of the ' + n + ' paths drawn come out again at the top (red). ' + (E <= 3 ? 'Slow electrons stay near the surface and show its finest texture.' : 'Fast electrons lose themselves in the depth and blur the finest texture of the surface.') + ' Heavy atoms throw more electrons back, so <strong>gold looks brighter than carbon</strong>.' + NOTE + 'Depth by the formula of Kanaya and Okayama. The paths are drawn with a simple game of chance and only give an impression. The scale changes with depth.</span>';
    }
    live(draw);
  }); };

  /* Figure: resolution vs aperture */
  FIG['fig-mi7-cor'] = function (figEl) { mk(figEl, function (q) {
    var cs = 0, U = 200, w = div('', q), act = buttons(q, ['Ordinary lens', 'Corrected lens'], function (i) { cs = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'mi7-W', 'Voltage', 30, 300, 10, U, 'kV', function (x) { U = x; draw(); }); var out = readout(q);
    function draw() {
      var l = lamE(U), K = [1e9, 2e6][cs], c = C(), pn = panes(q, 2, 240, [1.25, 1]), S = newSVG(w, q, pn.H, 'Smallest visible detail against the opening of the lens'), svg = S.svg, fs = S.fs, dif = function (a) { return 0.61 * l / a * 1000; }, sph = function (a) { return 0.25 * K * Math.pow(a / 1000, 3); }, T = function (a) { return Math.hypot(dif(a), sph(a)); }, a, bA = 1, bD = 1e9; for (a = 1; a <= 60; a += 0.2) if (T(a) < bD) { bD = T(a); bA = a; } var o = ext(pn.P[0], { x0: 0, x1: 60, y0: 1, y1: 3.2, xl: 'opening angle (thousandths)', yl: '' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 60, 4), yt: [[1, '10 pm'], [2, '100 pm'], [3, '1 nm']] })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); [[dif, BLUE], [sph, AMBER]].forEach(function (F) { fplot(g, ax, o, function (x) { return x < 0.5 ? NaN : Math.max(0, Math.log10(F[0](x))); }, { stroke: F[1], 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }, 240); }); fplot(g, ax, o, function (x) { return x < 0.5 ? NaN : Math.log10(T(x)); }, { stroke: PURPLE, 'stroke-width': 3 }, 240); dot(svg, ax.X(bA), ax.Y(Math.log10(bD)), 6, RED, c.surface); txt(svg, o.R - 4, o.T + 12, 'fault of the lens', { anchor: 'end', size: fs(10.5), fill: AMBER, weight: 600 }); txt(svg, o.R - 4, o.B - 8, 'wave', { anchor: 'end', size: fs(10.5), fill: BLUE, weight: 600 });
      var P = pn.P[1], H = Math.min(P.w - 8, 190), x0 = P.x + (P.w - H) / 2, y0 = P.y + 6, n = 44, V = 900, h = H / n, sg = Math.max(28, bD * 0.45), A = [], mx = 0, mn = 9, i, j, a1 = 246; for (i = 0; i < n; i++) for (j = 0; j < n; j++) { var X = (i + 0.5) / n * V, Y = (j + 0.5) / n * V, v = 0; for (var u = -1; u < 5; u++) for (var t = -2; t < 6; t++) for (var z = 0; z < 2; z++) { var ax0 = u * a1 + (t % 2) * a1 / 2, ay = t * a1 * 0.866 + z * a1 * 0.577, dd = (X - ax0) * (X - ax0) + (Y - ay) * (Y - ay); if (dd < 12 * sg * sg) v += Math.exp(-dd / 2 / sg / sg); } A.push(v); mx = Math.max(mx, v); mn = Math.min(mn, v); } var con = (mx - mn) / (mx + mn); for (i = 0; i < n; i++) for (j = 0; j < n; j++) { var b = Math.round(20 + 225 * A[i * n + j] / mx); el('rect', { x: x0 + i * h, y: y0 + j * h, width: h + 0.3, height: h + 0.3, 'shape-rendering': 'crispEdges', fill: 'rgb(' + b + ',' + b + ',' + b + ')' }, svg); } txt(svg, P.x + P.w / 2, y0 + H + 18, 'graphene, 0.9 nm wide', { size: fs(10.5), fill: c.muted }); void con;
      out.innerHTML = 'The best opening gives a detail of <strong>' + num(bD, 0) + ' pm</strong>. ' + (cs ? 'With the fault corrected, the opening may be wide, and the atoms of graphene, 142 pm apart, stand <strong>one by one</strong>.' : 'Open the lens wider and its fault grows with the third power. Close it and the wave spreads. The best compromise is <strong>' + num(bD / l, 0) + ' wavelengths</strong> wide, as if a glass lens had an opening of ' + num(bA / 5, 1) + ' millimetres at a distance of 10 centimetres.') + (U > 90 ? ' But carbon atoms are knocked out by electrons above about 80 kV, so one prefers slower ones for graphene.' : ' At this voltage graphene survives.') + NOTE + 'Simplified: only spread of the wave and spherical aberration, 1 mm or a five-hundredth of that. Other faults limit real instruments to about 50 pm.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-mi7'] = function (figEl) { quiz(figEl, [
    ['Why use electrons instead of light?', 'Their wavelength is far shorter', 'They are brighter', 'They are cheaper', 'They pass through anything', 'A few picometres at 100 kV.'],
    ['What serves as a lens for electrons?', 'A magnetic coil', 'A glass ball', 'A mirror of silver', 'A drop of oil', 'Busch calculated it in 1926.'],
    ['How does one focus an electron microscope?', 'By changing the current in the coil', 'By moving the glass', 'By turning the sample', 'By shouting', 'The coil itself stays where it is.'],
    ['Who built the first electron microscope?', 'Ernst Ruska and Max Knoll', 'Ernst Abbe', 'Isaac Newton', 'Albert Einstein', 'In Berlin in 1931.'],
    ['Why must the sample be in a vacuum?', 'Air would scatter the electrons', 'To keep it clean', 'To cool it', 'To make it lighter', 'So it must be dry or frozen.'],
    ['How does a scanning electron microscope work?', 'A fine beam runs over the surface line by line', 'It lights everything at once', 'It uses sound', 'It feels with a needle', 'Detectors count the electrons that come out.'],
    ['Why do heavy elements look bright in it?', 'They throw back more electrons', 'They glow', 'They are hot', 'They are thicker', 'Gold is brighter than carbon.'],
    ['What limited the resolution for 60 years?', 'The fault of round magnetic lenses', 'The wavelength of electrons', 'The size of the building', 'The screen', 'Spherical aberration.'],
    ['What did Haider, Rose and Urban achieve?', 'A corrector for the lens fault', 'A new kind of light', 'A colour film', 'A smaller microscope', 'With lenses that are not round.'],
    ['What limits electron pictures of living matter?', 'The beam destroys it', 'It is too large', 'It is too dark', 'It has no atoms', 'The next part tells of the way out.']
  ]); };
})();
