/* ==========================================================================
   RNLearn — Seeing the Very Small | The Newest Eyes, Part 10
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
  var SER_PART = 10;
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
  var ERAS = [{ name: 'Without lenses', color: '#d97706' }, { name: 'Whole worlds', color: '#7c3aed' }, { name: 'Pictures and trust', color: '#0d9488' }];
  var EVENTS = [
    { year: '1999', icon: '🧩', era: 0, sec: 3, title: 'A picture without a lens', text: 'Jianwei Miao and colleagues work out the image of a tiny pattern from its scattered X-rays alone.' },
    { year: '2004', icon: '🪄', era: 0, sec: 4, title: 'Overlapping spots', text: 'John Rodenburg and Helen Faulkner publish a simple and robust method for ptychography.' },
    { year: '2016', icon: '🔎', era: 2, sec: 7, title: 'Twice the same picture', text: 'Elisabeth Bik and colleagues look through 20,621 papers and find doubled images in every twenty-fifth.' },
    { year: '2018', icon: '🤖', era: 2, sec: 6, title: 'Learned sharpness', text: 'Programs that have learned from examples turn grainy pictures of cells into clear ones.' },
    { year: '2021', icon: '⚛️', era: 0, sec: 4, title: 'As sharp as atoms allow', text: 'A picture at Cornell is limited only by the trembling of the atoms.' },
    { year: '2024', icon: '🪰', era: 1, sec: 5, title: 'A whole brain', text: 'All 139,255 nerve cells of a fruit fly’s brain and their connections are published.' }
  ];
  FIG['fig-mi10-timeline'] = function (figEl) {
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
  /* Figure: phase retrieval */
  FIG['fig-mi10-phase'] = function (figEl) { mk(figEl, function (q) {
    var it = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi10-n', 'Rounds of guessing', 0, 100, 1, it, '', function (v) { it = v; draw(); }); var out = readout(q), n = 32, CS = [], SN = [], i, j, k; for (i = 0; i < n; i++) { CS.push(Math.cos(2 * Math.PI * i / n)); SN.push(Math.sin(2 * Math.PI * i / n)); }
    function ft(R, I, s) { var a = new Float64Array(n * n), b = new Float64Array(n * n), c = new Float64Array(n * n), d = new Float64Array(n * n), x, y, u, r, m; for (y = 0; y < n; y++) for (u = 0; u < n; u++) { r = 0; m = 0; for (x = 0; x < n; x++) { var p = (u * x) % n, C1 = CS[p], S1 = s * SN[p]; r += R[y * n + x] * C1 - I[y * n + x] * S1; m += R[y * n + x] * S1 + I[y * n + x] * C1; } a[y * n + u] = r; b[y * n + u] = m; } for (x = 0; x < n; x++) for (u = 0; u < n; u++) { r = 0; m = 0; for (y = 0; y < n; y++) { var p2 = (u * y) % n, C2 = CS[p2], S2 = s * SN[p2]; r += a[y * n + x] * C2 - b[y * n + x] * S2; m += a[y * n + x] * S2 + b[y * n + x] * C2; } c[u * n + x] = r / n; d[u * n + x] = m / n; } return [c, d]; }
    var PIC = ['............', '.##.....#...', '.##....##...', '.##...###...', '.##..##.#...', '.##.##..##..', '.####...##..', '.###....##..', '.####.......', '.##.##..##..', '.##..##.##..', '............'], T = new Float64Array(n * n), Z = new Float64Array(n * n), Sp = new Uint8Array(n * n); for (i = 0; i < 12; i++) for (j = 0; j < 12; j++) { var id = (i + 10) * n + j + 10; if (PIC[i][j] === '#') T[id] = 1; if (i + j < 21 && i >= 0) Sp[id] = i > 0 && i < 11 && j > 0 && j < 11 ? 1 : 0; }
    var F0 = ft(T, Z, 1), M = new Float64Array(n * n); for (i = 0; i < n * n; i++) M[i] = Math.hypot(F0[0][i], F0[1][i]); var frames = [], errs = [], rr = rng(50), g = new Float64Array(n * n), st = null; for (i = 0; i < n * n; i++) g[i] = Sp[i] ? rr() : 0;
    function run(to) { while (frames.length <= to) { var G = ft(g, Z, 1), e = 0, t = 0; for (i = 0; i < n * n; i++) { var a = Math.hypot(G[0][i], G[1][i]) || 1e-9, f = M[i] / a; e += Math.pow(a - M[i], 2); t += M[i] * M[i]; G[0][i] *= f; G[1][i] *= f; } var h = ft(G[0], G[1], -1)[0], sh = new Float64Array(n * n), er = frames.length % 25 > 17 || frames.length > 90, o = 0, ot = 0; for (i = 0; i < n * n; i++) { var ok = Sp[i] && h[i] > 0; sh[i] = ok ? h[i] : 0; o += ok ? 0 : h[i] * h[i]; ot += h[i] * h[i]; g[i] = ok ? h[i] : er ? 0 : g[i] - 0.85 * h[i]; } frames.push(sh); errs.push(Math.sqrt(o / ot)); } }
    function draw() {
      run(it); var pn = panes(q, 2, 226, [1, 1]), c = C(), S = newSVG(w, q, pn.H, 'A scattering pattern and the picture worked out from it'), svg = S.svg, fs = S.fs, lm = 0; for (i = 0; i < n * n; i++) lm = Math.max(lm, Math.log(1 + 3 * M[i])); [0, 1].forEach(function (m) { var P = pn.P[m], H = 190, x0 = P.x + (P.w - H) / 2, y0 = P.y + 20, nn = m ? 14 : n, h = H / nn; txt(svg, P.x + P.w / 2, P.y + 13, m ? 'guess after ' + it + ' rounds' : 'what the camera sees', { size: fs(11), weight: 600, fill: c.ink2 }); for (i = 0; i < nn; i++) for (j = 0; j < nn; j++) { var v = m ? Math.min(1, frames[it][(i + 9) * n + j + 9]) : Math.log(1 + 3 * M[((i + 16) % n) * n + (j + 16) % n]) / lm; el('rect', { x: x0 + j * h, y: y0 + i * h, width: h + 0.3, height: h + 0.3, 'shape-rendering': 'crispEdges', fill: m ? 'rgb(' + Math.round(250 - 126 * v) + ',' + Math.round(249 - 191 * v) + ',' + Math.round(252 - 15 * v) + ')' : 'rgb(' + Math.round(255 * v) + ',' + Math.round(190 * v * v) + ',' + Math.round(70 * v) + ')' }, svg); } });
      var e = errs[it];
      out.innerHTML = 'Left is the pattern of scattered waves, without any lens. The picture is hidden in it, but the camera has measured only the brightness, not the timing of the waves. The computer <strong>guesses</strong> the timing, works out a picture, erases what lies outside the known outline, and starts again. ' + (it < 1 ? 'The first guess is pure chance.' : e > 0.2 ? 'Still a muddle.' : e > 0.05 ? 'A shape begins to show.' : 'The <strong>pattern stands there</strong>, though no lens was used.') + ' Contradiction to the measurement: ' + num(100 * e, e < 0.01 ? 2 : 0) + ' %.' + NOTE + 'Really calculated, on 32 × 32 points. Known beforehand are only a rough outline and that nothing is darker than empty. The same picture turned upside down would fit the measurement just as well. From another first guess the computer may find that one.</span>';
    }
    live(draw);
  }); };

  /* Figure: data volumes */
  FIG['fig-mi10-vol'] = function (figEl) { mk(figEl, function (q) {
    var l = 2.7, b = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'mi10-l', 'Edge of the cube (power of ten)', 1, 5, 0.1, l, '', function (v) { l = v; draw(); }); sld(ctr, 'mi10-b', 'Beams at once', 1, 100, 1, b, '', function (v) { b = v; draw(); }); var out = readout(q);
    function draw() {
      var L = Math.pow(10, l), vox = Math.pow(L * 1000, 3) / (8 * 8 * 30), t = vox / (b * 1e7) / 86400, c = C(), S = newSVG(w, q, 236, 'Data from a cube of brain photographed with electrons'), svg = S.svg, fs = S.fs, o = wide({ L: 60, R: S.W - 14, T: 14, B: 194, x0: 1, x1: 5, y0: 8, y1: 24, xl: 'edge of the cube', yl: '' }, S.W), ax = axes(svg, c, fs, ext(o, { xt: [[1, '10 µm'], [2, '100 µm'], [3, '1 mm'], [4, '1 cm'], [5, '10 cm']], yt: [[9, '1 GB'], [12, '1 TB'], [15, '1 PB'], [18, '1000 PB'], [21, '10⁶ PB']] })), f = function (x) { return 3 * (x + 3) - Math.log10(1920); }; fplot(svg, ax, o, f, { stroke: PURPLE, 'stroke-width': 2.8 }, 10); [[2.7, 'fruit fly'], [4, 'mouse'], [5, 'human']].forEach(function (m) { dot(svg, ax.X(m[0]), ax.Y(f(m[0])), 4.5, AMBER, c.surface); txt(svg, ax.X(m[0]) + (m[0] === 5 ? -10 : 8), ax.Y(f(m[0])) + (m[0] === 5 ? -8 : 16), m[1], { anchor: m[0] === 5 ? 'end' : 'start', size: fs(10.5), fill: AMBER, weight: 600 }); }); dot(svg, ax.X(l), ax.Y(f(l)), 6.5, RED, c.surface);
      var by = vox >= 1e18 ? num(vox / 1e15, 0).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' petabytes' : vox >= 1e15 ? num(vox / 1e15, 1) + ' petabytes' : vox >= 1e12 ? num(vox / 1e12, 0) + ' terabytes' : num(vox / 1e9, vox < 1e10 ? 1 : 0) + ' gigabytes', ty = t / 365.25, tt = ty >= 1000 ? Math.round(ty).toLocaleString('en-US') + ' years' : ty >= 1 ? num(ty, 1) + ' years' : t >= 1 ? num(t, 0) + ' days' : num(t * 24 * 60, 0) + ' minutes';
      out.innerHTML = 'A cube with an edge of ' + (L < 995 ? num(L < 100 ? L : Math.round(L / 10) * 10, 0) + ' µm' : L < 10000 ? num(L / 1000, 1) + ' mm' : num(L / 10000, 1) + ' cm') + ' gives <strong>' + by + '</strong> of pictures. With ' + (b === 1 ? 'one beam' : b + ' beams') + ' it takes <strong>' + tt + '</strong> of pure exposure. ' + (l < 2.4 ? 'That is a few cells, a matter for one evening or a week.' : l < 3.2 ? 'The brain of a fruit fly has about this size. It has been done.' : l < 4.2 ? 'A mouse brain. Several groups are preparing for it.' : 'Beyond all means of today.') + ' Then comes the harder part: following each fibre through all slices.' + NOTE + 'Points of 8 × 8 nm in slices of 30 nm, one byte each, ten million points per second and beam. Brains drawn as cubes of roughly the same volume.</span>';
    }
    live(draw);
  }); };

  /* Figure: the program's guess */
  FIG['fig-mi10-ai'] = function (figEl) { mk(figEl, function (q) {
    var m = 2, ph = 3, w = div('', q), act = buttons(q, ['Truth', 'Camera', 'Program'], function (i) { m = i; act(i); draw(); }), ctr = div('fig-controls', q); act(2); sld(ctr, 'mi10-p', 'Photons from each dot', 1, 40, 1, ph, '', function (v) { ph = v; draw(); }); var out = readout(q), NX = 11, NY = 5, MISS = { 15: 1, 28: 1, 40: 1, 6: 1 }, EXTRA = [[4.5, 2.5], [7.5, 0.5]];
    function pois(r, L) { var k = 0, p = Math.exp(-L), s = p, u = r(); while (u > s && k < 200) { k++; p *= L / k; s += p; } return k; }
    function draw() {
      var S = newSVG(w, q, 220, 'A pattern of dots: truth, camera and a program that has learned'), svg = S.svg, W = Math.min(S.W, 520), x0 = (S.W - W) / 2, dx = W / (NX + 0.6), dy = 208 / (NY + 0.5), r = rng(31 + ph), bg = 2, inv = 0, i, X = function (a) { return x0 + dx * (a + 0.8); }, Y = function (b) { return 6 + dy * (b + 0.75); }, lost = 0; el('rect', { x: x0, y: 6, width: W, height: 208, fill: '#04070f' }, svg); var cl = clipG(svg, x0, 6, W, 208); for (i = 0; i < NX * NY; i++) { var a = i % NX, b = Math.floor(i / NX), on = !MISS[i], cnt = pois(r, bg + (on ? ph : 0)), lr = cnt * Math.log((bg + ph) / bg) - ph, post = 1 / (1 + 0.02 / 0.98 * Math.exp(-lr)); if (!on && post > 0.5) inv++; if (m === 0 && on) dot(cl, X(a), Y(b), 8, '#38bdf8'); if (m === 1) for (var k = 0; k < cnt; k++) { var g = Math.sqrt(-2 * Math.log(1 - r())), t = 6.283 * r(); el('rect', { x: X(a) + g * 7 * Math.cos(t), y: Y(b) + g * 7 * Math.sin(t), width: 2.6, height: 2.6, fill: '#e0f2fe' }, cl); } if (m === 2 && post > 0.04) el('circle', { cx: X(a), cy: Y(b), r: 8, fill: '#38bdf8', 'fill-opacity': post.toFixed(2) }, cl); if (m === 2 && !on && post > 0.5) el('circle', { cx: X(a), cy: Y(b), r: 13, fill: 'none', stroke: '#ef4444', 'stroke-width': 2 }, cl); } EXTRA.forEach(function (e) { if (m === 0) dot(cl, X(e[0]), Y(e[1]), 8, '#fbbf24'); if (m === 1) for (var k = 0, z = pois(r, ph); k < z; k++) { var g = Math.sqrt(-2 * Math.log(1 - r())), t = 6.283 * r(); el('rect', { x: X(e[0]) + g * 7 * Math.cos(t), y: Y(e[1]) + g * 7 * Math.sin(t), width: 2.6, height: 2.6, fill: '#e0f2fe' }, cl); } });
      out.innerHTML = ['The truth: a regular pattern with <strong>four gaps</strong> and two dots (yellow) where none ought to be.', 'What the camera records: single photons, with a haze over everything. ' + (ph < 6 ? 'Gaps and dots can hardly be told apart by eye.' : 'The pattern can be seen by eye.'), 'The program has seen thousands of regular patterns and expects a dot at every place. It delivers a <strong>clean picture</strong>. ' + (inv ? 'But at <strong>' + inv + '</strong> of the four gaps it has invented a dot (red circles).' : 'With so much light it has found all the gaps.') + ' It never shows the two dots out of line, since it knows no such thing.'][m] + (m === 2 && inv ? ' The less light, the more it draws on what it has <strong>learned</strong> and the less on what it has seen.' : '') + NOTE + 'A deliberately simple “program”: it weighs the photons against an expectation of 98 % that a dot belongs there. Real networks are much richer, but share the weakness in principle.</span>';
    }
    live(draw);
  }); };

  /* Figure: which microscope */
  FIG['fig-mi10-which'] = function (figEl) { mk(figEl, function (q) {
    var d = 1.5, al = 0, w = div('', q), act = buttons(q, ['May be dead', 'Must live'], function (i) { al = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'mi10-d', 'Detail wanted (power of ten)', -1, 4, 0.1, d, '', function (v) { d = v; draw(); }); var out = readout(q), T = [['Bead or phase contrast', 2.4, 5, 1, BLUE], ['Light sheet, two photons', 2.55, 5, 1, GREEN], ['Confocal', 2.35, 5, 1, GREEN], ['Striped light', 2.0, 4.6, 1, TEAL], ['Ring or twinkling', 1.3, 4, 1, TEAL], ['Swelling gel', 1.0, 4.4, 0, TEAL], ['Force microscope', 0.3, 4, 1, AMBER], ['Scanning electrons', 0.2, 5, 0, PURPLE], ['Molecules in ice', -0.9, 2.6, 0, PURPLE], ['Tunnelling needle', -1, 2, 0, AMBER], ['Corrected electrons', -1, 3, 0, PURPLE]];
    function draw() {
      var c = C(), S = newSVG(w, q, 296, 'Which microscope shows which size'), svg = S.svg, fs = S.fs, nar = S.W < 480, L = nar ? 138 : 190, R = S.W - 14, X = function (v) { return L + (v + 1) / 6 * (R - L); }, ok = []; T.forEach(function (t, i) { var y = 10 + i * 22, on = d >= t[1] && d <= t[2] && (!al || t[3]); if (on) ok.push(t[0].toLowerCase()); el('rect', { x: X(t[1]), y: y, width: X(t[2]) - X(t[1]), height: 14, rx: 4, fill: t[4], 'fill-opacity': on ? 0.8 : 0.16 }, svg); txt(svg, L - 8, y + 11, t[0], { anchor: 'end', size: fs(nar ? 10 : 11), weight: on ? 700 : 400, fill: on ? c.ink : c.muted }); }); [[-1, '0.1 nm'], [0, '1'], [1, '10'], [2, '100'], [3, '1 µm'], [4, '10'], [5, '100']].forEach(function (t) { el('line', { x1: X(t[0]), y1: 6, x2: X(t[0]), y2: 254, stroke: c.border, 'stroke-width': 0.7 }, svg); txt(svg, X(t[0]), 270, t[1], { size: fs(10), fill: c.muted }); }); el('line', { x1: X(d), y1: 4, x2: X(d), y2: 256, stroke: RED, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, svg);
      var v = Math.pow(10, d);
      out.innerHTML = 'You want details of <strong>' + (v < 1000 ? num(v, v < 10 ? 1 : 0) + ' nm' : num(v / 1000, 1) + ' µm') + '</strong>' + (al ? ' in something that must stay alive' : '') + '. ' + (ok.length ? 'Suitable: <strong>' + ok.join(', ') + '</strong>.' : '<strong>Nothing yet.</strong> Here lies one of the great open tasks: atoms in a living cell.') + ' There is no best microscope. There is only one that fits the question.' + NOTE + 'Rough ranges under good conditions. For needles and surface electrons only surfaces count, for molecules in ice only many equal copies.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-mi10'] = function (figEl) { quiz(figEl, [
    ['What replaces the lens in the new methods?', 'A computer that works out the image from scattered waves', 'A larger mirror', 'A drop of water', 'A thicker glass', 'It has to guess the timing of the waves.'],
    ['What does a camera not record?', 'The timing (phase) of the waves', 'The brightness', 'The place', 'The number of photons', 'That is the phase problem.'],
    ['What is the idea of ptychography?', 'Overlapping spots must agree with each other', 'One exposure is enough', 'Needles feel atoms', 'The sample swells', 'The overlap gives the missing information.'],
    ['What limited the picture from Cornell in 2021?', 'The trembling of the atoms', 'The lens', 'The camera', 'The electricity bill', 'Sharper is hardly possible.'],
    ['Whose whole brain was mapped by 2024?', 'That of a fruit fly', 'That of a human', 'That of an elephant', 'Nobody’s', '139,255 nerve cells.'],
    ['Why is a mouse brain so much harder?', 'It gives thousands of times more data', 'Mice move', 'It is harder than steel', 'It has no cells', 'Volume grows with the cube of the edge.'],
    ['What can go wrong with programs that make pictures clearer?', 'They may add what they expect', 'They burn the sample', 'They need oil', 'They only work at night', 'They have learned from other pictures.'],
    ['What is the best guard against invented detail?', 'Comparing with real measurements and keeping the raw data', 'A nicer colour', 'More contrast', 'A larger screen', 'And saying what was done to the picture.'],
    ['What did Elisabeth Bik look for?', 'Doubled images in scientific papers', 'New bacteria', 'Better lenses', 'Atoms', 'She found them in about one in 25.'],
    ['Which is the best microscope?', 'It depends on the question', 'The largest', 'The dearest', 'The newest', 'Each shows something else.']
  ]); };
})();
