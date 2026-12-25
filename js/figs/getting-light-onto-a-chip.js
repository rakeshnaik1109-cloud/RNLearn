/* ==========================================================================
   RNLearn — Photonics on a Chip | Getting Light onto a Chip, Part 5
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
  var SER_PART = 5;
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
  var ERAS = [{ name: 'Fibres', color: '#d97706' }, { name: 'Gratings', color: '#7c3aed' }, { name: 'Packages', color: '#0d9488' }];
  var EVENTS = [
    { year: '1970', icon: '🪟', era: 1, sec: 5, title: 'A grating on a film', text: 'A team at IBM sends a laser beam into a thin film by means of a fine grating.' },
    { year: '1977', icon: '🎯', era: 0, sec: 3, title: 'How exact must it be?', text: 'Dietrich Marcuse calculates the loss when two fibres do not quite meet.' },
    { year: '2002', icon: '🧵', era: 1, sec: 5, title: 'Fibre from above', text: 'Dirk Taillaert, Roel Baets and colleagues in Ghent couple a fibre to a tiny guide with a grating.' },
    { year: '2003', icon: '📌', era: 2, sec: 4, title: 'The pointed wire', text: 'Vilson Almeida and Michal Lipson show that a wire narrowed to a tip swells its light.' },
    { year: '2010s', icon: '🧪', era: 1, sec: 7, title: 'Testing by the wafer', text: 'Gratings let thousands of circuits be measured before the wafer is cut.' },
    { year: '2015', icon: '🖨️', era: 2, sec: 8, title: 'Printed links', text: 'Christian Koos’s group in Karlsruhe reports on polymer wires for light, printed in three dimensions.' }
  ];
  FIG['fig-ph5-timeline'] = function (figEl) {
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
  /* Figure: overlap of two spots */
  FIG['fig-ph5-over'] = function (figEl) { mk(figEl, function (q) {
    var a = 9.2, b = 0.5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph5-a', 'Width of light in the fibre', 2, 10.4, 0.1, a, 'µm', function (x) { a = x; draw(); }); sld(ctr, 'ph5-b', 'Width of light on the chip', 0.4, 10, 0.1, b, 'µm', function (x) { b = x; draw(); }); var out = readout(q);
    function E(a, b) { return Math.pow(2 * a * b / (a * a + b * b), 2); }
    function draw() {
      var e = E(a, b), c = C(), pn = panes(q, 2, 230, [1, 1.3]), A = newSVG(w, q, pn.H, 'Two spots of light and the share that passes between them'), svg = A.svg, fs = A.fs, P = pn.P[0], cx = P.x + P.w / 2, cy = P.y + 95, s = 15; el('circle', { cx: cx, cy: cy, r: a / 2 * s, fill: AMBER, 'fill-opacity': 0.3, stroke: AMBER }, svg); el('circle', { cx: cx, cy: cy, r: Math.max(2, b / 2 * s), fill: RED, 'fill-opacity': 0.55, stroke: RED }, svg); txt(svg, cx, P.y + 200, 'yellow: fibre, red: chip, to scale', { size: fs(9.5), fill: c.muted });
      var o = ext(pn.P[1], { x0: 0.4, x1: 10, y0: 0, y1: 1.03, xl: 'width of light on the chip (µm)', yl: 'light that passes' }), ax = axes(svg, c, fs, ext(o, { xt: [[0.4, '0.4'], [2, '2'], [4, '4'], [6, '6'], [8, '8'], [10, '10']], yt: [[0, '0'], [0.5, '50%'], [1, '100%']] })); fplot(svg, ax, o, function (x) { return E(a, x); }, { stroke: BLUE, 'stroke-width': 2.6 }, 200); dot(svg, ax.X(b), ax.Y(e), 5.5, RED, c.surface);
      out.innerHTML = 'Light passes from one guide into another only as far as the two patterns match. With ' + num(a, 1) + ' µm in the fibre and ' + num(b, 1) + ' µm on the chip, <strong>' + pct(e, e < 0.1 ? 1 : 0) + '</strong> gets through, a loss of <strong>' + num(-10 * Math.log10(e), 1) + ' dB</strong>. ' + (e < 0.1 ? 'Simply pushing a fibre against a silicon wire is hopeless.' : e > 0.8 ? 'A good match.' : 'Better, but not good enough.') + ' A mismatch by a factor of two still passes 64 %.' + NOTE + 'Round, bell-shaped spots, perfectly aligned. Reflection at the surface is left out. Standard fibre: about 10.4 µm at 1.55 µm, 9.2 at 1.31.</span>';
    }
    live(draw);
  }); };

  /* Figure: inverse taper */
  FIG['fig-ph5-tap'] = function (figEl) { mk(figEl, function (q) {
    var W = 0.15, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph5-w', 'Width of the wire here', 0.04, 0.45, 0.01, W, 'µm', function (x) { W = x; draw(); }); var out = readout(q), n1 = slab(3.476, 1.444, 0.22, 1.55, 0, 0).n;
    function M(x) { return slab(n1, 1.444, x, 1.55, 0, 1); } function D(x) { var m = M(x); return x + 2 / m.G; }
    function draw() {
      var m = M(W), d = D(W), c = C(), pn = panes(q, 2, 240, [1.4, 1]), A = newSVG(w, q, pn.H, 'A wire narrowing to a tip and the light around it'), svg = A.svg, fs = A.fs, P = pn.P[0], x0 = P.x + 10, x1 = P.x + P.w - 10, cy = P.y + 100, s = 22, N = 90, i, X = function (t) { return x0 + (x1 - x0) * t; }, V = function (t) { return 0.04 + 0.41 * t; }, up = [], dn = []; for (i = 0; i <= N; i++) { var hh = Math.min(88, D(V(i / N)) / 2 * s); up.push([X(i / N), cy - hh]); dn.unshift([X(i / N), cy + hh]); } el('polygon', { points: up.concat(dn).map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: RED, 'fill-opacity': 0.2 }, svg); el('polygon', { points: [[x0, cy - 0.02 * s], [x1, cy - 0.225 * s], [x1, cy + 0.225 * s], [x0, cy + 0.02 * s]].map(function (p) { return p.join(','); }).join(' '), fill: BLUE }, svg); var xx = X((W - 0.04) / 0.41); el('line', { x1: xx, y1: P.y + 8, x2: xx, y2: P.y + 192, stroke: c.ink2, 'stroke-dasharray': '4 3' }, svg); txt(svg, x0, P.y + 214, '← to the fibre', { anchor: 'start', size: fs(10), fill: c.muted }); txt(svg, x1, P.y + 214, 'to the circuit →', { anchor: 'end', size: fs(10), fill: c.muted });
      var o = ext(pn.P[1], { x0: -3, x1: 3, y0: 0, y1: 1.05, xl: 'position across (µm)', yl: 'light' }), ax = axes(svg, c, fs, ext(o, { xt: [[-3, '−3'], [0, '0'], [3, '3']], yt: [] })); el('rect', { x: ax.X(-W / 2), y: o.T, width: Math.max(1.5, ax.X(W / 2) - ax.X(-W / 2)), height: o.B - o.T, fill: BLUE, 'fill-opacity': 0.3 }, svg); fplot(svg, ax, o, function (x) { return Math.pow(field(m, x), 2); }, { stroke: RED, 'stroke-width': 2.6 }, 400);
      out.innerHTML = 'Where the wire is <strong>' + Math.round(W * 1000) + ' nm</strong> wide, its light is about <strong>' + num(d, 1) + ' µm</strong> across. ' + (W < 0.12 ? 'The wire is now too thin to hold the light, which swells far into the glass. That is just what we want, to match a fibre.' : W > 0.35 ? 'Here the wire holds its light firmly.' : 'The grip is loosening.') + ' So one makes the wire <em>narrower</em> towards the edge, not wider. If this happens gently, over some hundred micrometres, hardly any light is lost.' + NOTE + 'Simplified to a flat layer, seen from above. Real tips are 100 to 180 nm wide, limited by lithography.</span>';
    }
    live(draw);
  }); };

  /* Figure: grating coupler */
  FIG['fig-ph5-grat'] = function (figEl) { mk(figEl, function (q) {
    var L = 630, l = 1550, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph5-L', 'Period of the grating', 520, 760, 5, L, 'nm', function (x) { L = x; draw(); }); sld(ctr, 'ph5-l', 'Wavelength', 1480, 1620, 5, l, 'nm', function (x) { l = x; draw(); }); var out = readout(q);
    function S(L, l) { return (2.6 - 0.0012 * (l - 1550) - l / L); }
    function draw() {
      var s = S(L, l), ok = Math.abs(s) < 1, th = ok ? deg(Math.asin(s)) : 0, thL = deg(Math.asin(Math.max(-1, Math.min(1, S(L, 1550))))), c = C(), pn = panes(q, 2, 240, [1.1, 1]), A = newSVG(w, q, pn.H, 'A grating sends light upwards at an angle'), svg = A.svg, fs = A.fs, P = pn.P[0], y = P.y + 175, x0 = P.x + 8, x1 = P.x + P.w - 8, g0 = x0 + 0.42 * (x1 - x0), g1 = x0 + 0.82 * (x1 - x0), i; el('rect', { x: x0, y: y, width: x1 - x0, height: 24, fill: c.raised }, svg); el('rect', { x: x0, y: y - 6, width: x1 - x0, height: 10, fill: BLUE, 'fill-opacity': 0.45 }, svg); var pp = (g1 - g0) / 9 * L / 630; for (i = 0; i * pp < g1 - g0; i++) el('rect', { x: g0 + i * pp, y: y - 7, width: pp / 2, height: 5, fill: c.surface }, svg); arrow(svg, x0 + 6, y - 1, g0 - 8, y - 1, RED, 4, 9); if (ok) for (i = 0; i < 4; i++) { var gx = g0 + 8 + i * (g1 - g0 - 16) / 3, len = [118, 100, 84, 70][i]; arrow(svg, gx, y - 10, gx + len * Math.sin(rad(th)), y - 10 - len * Math.cos(rad(th)), RED, [3.6, 2.8, 2.1, 1.5][i], 7); } el('line', { x1: g0 + 8, y1: y - 10, x2: g0 + 8, y2: P.y + 30, stroke: c.muted, 'stroke-dasharray': '3 3' }, svg); txt(svg, (x0 + x1) / 2, P.y + 222, 'side view, not to scale', { size: fs(9.5), fill: c.muted });
      var o = ext(pn.P[1], { x0: 1480, x1: 1620, y0: 0, y1: 0.6, xl: 'wavelength (nm)', yl: 'into the fibre' }), ax = axes(svg, c, fs, ext(o, { xt: [[1480, '1480'], [1550, '1550'], [1620, '1620']], yt: [[0, '0'], [0.25, '25%'], [0.5, '50%']] })), dt = Math.abs(S(L, 1550)) < 0.98 ? function (x) { var a = deg(Math.asin(Math.max(-1, Math.min(1, S(L, x))))); return 0.5 * Math.exp(-Math.pow((a - thL) / 3.6, 2)); } : function () { return 0; }; fplot(svg, ax, o, dt, { stroke: BLUE, 'stroke-width': 2.6 }, 200); dot(svg, ax.X(l), ax.Y(dt(l)), 5.5, RED, c.surface);
      out.innerHTML = (ok ? 'Each groove throws out a little light. The small waves add up in one direction only, here <strong>' + num(Math.abs(th), 0) + '° ' + (th >= 0 ? 'forwards' : 'backwards') + '</strong> from the vertical. ' : 'With this period there is no direction in which the small waves add up. ') + 'Another colour leaves at another angle, and then misses a fibre that has been fixed for 1550 nm: at ' + l + ' nm <strong>' + pct(dt(l), 0) + '</strong> gets in. ' + (Math.abs(th) < 3 ? 'Straight up is awkward, since the grating then also reflects light back into the wire. ' : '') + 'So a grating is easy to reach but serves only a limited band.' + NOTE + 'Effective index 2.6 in the grating, peak of 50 % (3 dB) assumed, a common value for a simple grating.</span>';
    }
    live(draw);
  }); };

  /* Figure: misalignment */
  FIG['fig-ph5-mis'] = function (figEl) { mk(figEl, function (q) {
    var d = 1, s = 0, M = [['Grating, 10 µm spot', 10.4], ['Edge, 3 µm spot', 3], ['Laser to chip, 1.5 µm', 1.5]], w = div('', q), act = buttons(q, M.map(function (m) { return m[0]; }), function (i) { s = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'ph5-d', 'Sideways error', 0, 5, 0.1, d, 'µm', function (x) { d = x; draw(); }); var out = readout(q);
    function E(m, x) { return Math.exp(-Math.pow(2 * x / m[1], 2)); }
    function draw() {
      var c = C(), pn = panes(q, 2, 230, [1, 1.3]), A = newSVG(w, q, pn.H, 'Two spots out of line and the light lost'), svg = A.svg, fs = A.fs, P = pn.P[0], cy = P.y + 95, cx = P.x + P.w / 2, k = 13; el('circle', { cx: cx - d * k / 2, cy: cy, r: M[s][1] / 2 * k, fill: AMBER, 'fill-opacity': 0.4, stroke: AMBER }, svg); el('circle', { cx: cx + d * k / 2, cy: cy, r: M[s][1] / 2 * k, fill: RED, 'fill-opacity': 0.4, stroke: RED }, svg);
      var o = ext(pn.P[1], { x0: 0, x1: 5, y0: 0, y1: 10, xl: 'sideways error (µm)', yl: 'extra loss (dB)' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 5, 5), yt: niceTicks(0, 10, 5) })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); M.forEach(function (m, i) { fplot(g, ax, o, function (x) { return -10 * Math.log10(E(m, x)); }, { stroke: i === s ? RED : c.faint, 'stroke-width': i === s ? 2.8 : 1.5 }, 100); }); hline(svg, ax, o, 1, GREEN); var y = -10 * Math.log10(E(M[s], d)); if (y <= 10) dot(svg, ax.X(d), ax.Y(y), 5.5, RED, c.surface); var tol = M[s][1] / 2 * Math.sqrt(0.1 * Math.LN10);
      out.innerHTML = 'An error of ' + num(d, 1) + ' µm costs <strong>' + (y > 60 ? 'practically everything' : num(y, 1) + ' dB') + '</strong>. If one decibel may be lost (green), the parts must be placed to within <strong>' + num(tol, 1) + ' µm</strong>. ' + ['A large spot forgives much. That is one advantage of gratings.', 'Such precision needs a machine that watches the light while it moves the fibre.', 'This is a job for slow and costly machines, and the glue must not move as it hardens.'][s] + NOTE + 'Two equal, bell-shaped spots. A tilt or a gap costs more.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-ph5'] = function (figEl) { quiz(figEl, [
    ['Why does a fibre pressed against a silicon wire pass so little light?', 'The two patterns of light differ too much in size', 'The fibre is too cold', 'Silicon is opaque', 'The light is too weak', '10 µm against half a micrometre.'],
    ['How does one enlarge the light at the edge of a chip?', 'By making the wire narrower', 'By making it hotter', 'By a magnifying glass on the chip', 'By more power', 'A thin wire no longer holds its light.'],
    ['What does a grating coupler do?', 'It sends light up out of the chip', 'It stops light', 'It makes electricity', 'It cools the chip', 'Its grooves scatter in step.'],
    ['Why do colours leave a grating at different angles?', 'The condition for adding up depends on wavelength', 'They have different weights', 'The grating moves', 'They do not', 'As with a CD in sunlight.'],
    ['What is the great advantage of gratings?', 'Circuits can be tested on the whole wafer', 'They have no loss', 'They work for all colours', 'They need no light', 'No cut edge is needed.'],
    ['What is the advantage of edge couplers?', 'Low loss over a wide band', 'They need no alignment', 'They need no edge', 'They are cheaper than sand', 'And both polarisations are possible.'],
    ['How exactly must a fibre meet a 3 µm spot for 1 dB of extra loss?', 'Within about 0.7 µm', 'Within 1 mm', 'Within 1 nm', 'It does not matter', 'The smaller the spot, the stricter.'],
    ['Why must the slope of a taper be gentle?', 'So that the light can follow without scattering', 'For good looks', 'To save silicon', 'To keep it warm', 'The mode then changes shape without loss.'],
    ['What share of light is left after two couplings of 3 dB?', 'A quarter', 'A half', 'All of it', 'None', 'Half of a half.'],
    ['What often makes up most of the price of a photonic module?', 'Packaging, alignment and testing', 'The sand', 'The light', 'The software', 'Each fibre has to be placed exactly.']
  ]); };
})();
