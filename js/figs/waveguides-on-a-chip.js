/* ==========================================================================
   RNLearn — Photonics on a Chip | Waveguides on a Chip, Part 2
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
  var SER_PART = 2;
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
  var ERAS = [{ name: 'Guided light', color: '#d97706' }, { name: 'Theory', color: '#7c3aed' }, { name: 'Better walls', color: '#2563eb' }];
  var EVENTS = [
    { year: '1841', icon: '⛲', era: 0, sec: 1, title: 'Light in a fountain', text: 'Daniel Colladon in Geneva shows light following a curved jet of water.' },
    { year: '1966', icon: '🧵', era: 0, sec: 1, title: 'The fibre', text: 'Kao and Hockham treat a glass thread as a wave guide with a small number of modes.' },
    { year: '1969', icon: '📐', era: 1, sec: 4, title: 'Rectangular guides', text: 'Enrique Marcatili calculates the modes of guides with a rectangular cross-section.' },
    { year: '1971', icon: '↩️', era: 1, sec: 5, title: 'Loss in bends', text: 'Dietrich Marcuse works out how light leaks from a bent guide.' },
    { year: '1994', icon: '🧮', era: 1, sec: 6, title: 'Rough edges', text: 'Frank Payne and Jonathan Lacey give a simple formula for the light scattered by rough walls.' },
    { year: '2004', icon: '✨', era: 2, sec: 6, title: 'Tiny and clear', text: 'Yurii Vlasov and Sharee McNab at IBM measure low loss in single-mode silicon wires and tight bends.' },
    { year: '2021', icon: '🔇', era: 2, sec: 8, title: 'Quieter still', text: 'Silicon nitride guides reach losses of a fraction of a decibel per metre.' }
  ];
  FIG['fig-ph2-timeline'] = function (figEl) {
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
  /* Figure: modes of a slab */
  FIG['fig-ph2-mode'] = function (figEl) { mk(figEl, function (q) {
    var w0 = 0.45, a = 2.85, m = 0, w = div('', q), act = buttons(q, ['First mode', 'Second', 'Third'], function (i) { m = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'ph2-w', 'Width of the core', 0.1, 1.5, 0.05, w0, 'µm', function (x) { w0 = x; draw(); }); sld(ctr, 'ph2-n', 'Index of the core', 1.5, 3.5, 0.05, a, '', function (x) { a = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), b = 1.444, l = 1.55, N = 0; while (slab(a, b, w0, l, N, 0)) N++; var M = slab(a, b, w0, l, m, 0), A = newSVG(w, q, 250, 'Light across the guide'), svg = A.svg, fs = A.fs, o = wide({ L: 30, R: A.W - 14, T: 14, B: 206, x0: -1.5, x1: 1.5, y0: -1.1, y1: 1.1, xl: 'position across the guide (µm)', yl: 'field' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: [[-1.5, '−1.5'], [-1, '−1'], [-0.5, '−0.5'], [0, '0'], [0.5, '0.5'], [1, '1'], [1.5, '1.5']], yt: [] })); el('rect', { x: ax.X(-w0 / 2), y: o.T, width: ax.X(w0 / 2) - ax.X(-w0 / 2), height: o.B - o.T, fill: BLUE, 'fill-opacity': 0.12 }, svg); hline(svg, ax, o, 0, c.muted);
      if (M) { var mx = 0, i, x; for (i = -300; i <= 300; i++) mx = Math.max(mx, Math.abs(field(M, i / 200))); fplot(svg, ax, o, function (x) { return field(M, x) / mx; }, { stroke: RED, 'stroke-width': 2.8 }, 300); } else txt(svg, (o.L + o.R) / 2, ax.Y(0) - 12, 'not guided', { size: fs(14), weight: 700, fill: RED });
      var S = 0, I = 0; if (M) for (i = -4000; i <= 4000; i++) { x = i / 1000; var f = Math.pow(field(M, x), 2); S += f; if (Math.abs(x) <= w0 / 2) I += f; }
      out.innerHTML = (M ? 'The field of this mode has ' + (m === 0 ? 'one hump' : m + 1 + ' humps') + '. <strong>' + pct(I / S, 0) + '</strong> of its intensity is in the core, the rest reaches ' + num(1 / M.G, 2) + ' µm into the glass as an <strong>evanescent field</strong>. It travels with an effective index of <strong>' + num(M.n, 2) + '</strong>, between those of core and glass. ' : 'This mode does not exist here. The guide is too narrow or its index too low. ') + (N === 1 ? 'Only one mode fits: a <strong>single-mode</strong> guide.' : N + ' modes fit into this guide.') + NOTE + 'Exact solution for a flat layer in glass, light of 1.55 µm. The first mode is guided however thin the layer.</span>';
    }
    live(draw);
  }); };

  /* Figure: effective index of a silicon wire (table from a semi-vectorial finite-difference solver, widths 0.24 to 1 µm, wavelengths 1.25 to 1.7 µm) */
  var WG_T = [[[2.1214, 2.3279, 2.4760, 2.5825, 2.6610, 2.7201, 2.7658, 2.8017, 2.8305, 2.8539, 2.8732, 2.8893, 2.9028, 2.9143, 2.9242, 2.9327, 2.9402, 2.9467, 2.9524, 2.9574], [1.8863, 2.0985, 2.2656, 2.3914, 2.4861, 2.5585, 2.6148, 2.6594, 2.6952, 2.7245, 2.7486, 2.7688, 2.7858, 2.8003, 2.8128, 2.8236, 2.8329, 2.8412, 2.8484, 2.8548], [1.7040, 1.8922, 2.0627, 2.2010, 2.3093, 2.3940, 2.4608, 2.5141, 2.5573, 2.5927, 2.6220, 2.6466, 2.6674, 2.6851, 2.7004, 2.7136, 2.7251, 2.7352, 2.7442, 2.7521], [1.5799, 1.7256, 1.8806, 2.0202, 2.1364, 2.2306, 2.3066, 2.3682, 2.4185, 2.4600, 2.4946, 2.5237, 2.5485, 2.5696, 2.5878, 2.6037, 2.6175, 2.6297, 2.6404, 2.6499]], [[1.3663, 1.3702, 1.3801, 1.4179, 1.5473, 1.7391, 1.9245, 2.0818, 2.2105, 2.3155, 2.4016, 2.4728, 2.5324, 2.5827, 2.6255, 2.6623, 2.6941, 2.7218, 2.7460, 2.7674], [1.3414, 1.3442, 1.3491, 1.3594, 1.3862, 1.4634, 1.6037, 1.7627, 1.9099, 2.0369, 2.1438, 2.2337, 2.3094, 2.3735, 2.4283, 2.4754, 2.5162, 2.5517, 2.5828, 2.6103], [1.3137, 1.3161, 1.3198, 1.3257, 1.3363, 1.3580, 1.4071, 1.5014, 1.6272, 1.7572, 1.8770, 1.9823, 2.0733, 2.1516, 2.2190, 2.2773, 2.3279, 2.3721, 2.4109, 2.4452], [1.2828, 1.2851, 1.2883, 1.2928, 1.2996, 1.3106, 1.3298, 1.3652, 1.4282, 1.5203, 1.6274, 1.7346, 1.8341, 1.9232, 2.0018, 2.0709, 2.1315, 2.1847, 2.2317, 2.2733]], [[1.3625, 1.3660, 1.3682, 1.3698, 1.3715, 1.3736, 1.3770, 1.3834, 1.3984, 1.4430, 1.5499, 1.6928, 1.8334, 1.9588, 2.0675, 2.1610, 2.2415, 2.3113, 2.3720, 2.4251], [1.3280, 1.3349, 1.3389, 1.3415, 1.3435, 1.3453, 1.3474, 1.3502, 1.3544, 1.3619, 1.3769, 1.4109, 1.4836, 1.5921, 1.7104, 1.8225, 1.9236, 2.0130, 2.0917, 2.1609], [1.2821, 1.2946, 1.3021, 1.3068, 1.3099, 1.3123, 1.3144, 1.3166, 1.3192, 1.3227, 1.3279, 1.3363, 1.3509, 1.3781, 1.4285, 1.5068, 1.6015, 1.6985, 1.7903, 1.8742], [1.2224, 1.2421, 1.2550, 1.2633, 1.2688, 1.2727, 1.2756, 1.2780, 1.2804, 1.2830, 1.2862, 1.2905, 1.2966, 1.3058, 1.3201, 1.3432, 1.3807, 1.4368, 1.5090, 1.5890]]];
  function wgN(W, l, m) { var u = (W - 0.24) / 0.04, i = Math.max(1, Math.min(17, Math.floor(u))), f = u - i, s = 0, v = (l - 1.25) / 0.15; for (var a = 0; a < 4; a++) { var L = 1; for (var b = 0; b < 4; b++) if (b !== a) L *= (v - b) / (a - b); var T = WG_T[m][a], p = [T[i - 1], T[i], T[i + 1], T[i + 2]]; s += L * (-f * (f - 1) * (f - 2) / 6 * p[0] + (f + 1) * (f - 1) * (f - 2) / 2 * p[1] - (f + 1) * f * (f - 2) / 2 * p[2] + (f + 1) * f * (f - 1) / 6 * p[3]); } return s > nOx(l) + 0.002 ? s : null; }
  FIG['fig-ph2-wire'] = function (figEl) { mk(figEl, function (q) {
    var W = 0.45, l = 1.55, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph2-W', 'Width of the wire', 0.25, 1, 0.01, W, 'µm', function (x) { W = x; draw(); }); sld(ctr, 'ph2-l', 'Wavelength', 1.26, 1.65, 0.01, l, 'µm', function (x) { l = x; draw(); }); var out = readout(q);
    function N(W, l, m) { return wgN(W, l, m); }
    function draw() {
      var c = C(), A = newSVG(w, q, 260, 'Effective index against the width of a silicon wire'), svg = A.svg, fs = A.fs, o = wide({ L: 50, R: A.W - 14, T: 14, B: 216, x0: 0.25, x1: 1, y0: 1.4, y1: 3, xl: 'width of the wire (µm)', yl: 'effective index' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: [[0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']], yt: [[1.5, '1.5'], [2, '2'], [2.5, '2.5'], [3, '3']] })), cut = null; [BLUE, AMBER, RED].forEach(function (col, m) { var p = []; for (var x = 0.25; x <= 1.0001; x += 0.0075) { var n = N(x, l, m); if (n) { p.push([ax.X(x), ax.Y(n)]); if (m === 1 && !cut) cut = x; } } if (p.length > 1) polyline(svg, p, { stroke: col, 'stroke-width': 2.4 }); var y = N(W, l, m); if (y) dot(svg, ax.X(W), ax.Y(y), 5, col, c.surface); }); vline(svg, ax, o, W, c.muted); vleg(svg, [[BLUE, 'first mode'], [AMBER, 'second'], [RED, 'third']], o.L + 12, o.T + 12, fs, c.ink2);
      var n = N(W, l, 0), h = 0.02, ng = n - l * (N(W, l + h, 0) - N(W, l - h, 0)) / (2 * h), dn = (N(W + 0.005, l, 0) - N(W - 0.005, l, 0)) / 10;
      out.innerHTML = 'A silicon wire ' + Math.round(W * 1000) + ' nm wide and 220 nm high has an effective index of about <strong>' + num(n, 2) + '</strong>. The wave inside is ' + num(l / n * 1000, 0) + ' nm long. ' + (N(W, l, 1) ? 'A second mode is guided too. ' : 'Only one mode is guided. ') + 'The second appears at about ' + num(cut * 1000, 0) + ' nm. A pulse travels with the <strong>group index</strong>, about ' + num(ng, 1) + ', so at ' + num(100 / ng, 0) + ' % of the speed of light in vacuum. One nanometre more width changes the index by ' + num(dn * 1000, 1) + ' thousandths. That sounds like little, but Part 8 will show how much it matters.' + NOTE + 'Numerical solution for silicon in glass, field in the plane of the chip. Simplified in one respect; full calculations give values one or two per cent lower.</span>';
    }
    live(draw);
  }); };

  /* Figure: bends */
  FIG['fig-ph2-bend'] = function (figEl) { mk(figEl, function (q) {
    var R = 0.7, s = 2, M = [['Weak (fibre-like)', 1.4504, 1.4447, 6], ['Silicon nitride', 1.8, 1.444, 0.8], ['Silicon', 2.85, 1.444, 0.4]], w = div('', q), act = buttons(q, M.map(function (m) { return m[0]; }), function (i) { s = i; act(i); draw(); }), ctr = div('fig-controls', q); act(2); sld(ctr, 'ph2-R', 'Radius of the bend, as log₁₀ of µm', 0, 5, 0.1, R, '', function (x) { R = x; draw(); }); var out = readout(q);
    function T(m, r) { var S = slab(m[1], m[2], m[3], 1.55, 0, 0), k = 2 * Math.PI / 1.55, b = S.n * k, V = k * k * (m[1] * m[1] - m[2] * m[2]), al = Math.pow(S.G * S.K, 2) / (b * V * (1 + S.G * m[3] / 2)) * Math.exp(S.G * m[3] - 2 / 3 * Math.pow(S.G, 3) / (b * b) * r); return Math.exp(-Math.min(500, al * r * Math.PI / 2)); }
    function T2(m, r) { var S = slab(m[1], m[2], m[3], 1.55, 0, 0), b = S.n * 2 * Math.PI / 1.55; return T(m, Math.max(r, 1.5 * b * b / Math.pow(S.G, 3))); }
    function draw() {
      var c = C(), pn = panes(q, 2, 240, [1, 1.3]), A = newSVG(w, q, pn.H, 'Light in a bend and the share that gets round'), svg = A.svg, fs = A.fs, P = pn.P[0], r = Math.pow(10, R), t = T2(M[s], r), x0 = P.x + P.w / 2 - 75, y0 = P.y + 185, i; for (i = 0; i < 24; i++) { var u = i / 24 * Math.PI / 2, v = (i + 1) / 24 * Math.PI / 2, a = Math.pow(t, i / 24), cx = x0 + 150, cy = y0, q0 = [cx - 120 * Math.cos(u), cy - 120 * Math.sin(u)], q1 = [cx - 120 * Math.cos(v), cy - 120 * Math.sin(v)]; el('line', { x1: q0[0], y1: q0[1], x2: q1[0], y2: q1[1], stroke: c.border, 'stroke-width': 13 }, svg); el('line', { x1: q0[0], y1: q0[1], x2: q1[0], y2: q1[1], stroke: RED, 'stroke-width': 9, 'stroke-opacity': Math.max(0.02, a) }, svg); if (i % 4 === 2 && a - a * Math.pow(t, 0.25) > 0.004) { var L = 14 + 40 * Math.min(1, 6 * (a - a * Math.pow(t, 0.25))), nx = -Math.cos(u) * 0.8 + Math.sin(u) * 0.6, ny = -Math.sin(u) * 0.8 - Math.cos(u) * 0.6; arrow(svg, q0[0] - Math.cos(u) * 9, q0[1] - Math.sin(u) * 9, q0[0] - Math.cos(u) * 9 + nx * L, q0[1] - Math.sin(u) * 9 + ny * L, AMBER, 1.8, 6); } } txt(svg, x0 + 95, y0 - 20, 'radius ' + (r < 1000 ? num(r, r < 10 ? 1 : 0) + ' µm' : r < 1e4 ? num(r / 1000, 1) + ' mm' : num(r / 1e4, 1) + ' cm'), { size: fs(10.5), fill: c.ink2 });
      var o = ext(pn.P[1], { x0: 0, x1: 5, y0: 0, y1: 1.03, xl: 'radius (µm)', yl: 'light that gets round' }), ax = axes(svg, c, fs, ext(o, { xt: logT(0, 5, 1), yt: [[0, '0'], [0.5, '50%'], [1, '100%']] })); M.forEach(function (m, i) { fplot(svg, ax, o, function (x) { return T2(m, Math.pow(10, x)); }, { stroke: i === s ? RED : c.faint, 'stroke-width': i === s ? 2.8 : 1.5 }, 200); }); dot(svg, ax.X(R), ax.Y(t), 5.5, RED, c.surface);
      out.innerHTML = 'After a quarter turn <strong>' + (t > 0.995 ? 'practically all' : pct(t, t < 0.01 ? 2 : 0)) + '</strong> of the light is left. On the outside of a bend the wave would have to run faster than light can travel in glass, and there it breaks away. The effect sets in suddenly: ' + (t > 0.98 ? 'a little tighter and the light is gone.' : t < 0.02 ? 'a few times wider and nothing is lost.' : 'we are right at the edge.') + ' The stronger the contrast, the tighter the bend may be.' + NOTE + 'Model for a flat guide after Marcuse; prefactor approximate. In real silicon wires a radius of 5 µm costs about a hundredth of a decibel per turn.</span>';
    }
    live(draw);
  }); };

  /* Figure: roughness */
  FIG['fig-ph2-rough'] = function (figEl) { mk(figEl, function (q) {
    var s = 2, W = 0.45, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph2-s', 'Roughness of the walls', 0.2, 5, 0.1, s, 'nm', function (x) { s = x; draw(); }); sld(ctr, 'ph2-w2', 'Width of the wire', 0.35, 2, 0.05, W, 'µm', function (x) { W = x; draw(); }); var out = readout(q);
    function E(x) { var M = slab(slab(3.476, 1.444, 0.22, 1.55, 0, 0).n, 1.444, x, 1.55, 0, 0), e = Math.pow(field(M, x / 2), 2), I = x / 2 + Math.sin(M.K * x) / (2 * M.K) + e / M.G; return e / I / M.n; } var E0 = E(0.45); function al(x, s) { return 2 * Math.pow(s / 2, 2) * E(x) / E0; }
    function draw() {
      var c = C(), pn = panes(q, 2, 240, [1, 1.3]), A = newSVG(w, q, pn.H, 'A wire with rough walls and its loss against width'), svg = A.svg, fs = A.fs, P = pn.P[0], r = warm(4), cy = P.y + 105, H = Math.min(75, 60 * W), i, T = [], B = [], u = 0, v = 0; for (i = 0; i <= 80; i++) { u = 0.8 * u + 0.6 * gauss(r); v = 0.8 * v + 0.6 * gauss(r); var x = P.x + 12 + (P.w - 24) * i / 80; T.push([x, cy - H - u * s * 1.6]); B.push([x, cy + H + v * s * 1.6]); } el('polygon', { points: T.concat(B.reverse()).map(function (p) { return p.join(','); }).join(' '), fill: BLUE, 'fill-opacity': 0.3, stroke: BLUE }, svg); var n = Math.min(14, Math.round(al(W, s) * 3)); for (i = 0; i < n; i++) { var X = P.x + 24 + (P.w - 48) * (i + 0.5) / n, up = i % 2 ? 1 : -1; arrow(svg, X, cy + up * (H + 4), X + 8, cy + up * (H + 24), AMBER, 1.6, 5); } arrow(svg, P.x + 24, cy, P.x + P.w - 24, cy, RED, 4, 10); txt(svg, P.x + P.w / 2, P.y + 226, 'seen from above, roughness enlarged', { size: fs(9.5), fill: c.muted });
      var o = ext(pn.P[1], { x0: 0.35, x1: 2, y0: -3, y1: 2, xl: 'width of the wire (µm)', yl: 'loss (dB per cm)' }), ax = axes(svg, c, fs, ext(o, { xt: [[0.5, '0.5'], [1, '1'], [1.5, '1.5'], [2, '2']], yt: [[-3, '0.001'], [-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100']] })), y = al(W, s); fplot(clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), ax, o, function (x) { return Math.log10(al(x, s)); }, { stroke: RED, 'stroke-width': 2.6 }, 120); dot(svg, ax.X(W), ax.Y(Math.max(-3, Math.log10(y))), 5.5, RED, c.surface);
      out.innerHTML = 'Etched walls are never quite straight. Ripples of only <strong>' + num(s, 1) + ' nm</strong>, about ' + Math.round(s / 0.235) + ' atoms, scatter light out of the wire: here <strong>' + num(y, y < 0.1 ? 3 : 1) + ' dB per centimetre</strong>. Half the light is gone after ' + (3.01 / y > 100 ? num(3.01 / y / 100, 1) + ' m' : num(3.01 / y, 1) + ' cm') + '. Halve the roughness and the loss falls fourfold. A wider wire keeps the light away from its walls, but may carry several modes.' + NOTE + 'Scaled to 2 dB/cm for a wire of 450 nm with 2 nm of roughness, a typical value. The dependence follows Payne and Lacey, with the scattering length held fixed. Real wide wires reach other limits first.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-ph2'] = function (figEl) { quiz(figEl, [
    ['What keeps light in a waveguide?', 'A higher refractive index than outside', 'Metal walls', 'A vacuum', 'Electric current', 'Total internal reflection, seen as a wave.'],
    ['What is a mode?', 'A pattern of light that travels without changing shape', 'A kind of laser', 'A colour', 'A defect', 'Only certain patterns fit.'],
    ['What is an evanescent field?', 'The part of the wave that reaches outside the core', 'Light that is lost', 'A static charge', 'A reflection', 'It dies away within a fraction of a micrometre.'],
    ['Where does the effective index lie?', 'Between the index of the core and that outside', 'Above that of the core', 'At exactly 1', 'Below that of vacuum', 'It measures how well the light is confined.'],
    ['Why do designers like single-mode guides?', 'All light travels in the same way', 'They are wider', 'They are brighter', 'They need no light', 'Interference needs a well-defined phase.'],
    ['How large is a typical silicon wire?', '450 × 220 nanometres', '450 × 220 micrometres', '9 micrometres across', '1 millimetre', 'Hundreds would fit across a hair.'],
    ['What happens in too tight a bend?', 'Light leaks out on the outer side', 'The light stops', 'The colour changes', 'The silicon breaks', 'The loss sets in almost suddenly.'],
    ['What causes most of the loss in silicon wires?', 'Scattering at rough side walls', 'Absorption in silicon', 'Gravity', 'Heat', 'Nanometres of roughness are enough.'],
    ['How does scattering loss depend on roughness?', 'With its square', 'Not at all', 'It falls', 'With its tenth power', 'Half the roughness, a quarter of the loss.'],
    ['Which material is chosen for the very lowest losses?', 'Silicon nitride', 'Copper', 'Germanium', 'Gold', 'Its lower contrast makes it less sensitive to rough walls.']
  ]); };
})();
