/* ==========================================================================
   RNLearn — Photonics on a Chip | Couplers and Interferometers, Part 3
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
  var SER_PART = 3;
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
  var ERAS = [{ name: 'Splitting light', color: '#d97706' }, { name: 'Coupled guides', color: '#7c3aed' }, { name: 'Programmable circuits', color: '#0d9488' }];
  var EVENTS = [
    { year: '1801', icon: '🌊', era: 0, sec: 1, title: 'Two beams meet', text: 'Thomas Young shows that light added to light can give darkness.' },
    { year: '1891', icon: '🪞', era: 0, sec: 5, title: 'Two separate arms', text: 'Ludwig Zehnder, and soon after him Ludwig Mach, build an interferometer in which the two beams run far apart.' },
    { year: '1954', icon: '📻', era: 1, sec: 3, title: 'Coupled waves', text: 'Stewart Miller describes how energy passes between two guides, first for microwaves.' },
    { year: '1969', icon: '🔀', era: 1, sec: 3, title: 'Now for light', text: 'Enrique Marcatili calculates the directional coupler for optical guides.' },
    { year: '1994', icon: '🧩', era: 2, sec: 8, title: 'Any circuit at all', text: 'Michael Reck and colleagues show that couplers and phase shifters can carry out every linear operation on light.' },
    { year: '1995', icon: '🖼️', era: 1, sec: 4, title: 'Pictures of pictures', text: 'Lucas Soldano and Erik Pennings explain couplers that work by self-imaging.' },
    { year: '2016', icon: '🕸️', era: 2, sec: 8, title: 'A better mesh', text: 'William Clements and colleagues find a more compact and balanced arrangement.' }
  ];
  FIG['fig-ph3-timeline'] = function (figEl) {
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
  /* Figure: directional coupler */
  FIG['fig-ph3-coup'] = function (figEl) { mk(figEl, function (q) {
    var g = 200, L = 10, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph3-g', 'Gap between the wires', 100, 500, 10, g, 'nm', function (x) { g = x; draw(); }); sld(ctr, 'ph3-l', 'Length side by side', 0, 60, 1, L, 'µm', function (x) { L = x; draw(); }); var out = readout(q);
    function LC(g) { return 17 * Math.exp((g - 200) / 100); }
    function draw() {
      var lc = LC(g), c = C(), A = newSVG(w, q, 280, 'Light passing between two neighbouring wires'), svg = A.svg, fs = A.fs, o = wide({ L: 50, R: A.W - 14, T: 130, B: 236, x0: 0, x1: 60, y0: 0, y1: 1.03, xl: 'length side by side (µm)', yl: 'share of light' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 60, 4), yt: [[0, '0'], [0.5, '50%'], [1, '100%']] })), P = function (z) { return Math.pow(Math.sin(Math.PI / 2 * z / lc), 2); }, i, sep = 10 + g / 25, e = Math.max(ax.X(L), o.L + 1), a = 60; for (i = 0; i < 80; i++) { var z = L * i / 80, x = o.L + (e - o.L) * i / 80, W = (e - o.L) / 80 + 0.6; [[-1, 1 - P(z)], [1, P(z)]].forEach(function (s) { el('rect', { x: x, y: a + s[0] * sep - 6, width: W, height: 12, fill: BLUE, 'fill-opacity': 0.16 }, svg); el('rect', { x: x, y: a + s[0] * sep - 6, width: W, height: 12, fill: RED, 'fill-opacity': s[1] * 0.9 }, svg); }); } [[-1, 1 - P(L)], [1, P(L)]].forEach(function (s) { var d = 'M' + e + ' ' + (a + s[0] * sep) + ' q 18 0 28 ' + s[0] * 12 + ' t 28 ' + s[0] * 12; el('path', { d: d, fill: 'none', stroke: BLUE, 'stroke-width': 12, 'stroke-opacity': 0.16 }, svg); el('path', { d: d, fill: 'none', stroke: RED, 'stroke-width': 12, 'stroke-opacity': Math.max(0.01, s[1] * 0.9) }, svg); txt(svg, Math.min(e + 64, A.W - 34), a + s[0] * (sep + 24) + 4, pct(s[1], 0), { anchor: 'start', size: fs(11), weight: 600, fill: RED }); }); arrow(svg, o.L - 34, a - sep, o.L - 4, a - sep, RED, 2.4, 7);
      fplot(svg, ax, o, P, { stroke: RED, 'stroke-width': 2.6 }, 300); fplot(svg, ax, o, function (z) { return 1 - P(z); }, { stroke: BLUE, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, 300); dot(svg, ax.X(L), ax.Y(P(L)), 5.5, RED, c.surface);
      out.innerHTML = 'The two wires never touch, yet light passes from one to the other through the overlap of their evanescent fields. With a gap of <strong>' + g + ' nm</strong> it has crossed completely after ' + num(lc, lc < 100 ? 0 : 0) + ' µm, and then it comes <strong>back again</strong>. After ' + L + ' µm, ' + pct(P(L), 0) + ' is in the second wire. ' + (Math.abs(P(L) - 0.5) < 0.05 ? 'This is a half-and-half splitter.' : 'Every ratio can be set by the length.') + ' A gap only ' + num(100 * Math.LN2, 0) + ' nm wider doubles the length needed.' + NOTE + 'Typical figures for silicon wires of about 450 × 220 nm at 1.55 µm. Coupling in the bends before and after is left out.</span>';
    }
    live(draw);
  }); };

  /* Figure: multimode interference */
  FIG['fig-ph3-mmi'] = function (figEl) { mk(figEl, function (q) {
    var W = 6, L = 0.75, z0 = 0, w = div('', q), act = buttons(q, ['Input in the middle', 'Input off centre'], function (i) { z0 = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'ph3-L', 'Length of the box', 0.1, 1, 0.01, L, '', function (x) { L = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), A = newSVG(w, q, 270, 'Light spreading in a wide guide and forming images of its input'), svg = A.svg, fs = A.fs, x0 = 40, x1 = A.W - 50, y0 = 16, H = 150, nx = Math.min(150, Math.floor((x1 - x0) / 3)), ny = 40, a = z0 ? W * 0.25 : W / 2, m, M = [], N = 14, s = W * 0.055, i, j, mx = 0, V = []; for (m = 1; m <= N; m++) { var b = 0; for (j = 0; j < 200; j++) { var y = (j + 0.5) / 200 * W; b += Math.exp(-Math.pow((y - a) / s, 2) / 2) * Math.sin(m * Math.PI * y / W); } M.push(b); }
      function I(u, yy) { var re = 0, im = 0; for (var m = 1; m <= N; m++) { var f = M[m - 1] * Math.sin(m * Math.PI * yy), p = Math.PI * (m * m - 1) * u; re += f * Math.cos(p); im -= f * Math.sin(p); } return re * re + im * im; }
      for (i = 0; i < nx; i++) { V.push([]); for (j = 0; j < ny; j++) { var v = I((i + 0.5) / nx * (z0 ? 1 : 0.25), (j + 0.5) / ny); V[i].push(v); } } for (j = 0; j < ny; j++) mx = Math.max(mx, V[0][j]); var gw = (x1 - x0) / nx, gh = H / ny, f = L; el('rect', { x: x0, y: y0, width: (x1 - x0) * f, height: H, fill: c.raised }, svg); for (i = 0; i < nx * f; i++) for (j = 0; j < ny; j++) { var t = Math.min(1, V[i][j] / mx * 1.5); if (t > 0.04) el('rect', { x: x0 + i * gw, y: y0 + j * gh, width: gw + 0.4, height: gh + 0.4, fill: RED, 'fill-opacity': t }, svg); } arrow(svg, 6, y0 + H * a / W, x0 - 3, y0 + H * a / W, RED, 2.4, 7); el('rect', { x: x0, y: y0, width: (x1 - x0) * f, height: H, fill: 'none', stroke: BLUE }, svg);
      var o = { L: x0, R: x1, T: 190, B: 236, x0: 0, x1: 1, y0: 0, y1: 1.05, xl: 'across the box at its far end' }, pts = [], p2 = 0; for (j = 0; j <= 200; j++) { var v2 = I(f * (z0 ? 1 : 0.25), j / 200); pts.push(v2); p2 = Math.max(p2, v2); } var ax = axes(svg, c, fs, ext(o, { xt: [], yt: [] })); polyline(svg, pts.map(function (v, j) { return [ax.X(j / 200), ax.Y(v / p2)]; }), { stroke: RED, 'stroke-width': 2.2 }); var n = 0; for (j = 2; j < 199; j++) if (pts[j] > pts[j - 1] && pts[j] >= pts[j + 1] && pts[j] > 0.45 * p2) n++;
      out.innerHTML = 'A narrow wire opens into a wide box where many modes travel, each at its own speed. They drift apart and, at certain distances, fall into step again and form <strong>images of the input</strong>. At this length, ' + num(f, 2) + ' of the full period, there ' + (n === 1 ? 'is <strong>one image</strong>.' : 'are <strong>' + n + ' bright spots</strong>.') + ' ' + (z0 ? 'Full length gives a mirror image, half the length two equal ones.' : 'Full length gives one image, half two, a third three.') + ' Place output wires there and you have a splitter that forgives small errors in manufacture.' + NOTE + 'Sum of 14 modes of an ideal box. The full period is ' + (z0 ? 'the beat length 3L<sub>π</sub>' : 'a quarter as long for an input in the middle') + '.</span>';
    }
    live(draw);
  }); };

  /* Figure: Mach-Zehnder */
  FIG['fig-ph3-mz'] = function (figEl) { mk(figEl, function (q) {
    var ph = 60, s = 50, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph3-p', 'Extra phase in the upper arm', 0, 360, 5, ph, '°', function (x) { ph = x; draw(); }); sld(ctr, 'ph3-s', 'Share split into the upper arm', 5, 95, 5, s, '%', function (x) { s = x; draw(); }); var out = readout(q);
    function draw() {
      var a = s / 100, I = function (p) { return (1 + 2 * Math.sqrt(a * (1 - a)) * Math.cos(rad(p))) / 2; }, c = C(), pn = panes(q, 2, 220, [1.3, 1]), A = newSVG(w, q, pn.H, 'An interferometer with two arms and its output against phase'), svg = A.svg, fs = A.fs, P = pn.P[0], x0 = P.x + 8, W = P.w - 16, y = P.y + 100, X = function (t) { return x0 + W * t; }; function pa(d, o) { el('path', { d: d, fill: 'none', stroke: BLUE, 'stroke-width': 9, 'stroke-opacity': 0.14 }, svg); el('path', { d: d, fill: 'none', stroke: RED, 'stroke-width': 8 * Math.sqrt(o), 'stroke-opacity': o > 0.001 ? 0.75 : 0 }, svg); } pa('M' + X(0) + ' ' + y + ' L' + X(0.18) + ' ' + y, 1); [[-1, a], [1, 1 - a]].forEach(function (z) { pa('M' + X(0.18) + ' ' + y + ' C' + X(0.27) + ' ' + y + ' ' + X(0.25) + ' ' + (y + z[0] * 46) + ' ' + X(0.34) + ' ' + (y + z[0] * 46) + ' L' + X(0.62) + ' ' + (y + z[0] * 46) + ' C' + X(0.71) + ' ' + (y + z[0] * 46) + ' ' + X(0.69) + ' ' + (y + z[0] * 8) + ' ' + X(0.77) + ' ' + (y + z[0] * 8), z[1]); }); el('rect', { x: X(0.4), y: y - 58, width: W * 0.16, height: 24, rx: 4, fill: AMBER, 'fill-opacity': 0.55, stroke: AMBER }, svg); txt(svg, X(0.48), y - 66, ph + '°', { size: fs(10.5), weight: 600, fill: AMBER }); el('rect', { x: X(0.76), y: y - 15, width: W * 0.05, height: 30, fill: c.raised, stroke: c.ink2 }, svg); [[-1, I(ph), 'A'], [1, 1 - I(ph), 'B']].forEach(function (z) { pa('M' + X(0.81) + ' ' + (y + z[0] * 8) + ' C' + X(0.87) + ' ' + (y + z[0] * 8) + ' ' + X(0.87) + ' ' + (y + z[0] * 30) + ' ' + X(0.94) + ' ' + (y + z[0] * 30), z[1]); txt(svg, X(0.92), y + z[0] * 48 + 4, z[2] + ' ' + pct(z[1], 0), { size: fs(10.5), weight: 600, fill: RED }); });
      var o = ext(pn.P[1], { x0: 0, x1: 360, y0: 0, y1: 1.03, xl: 'phase', yl: 'light at output A' }), ax = axes(svg, c, fs, ext(o, { xt: [[0, '0'], [180, '180°'], [360, '360°']], yt: [[0, '0'], [0.5, '50%'], [1, '100%']] })); fplot(svg, ax, o, I, { stroke: RED, 'stroke-width': 2.6 }, 120); dot(svg, ax.X(ph), ax.Y(I(ph)), 5.5, RED, c.surface);
      var er = (1 + 2 * Math.sqrt(a * (1 - a))) / Math.max(1e-9, 1 - 2 * Math.sqrt(a * (1 - a)));
      out.innerHTML = 'The light is split, runs along two arms and is joined again. No light is lost, but the <strong>phase</strong> between the arms decides where it comes out: now ' + pct(I(ph), 0) + ' at A and ' + pct(1 - I(ph), 0) + ' at B. Half a turn, a delay of half a wavelength, moves everything from one output to the other. ' + (s === 50 ? 'With equal arms the dark output is perfectly dark.' : 'With unequal arms the dark output never gets quite dark: bright and dark differ by ' + num(10 * Math.log10(er), 0) + ' dB at most.') + NOTE + 'The joining coupler is taken as exactly half and half.</span>';
    }
    live(draw);
  }); };

  /* Figure: arms of different length */
  FIG['fig-ph3-filt'] = function (figEl) { mk(figEl, function (q) {
    var d = 60, t = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph3-d', 'Difference between the arms', 10, 300, 5, d, 'µm', function (x) { d = x; draw(); }); sld(ctr, 'ph3-t', 'Warming of the chip', 0, 40, 1, t, '°C', function (x) { t = x; draw(); }); var out = readout(q);
    function draw() {
      var ng = 4.2, fsr = 1.55 * 1.55 / (ng * d) * 1000, sh = 0.075 * t, I = function (l) { return Math.pow(Math.cos(Math.PI * (l - 1550 - sh) / fsr), 2); }, c = C(), A = newSVG(w, q, 240, 'Light at the two outputs against wavelength'), svg = A.svg, fs = A.fs, o = wide({ L: 50, R: A.W - 14, T: 14, B: 196, x0: 1540, x1: 1560, y0: 0, y1: 1.03, xl: 'wavelength (nm)', yl: 'share of light' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: [[1540, '1540'], [1545, '1545'], [1550, '1550'], [1555, '1555'], [1560, '1560']], yt: [[0, '0'], [0.5, '50%'], [1, '100%']] })); fplot(svg, ax, o, I, { stroke: RED, 'stroke-width': 2.4 }, 700); fplot(svg, ax, o, function (l) { return 1 - I(l); }, { stroke: BLUE, 'stroke-width': 2.4 }, 700);
      out.innerHTML = 'If one arm is longer by <strong>' + d + ' µm</strong>, the phase depends on the wavelength. Neighbouring colours leave by different outputs: a comb with a period of <strong>' + num(fsr, 1) + ' nm</strong>, called the free spectral range. ' + (Math.abs(fsr - 1.6) < 0.15 ? 'This one separates channels 0.8 nm apart, a common spacing in telecommunications. ' : '') + (t ? 'Warming by ' + t + ' °C has moved the whole pattern by <strong>' + num(sh, 2) + ' nm</strong>. ' + (sh > fsr / 4 ? 'Colours now come out on the wrong side.' : '') : 'Now warm the chip and watch the pattern move.') + NOTE + 'Group index 4.2. Silicon wires shift by about 0.075 nm per degree.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-ph3'] = function (figEl) { quiz(figEl, [
    ['How does light pass between two wires that do not touch?', 'Their evanescent fields overlap', 'Through a crack', 'By heat', 'It cannot', 'The field of each reaches into the other.'],
    ['What happens if the coupler is made twice as long as needed for a full crossing?', 'The light returns to the first wire', 'It crosses twice as strongly', 'It is lost', 'It changes colour', 'The energy swings to and fro.'],
    ['How does the crossing length depend on the gap?', 'Exponentially', 'Not at all', 'It falls with the gap', 'In proportion', 'Some 70 nm more doubles it.'],
    ['What makes images appear in a multimode coupler?', 'Modes falling back into step', 'A lens inside', 'A mirror at the end', 'A camera', 'Self-imaging.'],
    ['What decides at which output a Mach–Zehnder interferometer sends the light?', 'The phase between the arms', 'The brightness', 'The time of day', 'The mass of the chip', 'Half a wavelength moves all of it.'],
    ['Where does the light go when one output is dark?', 'To the other output', 'It is destroyed', 'Back in time', 'Into heat', 'Energy is conserved.'],
    ['What does a difference in arm length do?', 'It makes the output depend on wavelength', 'It amplifies light', 'It stops light', 'Nothing', 'So the interferometer becomes a filter.'],
    ['Why must filters in silicon be controlled?', 'They shift with temperature', 'They wear out', 'They are magnetic', 'They need not be', 'About 0.075 nm per degree.'],
    ['Can two different light waves be merged into one wire without loss?', 'Not if they have the same colour and mode, whatever their phase', 'Always', 'Only at night', 'Only in silicon', 'Without a second output, half is lost on average.'],
    ['What can a mesh of interferometers do?', 'Any linear operation on several beams', 'Store light for years', 'Create energy', 'Only split light in two', 'Shown by Reck and colleagues in 1994.']
  ]); };
})();
