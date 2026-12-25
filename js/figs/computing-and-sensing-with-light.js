/* ==========================================================================
   RNLearn — Photonics on a Chip | Computing and Sensing with Light, Part 10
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
  var SER_PART = 10;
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
  var ERAS = [{ name: 'Computing', color: '#7c3aed' }, { name: 'Looking', color: '#2563eb' }, { name: 'Scaling up', color: '#0d9488' }];
  var EVENTS = [
    { year: '1960s', icon: '🔭', era: 0, sec: 1, title: 'Lenses that calculate', text: 'Holographic filters recognise patterns in images at the speed of light.' },
    { year: '2013', icon: '📡', era: 1, sec: 6, title: 'Thousands of aerials', text: 'Jie Sun, Michael Watts and colleagues at MIT put 4,096 tiny aerials for light on one chip.' },
    { year: '2013', icon: '🕸️', era: 0, sec: 3, title: 'A circuit that sets itself', text: 'David Miller shows how a mesh of interferometers can adjust itself.' },
    { year: '2017', icon: '🧠', era: 0, sec: 3, title: 'A small optical network', text: 'A team at MIT recognises vowels with 56 interferometers on a chip.' },
    { year: '2021', icon: '🚗', era: 1, sec: 7, title: 'A camera for distance', text: 'Christopher Rogers and colleagues build a coherent sensor with 512 pixels that measures distance and speed.' },
    { year: '2025', icon: '🏁', era: 2, sec: 5, title: 'Two processors in Nature', text: 'Two companies report photonic computers that work with complete electronic systems.' }
  ];
  FIG['fig-ph10-timeline'] = function (figEl) {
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
  /* Figure: mesh */
  FIG['fig-ph10-mesh'] = function (figEl) { mk(figEl, function (q) {
    var N = 8, inp = 1, er = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph10-i', 'Light enters at', 1, 8, 1, inp, '', function (x) { inp = x; draw(); }); sld(ctr, 'ph10-e', 'Error in every phase and splitter', 0, 20, 0.5, er, '°', function (x) { er = x; draw(); }); var out = readout(q);
    function run(e) {
      var r = warm(8), g = warm(77), a = [], S = [], i, k; for (i = 0; i < N; i++) a.push(i === inp - 1 ? [1, 0] : [0, 0]); S.push(a.map(cabs2)); for (k = 0; k < N; k++) { for (i = k % 2; i < N - 1; i += 2) { var th = Math.asin(Math.sqrt(0.1 + 0.8 * r())) + rad(e) * gauss(g), ph = 2 * Math.PI * r() + rad(e) * gauss(g), c = Math.cos(th), s = Math.sin(th), A = cmul(a[i], [Math.cos(ph), Math.sin(ph)]), B = a[i + 1]; a[i] = [c * A[0] - s * B[1], c * A[1] + s * B[0]]; a[i + 1] = [-s * A[1] + c * B[0], s * A[0] + c * B[1]]; } S.push(a.map(cabs2)); } return { S: S, a: a };
    }
    function draw() {
      var T = run(0), R = run(er), c = C(), A = newSVG(w, q, 280, 'Light passing through a mesh of interferometers'), svg = A.svg, fs = A.fs, x0 = 34, x1 = A.W - 110, dx = (x1 - x0) / N, y0 = 24, dy = 31, i, k, Y = function (i) { return y0 + i * dy; }; for (k = 0; k < N; k++) { for (i = 0; i < N; i++) { var xa = x0 + k * dx, p = R.S[k][i]; el('line', { x1: xa, y1: Y(i), x2: xa + dx, y2: Y(i), stroke: BLUE, 'stroke-width': 5, 'stroke-opacity': 0.12 }, svg); if (p > 0.002) el('line', { x1: xa, y1: Y(i), x2: xa + dx * 0.5, y2: Y(i), stroke: RED, 'stroke-width': 5, 'stroke-opacity': Math.min(1, 0.12 + p) }, svg); p = R.S[k + 1][i]; if (p > 0.002) el('line', { x1: xa + dx * 0.5, y1: Y(i), x2: xa + dx, y2: Y(i), stroke: RED, 'stroke-width': 5, 'stroke-opacity': Math.min(1, 0.12 + p) }, svg); } for (i = k % 2; i < N - 1; i += 2) el('rect', { x: x0 + (k + 0.5) * dx - 6, y: Y(i) - 5, width: 12, height: dy + 10, rx: 3, fill: c.surface, stroke: c.ink2 }, svg); } arrow(svg, 8, Y(inp - 1), x0 - 2, Y(inp - 1), RED, 2.6, 7); for (i = 0; i < N; i++) { var W = 96; el('rect', { x: x1 + 6, y: Y(i) - 9, width: Math.max(1, T.S[N][i] * W * 1.6), height: 8, fill: c.muted, 'fill-opacity': 0.5 }, svg); el('rect', { x: x1 + 6, y: Y(i) + 1, width: Math.max(1, R.S[N][i] * W * 1.6), height: 8, fill: RED, 'fill-opacity': 0.75 }, svg); } txt(svg, x1 + 6, 274, 'grey: wanted, red: real', { anchor: 'middle', size: fs(9.5), fill: c.muted });
      var d = 0; for (i = 0; i < N; i++) d += Math.pow(R.a[i][0] - T.a[i][0], 2) + Math.pow(R.a[i][1] - T.a[i][1], 2); d = Math.sqrt(d);
      out.innerHTML = 'Each box is an interferometer with two settings. The ' + N * (N - 1) / 2 + ' boxes together turn 8 input fields into 8 output fields, each output being a sum of all inputs with chosen weights: a <strong>multiplication by a matrix</strong>, done while the light passes through. ' + (er === 0 ? 'Without errors the result is exact.' : 'With errors of about ' + num(er, 1) + '° in each setting the output fields are off by <strong>' + pct(d, 0) + '</strong>. ' + (d > 0.3 ? 'For most calculations that is useless.' : 'A neural network may put up with that, bookkeeping would not.')) + NOTE + 'A fixed set of random weights. Arrangement of Clements and colleagues, without loss.</span>';
    }
    live(draw);
  }); };

  /* Figure: energy of analogue multiplication */
  FIG['fig-ph10-en'] = function (figEl) { mk(figEl, function (q) {
    var n = 6, b = 8, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph10-n', 'Size of the matrix, as a power of two', 2, 11, 1, n, '', function (x) { n = x; draw(); }); sld(ctr, 'ph10-b', 'Precision', 3, 12, 1, b, 'bits', function (x) { b = x; draw(); }); var out = readout(q);
    function conv(b) { return 0.3 * Math.pow(2, b - 6) + 0.15 * Math.pow(4, b - 9); } function L(N, b) { return 50 * Math.pow(4, b) * 1.3e-19 / 0.05 * 1e12 / N; }
    function E(N, b) { return 2 * conv(b) / N + L(N, b) + 0.01; }
    function draw() {
      var N = Math.pow(2, n), dg = 0.25 * Math.pow(b / 8, 1.6), e = E(N, b), c = C(), A = newSVG(w, q, 250, 'Energy per multiplication against the size of the matrix'), svg = A.svg, fs = A.fs, o = wide({ L: 60, R: A.W - 14, T: 14, B: 206, x0: 2, x1: 11, y0: -2.2, y1: 2, xl: 'rows and columns of the matrix', yl: 'energy (pJ)' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: [[2, '4'], [4, '16'], [6, '64'], [8, '256'], [10, '1024']], yt: logT(-2, 2, 1) })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); hline(svg, ax, o, Math.log10(dg), AMBER); fplot(g, ax, o, function (x) { return Math.log10(E(Math.pow(2, x), b)); }, { stroke: PURPLE, 'stroke-width': 2.8 }, 100); if (Math.log10(e) < 2) dot(svg, ax.X(n), ax.Y(Math.log10(e)), 5.5, RED, c.surface); vleg(svg, [[PURPLE, 'optical, with converters'], [AMBER, 'digital chip']], o.R - 150, o.T + 12, fs, c.ink2);
      out.innerHTML = 'For a matrix of ' + N + ' × ' + N + ' at ' + b + ' bits this model gives <strong>' + num(e, e < 0.1 ? 3 : 2) + ' pJ</strong> per multiplication with light and ' + num(dg, 2) + ' pJ with digital electronics. ' + (e < dg * 0.8 ? 'Light wins, because many multiplications share each conversion.' : e < dg * 1.25 ? 'It is a draw.' : 'Digital wins. The light itself multiplies almost for nothing, but numbers must be converted to light and back.') + ' Each extra bit of precision costs two to four times as much in converters and light.' + NOTE + 'A rough model with round figures, to show the trends. It leaves out memory, which often uses more than the arithmetic in both cases.</span>';
    }
    live(draw);
  }); };

  /* Figure: phased array */
  FIG['fig-ph10-opa'] = function (figEl) { mk(figEl, function (q) {
    var N = 16, d = 1.5, ph = 40, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph10-N', 'Aerials', 2, 64, 1, N, '', function (x) { N = x; draw(); }); sld(ctr, 'ph10-d', 'Distance between them', 0.6, 4, 0.05, d, 'µm', function (x) { d = x; draw(); }); sld(ctr, 'ph10-p', 'Phase step', -180, 180, 5, ph, '°', function (x) { ph = x; draw(); }); var out = readout(q);
    function draw() {
      var l = 1.55, I = function (t) { var x = Math.PI * d * Math.sin(rad(t)) / l - rad(ph) / 2, s = Math.sin(x), v = Math.abs(s) < 1e-7 ? 1 : Math.pow(Math.sin(N * x) / (N * s), 2); return v * Math.pow(Math.cos(rad(t)), 2); }, c = C(), A = newSVG(w, q, 280, 'Beam of a row of aerials for light'), svg = A.svg, fs = A.fs, cx = A.W / 2, cy = 240, R = Math.min(205, A.W / 2 - 24), t, p = [], m, L = [], s; [30, 60].forEach(function (a) { [-1, 1].forEach(function (z) { el('line', { x1: cx, y1: cy, x2: cx + z * R * Math.sin(rad(a)), y2: cy - R * Math.cos(rad(a)), stroke: c.border }, svg); txt(svg, cx + z * (R + 12) * Math.sin(rad(a)), cy - (R + 12) * Math.cos(rad(a)) + 4, a + '°', { size: fs(9.5), fill: c.muted }); }); }); el('path', { d: 'M' + (cx - R) + ' ' + cy + ' A' + R + ' ' + R + ' 0 0 1 ' + (cx + R) + ' ' + cy, fill: 'none', stroke: c.border }, svg); el('line', { x1: cx, y1: cy, x2: cx, y2: cy - R, stroke: c.border }, svg); for (t = -90; t <= 90; t += 0.2) { var r = R * Math.sqrt(I(t)); p.push([cx + r * Math.sin(rad(t)), cy - r * Math.cos(rad(t))]); } el('polygon', { points: p.map(function (a) { return a[0].toFixed(1) + ',' + a[1].toFixed(1); }).join(' '), fill: RED, 'fill-opacity': 0.3, stroke: RED, 'stroke-width': 1.6 }, svg); var sp = Math.min(6, 150 / N); for (m = 0; m < N; m++) dot(svg, cx + (m - (N - 1) / 2) * sp, cy + 10, Math.min(2.4, sp / 2), BLUE); for (m = -6; m <= 6; m++) { s = (ph / 360 + m) * l / d; if (Math.abs(s) < 0.985) L.push(deg(Math.asin(s))); }
      var s0 = ph / 360 * l / d, th = Math.abs(s0) < 1 ? deg(Math.asin(s0)) : 90, wd = deg(0.886 * l / (N * d * Math.max(0.2, Math.cos(rad(th)))));
      out.innerHTML = N + ' tiny aerials send out the same light, each ' + ph + '° later than the last. The waves add up at <strong>' + num(th, 0) + '°</strong>, in a beam ' + num(wd, 1) + '° wide. Nothing moves, only phases change. ' + (L.length > 1 ? 'But ' + (L.length - 1) + ' unwanted beam' + (L.length > 2 ? 's appear' : ' appears') + ' as well, because the aerials are more than half a wavelength (0.78 µm) apart. ' : 'There is only one beam. ') + 'More aerials make it narrower. For a beam of a tenth of a degree one needs more than 500, placed 1.5 µm apart.' + NOTE + 'Light of 1.55 µm. The radius shows the strength of the field. Heaters or modulators set the phases.</span>';
    }
    live(draw);
  }); };

  /* Figure: FMCW lidar */
  FIG['fig-ph10-lid'] = function (figEl) { mk(figEl, function (q) {
    var D = 60, v = 10, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph10-D', 'Distance', 1, 150, 1, D, 'm', function (x) { D = x; draw(); }); sld(ctr, 'ph10-v', 'Speed towards us', -30, 30, 1, v, 'm/s', function (x) { v = x; draw(); }); var out = readout(q);
    function draw() {
      var B = 1, Tm = 10, tau = 2 * D / 299.79, fr = B * 1000 / Tm * tau, fd = 2 * v / 1.55, up = fr - fd, dn = fr + fd, c = C(), A = newSVG(w, q, 280, 'Frequency of the light sent and received, and the beat between them'), svg = A.svg, fs = A.fs, o = wide({ L: 60, R: A.W - 14, T: 12, B: 120, x0: 0, x1: 20, y0: -0.15, y1: 1.2, xl: '', yl: 'frequency' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: [], yt: [[0, '0'], [1, '+1 GHz']] })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), tri = function (t) { t = ((t % 20) + 20) % 20; return t < 10 ? t / 10 : 2 - t / 10; }; fplot(g, ax, o, tri, { stroke: BLUE, 'stroke-width': 2.6 }, 200); fplot(g, ax, o, function (t) { return tri(t - tau) + fd / 1000; }, { stroke: RED, 'stroke-width': 2.2 }, 400); vleg(svg, [[BLUE, 'sent'], [RED, 'received']], o.L + 10, o.T + 12, fs, c.ink2); var o2 = ext(o, { T: 150, B: 238, y0: 0, y1: 150, xl: 'time (µs)', yl: 'beat (MHz)' }), a2 = axes(svg, c, fs, ext(o2, { xt: niceTicks(0, 20, 4), yt: [[0, '0'], [50, '50'], [100, '100'], [150, '150']] })), cl = clipG(svg, o2.L, o2.T, o2.R - o2.L, o2.B - o2.T); polyline(cl, [[a2.X(tau), a2.Y(Math.abs(up))], [a2.X(10), a2.Y(Math.abs(up))]], { stroke: GREEN, 'stroke-width': 3 }); polyline(cl, [[a2.X(10 + tau), a2.Y(Math.abs(dn))], [a2.X(20), a2.Y(Math.abs(dn))]], { stroke: PURPLE, 'stroke-width': 3 });
      out.innerHTML = 'The laser’s frequency climbs and falls steadily (blue). The echo comes back ' + num(tau * 1000, 0) + ' ns later (red). Mixed with the light just being sent, it gives a beat: <strong>' + num(Math.abs(up), 1) + ' MHz</strong> while climbing and <strong>' + num(Math.abs(dn), 1) + ' MHz</strong> while falling. The average gives the distance, ' + D + ' m. Half the difference gives the speed, ' + Math.abs(v) + ' m/s ' + (v > 0 ? 'towards us' : v < 0 ? 'away from us' : '') + ', from the Doppler effect. ' + (up < 0 ? 'At this short distance the first beat has changed its sign, which the electronics must recognise. ' : '') + 'One measurement gives both, and sunlight does not disturb it, since only the laser’s own light can beat with it.' + NOTE + 'Sweep of 1 GHz in 10 µs, light of 1.55 µm. The step in distance that can be separated is 15 cm.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-ph10'] = function (figEl) { quiz(figEl, [
    ['What does a mesh of interferometers calculate?', 'The product of a matrix and a list of numbers', 'The square root', 'The date', 'Nothing', 'Each output is a weighted sum of all inputs.'],
    ['Why is light attractive for this?', 'The multiplication happens as it passes', 'It stores numbers for years', 'It is digital', 'It needs no electronics', 'Conversion to and from light costs most.'],
    ['What limits its precision?', 'It is an analogue calculation with errors and noise', 'Light is too slow', 'The colour', 'The size of the numbers', 'Each extra bit is expensive.'],
    ['When does light have the best chance against digital chips?', 'With large matrices and modest precision', 'With small matrices', 'With twelve bits or more', 'In bookkeeping', 'Many multiplications then share each conversion.'],
    ['How does an optical phased array steer a beam?', 'By the phases of many small aerials', 'By a turning mirror', 'By wind', 'By a magnet', 'Nothing moves.'],
    ['Why do unwanted beams appear?', 'The aerials are more than half a wavelength apart', 'The laser is too strong', 'There are too many aerials', 'The chip is dirty', 'Grating lobes.'],
    ['What can coherent laser ranging measure at once?', 'Distance and speed', 'Colour and taste', 'Mass and charge', 'Only distance', 'From two beat frequencies.'],
    ['Why does sunlight hardly disturb it?', 'Only the laser’s own light gives a beat', 'It works only at night', 'It is brighter than the sun', 'It uses sound', 'Sunlight has the wrong phase and frequency.'],
    ['What did the two Nature papers of 2025 show?', 'Photonic processors joined to complete electronic systems', 'A purely optical laptop', 'A laser of silicon', 'A light bulb', 'Electronics still did a large share of the work.'],
    ['What is the most sensible view of photonic chips?', 'Light and electronics as partners', 'Light will replace everything', 'Light is useless', 'They are only toys', 'Electrons decide, photons carry.']
  ]); };
})();
