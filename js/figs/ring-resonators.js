/* ==========================================================================
   RNLearn — Photonics on a Chip | Ring Resonators, Part 4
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
  var SER_PART = 4;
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
  var ERAS = [{ name: 'Whispers', color: '#d97706' }, { name: 'Rings on chips', color: '#2563eb' }, { name: 'At work', color: '#0d9488' }];
  var EVENTS = [
    { year: '1878', icon: '🏛️', era: 0, sec: 1, title: 'The whispering gallery', text: 'Lord Rayleigh explains why a whisper is heard all round the dome of St Paul’s in London.' },
    { year: '1969', icon: '⭕', era: 1, sec: 3, title: 'A ring for light', text: 'Enrique Marcatili proposes ring-shaped filters for guided light.' },
    { year: '1998', icon: '🔍', era: 1, sec: 3, title: 'Tiny silicon rings', text: 'Brent Little and colleagues make silicon rings only a few micrometres across.' },
    { year: '2000', icon: '⚖️', era: 1, sec: 4, title: 'Critical coupling', text: 'Amnon Yariv gives a simple general formula for a ring beside a guide.' },
    { year: '2003', icon: '💧', era: 1, sec: 5, title: 'Hundreds of millions of turns', text: 'Kerry Vahala’s group at Caltech makes smooth glass rings with a Q above 100 million.' },
    { year: '2005', icon: '⚡', era: 2, sec: 8, title: 'A ring as a modulator', text: 'Cornell shows that a ring 12 micrometres across can write data onto light.' },
    { year: '2010', icon: '🧬', era: 2, sec: 7, title: 'Rings that sense', text: 'Arrays of silicon rings weigh proteins in a drop of blood serum.' }
  ];
  FIG['fig-ph4-timeline'] = function (figEl) {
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
  function ringT(l, l0, fsr, t, a) { var p = 2 * Math.PI * (l - l0) / fsr, c = Math.cos(p); return (a * a - 2 * a * t * c + t * t) / (1 - 2 * a * t * c + a * a * t * t); }

  /* Figure: ring and its resonances */
  FIG['fig-ph4-ring'] = function (figEl) { mk(figEl, function (q) {
    var R = 10, dl = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph4-r', 'Radius of the ring', 3, 50, 1, R, 'µm', function (x) { R = x; draw(); }); sld(ctr, 'ph4-l', 'Wavelength of the light', 1540, 1560, 0.1, 1550, 'nm', function (x) { dl = x - 1550; draw(); }); var out = readout(q);
    function draw() {
      var L = 2 * Math.PI * R, fsr = 1550 * 1550 / (4.2 * L * 1000), t = 0.95, a = 0.95, T = ringT(dl, 0, fsr, t, a), B = (1 - t * t) / (1 - 2 * a * t * Math.cos(2 * Math.PI * dl / fsr) + a * a * t * t), Bm = (1 - t * t) / Math.pow(1 - a * t, 2), c = C(), pn = panes(q, 2, 240, [1, 1.5]), A = newSVG(w, q, pn.H, 'A ring beside a straight guide and the light that passes'), svg = A.svg, fs = A.fs, P = pn.P[0], cx = P.x + P.w / 2, r = 40 + R * 0.5, cy = P.y + 178 - r - 13; el('circle', { cx: cx, cy: cy, r: r, fill: 'none', stroke: BLUE, 'stroke-width': 9, 'stroke-opacity': 0.15 }, svg); el('circle', { cx: cx, cy: cy, r: r, fill: 'none', stroke: RED, 'stroke-width': 9, 'stroke-opacity': Math.max(0.01, Math.pow(B / Bm, 0.6) * 0.95) }, svg); el('line', { x1: P.x + 10, y1: P.y + 178, x2: cx, y2: P.y + 178, stroke: RED, 'stroke-width': 8, 'stroke-opacity': 0.75 }, svg); el('line', { x1: cx, y1: P.y + 178, x2: P.x + P.w - 10, y2: P.y + 178, stroke: BLUE, 'stroke-width': 8, 'stroke-opacity': 0.15 }, svg); el('line', { x1: cx, y1: P.y + 178, x2: P.x + P.w - 10, y2: P.y + 178, stroke: RED, 'stroke-width': 8, 'stroke-opacity': T * 0.75 }, svg); txt(svg, P.x + 12, P.y + 202, 'in', { anchor: 'start', size: fs(10.5), fill: c.muted }); txt(svg, P.x + P.w - 12, P.y + 202, 'out ' + pct(T, 0), { anchor: 'end', size: fs(10.5), weight: 600, fill: RED });
      var o = ext(pn.P[1], { x0: 1540, x1: 1560, y0: 0, y1: 1.03, xl: 'wavelength (nm)', yl: 'light that passes' }), ax = axes(svg, c, fs, ext(o, { xt: [[1540, '1540'], [1545, '1545'], [1550, '1550'], [1555, '1555'], [1560, '1560']], yt: [[0, '0'], [0.5, '50%'], [1, '100%']] })); fplot(svg, ax, o, function (l) { return ringT(l - 1550, 0, fsr, t, a); }, { stroke: RED, 'stroke-width': 2.2 }, 1400); dot(svg, ax.X(1550 + dl), ax.Y(T), 5.5, BLUE, c.surface);
      out.innerHTML = 'A ring of ' + R + ' µm radius is ' + num(L, 0) + ' µm round. If a whole number of waves fits, each turn adds to the last and the ring <strong>resonates</strong>. ' + (T < 0.1 ? 'Now it does: the light inside is ' + num(Bm, 0) + ' times as intense as in the guide, and almost nothing passes. ' : 'At this colour ' + (B / Bm < 0.1 ? 'the turns cancel and the light passes by. ' : 'it is on the flank of a resonance. ')) + 'Resonances repeat every <strong>' + num(fsr, 1) + ' nm</strong>, the free spectral range. The smaller the ring, the further apart they are.' + NOTE + 'Group index 4.2, resonance placed at 1550 nm, 5 % of the field lost per turn (more than usual, to make the dips visible).</span>';
    }
    live(draw);
  }); };

  /* Figure: critical coupling */
  FIG['fig-ph4-crit'] = function (figEl) { mk(figEl, function (q) {
    var K = 2, A0 = 2, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph4-k', 'Light coupled per turn', 0.2, 10, 0.1, K, '%', function (x) { K = x; draw(); }); sld(ctr, 'ph4-a', 'Light lost per turn', 0.2, 10, 0.1, A0, '%', function (x) { A0 = x; draw(); }); var out = readout(q);
    function draw() {
      var t = Math.sqrt(1 - K / 100), a = Math.sqrt(1 - A0 / 100), Tm = Math.pow((a - t) / (1 - a * t), 2), fsr = 9.1, F = Math.PI * Math.sqrt(a * t) / (1 - a * t), dl = fsr / F, Q = 1550 / dl, c = C(), pn = panes(q, 2, 240, [1, 1]), A = newSVG(w, q, pn.H, 'The dip of a ring and how deep it is for different coupling'), svg = A.svg, fs = A.fs, yt = [[0, '0'], [0.5, '50%'], [1, '100%']], o = ext(pn.P[0], { x0: -0.4, x1: 0.4, y0: 0, y1: 1.03, xl: 'distance from resonance (nm)', yl: 'light that passes' }), ax = axes(svg, c, fs, ext(o, { xt: [[-0.4, '−0.4'], [-0.2, '−0.2'], [0, '0'], [0.2, '0.2'], [0.4, '0.4']], yt: yt })); fplot(svg, ax, o, function (l) { return ringT(l, 0, fsr, t, a); }, { stroke: RED, 'stroke-width': 2.6 }, 500);
      var o2 = ext(pn.P[1], { x0: 0.2, x1: 10, y0: 0, y1: 1.03, xl: 'coupled per turn (%)', yl: 'left at resonance' }), a2 = axes(svg, c, fs, ext(o2, { xt: [[0.2, '0.2'], [2, '2'], [4, '4'], [6, '6'], [8, '8'], [10, '10']], yt: yt })); vline(svg, a2, o2, A0, GREEN); fplot(svg, a2, o2, function (k) { var s = Math.sqrt(1 - k / 100); return Math.pow((a - s) / (1 - a * s), 2); }, { stroke: BLUE, 'stroke-width': 2.6 }, 300); dot(svg, a2.X(K), a2.Y(Tm), 5.5, RED, c.surface);
      out.innerHTML = 'Per turn ' + num(K, 1) + ' % of the light passes between guide and ring, and ' + num(A0, 1) + ' % is lost inside. ' + (Math.abs(K - A0) < 0.15 ? 'The two are equal: <strong>critical coupling</strong>. The light that passes by and the light that leaves the ring cancel exactly, and nothing gets through.' : K < A0 ? 'The ring is <strong>undercoupled</strong>: too little light enters to cancel the rest. ' + pct(Tm, 0) + ' passes at resonance.' : 'The ring is <strong>overcoupled</strong>: more leaves the ring than is needed to cancel. ' + pct(Tm, 0) + ' passes at resonance.') + ' The dip is ' + num(dl * 1000, 0) + ' pm wide, which means a quality factor of about <strong>' + num(Q / 1000, 0) + ',000</strong>.' + NOTE + 'Radius 10 µm. Green: where the coupling equals the loss.</span>';
    }
    live(draw);
  }); };

  /* Figure: Q and time */
  FIG['fig-ph4-q'] = function (figEl) { mk(figEl, function (q) {
    var k = 5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph4-q', 'Quality factor, as a power of ten', 3, 9, 0.1, k, '', function (x) { k = x; draw(); }); var out = readout(q);
    function draw() {
      var Q = Math.pow(10, k), f = 193.4e12, tau = Q / (2 * Math.PI * f), len = tau * 3e8 / 4, turns = len / 62.8e-6, c = C(), A = newSVG(w, q, 230, 'Width, storage time and path for a quality factor'), svg = A.svg, fs = A.fs, o = wide({ L: 60, R: A.W - 14, T: 14, B: 186, x0: 3, x1: 9, y0: -13, y1: -5, xl: 'quality factor Q', yl: 'light stays for' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: logT(3, 9, 1), yt: [[-12, '1 ps'], [-9, '1 ns'], [-6, '1 µs']] })); fplot(svg, ax, o, function (x) { return Math.log10(Math.pow(10, x) / (2 * Math.PI * f)); }, { stroke: BLUE, 'stroke-width': 2.6 }, 10); [[4.2, 'modulator', AMBER], [5.4, 'good silicon ring', GREEN], [7.5, 'silicon nitride', PURPLE], [8.6, 'record rings', TEAL]].forEach(function (m) { var X = ax.X(m[0]), Y = ax.Y(Math.log10(Math.pow(10, m[0]) / (2 * Math.PI * f))); dot(svg, X, Y, 4.5, m[2], c.surface); txt(svg, X - 8, Y - 7, m[1], { anchor: 'end', size: fs(9.5), fill: m[2] }); }); dot(svg, ax.X(k), ax.Y(Math.log10(tau)), 6.5, RED, c.surface); vline(svg, ax, o, k, c.muted);
      var tt = tau >= 1e-6 ? num(tau * 1e6, 1) + ' µs' : tau >= 1e-9 ? num(tau * 1e9, 1) + ' ns' : num(tau * 1e12, 1) + ' ps', ll = len >= 1 ? num(len, len < 10 ? 1 : 0) + ' m' : len >= 0.01 ? num(len * 100, 1) + ' cm' : num(len * 1000, 1) + ' mm', wd = f / Q;
      out.innerHTML = 'With Q = <strong>' + sci(Q, 1) + '</strong> light stays in the ring for about <strong>' + tt + '</strong>. In that time it travels ' + ll + ', or ' + (turns < 1 ? 'less than one turn' : 'about ' + Math.round(turns).toLocaleString('en-GB') + ' turns') + ' of a small ring. The resonance is ' + (wd > 1e9 ? num(wd / 1e9, 1) + ' GHz' : wd > 1e6 ? num(wd / 1e6, 0) + ' MHz' : num(wd / 1e3, 0) + ' kHz') + ' wide. ' + (k < 4.5 ? 'Light comes and goes quickly: right for fast data.' : k > 7 ? 'Superb for lasers, combs and clocks, far too slow for data.' : 'Right for narrow filters and sensors.') + NOTE + 'Light of 1.55 µm, group index 4, ring of 10 µm radius. Very high Q needs far larger rings.</span>';
    }
    live(draw);
  }); };

  /* Figure: ring as sensor */
  FIG['fig-ph4-sens'] = function (figEl) { mk(figEl, function (q) {
    var n = 2, Q = 20, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph4-n', 'Surface covered', 0, 100, 1, 30, '%', function (x) { n = x; draw(); }); n = 30; sld(ctr, 'ph4-qq', 'Quality factor, thousands', 2, 100, 1, Q, '', function (x) { Q = x; draw(); }); var out = readout(q);
    function draw() {
      var sh = 0.6 * n / 100, wd = 1550 / (Q * 1000), T = function (x) { return 1 - 0.95 / (1 + 4 * x * x / (wd * wd)); }, c = C(), pn = panes(q, 2, 230, [1, 1.5]), A = newSVG(w, q, pn.H, 'Molecules on a ring shift its resonance'), svg = A.svg, fs = A.fs, P = pn.P[0], cx = P.x + P.w / 2, cy = P.y + 96, r = 56, i; el('circle', { cx: cx, cy: cy, r: r, fill: 'none', stroke: BLUE, 'stroke-width': 10, 'stroke-opacity': 0.5 }, svg); el('line', { x1: P.x + 10, y1: cy + r + 14, x2: P.x + P.w - 10, y2: cy + r + 14, stroke: BLUE, 'stroke-width': 9, 'stroke-opacity': 0.5 }, svg); var s = warm(5); for (i = 0; i < 40; i++) { var a = (i * 0.618 % 1) * 2 * Math.PI, R = r + (i % 2 ? 11 : -11); if (Math.sin(a) > 0.75 && i % 2) R = r - 11; if (i < n * 0.4) dot(svg, cx + R * Math.cos(a), cy + R * Math.sin(a), 4, GREEN); } txt(svg, cx, P.y + 200, 'green: captured molecules', { size: fs(9.5), fill: c.muted });
      var o = ext(pn.P[1], { x0: -0.3, x1: 0.9, y0: 0, y1: 1.03, xl: 'shift of wavelength (nm)', yl: 'light that passes' }), ax = axes(svg, c, fs, ext(o, { xt: [[-0.3, '−0.3'], [0, '0'], [0.3, '0.3'], [0.6, '0.6'], [0.9, '0.9']], yt: [[0, '0'], [0.5, '50%'], [1, '100%']] })); fplot(svg, ax, o, T, { stroke: c.muted, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }, 900); fplot(svg, ax, o, function (x) { return T(x - sh); }, { stroke: RED, 'stroke-width': 2.4 }, 900);
      out.innerHTML = 'Antibodies on the ring catch one kind of molecule. Each caught molecule replaces a little water in the evanescent field and slows the light slightly. The resonance moves by <strong>' + num(sh * 1000, 0) + ' pm</strong>, ' + num(sh / wd, 1) + ' times its own width. ' + (sh === 0 ? 'Nothing is attached yet.' : sh < wd / 4 ? 'Hard to see by eye. A higher Q makes the dip sharper and the shift clearer.' : 'That is easy to read.') + ' But one degree of warming shifts it by 75 pm as well. So a second ring without antibodies runs along for comparison.' + NOTE + 'A full layer is taken as 600 pm, a typical order of magnitude.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-ph4'] = function (figEl) { quiz(figEl, [
    ['When does a ring resonate?', 'When a whole number of waves fits round it', 'When it is hot', 'When it is perfectly dark', 'Always', 'Then every turn adds to the last.'],
    ['What is seen in the straight guide at resonance?', 'A dip in the light that passes', 'A flash', 'A new colour', 'Nothing changes', 'The light goes into the ring.'],
    ['What is critical coupling?', 'Coupling per turn equals loss per turn', 'The ring touches the guide', 'The strongest possible light', 'The point where silicon melts', 'Then nothing passes at resonance.'],
    ['How does the free spectral range depend on the size of the ring?', 'Smaller rings have a larger one', 'Larger rings have a larger one', 'Not at all', 'It is random', 'It goes as one over the length of the ring.'],
    ['What does a high Q mean?', 'Light stays long and the resonance is narrow', 'The ring is large', 'The ring is cheap', 'The light is lost at once', 'Q is the resonance frequency divided by its width.'],
    ['Why are data rings made with a low Q?', 'Light must enter and leave quickly', 'To save power', 'High Q is impossible', 'For safety', 'A photon that stays 1 ns cannot carry 50 Gbit/s.'],
    ['How do rings sense molecules?', 'Attached molecules shift the resonance', 'The molecules glow', 'The ring breaks', 'By their smell', 'Through the evanescent field.'],
    ['What disturbs a ring sensor most?', 'Temperature', 'Sound', 'Magnetism', 'Moonlight', '75 pm per degree in silicon.'],
    ['What is an add-drop filter?', 'A ring between two guides that moves one colour across', 'A leaking tap', 'A lens', 'A kind of laser', 'Other colours pass by untouched.'],
    ['Who explained the whispering gallery?', 'Lord Rayleigh', 'Albert Einstein', 'James Watt', 'Ada Lovelace', 'Sound creeps along the curved wall.']
  ]); };
})();
