/* ==========================================================================
   RNLearn — Photonics on a Chip | Lasers and Detectors on a Chip, Part 7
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
  var SER_PART = 7;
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
  var ERAS = [{ name: 'Lasers', color: '#dc2626' }, { name: 'Silicon tries', color: '#2563eb' }, { name: 'Partners', color: '#0d9488' }];
  var EVENTS = [
    { year: '1962', icon: '🔴', era: 0, sec: 3, title: 'The semiconductor laser', text: 'Several American teams make lasers from gallium arsenide within weeks of each other.' },
    { year: '2005', icon: '💥', era: 1, sec: 3, title: 'A silicon laser, of a kind', text: 'Intel shows continuous laser light from silicon. But it must be driven by another laser.' },
    { year: '2006', icon: '🤝', era: 2, sec: 4, title: 'Bonded', text: 'John Bowers’ group in Santa Barbara and Intel make an electrically driven laser by bonding another semiconductor onto silicon.' },
    { year: '2010', icon: '👁️', era: 2, sec: 6, title: 'Germanium sees', text: 'Germanium detectors grown on silicon are ready for fast links.' },
    { year: '2016', icon: '🔵', era: 2, sec: 5, title: 'Grown on silicon', text: 'A British team grows long-lived quantum-dot lasers directly on silicon.' },
    { year: '2020', icon: '💡', era: 1, sec: 3, title: 'Hexagonal light', text: 'Eindhoven shows that silicon–germanium with a hexagonal crystal gives off light well.' }
  ];
  FIG['fig-ph7-timeline'] = function (figEl) {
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
  /* Figure: direct and indirect gap */
  FIG['fig-ph7-gap'] = function (figEl) { mk(figEl, function (q) {
    var s = 0, M = [['Silicon', 1.12, 0.85, 3.4, 1.12], ['Germanium', 0.66, 0.95, 0.8, 0.66], ['Indium phosphide', 1.34, 0.9, 1.34, 1.94]], w = div('', q), act = buttons(q, M.map(function (m) { return m[0]; }), function (i) { s = i; act(i); draw(); }), out = readout(q); act(0);
    function draw() {
      var m = M[s], c = C(), A = newSVG(w, q, 270, 'Energy bands of a semiconductor'), svg = A.svg, fs = A.fs, o = wide({ L: 50, R: A.W - 14, T: 12, B: 228, x0: -0.35, x1: 1.15, y0: -2, y1: 4, xl: 'momentum of the electron', yl: 'energy (eV)' }, A.W, 520), ax = axes(svg, c, fs, ext(o, { xt: [[0, '0']], yt: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4']] })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), kx = m[2], cb = function (k) { var a = m[3] + 9 * k * k, b = m[4] + 6 * (k - kx) * (k - kx), t = 0.12; return -t * Math.log(Math.exp(-a / t) + Math.exp(-b / t)); }, vb = function (k) { return -1.6 * k * k / (1 + 0.9 * k * k); }; fplot(g, ax, o, cb, { stroke: BLUE, 'stroke-width': 3 }, 200); fplot(g, ax, o, vb, { stroke: AMBER, 'stroke-width': 3 }, 200); var dir = s === 2, k0 = dir ? 0 : kx, ye = cb(k0); [-0.04, 0, 0.04].forEach(function (d) { dot(svg, ax.X(k0 + d), ax.Y(cb(k0 + d)) - 6, 4.5, BLUE, c.surface); el('circle', { cx: ax.X(d), cy: ax.Y(vb(d)) + 7, r: 4.5, fill: c.surface, stroke: AMBER, 'stroke-width': 2 }, svg); }); if (dir) { arrow(svg, ax.X(0), ax.Y(ye) + 4, ax.X(0), ax.Y(0) - 3, RED, 3, 9); txt(svg, ax.X(0) + 14, ax.Y(ye / 2) + 4, 'light', { anchor: 'start', size: fs(12), weight: 700, fill: RED }); } else { arrow(svg, ax.X(k0) - 6, ax.Y(ye) + 4, ax.X(0.05), ax.Y(0) - 2, c.muted, 2, 8); txt(svg, ax.X(0.4), ax.Y(-1.65), 'needs a kick from the crystal', { size: fs(10), fill: c.muted }); } txt(svg, o.L + 8, ax.Y(-0.9) + 4, 'filled band', { anchor: 'start', size: fs(9.5), fill: AMBER });
      out.innerHTML = '<strong>' + m[0] + '</strong> has a gap of ' + num(m[1], 2) + ' eV, light of about ' + num(1.24 / m[1], 2) + ' µm. ' + ['But the electrons collect at one place on the momentum axis and the empty states lie at another. A photon carries hardly any momentum and cannot bridge the distance. The electron must wait for a suitable vibration of the crystal and has usually lost its energy as heat long before. Barely one in a hundred thousand or so gives light in ordinary silicon.', 'It is indirect too, but only just: the valley at the centre lies a mere 0.14 eV higher. It is a poor lamp but an excellent absorber beyond that edge. That makes it a good detector.', 'Here electrons and holes meet at the same momentum: a <strong>direct gap</strong>. The electron falls straight down, within about a nanosecond, and gives off light. Its alloys with gallium, arsenic and aluminium shine at 1.3 and 1.55 µm.'][s] + NOTE + 'Bands drawn schematically with the true gap energies. See <a href="band-theory-and-semiconductors.html">Band Theory and Semiconductors</a>.</span>';
    }
    live(draw);
  }); };

  /* Figure: Vernier laser */
  FIG['fig-ph7-vern'] = function (figEl) { mk(figEl, function (q) {
    var a = 0, b = 0, F1 = 5, F2 = 5.6, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph7-a', 'Heater of ring 1', 0, 5, 0.1, a, 'nm', function (x) { a = x; draw(); }); sld(ctr, 'ph7-b', 'Heater of ring 2', 0, 5.6, 0.1, b, 'nm', function (x) { b = x; draw(); }); var out = readout(q);
    function P(l, l0, F) { var x = Math.sin(Math.PI * (l - l0) / F); return 1 / (1 + 90 * x * x); }
    function draw() {
      var c = C(), H = 270, A = newSVG(w, q, H, 'Two combs of resonances and the colour at which they agree'), svg = A.svg, fs = A.fs, L = [[P, 1549 + a, F1, BLUE, 'ring 1'], [P, 1549 + b, F2, GREEN, 'ring 2']], best = 0, bl = 0, l, o, ax; for (l = 1526; l <= 1572; l += 0.02) { var v = P(l, 1549 + a, F1) * P(l, 1549 + b, F2) * Math.exp(-Math.pow((l - 1549) / 30, 2)); if (v > best) { best = v; bl = l; } } [0, 1, 2].forEach(function (i) { o = wide({ L: 50, R: A.W - 14, T: 10 + i * 74, B: 70 + i * 74, x0: 1525, x1: 1573, y0: 0, y1: 1.05, xl: i === 2 ? 'wavelength (nm)' : '', yl: '' }, A.W); ax = axes(svg, c, fs, ext(o, { xt: i === 2 ? [[1530, '1530'], [1540, '1540'], [1550, '1550'], [1560, '1560'], [1570, '1570']] : [], yt: [] })); fplot(svg, ax, o, i < 2 ? function (x) { return P(x, L[i][1], L[i][2]); } : function (x) { return P(x, 1549 + a, F1) * P(x, 1549 + b, F2); }, { stroke: i < 2 ? L[i][3] : RED, 'stroke-width': 2 }, 1400); txt(svg, o.L - 6, (o.T + o.B) / 2 + 4, i < 2 ? L[i][4] : 'both', { anchor: 'end', size: fs(10), weight: 600, fill: i < 2 ? L[i][3] : RED }); }); el('line', { x1: ax.X(bl), y1: 10, x2: ax.X(bl), y2: o.B, stroke: c.ink2, 'stroke-dasharray': '3 3' }, svg);
      out.innerHTML = 'The laser’s mirror is made of two rings with slightly different spacing. Only where both combs agree does enough light return, now at <strong>' + num(bl, 1) + ' nm</strong>. ' + (best < 0.45 ? 'No teeth match well at the moment, and the laser would hesitate between two colours. ' : '') + 'Shift one comb by a tenth of a step and the agreement jumps to the next tooth, ' + num(F1, 0) + ' nm away, as on the vernier scale of a calliper. Two small heaters thus tune the laser over more than <strong>' + num(F1 * F2 / (F2 - F1), 0) + ' nm</strong>.' + NOTE + 'Spacings of 5.0 and 5.6 nm. The long path through the rings also makes the colour of the laser very pure.</span>';
    }
    live(draw);
  }); };

  /* Figure: detector */
  FIG['fig-ph7-det'] = function (figEl) { mk(figEl, function (q) {
    var l = 1.31, L = 10, T = { Si: [[0.8, 850], [0.9, 306], [1, 64], [1.05, 16], [1.1, 3.5], [1.15, 0.7], [1.2, 0.02], [1.7, 0.0001]], Ge: [[0.8, 50000], [1, 20000], [1.2, 11000], [1.31, 8500], [1.4, 6500], [1.5, 4700], [1.55, 2500], [1.6, 900], [1.65, 220], [1.7, 100]], In: [[0.8, 40000], [1, 20000], [1.2, 13500], [1.31, 11600], [1.4, 9500], [1.55, 7700], [1.6, 5800], [1.65, 2000], [1.7, 100]] }, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph7-l', 'Wavelength', 0.8, 1.7, 0.01, l, 'µm', function (x) { l = x; draw(); }); sld(ctr, 'ph7-L', 'Path in the detector', 1, 50, 1, L, 'µm', function (x) { L = x; draw(); }); var out = readout(q);
    function al(t, x) { for (var i = 1; i < t.length - 1 && t[i][0] < x; i++); var p = t[i - 1], r = t[i], f = (x - p[0]) / (r[0] - p[0]); return Math.exp(Math.log(p[1]) * (1 - f) + Math.log(r[1]) * f); }
    function draw() {
      var c = C(), A = newSVG(w, q, 260, 'Absorption of silicon, germanium and indium gallium arsenide against wavelength'), svg = A.svg, fs = A.fs, o = wide({ L: 56, R: A.W - 14, T: 14, B: 216, x0: 0.8, x1: 1.7, y0: -1, y1: 5, xl: 'wavelength (µm)', yl: 'absorption (per cm)' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: [[0.8, '0.8'], [1, '1.0'], [1.2, '1.2'], [1.4, '1.4'], [1.6, '1.6']], yt: logT(-1, 5, 1) })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); [['Si', BLUE], ['Ge', RED], ['In', GREEN]].forEach(function (m) { fplot(g, ax, o, function (x) { return Math.log10(al(T[m[0]], x)); }, { stroke: m[1], 'stroke-width': 2.6 }, 200); }); vline(svg, ax, o, l, c.ink2); vleg(svg, [[BLUE, 'silicon'], [RED, 'germanium'], [GREEN, 'InGaAs']], o.R - 96, ax.Y(2.6), fs, c.ink2);
      var e = function (m) { return 1 - Math.exp(-al(T[m], l) * L * 1e-4); }, g0 = e('Ge'), s0 = e('Si');
      out.innerHTML = 'At ' + num(l, 2) + ' µm a path of ' + L + ' µm absorbs <strong>' + pct(g0, 0) + '</strong> of the light in germanium and ' + (s0 < 0.001 ? 'practically nothing' : pct(s0, s0 < 0.1 ? 1 : 0)) + ' in silicon. At best that gives <strong>' + num(g0 * l / 1.24, 2) + ' amperes per watt</strong> in germanium, one electron for each photon. ' + (l > 1.2 ? 'What makes silicon a good wire for light makes it blind.' : 'Here silicon absorbs too, so it serves in cameras.') + ' A longer path catches more light, but the detector becomes larger and slower.' + NOTE + 'Approximate values at room temperature. Germanium on silicon is slightly stretched, which helps it at 1.55 µm.</span>';
    }
    live(draw);
  }); };

  /* Figure: link budget */
  FIG['fig-ph7-link'] = function (figEl) { mk(figEl, function (q) {
    var P0 = 10, m = 5, f = 1.5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph7-p', 'Power of the laser', 0, 16, 0.5, P0, 'dBm', function (x) { P0 = x; draw(); }); sld(ctr, 'ph7-m', 'Loss in the modulator', 1, 12, 0.5, m, 'dB', function (x) { m = x; draw(); }); sld(ctr, 'ph7-f', 'Loss at each door', 0.5, 5, 0.1, f, 'dB', function (x) { f = x; draw(); }); var out = readout(q);
    function draw() {
      var S = [['laser', 0], ['into chip', f], ['wires', 1], ['modulator', m], ['bits', 3], ['out', f], ['fibre', 0.5], ['into chip', f], ['splitting', 1.5]], p = P0, c = C(), A = newSVG(w, q, 280, 'Power along an optical link'), svg = A.svg, fs = A.fs, o = wide({ L: 50, R: A.W - 14, T: 14, B: 214, x0: 0, x1: 9, y0: -25, y1: 17, yl: 'power (dBm)' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: [], yt: [[-20, '−20'], [-10, '−10'], [0, '0'], [10, '10']] })), R = -9; hline(svg, ax, o, R, GREEN); txt(svg, o.R - 4, ax.Y(R) + 14, 'needed', { anchor: 'end', size: fs(9.5), fill: GREEN }); S.forEach(function (s, i) { var a = p; p -= s[1]; var top = i ? a : p, bot = p; if (i) el('rect', { x: ax.X(i + 0.12), y: ax.Y(top), width: ax.X(0.76) - ax.X(0), height: Math.max(1.5, ax.Y(Math.max(-25, bot)) - ax.Y(top)), fill: AMBER, 'fill-opacity': 0.75 }, svg); else el('rect', { x: ax.X(0.12), y: ax.Y(p), width: ax.X(0.76) - ax.X(0), height: ax.Y(-25) - ax.Y(p), fill: RED, 'fill-opacity': 0.6 }, svg); el('line', { x1: ax.X(i + 0.12), y1: ax.Y(p), x2: ax.X(Math.min(9, i + 1.88)), y2: ax.Y(p), stroke: c.muted }, svg); var t = txt(svg, ax.X(i + 0.5) + 3, o.B + 12, s[0], { anchor: 'end', size: fs(9.5), fill: c.ink2 }); t.setAttribute('transform', 'rotate(-40 ' + (ax.X(i + 0.5) + 3) + ' ' + (o.B + 12) + ')'); });
      var mg = p - R, mw = Math.pow(10, P0 / 10);
      out.innerHTML = 'The laser gives ' + num(mw, 1) + ' mW. After all losses, ' + num(P0 - p, 1) + ' dB together, <strong>' + num(Math.pow(10, p / 10) * 1000, 0) + ' µW</strong> reach the detector. It needs ' + num(Math.pow(10, R / 10) * 1000, 0) + ' µW. ' + (mg >= 3 ? 'There is a margin of <strong>' + num(mg, 1) + ' dB</strong>, enough for ageing and warm days.' : mg >= 0 ? 'The margin is only <strong>' + num(mg, 1) + ' dB</strong>. One bad joint and the link fails.' : 'That is <strong>' + num(-mg, 1) + ' dB too little</strong>. The link does not work.') + ' With an efficiency of 10 % the laser draws ' + num(mw * 10, 0) + ' mW, which at 100 Gbit/s is ' + num(mw * 10 / 100, 2) + ' pJ for each bit.' + NOTE + 'Typical figures for a short link at 100 Gbit/s. “Bits” is the average light lost by switching to dark. dBm: decibels relative to one milliwatt.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-ph7'] = function (figEl) { quiz(figEl, [
    ['Why does silicon hardly emit light?', 'Its electrons and holes have different momentum', 'It is too dark', 'It has no electrons', 'It is too cheap', 'An indirect band gap.'],
    ['What is a direct band gap?', 'Electrons and holes meet at the same momentum', 'A gap without energy', 'A hole in the crystal', 'A gap between two chips', 'Then light can be given off at once.'],
    ['Which material often supplies the light on silicon chips?', 'Alloys of indium phosphide', 'Copper', 'Glass', 'Pure carbon', 'Direct semiconductors from groups III and V.'],
    ['What was the silicon laser of 2005 driven by?', 'Another laser', 'A battery', 'Sunlight', 'Sound', 'It used the Raman effect.'],
    ['How do two rings tune a laser over a wide range?', 'Only where both combs agree can it shine', 'They heat the whole chip', 'They filter by size of photon', 'They push the light', 'The vernier effect.'],
    ['Why is germanium used for detectors?', 'It absorbs infrared light and can be grown on silicon', 'It is transparent', 'It glows', 'It is magnetic', 'Its gap is smaller than that of silicon.'],
    ['What is the largest current one watt at 1.31 µm can give without gain?', 'About 1.06 A', '100 A', '0.001 A', 'None', 'One electron for each photon.'],
    ['What is a link budget?', 'The account of power from laser to receiver', 'The price of a cable', 'The number of links', 'A tax', 'Losses in decibels are simply added.'],
    ['What does 0 dBm mean?', 'One milliwatt', 'No power', 'One watt', 'One decibel lost', 'Decibels relative to a milliwatt.'],
    ['Why is the laser often placed off the chip?', 'It dislikes heat and may fail first', 'It is too bright', 'By law', 'It is too fast', 'And it can then be replaced.']
  ]); };
})();
