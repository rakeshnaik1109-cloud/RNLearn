/* ==========================================================================
   RNLearn — Photonics on a Chip | Why Put Light on a Chip?, Part 1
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
  /* Photonics on a Chip shared helpers */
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

  /* Guided modes. slab: symmetric slab of index a in b, width d (µm), wavelength l (µm), order m; tm=1 for TM. Returns null when not guided. */
  function slab(a, b, d, l, m, tm) {
    var k = 2 * Math.PI / l, g = tm ? a * a / (b * b) : 1, f = function (n) { var K = k * Math.sqrt(a * a - n * n), G = k * Math.sqrt(Math.max(0, n * n - b * b)); return K * d - m * Math.PI - 2 * Math.atan(g * G / K); }, lo = b + 1e-9, hi = a - 1e-9; if (f(lo) < 0) return null; for (var i = 0; i < 60; i++) { var x = (lo + hi) / 2; if (f(x) > 0) lo = x; else hi = x; } var n = (lo + hi) / 2; return { n: n, K: k * Math.sqrt(a * a - n * n), G: k * Math.sqrt(n * n - b * b), d: d, m: m };
  }
  function field(M, x) { var h = M.d / 2, e = M.m % 2 === 0, c = e ? Math.cos : Math.sin; if (Math.abs(x) <= h) return c(M.K * x); return c(M.K * h) * (x < 0 && !e ? -1 : 1) * Math.exp(-M.G * (Math.abs(x) - h)); }
  /* effective-index method for a strip w x h (quasi-TE, order m) */
  function strip(w, h, a, b, l, m) { var v = slab(a, b, h, l, 0, 0); if (!v) return null; var u = slab(v.n, b, w, l, m || 0, 1); return u ? u.n : null; }
  function nSi(l) { return 3.476 - 0.08 * (l - 1.55); }
  function nOx(l) { return 1.444 - 0.012 * (l - 1.55); }

  /* Series map */
  var SER_PART = 1;
  var SER_SLUGS = ['why-put-light-on-a-chip', 'waveguides-on-a-chip', 'couplers-and-interferometers', 'ring-resonators', 'getting-light-onto-a-chip', 'switching-light', 'lasers-and-detectors-on-a-chip', 'making-a-photonic-chip', 'many-colours-in-one-fibre', 'computing-and-sensing-with-light'];
  var SER_PARTS = [
    ['Why Put Light on a Chip?', 'Where copper gives up, and what light can do better.'],
    ['Waveguides on a Chip', 'Wires for light, thinner than a wavelength.'],
    ['Couplers and Interferometers', 'Splitting light and making it meet itself again.'],
    ['Ring Resonators', 'Light going round and round, and what it is good for.'],
    ['Getting Light onto a Chip', 'From a fibre to a wire four hundred times smaller in area.'],
    ['Switching Light', 'Heat, charge and electric fields as light switches.'],
    ['Lasers and Detectors on a Chip', 'Silicon’s great weakness and how to get round it.'],
    ['Making a Photonic Chip', 'Materials, smooth walls and a nanometre that matters.'],
    ['Many Colours in One Fibre', 'Links for data centres.'],
    ['Computing and Sensing with Light', 'Meshes, beams, sensors and an honest look ahead.']
  ];
  var SER_SHORT = ['Why light', 'Waveguides', 'Couplers', 'Rings', 'In and out', 'Switching', 'Lasers', 'Making', 'Colours', 'Uses'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: passive parts (Parts 1–5).'], [5, '#7c3aed', 'Purple: active parts and making them (6–8).'], [8, '#0d9488', 'Teal: at work (9–10).']];
  FIG['fig-ph-map'] = function (figEl) {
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
  var ERAS = [{ name: 'The idea', color: '#7c3aed' }, { name: 'Silicon', color: '#2563eb' }, { name: 'Industry', color: '#0d9488' }];
  var EVENTS = [
    { year: '1966', icon: '🧵', era: 0, sec: 1, title: 'Glass for messages', text: 'Charles Kao and George Hockham show that pure glass could carry light for kilometres.' },
    { year: '1969', icon: '💡', era: 0, sec: 6, title: 'Integrated optics', text: 'Stewart Miller of Bell Laboratories proposes optical circuits made like electronic ones.' },
    { year: '1985', icon: '🔬', era: 1, sec: 5, title: 'Silicon guides light', text: 'Richard Soref and Joseph Lorenzo show that silicon works as a waveguide in the infrared.' },
    { year: '2004', icon: '⚡', era: 1, sec: 8, title: 'A gigahertz', text: 'A team at Intel switches light in silicon more than a thousand million times a second.' },
    { year: '2005', icon: '⭕', era: 1, sec: 8, title: 'A ring as a switch', text: 'Michal Lipson’s group at Cornell makes a modulator a few micrometres across.' },
    { year: '2010s', icon: '🏭', era: 2, sec: 7, title: 'Into the data centre', text: 'Pluggable modules with silicon photonics begin to link servers in large numbers.' },
    { year: '2020s', icon: '🔗', era: 2, sec: 7, title: 'Next to the processor', text: 'Optical engines move from the front panel into the same package as the switch chip.' }
  ];
  FIG['fig-ph1-timeline'] = function (figEl) {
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
  /* Figure: loss of copper against data rate */
  FIG['fig-ph1-cu'] = function (figEl) { mk(figEl, function (q) {
    var L = 1, r = 100, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph1-l', 'Length', 0.1, 5, 0.1, L, 'm', function (x) { L = x; draw(); }); sld(ctr, 'ph1-r', 'Data rate per wire pair', 10, 400, 10, r, 'Gbit/s', function (x) { r = x; draw(); }); var out = readout(q);
    function T(f) { return 2.5 * Math.sqrt(f) + 0.9 * f; } function K(f) { return Math.sqrt(f) + 0.06 * f; }
    function draw() {
      var c = C(), A = newSVG(w, q, 260, 'Signal loss against frequency for a circuit board, a copper cable and a fibre'), svg = A.svg, fs = A.fs, f = r / 4, o = wide({ L: 56, R: A.W - 14, T: 14, B: 216, x0: 0, x1: 100, y0: 0, y1: 80, xl: 'signal frequency (GHz)', yl: 'loss (dB)' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 100, 4), yt: niceTicks(0, 80, 4) })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); el('rect', { x: o.L, y: ax.Y(80), width: o.R - o.L, height: ax.Y(30) - ax.Y(80), fill: RED, 'fill-opacity': 0.06 }, svg); hline(svg, ax, o, 30, RED); fplot(g, ax, o, function (x) { return L * T(x); }, { stroke: AMBER, 'stroke-width': 2.6 }, 120); fplot(g, ax, o, function (x) { return L * K(x); }, { stroke: BLUE, 'stroke-width': 2.6 }, 120); fplot(g, ax, o, function () { return 0.3; }, { stroke: GREEN, 'stroke-width': 2.6 }, 2); vline(svg, ax, o, f, c.ink2); if (L * T(f) <= 80) dot(svg, ax.X(f), ax.Y(L * T(f)), 5, AMBER, c.surface); if (L * K(f) <= 80) dot(svg, ax.X(f), ax.Y(L * K(f)), 5, BLUE, c.surface); vleg(svg, [[AMBER, 'circuit board'], [BLUE, 'copper cable'], [GREEN, 'glass fibre']], o.R - 110, o.T + 12, fs, c.ink2);
      out.innerHTML = 'At <strong>' + r + ' Gbit/s</strong> the fastest swings in the signal come ' + num(f, 1) + ' thousand million times a second. Over ' + num(L, 1) + ' m a circuit board then costs ' + num(L * T(f), 0) + ' dB and a good cable ' + num(L * K(f), 0) + ' dB. Beyond about 30 dB (red) receivers give up. So a board reaches about <strong>' + num(30 / T(f), 2) + ' m</strong> and a cable <strong>' + num(30 / K(f), 1) + ' m</strong>. A fibre loses 0.0002 dB per metre, whatever the data rate.' + NOTE + 'Typical good materials, four signal levels (two bits per step). Copper loses more at high frequency because the current is forced into a thin skin.</span>';
    }
    live(draw);
  }); };

  /* Figure: energy per bit against distance */
  FIG['fig-ph1-en'] = function (figEl) { mk(figEl, function (q) {
    var V = 0.7, e = 3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph1-v', 'Voltage on the wire', 0.2, 1.2, 0.05, V, 'V', function (x) { V = x; draw(); }); sld(ctr, 'ph1-e', 'Optical link, energy per bit', 0.1, 10, 0.1, e, 'pJ', function (x) { e = x; draw(); }); var out = readout(q);
    function draw() {
      var a = 0.25 * 0.2 * V * V, x = e / a, c = C(), A = newSVG(w, q, 260, 'Energy per bit against distance for a wire and for light'), svg = A.svg, fs = A.fs, o = wide({ L: 60, R: A.W - 14, T: 14, B: 216, x0: -1, x1: 4, y0: -3, y1: 2, xl: 'distance (mm)', yl: 'energy per bit (pJ)' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: logT(-1, 4, 1), yt: logT(-3, 2, 1) })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); fplot(g, ax, o, function (t) { return Math.log10(a) + t; }, { stroke: AMBER, 'stroke-width': 2.6 }, 60); fplot(g, ax, o, function () { return Math.log10(e); }, { stroke: GREEN, 'stroke-width': 2.6 }, 2); dot(svg, ax.X(Math.min(4, Math.log10(x))), ax.Y(Math.log10(e)), 6, RED, c.surface); vleg(svg, [[AMBER, 'charging a wire'], [GREEN, 'using light']], o.L + 12, o.T + 12, fs, c.ink2);
      out.innerHTML = 'A wire must be charged and discharged along its whole length, so its energy grows with distance: ' + num(a * 1000, 0) + ' fJ per bit for each millimetre at ' + num(V, 2) + ' V. Light pays once, for the laser, the modulator and the receiver, here ' + num(e, 1) + ' pJ, and then travels almost free. The lines cross at <strong>' + (x < 10 ? num(x, 1) + ' mm' : x < 1000 ? num(x / 10, 0) + ' cm' : num(x / 1000, 1) + ' m') + '</strong>. ' + (x > 30 ? 'Within one chip copper still wins. Between chips and between machines light does.' : 'Optical parts this frugal would make light worthwhile even across a single chip.') + NOTE + 'Plain wire of 0.2 pF per millimetre, on average a quarter of CV² per bit. Real long wires need repeaters or careful electronics that add to this.</span>';
    }
    live(draw);
  }); };

  /* Figure: size and index contrast */
  FIG['fig-ph1-size'] = function (figEl) { mk(figEl, function (q) {
    var M = [['Fibre glass', 1.4504, 1.4447], ['Silicon nitride', 1.99, 1.444], ['Lithium niobate', 2.14, 1.444], ['Silicon', 3.476, 1.444]], s = 3, w = div('', q), act = buttons(q, M.map(function (m) { return m[0]; }), function (i) { s = i; act(i); draw(); }), out = readout(q); act(3);
    function R(m) { var d = 1.55 / 2 / Math.sqrt(m[1] * m[1] - m[2] * m[2]), S = slab(m[1], m[2], d * 0.9, 1.55, 0, 0), k = 2 * Math.PI / 1.55; return [d, 1 / S.G, 12 * 1.5 * Math.pow(S.n * k, 2) / Math.pow(S.G, 3)]; }
    function draw() {
      var c = C(), pn = panes(q, 2, 230, [1, 1]), A = newSVG(w, q, pn.H, 'Widths of single-mode guides and the bends they allow'), svg = A.svg, fs = A.fs, P = pn.P[0], z = R(M[s]), box = s === 0 ? 24 : 4, sc = 180 / box, cx = P.x + P.w / 2, cy = P.y + 104; txt(svg, cx, P.y + 218, 'width of the guide and its light, in a frame of ' + box + ' µm', { size: fs(9.5), fill: c.muted }); el('rect', { x: cx - 90, y: cy - 90, width: 180, height: 180, fill: c.raised, stroke: c.border }, svg); var t = z[0] + 2 * z[1]; el('circle', { cx: cx, cy: cy, r: Math.max(2, t * sc / 2), fill: RED, 'fill-opacity': 0.22 }, svg); el('rect', { x: cx - z[0] * sc / 2, y: cy - z[0] * sc / 2, width: z[0] * sc, height: z[0] * sc, fill: BLUE, 'fill-opacity': 0.75 }, svg);
      var o = ext(pn.P[1], { x0: 0, x1: 4, y0: 0, y1: 6, xl: 'radius of a tight bend' }), ax = axes(svg, c, fs, ext(o, { xt: M.map(function (m, i) { return [i + 0.5, ['fibre', 'SiN', 'LiNbO₃', 'Si'][i]]; }), yt: [[0, '1 µm'], [2, '100 µm'], [4, '1 cm'], [6, '1 m']] })); M.forEach(function (m, i) { var r = Math.log10(R(m)[2]); el('rect', { x: ax.X(i + 0.2), y: ax.Y(r), width: ax.X(0.6) - ax.X(0), height: ax.Y(0) - ax.Y(r), fill: i === s ? BLUE : c.muted, 'fill-opacity': i === s ? 0.8 : 0.35 }, svg); });
      out.innerHTML = '<strong>' + M[s][0] + '</strong> has a refractive index of ' + num(M[s][1], 2) + ', surrounded by glass of ' + num(M[s][2], 2) + '. A guide for a single mode is about <strong>' + num(z[0], z[0] < 2 ? 2 : 1) + ' µm</strong> wide, the light reaches ' + num(z[1], z[1] < 1 ? 2 : 1) + ' µm into the glass, and bends of about <strong>' + (z[2] > 10000 ? num(z[2] / 1e4, 0) + ' cm' : z[2] > 1000 ? num(z[2] / 1e3, 1) + ' mm' : num(z[2], z[2] < 10 ? 1 : 0) + ' µm') + '</strong> are possible. ' + (s === 3 ? 'That is why whole circuits fit on a fingernail.' : s === 0 ? 'Fine for a cable, hopeless for a circuit.' : 'A middle way: larger parts, but lower losses.') + NOTE + 'Estimate for a flat guide and light of 1.55 µm. Real designs leave a margin.</span>';
    }
    live(draw);
  }); };

  /* Figure: capacity of one guide */
  FIG['fig-ph1-cap'] = function (figEl) { mk(figEl, function (q) {
    var n = 8, b = 50, k = 2, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph1-n', 'Colours', 1, 64, 1, n, '', function (x) { n = x; draw(); }); sld(ctr, 'ph1-b', 'Symbols per second', 10, 130, 10, b, 'billion', function (x) { b = x; draw(); }); sld(ctr, 'ph1-k', 'Bits per symbol', 1, 6, 1, k, '', function (x) { k = x; draw(); }); var out = readout(q);
    function draw() {
      var T = n * b * k / 1000, c = C(), A = newSVG(w, q, 210, 'Colours travelling side by side in one guide'), svg = A.svg, fs = A.fs, x0 = 24, x1 = A.W - 24, y = 92, i; el('rect', { x: x0, y: y - 30, width: x1 - x0, height: 60, rx: 8, fill: c.raised, stroke: c.border }, svg); for (i = 0; i < n; i++) { var yy = y - 25 + 50 * (i + 0.5) / n, p = []; for (var j = 0; j <= 240; j++) { var x = x0 + 6 + (x1 - x0 - 12) * j / 240; p.push([x, yy + Math.min(6, 20 / n) * Math.sin(j * (0.55 + 0.35 * i / Math.max(1, n - 1)) + i)]); } polyline(svg, p, { stroke: 'hsl(' + (n > 1 ? 280 * (1 - i / (n - 1)) : 0) + ' 75% 50%)', 'stroke-width': Math.max(0.8, Math.min(2, 24 / n)), 'stroke-opacity': 0.85 }); } txt(svg, A.W / 2, 40, n + (n > 1 ? ' colours' : ' colour') + ' in a guide less than half a micrometre wide', { size: fs(10.5), fill: c.ink2 }); txt(svg, A.W / 2, 162, T < 1 ? num(T * 1000, 0) + ' Gbit/s' : num(T, 1) + ' Tbit/s', { size: fs(20), weight: 700, fill: GREEN }); txt(svg, A.W / 2, 186, 'through one guide', { size: fs(10), fill: c.muted });
      out.innerHTML = 'Colours do not disturb each other, so each can carry its own message. ' + n + ' × ' + b + ' billion × ' + k + ' gives <strong>' + num(T, 2) + ' terabits per second</strong> through a single guide. ' + (T >= 0.025 ? 'That is about ' + Math.round(T * 1e6 / 25).toLocaleString('en-GB') + ' films streamed at once.' : '') + ' One pair of copper wires on a circuit board manages 0.1 to 0.2.' + NOTE + 'A film stream is taken as 25 Mbit/s. More bits per symbol need a cleaner signal, see <a href="modulation-and-bandwidth.html">Modulation and Bandwidth</a>.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-ph1'] = function (figEl) { quiz(figEl, [
    ['Why does copper lose more at high data rates?', 'The current is squeezed into a thin skin and the insulation absorbs', 'The electrons get tired', 'Copper melts', 'The wires get longer', 'Loss in dB rises with the frequency.'],
    ['How does the loss of a fibre depend on the data rate?', 'Hardly at all', 'It doubles each time', 'It falls to zero', 'It grows with the square', 'The carrier is light, whose frequency is already enormous.'],
    ['Why does a wire need more energy when it is longer?', 'Its whole length must be charged', 'It is heavier', 'It is colder', 'It does not', 'The capacitance grows with the length.'],
    ['Where does light save energy first?', 'Between machines and between chips', 'Inside a transistor', 'Inside a battery', 'Nowhere', 'Its cost is fixed and hardly depends on distance.'],
    ['What lets a silicon guide be so small?', 'The large difference in refractive index to glass', 'Its colour', 'Its weight', 'The voltage', '3.48 against 1.44.'],
    ['For which light is silicon transparent?', 'Infrared beyond about 1.1 µm', 'Blue light', 'All visible light', 'X-rays only', 'Telecom light at 1.31 and 1.55 µm passes.'],
    ['Who proposed “integrated optics” in 1969?', 'Stewart Miller', 'Isaac Newton', 'Jack Kilby', 'Marie Curie', 'At Bell Laboratories.'],
    ['Why put many colours into one guide?', 'Each can carry its own data', 'It looks better', 'To heat the guide', 'To save glass only', 'Wavelength-division multiplexing.'],
    ['Will light replace transistors for logic?', 'Hardly, photons barely act on each other', 'Yes, soon', 'It already has', 'Only at night', 'Light is good at carrying, electrons at deciding.'],
    ['What is the greatest weakness of silicon in photonics?', 'It hardly emits light', 'It is too expensive', 'It is opaque in the infrared', 'It dissolves in water', 'The laser must come from another material.']
  ]); };
})();
