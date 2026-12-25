/* ==========================================================================
   RNLearn — Photonics on a Chip | Making a Photonic Chip, Part 8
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
  var SER_PART = 8;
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
  var ERAS = [{ name: 'Borrowed tools', color: '#d97706' }, { name: 'First lines', color: '#2563eb' }, { name: 'Shared factories', color: '#0d9488' }];
  var EVENTS = [
    { year: '1980s', icon: '🥪', era: 0, sec: 1, title: 'Silicon on glass', text: 'Wafers with a thin silicon layer on oxide are developed for electronics. Photonics inherits them.' },
    { year: '2000s', icon: '🏭', era: 1, sec: 3, title: 'Into the chip factory', text: 'Research centres begin to make silicon guides with the machines of the chip industry.' },
    { year: '2006', icon: '🚌', era: 2, sec: 7, title: 'Sharing a wafer', text: 'Around this time programmes such as ePIXfab let many universities share the cost of one wafer.' },
    { year: '2010', icon: '📏', era: 1, sec: 4, title: 'Measuring the scatter', text: 'William Zortman and colleagues at Sandia trace differences between rings to a few nanometres of size.' },
    { year: '2014', icon: '🧩', era: 2, sec: 7, title: 'Building blocks', text: 'European groups describe a “generic” way to make many circuits of indium phosphide by one process.' },
    { year: '2018', icon: '🤝', era: 2, sec: 7, title: 'Light and transistors together', text: 'A team led from Boston, Berkeley and MIT adds photonics to an advanced transistor process on one chip.' }
  ];
  FIG['fig-ph8-timeline'] = function (figEl) {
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
  /* Figure: platforms */
  FIG['fig-ph8-plat'] = function (figEl) { mk(figEl, function (q) {
    var s = 0, M = [['Silicon', 0.18, 0.7, BLUE, 'small circuits, modulators and germanium detectors, made in chip factories', 'It emits no light, and strong light is absorbed two photons at a time.'], ['Silicon nitride', -1.6, 2.1, GREEN, 'very low loss, also for visible light, and high power', 'It can neither emit nor modulate quickly, and its circuits are larger.'], ['Indium phosphide', 0.35, 2, RED, 'lasers, amplifiers, modulators and detectors, all in one crystal', 'Wafers are small and expensive.'], ['Lithium niobate', -1, 1.8, PURPLE, 'the fastest and clearest modulators', 'It is hard to etch and unfamiliar to chip factories.']], w = div('', q), act = buttons(q, M.map(function (m) { return m[0]; }), function (i) { s = i; act(i); draw(); }), out = readout(q); act(0);
    function draw() {
      var c = C(), A = newSVG(w, q, 260, 'Loss and bend radius of four photonic materials'), svg = A.svg, fs = A.fs, o = wide({ L: 60, R: A.W - 14, T: 14, B: 216, x0: 0, x1: 3, y0: -3, y1: 1.5, xl: 'usual bend radius (µm)', yl: 'loss (dB per cm)' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: logT(0, 3, 1), yt: [[-3, '0.001'], [-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10']] })); M.forEach(function (m, i) { el('ellipse', { cx: ax.X(m[2]), cy: ax.Y(m[1]), rx: 32, ry: [16, 34, 14, 22][i], fill: m[3], 'fill-opacity': i === s ? 0.6 : 0.18, stroke: m[3] }, svg); }); txt(svg, ax.X(M[s][2]), ax.Y(M[s][1]) + 4, ['Si', 'SiN', 'InP', 'LiNbO₃'][s], { size: fs(11), weight: 700, fill: c.ink });
      var m = M[s];
      out.innerHTML = '<strong>' + m[0] + '</strong> is good for ' + m[4] + '. ' + m[5] + ' Down and to the left would be best, small and clear at once, but nothing lives there. High contrast makes guides small and also sensitive to their walls. So the materials are more and more often combined on one chip.' + NOTE + 'Typical ranges for ordinary single-mode guides, rounded. The best laboratory results are far lower.</span>';
    }
    live(draw);
  }); };

  /* Figure: variation across a wafer */
  FIG['fig-ph8-var'] = function (figEl) { mk(figEl, function (q) {
    var sw = 2, sh = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph8-w', 'Scatter in width', 0, 6, 0.1, sw, 'nm', function (x) { sw = x; draw(); }); sld(ctr, 'ph8-h', 'Scatter in thickness', 0, 6, 0.1, sh, 'nm', function (x) { sh = x; draw(); }); var out = readout(q);
    function draw() {
      var r = warm(21), g = [], i, j, a = [gauss(r), gauss(r), gauss(r), gauss(r), gauss(r), gauss(r)], D = [], c = C(), pn = panes(q, 2, 240, [1, 1.2]), A = newSVG(w, q, pn.H, 'Resonances of the same ring all over a wafer'), svg = A.svg, fs = A.fs, P = pn.P[0], R = 92, cx = P.x + P.w / 2, cy = P.y + 102; for (i = -6; i <= 6; i++) for (j = -6; j <= 6; j++) { var x = i / 6.6, y = j / 6.6; if (x * x + y * y > 0.92) continue; var h = (1.1 * a[0] * x + 1.1 * a[1] * y + 1.6 * a[2] * (x * x + y * y - 0.45) + 0.25 * gauss(r)), b = (0.9 * a[3] * x + 0.9 * a[4] * y + 1.2 * a[5] * (x * x - 0.2) + 0.6 * gauss(r)); D.push([x, y, h, b]); } [2, 3].forEach(function (k) { var m = 0, v = 0; D.forEach(function (d) { m += d[k] / D.length; }); D.forEach(function (d) { v += Math.pow(d[k] - m, 2) / D.length; }); D.forEach(function (d) { d[k] = (d[k] - m) / Math.sqrt(v); }); }); el('circle', { cx: cx, cy: cy, r: R, fill: c.raised, stroke: c.border }, svg); var S = D.map(function (d) { return 1.3 * sh * d[2] + 0.9 * sw * d[3]; }), sd = Math.sqrt(S.reduce(function (u, v) { return u + v * v; }, 0) / S.length); D.forEach(function (d, i) { var t = Math.max(-1, Math.min(1, S[i] / 8)); el('rect', { x: cx + d[0] * R - 5.5, y: cy + d[1] * R - 5.5, width: 11, height: 11, fill: t > 0 ? RED : BLUE, 'fill-opacity': 0.08 + 0.85 * Math.abs(t) }, svg); }); txt(svg, cx, P.y + 214, 'one wafer: red long, blue short', { size: fs(9.5), fill: c.muted });
      var H = hist(S, -15, 15, 30), mx = Math.max.apply(null, H), o = ext(pn.P[1], { x0: -15, x1: 15, y0: 0, y1: mx * 1.08, xl: 'shift of resonance (nm)', yl: 'chips' }), ax = axes(svg, c, fs, ext(o, { xt: [[-15, '−15'], [-10, '−10'], [-5, '−5'], [0, '0'], [5, '5'], [10, '10'], [15, '15']], yt: niceTicks(0, mx, 4) })); bars(svg, ax, H, -15, 15, 1, BLUE, 0.7);
      out.innerHTML = 'Every ring on this wafer was drawn exactly alike. With a scatter of ' + num(sw, 1) + ' nm in width and ' + num(sh, 1) + ' nm in thickness, the resonances spread by <strong>±' + num(sd, 1) + ' nm</strong>. The dip itself is perhaps 0.1 nm wide. ' + (sd < 0.3 ? 'So exact a wafer does not exist.' : 'So hardly one of them can be used without tuning.') + ' The pattern is smooth, however. Neighbours are nearly alike, and designers take advantage of that by keeping parts that must match close together.' + NOTE + 'Invented wafer with 1.3 nm shift per nanometre of thickness and 0.9 per nanometre of width, close to measured values for small silicon rings.</span>';
    }
    live(draw);
  }); };

  /* Figure: tuning strategies */
  FIG['fig-ph8-tune'] = function (figEl) { mk(figEl, function (q) {
    var N = 8, sd = 2.5, m = 0, w = div('', q), act = buttons(q, ['Each ring its own colour', 'Next colour will do'], function (i) { m = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'ph8-n', 'Number of rings', 2, 16, 1, N, '', function (x) { N = x; draw(); }); sld(ctr, 'ph8-s', 'Common shift of the whole group', 0, 12, 0.5, sd, 'nm', function (x) { sd = x; draw(); }); var out = readout(q);
    function draw() {
      var F = 12.8, d = F / N, r = warm(3), c = C(), A = newSVG(w, q, 250, 'Rings moved by heat to the colours they should serve'), svg = A.svg, fs = A.fs, o = wide({ L: 20, R: A.W - 20, T: 20, B: 206, x0: 0, x1: F, y0: 0, y1: 1, xl: 'wavelength within one free spectral range (nm)' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: [[0, '0'], [3.2, '3.2'], [6.4, '6.4'], [9.6, '9.6'], [12.8, '12.8']], yt: [] })), pos = [], i, md = function (x) { return ((x % F) + F) % F; }, T = 0; for (i = 0; i < N; i++) { pos.push(md(i * d + d / 2 + sd + 0.12 * gauss(r))); el('line', { x1: ax.X(i * d + d / 2), y1: o.T, x2: ax.X(i * d + d / 2), y2: o.B, stroke: c.border }, svg); } var sh = pos.map(function (p, i) { return md(i * d + d / 2 - p); }); if (m) { var best = null; for (var k = 0; k < N; k++) { var t = pos.map(function (p, i) { return md(((i + k) % N) * d + d / 2 - p); }), s = t.reduce(function (a, b) { return a + b; }, 0); if (!best || s < best[0]) best = [s, t]; } sh = best[1]; } sh.forEach(function (s, i) { T += s; var y = o.T + 8 + (o.B - o.T - 16) * (i + 0.5) / N, x0 = ax.X(pos[i]), e = pos[i] + s, x1 = ax.X(Math.min(F, e)); if (e <= F) { if (x1 - x0 > 7) arrow(svg, x0, y, x1, y, RED, 2, 6); } else { el('line', { x1: x0, y1: y, x2: ax.X(F), y2: y, stroke: RED, 'stroke-width': 2 }, svg); arrow(svg, ax.X(0), y, Math.max(ax.X(0) + 4, ax.X(e - F)), y, RED, 2, 6); } dot(svg, x0, y, 4.5, BLUE, c.surface); });
      out.innerHTML = 'Heat moves a ring only one way, to longer wavelengths. Moving all ' + N + ' rings (blue) to their colours takes on average <strong>' + num(T / N, 1) + ' nm</strong> each. At a typical 4 mW per nanometre that is <strong>' + num(T * 4, 0) + ' mW</strong> in all. ' + (m ? 'Here each ring simply takes the next colour that comes, and electronics puts the data back in order. That never costs much more than one channel spacing.' : sd > 1 ? 'Now try the other button.' : 'The shift is small, so little is needed.') + NOTE + 'Free spectral range 12.8 nm. An arrow that leaves on the right continues on the left with the ring’s next resonance. The rings of a group drift together and differ only by a little.</span>';
    }
    live(draw);
  }); };

  /* Figure: yield */
  FIG['fig-ph8-yield'] = function (figEl) { mk(figEl, function (q) {
    var p = 99.5, N = 200, a = 50, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph8-p', 'Chance that one part works', 95, 100, 0.05, p, '%', function (x) { p = x; draw(); }); sld(ctr, 'ph8-N', 'Parts per chip', 10, 1000, 10, N, '', function (x) { N = x; draw(); }); sld(ctr, 'ph8-a', 'Area of the chip', 10, 200, 5, a, 'mm²', function (x) { a = x; draw(); }); var out = readout(q);
    function draw() {
      var Y = Math.pow(p / 100, N), n = Math.floor(Math.PI * 100 * 100 / a * 0.9), c = C(), A = newSVG(w, q, 240, 'Working chips against the number of parts'), svg = A.svg, fs = A.fs, o = wide({ L: 50, R: A.W - 14, T: 14, B: 196, x0: 1, x1: 3, y0: 0, y1: 1.03, xl: 'parts per chip', yl: 'chips that work' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: [[1, '10'], [1.5, '30'], [2, '100'], [2.5, '300'], [3, '1000']], yt: [[0, '0'], [0.5, '50%'], [1, '100%']] })); [[99, c.faint], [99.9, c.faint], [p, RED]].forEach(function (z, i) { fplot(svg, ax, o, function (x) { return Math.pow(z[0] / 100, Math.pow(10, x)); }, { stroke: z[1], 'stroke-width': i === 2 ? 2.8 : 1.5 }, 150); }); dot(svg, ax.X(Math.log10(N)), ax.Y(Y), 5.5, RED, c.surface);
      out.innerHTML = 'If each part works with a chance of ' + num(p, 2) + ' %, a chip with ' + N + ' parts works with a chance of <strong>' + pct(Y, Y < 0.1 ? 1 : 0) + '</strong>. Of about ' + n.toLocaleString('en-GB') + ' chips on a wafer, <strong>' + Math.round(n * Y).toLocaleString('en-GB') + '</strong> are good. ' + (Y < 0.3 ? 'At this rate the good chips must pay for many bad ones.' : Y > 0.8 ? 'A healthy process.' : 'Usable, but there is much to gain.') + ' Doubling the number of parts squares the chance. This is why large photonic circuits need extremely reliable parts, or spares.' + NOTE + 'Wafer 200 mm across. Grey: 99 % and 99.9 % per part.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-ph8'] = function (figEl) { quiz(figEl, [
    ['What is a silicon-on-insulator wafer?', 'A thin silicon layer on glass on silicon', 'A wafer of pure glass', 'Silicon under plastic', 'A mirror', 'The glass keeps the light in the upper layer.'],
    ['Why is there no single best material?', 'Each lacks something, such as light emission or low loss', 'They are all alike', 'The best is secret', 'It is forbidden', 'So they are combined.'],
    ['How much does a nanometre of width shift a small silicon ring?', 'By about a nanometre in wavelength', 'Not at all', 'By a micrometre', 'By a millimetre', 'About 0.9 nm by measurement.'],
    ['Which size usually causes the greatest scatter?', 'The thickness of the silicon layer', 'The length of the fibre', 'The size of the wafer', 'The height of the building', 'Rings are most sensitive to it.'],
    ['Why place matching parts close together?', 'Neighbours vary in nearly the same way', 'To save light', 'To keep them warm', 'For beauty', 'The variations are smooth across the wafer.'],
    ['In which direction does a heater move a ring?', 'Only to longer wavelengths', 'Only to shorter', 'Both ways', 'Not at all', 'Silicon’s index rises with temperature.'],
    ['How can one save tuning power?', 'Let each ring take the next colour that comes', 'Heat all rings fully', 'Use larger rings', 'Switch off the light', 'Electronics then restores the order.'],
    ['What does a yield of 60 % mean?', '60 % of the chips work', '60 % of the light arrives', 'The chip is 60 % silicon', '60 % are lost', 'It decides the price.'],
    ['What is a multi-project wafer?', 'A wafer shared by many customers', 'A wafer with many layers', 'A very large wafer', 'A broken wafer', 'It makes trials affordable.'],
    ['How fine must lithography be for silicon photonics?', 'Coarser than for transistors, but very uniform', 'Finer than for any transistor', 'It needs none', 'About a millimetre', 'What counts is control of about a nanometre.']
  ]); };
})();
