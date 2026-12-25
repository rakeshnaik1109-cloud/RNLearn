/* ==========================================================================
   RNLearn — Photonics on a Chip | Switching Light, Part 6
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
  var SER_PART = 6;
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
  var ERAS = [{ name: 'Discoveries', color: '#d97706' }, { name: 'Silicon', color: '#2563eb' }, { name: 'New partners', color: '#0d9488' }];
  var EVENTS = [
    { year: '1893', icon: '💎', era: 0, sec: 5, title: 'Pockels’ crystals', text: 'Friedrich Pockels shows that an electric field changes the refractive index of certain crystals in proportion to its strength.' },
    { year: '1987', icon: '🧮', era: 1, sec: 4, title: 'Counting charges', text: 'Richard Soref and Brian Bennett calculate how much electrons and holes change the index of silicon.' },
    { year: '2004', icon: '⚡', era: 1, sec: 4, title: 'Past one gigahertz', text: 'A team at Intel uses a structure like a transistor gate to modulate light in silicon.' },
    { year: '2005', icon: '⭕', era: 1, sec: 7, title: 'The ring modulator', text: 'Qianfan Xu, Michal Lipson and colleagues shrink the modulator to 12 micrometres.' },
    { year: '2014', icon: '🔥', era: 1, sec: 3, title: 'Doped heaters', text: 'Nicholas Harris and colleagues warm the silicon itself, with little loss of light.' },
    { year: '2018', icon: '🪞', era: 2, sec: 5, title: 'Thin crystals', text: 'Cheng Wang, Marko Lončar and colleagues run lithium niobate modulators at voltages that ordinary chips supply.' },
    { year: '2020s', icon: '🚀', era: 2, sec: 5, title: 'Beyond 100 GHz', text: 'Modulators with bonded lithium niobate or tantalate pass 100 gigahertz on silicon platforms.' }
  ];
  FIG['fig-ph6-timeline'] = function (figEl) {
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
  /* Figure: heater */
  FIG['fig-ph6-heat'] = function (figEl) { mk(figEl, function (q) {
    var P0 = 15, L = 200, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph6-p', 'Electrical power', 0, 50, 1, P0, 'mW', function (x) { P0 = x; draw(); }); sld(ctr, 'ph6-l', 'Length of the heater', 50, 500, 10, L, 'µm', function (x) { L = x; draw(); }); var out = readout(q);
    function draw() {
      var G = 5.04, dT = P0 / (G * L) * 1000, dn = 1.86e-4 * dT, ph = 360 * dn * L / 1.55, tau = 8, c = C(), pn = panes(q, 2, 230, [1, 1]), A = newSVG(w, q, pn.H, 'Output of a switch against heating power and against time'), svg = A.svg, fs = A.fs, yt = [[0, '0'], [0.5, '50%'], [1, '100%']], I = function (p) { return (1 + Math.cos(rad(360 * 1.86e-4 * p / G * 1000 / 1.55))) / 2; }, o = ext(pn.P[0], { x0: 0, x1: 50, y0: 0, y1: 1.03, xl: 'power (mW)', yl: 'light at output A' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 50, 5), yt: yt })); fplot(svg, ax, o, I, { stroke: RED, 'stroke-width': 2.6 }, 200); dot(svg, ax.X(P0), ax.Y(I(P0)), 5.5, RED, c.surface); var o2 = ext(pn.P[1], { x0: 0, x1: 100, y0: 0, y1: 1.03, xl: 'time (µs)', yl: 'phase reached' }), a2 = axes(svg, c, fs, ext(o2, { xt: niceTicks(0, 100, 4), yt: yt })), pts = []; for (var t = 0; t <= 100; t += 0.5) pts.push([a2.X(t), a2.Y(t < 10 ? 0 : t < 60 ? 1 - Math.exp(-(t - 10) / tau) : (1 - Math.exp(-50 / tau)) * Math.exp(-(t - 60) / tau))]); polyline(svg, [[a2.X(0), a2.Y(0)], [a2.X(10), a2.Y(0)], [a2.X(10), a2.Y(1)], [a2.X(60), a2.Y(1)], [a2.X(60), a2.Y(0)], [a2.X(100), a2.Y(0)]], { stroke: c.muted, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }); polyline(svg, pts, { stroke: AMBER, 'stroke-width': 2.6 });
      out.innerHTML = P0 + ' mW spread over ' + L + ' µm warm the wire by <strong>' + num(dT, 0) + ' °C</strong>. Its refractive index rises by ' + num(dn * 1000, 1) + ' thousandths, and the light is delayed by <strong>' + num(ph, 0) + '°</strong>. ' + (dT > 200 ? 'So hot a heater would not live long. Make it longer. ' : '') + 'A longer heater gets less warm but acts for longer, so the phase stays the same: only the power counts. Half a turn needs about 21 mW. Heat also takes its time. The phase follows the switch (dashed) only after some <strong>ten microseconds</strong>, about a million times too slow for data.' + NOTE + 'Typical metal heater above a silicon wire. With trenches that keep the heat in, 1 to 2 mW are enough, but the switch is slower still.</span>';
    }
    live(draw);
  }); };

  /* Figure: plasma dispersion */
  FIG['fig-ph6-plas'] = function (figEl) { mk(figEl, function (q) {
    var k = 17, L = 2, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph6-k', 'Carriers per cm³, power of ten', 16, 19, 0.1, k, '', function (x) { k = x; draw(); }); sld(ctr, 'ph6-L', 'Length', 0.1, 5, 0.1, L, 'mm', function (x) { L = x; draw(); }); var out = readout(q);
    function dn(n) { return 8.8e-22 * n + 8.5e-18 * Math.pow(n, 0.8); } function al(n) { return 14.5e-18 * n; }
    function draw() {
      var n = Math.pow(10, k), d = dn(n), ph = 360 * d * L * 1000 / 1.55, ls = 4.343 * al(n) * L / 10, c = C(), A = newSVG(w, q, 250, 'Change of index and loss against the density of carriers'), svg = A.svg, fs = A.fs, o = wide({ L: 60, R: A.W - 14, T: 14, B: 206, x0: 16, x1: 19, y0: -6, y1: -1, xl: 'electrons and holes per cm³', yl: 'fall of the index' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: logT(16, 19, 1), yt: logT(-6, -1, 1) })); fplot(svg, ax, o, function (x) { return Math.log10(dn(Math.pow(10, x))); }, { stroke: BLUE, 'stroke-width': 2.6 }, 60); dot(svg, ax.X(k), ax.Y(Math.log10(d)), 6, RED, c.surface); vline(svg, ax, o, k, c.muted); [16, 17, 18, 19].forEach(function (x) { txt(svg, ax.X(x) + (x === 16 ? 4 : x === 19 ? -2 : 0), o.B - 10, num(4.343 * al(Math.pow(10, x)), x < 17 ? 1 : 0) + (x === 19 ? ' dB/cm' : ''), { anchor: x === 16 ? 'start' : x === 19 ? 'end' : 'middle', size: fs(9.5), fill: AMBER }); });
      out.innerHTML = 'Bring ' + sci(n, 1) + ' electrons and as many holes into each cubic centimetre, and the index of silicon <em>falls</em> by <strong>' + sci(d, 1) + '</strong>. Over ' + num(L, 1) + ' mm that shifts the phase by <strong>' + num(ph, 0) + '°</strong>. But free charges also absorb light (yellow figures): here <strong>' + num(ls, 1) + ' dB</strong>. ' + (ph < 45 ? 'The effect is small, so silicon modulators are millimetres long, or use a ring.' : ls > 6 ? 'Plenty of phase, but most of the light is gone.' : 'A usable compromise.') + NOTE + 'Formula of Soref and Bennett for 1.55 µm, as later refined. In a real modulator only part of the light meets the changing charges.</span>';
    }
    live(draw);
  }); };

  /* Figure: modulator drive */
  FIG['fig-ph6-drive'] = function (figEl) { mk(figEl, function (q) {
    var V = 2, Vp = 6, b = 90, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph6-v', 'Swing of the voltage', 0.2, 8, 0.1, V, 'V', function (x) { V = x; draw(); }); sld(ctr, 'ph6-vp', 'Half-wave voltage', 1, 10, 0.5, Vp, 'V', function (x) { Vp = x; draw(); }); sld(ctr, 'ph6-b', 'Working point', 0, 180, 5, b, '°', function (x) { b = x; draw(); }); var out = readout(q);
    function draw() {
      var I = function (v) { return (1 + Math.cos(Math.PI * v / Vp + rad(b))) / 2; }, hi = -9, lo = 9, i, c = C(), pn = panes(q, 2, 230, [1.2, 1]), A = newSVG(w, q, pn.H, 'Light against voltage, and the signal that results'), svg = A.svg, fs = A.fs, yt = [[0, '0'], [0.5, '50%'], [1, '100%']], o = ext(pn.P[0], { x0: -10, x1: 10, y0: 0, y1: 1.03, xl: 'voltage (V)', yl: 'light' }), ax = axes(svg, c, fs, ext(o, { xt: [[-10, '−10'], [-5, '−5'], [0, '0'], [5, '5'], [10, '10']], yt: yt })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); el('rect', { x: ax.X(-V / 2), y: o.T, width: ax.X(V / 2) - ax.X(-V / 2), height: o.B - o.T, fill: AMBER, 'fill-opacity': 0.18 }, svg); fplot(g, ax, o, I, { stroke: BLUE, 'stroke-width': 2.4 }, 300); var p = []; for (i = 0; i <= 40; i++) { var v = -V / 2 + V * i / 40; p.push([ax.X(v), ax.Y(I(v))]); } polyline(svg, p, { stroke: RED, 'stroke-width': 4 }); var B = [1, 0, 1, 1, 0, 0, 1, 0, 1, 0], o2 = ext(pn.P[1], { x0: 0, x1: 10, y0: 0, y1: 1.03, xl: 'time', yl: '' }), a2 = axes(svg, c, fs, ext(o2, { xt: [], yt: yt })), s = []; for (i = 0; i <= 400; i++) { var t = i / 40, j = Math.min(9, Math.floor(t)), f = t - j, e = f < 0.3 ? (1 - Math.cos(Math.PI * f / 0.3)) / 2 : 1, pr = j ? B[j - 1] : B[0], x = pr + (B[j] - pr) * e, L = I(-(x - 0.5) * V); s.push([a2.X(t), a2.Y(L)]); } polyline(svg, s, { stroke: RED, 'stroke-width': 2.4 }); var l1 = I(-V / 2), l0 = I(V / 2); hi = Math.max(l1, l0); lo = Math.min(l1, l0);
      out.innerHTML = 'A Mach–Zehnder modulator turns voltage into light along a wave-shaped curve. A swing of ' + num(V, 1) + ' V around ' + (b === 90 ? 'the middle of the slope' : 'this working point') + ' moves the light between ' + pct(lo, 0) + ' and ' + pct(hi, 0) + '. The ratio of bright to dark is <strong>' + (lo < 1e-4 ? 'very large' : num(10 * Math.log10(hi / lo), 1) + ' dB') + '</strong>. ' + (hi - lo < 0.25 ? 'That is a weak signal. Try a larger swing or a lower half-wave voltage.' : Math.abs(V - Vp) < 0.3 && b === 90 ? 'Swinging by exactly the half-wave voltage gives full dark and full bright.' : 'Every volt saved helps, since the driver’s energy grows with the square of the voltage.') + NOTE + 'Ideal interferometer without loss.</span>';
    }
    live(draw);
  }); };

  /* Figure: eye diagram */
  FIG['fig-ph6-eye'] = function (figEl) { mk(figEl, function (q) {
    var r = 50, f = 35, m = 0, nz = 2, w = div('', q), act = buttons(q, ['Two levels', 'Four levels'], function (i) { m = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'ph6-r', 'Symbols per second', 10, 130, 5, r, 'billion', function (x) { r = x; draw(); }); sld(ctr, 'ph6-f', 'Bandwidth of the modulator', 10, 110, 5, f, 'GHz', function (x) { f = x; draw(); }); sld(ctr, 'ph6-n', 'Noise', 0, 8, 0.5, nz, '%', function (x) { nz = x; draw(); }); var out = readout(q);
    function draw() {
      var N = 130, sp = 16, L = m ? 4 : 2, g = warm(11), a = 1 - Math.exp(-2 * Math.PI * f / r / sp), y = 0.5, y2 = 0.5, i, k, S = [], sy = []; for (i = 0; i < N; i++) { var b = Math.floor(g() * L) / (L - 1); sy.push(b); for (k = 0; k < sp; k++) { y += a * (b - y); y2 += Math.min(1, a * 3) * (y - y2); S.push(y2 + nz / 100 * gauss(g)); } }
      var c = C(), A = newSVG(w, q, 250, 'Eye diagram: many symbols drawn on top of one another'), svg = A.svg, fs = A.fs, o = wide({ L: 40, R: A.W - 14, T: 12, B: 208, x0: 0, x1: 2, y0: -0.2, y1: 1.2, xl: 'time (two symbols)', yl: 'light' }, A.W, 520), ax = axes(svg, c, fs, ext(o, { xt: [], yt: [] })), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), best = -9, bk = 0; for (k = 0; k < sp; k++) { var G = [], u; for (u = 0; u < L; u++) G.push([9, -9]); for (i = 4; i < N - 1; i++) { var v = S[i * sp + k + 4 < S.length ? i * sp + k + 4 : i * sp + k], h = Math.round(sy[i] * (L - 1)); G[h][0] = Math.min(G[h][0], v); G[h][1] = Math.max(G[h][1], v); } var op = 9; for (u = 1; u < L; u++) op = Math.min(op, G[u][0] - G[u - 1][1]); if (op > best) { best = op; bk = k; } } for (i = 3; i < N - 3; i++) { var p = []; for (k = 0; k <= 2 * sp; k++) p.push([ax.X(k / sp), ax.Y(S[i * sp + k + bk + 4 - sp / 2])]); polyline(cl, p, { stroke: BLUE, 'stroke-width': 1.3, 'stroke-opacity': 0.28 }); }
      var B = r * (m ? 2 : 1), e = best * (L - 1);
      out.innerHTML = 'Lay thousands of symbols on top of one another and an “eye” appears. While it is open, the receiver can tell the levels apart. Now it carries <strong>' + B + ' Gbit/s</strong>. ' + (e > 0.4 ? 'The eye is <strong>wide open</strong>.' : e > 0.05 ? 'The eye is <strong>narrow</strong>. Errors begin to creep in.' : 'The eye is <strong>closed</strong>. The levels run into one another.') + ' ' + (m ? 'Four levels carry two bits each at the same speed, but the gaps are three times smaller, so noise hurts more.' : 'A slow modulator rounds off the corners until one symbol runs into the next.') + NOTE + 'Simple model of a modulator, random data. Real links correct part of the damage by calculation at the receiver.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-ph6'] = function (figEl) { quiz(figEl, [
    ['What does an optical modulator do?', 'It writes data onto light', 'It makes light', 'It cools the chip', 'It measures length', 'It changes the brightness or phase of a steady beam.'],
    ['Why are heaters not used to write data?', 'They are far too slow', 'They are too small', 'They are too cold', 'They stop the light', 'Microseconds instead of picoseconds.'],
    ['What are heaters good for?', 'Tuning and slow switching', 'Making lasers', 'Fast data', 'Nothing', 'They keep rings and interferometers in tune.'],
    ['How do free charges change silicon?', 'They lower its index and absorb a little', 'They raise its index without loss', 'They turn it into glass', 'They make it glow', 'Both effects come together.'],
    ['Why has silicon no Pockels effect?', 'Its crystal is symmetric', 'It is too hard', 'It is grey', 'It is too thin', 'The effect needs a crystal without a centre of symmetry.'],
    ['What is the half-wave voltage?', 'The voltage that takes the light from bright to dark', 'Half the mains voltage', 'The voltage of a battery', 'The voltage at which silicon breaks', 'It shifts the phase by 180°.'],
    ['What does an open eye mean?', 'The levels can be told apart', 'The laser is on', 'The chip is broken', 'The data are wrong', 'Its opening is the margin against errors.'],
    ['What do four levels bring?', 'Two bits per symbol', 'Four bits per symbol', 'Less noise', 'Nothing', 'At the price of smaller gaps.'],
    ['Why is a ring modulator so small?', 'Light passes the same place many times', 'It is made of gold', 'It uses no voltage', 'It uses blue light', 'But it must be held in tune.'],
    ['Which material is bonded onto chips for very fast modulators?', 'Lithium niobate', 'Lead', 'Salt', 'Rubber', 'Modulators beyond 100 GHz have been made.']
  ]); };
})();
