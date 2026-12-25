/* ==========================================================================
   RNLearn — Photonics on a Chip | Many Colours in One Fibre, Part 9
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
  var SER_PART = 9;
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
  var ERAS = [{ name: 'Colours in fibres', color: '#d97706' }, { name: 'Sorting on a chip', color: '#7c3aed' }, { name: 'Data centres', color: '#0d9488' }];
  var EVENTS = [
    { year: '1970', icon: '🌈', era: 0, sec: 1, title: 'Many colours, one path', text: 'Owen DeLange discusses sending several optical carriers side by side.' },
    { year: '1988', icon: '🪭', era: 1, sec: 4, title: 'The fan of guides', text: 'Meint Smit in Delft invents a grating made of curved guides of different length.' },
    { year: '1990s', icon: '🌊', era: 0, sec: 1, title: 'Under the oceans', text: 'Optical amplifiers and dozens of colours multiply the capacity of long-distance fibres.' },
    { year: '2015', icon: '🖥️', era: 2, sec: 6, title: 'A processor that speaks light', text: 'An American team shows a microprocessor that reaches its memory by light, with rings on the same chip.' },
    { year: '2017', icon: '🎹', era: 1, sec: 7, title: 'A comb as light source', text: 'Teams in Karlsruhe and Lausanne send tens of terabits a second with colours from tiny ring combs.' },
    { year: '2020s', icon: '🔌', era: 2, sec: 6, title: 'Optics in the package', text: 'Makers of network switches begin to offer optical engines placed beside the switch chip.' }
  ];
  FIG['fig-ph9-timeline'] = function (figEl) {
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
  /* Figure: channel grid */
  FIG['fig-ph9-grid'] = function (figEl) { mk(figEl, function (q) {
    var S = 200, B = 100, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph9-s', 'Distance between colours', 50, 800, 50, S, 'GHz', function (x) { S = x; draw(); }); sld(ctr, 'ph9-b', 'Symbols per second', 10, 200, 10, B, 'billion', function (x) { B = x; draw(); }); var out = readout(q);
    function draw() {
      var n = Math.floor(4400 / S), c = C(), A = newSVG(w, q, 240, 'Spectrum of many channels side by side'), svg = A.svg, fs = A.fs, o = wide({ L: 30, R: A.W - 14, T: 14, B: 196, x0: 0, x1: 1600, y0: 0, y1: 1.1, xl: 'frequency (GHz), part of the band', yl: 'power' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 1600, 4), yt: [] })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), H = B * 0.55, f = function (x) { return 1 / (1 + Math.pow(Math.abs(x) / H, 6)); }, k, m = Math.ceil(1600 / S), ov = f(S / 2); for (k = 0; k <= m; k++) (function (k) { var p = [], x0 = (k + 0.5) * S; for (var i = -80; i <= 80; i++) p.push([ax.X(x0 + i * H / 28), ax.Y(f(i * H / 28))]); el('polygon', { points: p.map(function (a) { return a[0].toFixed(1) + ',' + a[1].toFixed(1); }).join(' '), fill: 'hsl(' + (280 - 280 * k / Math.max(1, m)) + ' 70% 50%)', 'fill-opacity': 0.4, stroke: 'hsl(' + (280 - 280 * k / Math.max(1, m)) + ' 70% 45%)' }, g); })(k);
      out.innerHTML = 'Data widen a colour: at ' + B + ' billion symbols a second each channel fills about ' + B + ' GHz. With ' + S + ' GHz between neighbours ' + (ov > 0.3 ? 'they <strong>overlap</strong> and disturb each other.' : ov > 0.05 ? 'they almost touch.' : 'they are <strong>well apart</strong>.') + ' The usual band around 1550 nm is 4,400 GHz wide and holds <strong>' + n + ' channels</strong>, with two bits per symbol ' + num(n * B * 2 / 1000, 1) + ' terabits a second in one fibre. ' + (S >= 600 ? 'So wide a grid tolerates lasers that drift with temperature.' : 'So narrow a grid needs lasers and filters held steady.') + NOTE + 'At 1550 nm 100 GHz correspond to 0.8 nm.</span>';
    }
    live(draw);
  }); };

  /* Figure: arrayed waveguide grating */
  FIG['fig-ph9-awg'] = function (figEl) { mk(figEl, function (q) {
    var ch = 0, M = 12, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph9-l', 'Colour, channels from the centre', -3, 3, 0.1, ch, '', function (x) { ch = x; draw(); }); sld(ctr, 'ph9-m', 'Guides in the fan', 4, 40, 1, M, '', function (x) { M = x; draw(); }); var out = readout(q);
    function I(y, ch) { var x = Math.PI * (y - ch) / 9, re = 0, im = 0, s = 0; for (var i = 0; i < M; i++) { var a = (i - (M - 1) / 2), g = Math.exp(-2.2 * a * a / (M * M / 4)); re += g * Math.cos(2 * a * x); im += g * Math.sin(2 * a * x); s += g; } return (re * re + im * im) / (s * s); }
    function draw() {
      var c = C(), col = 'hsl(' + (140 - ch * 45) + ' 75% 42%)', pn = panes(q, 2, 240, [1.4, 1]), A = newSVG(w, q, pn.H, 'A fan of guides of different length sorts colours'), svg = A.svg, fs = A.fs, P = pn.P[0], W = P.w, X = function (t) { return P.x + t * W; }, y0 = P.y + 170, i, nn = Math.min(M, 14); el('line', { x1: X(0.02), y1: y0, x2: X(0.12), y2: y0, stroke: col, 'stroke-width': 4 }, svg); [[0.12, 0.27], [0.73, 0.88]].forEach(function (z) { el('ellipse', { cx: X((z[0] + z[1]) / 2), cy: y0, rx: W * (z[1] - z[0]) / 2, ry: 30, fill: BLUE, 'fill-opacity': 0.15, stroke: BLUE }, svg); }); for (i = 0; i < nn; i++) { var u = i / Math.max(1, nn - 1), yy = y0 + 22 - 44 * u, top = y0 - 10 - 140 * u; el('path', { d: 'M' + X(0.25) + ' ' + yy + ' C' + X(0.38) + ' ' + top + ' ' + X(0.62) + ' ' + top + ' ' + X(0.75) + ' ' + yy, fill: 'none', stroke: col, 'stroke-width': 1.8, 'stroke-opacity': 0.75 }, svg); } for (i = -3; i <= 3; i++) { var v = I(i, ch); el('line', { x1: X(0.87), y1: y0 + i * 8, x2: X(0.98), y2: y0 + i * 13, stroke: c.border, 'stroke-width': 4 }, svg); el('line', { x1: X(0.87), y1: y0 + i * 8, x2: X(0.98), y2: y0 + i * 13, stroke: col, 'stroke-width': 4, 'stroke-opacity': Math.min(1, v) }, svg); } txt(svg, X(0.5), P.y + 222, 'each guide is longer by the same amount', { size: fs(9.5), fill: c.muted });
      var o = ext(pn.P[1], { x0: -4, x1: 4, y0: 0, y1: 1.05, xl: 'place at the outputs', yl: 'light' }), ax = axes(svg, c, fs, ext(o, { xt: [[-3, '−3'], [-2, '−2'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2'], [3, '3']], yt: [[0, '0'], [0.5, '50%'], [1, '100%']] })); for (i = -3; i <= 3; i++) el('rect', { x: ax.X(i - 0.22), y: o.T, width: ax.X(0.44) - ax.X(0), height: o.B - o.T, fill: c.raised }, svg); fplot(svg, ax, o, function (y) { return I(y, ch); }, { stroke: col, 'stroke-width': 2.6 }, 300); var k = Math.round(ch), v1 = I(k, ch), xt = Math.max(I(k + 1, ch), I(k - 1, ch));
      out.innerHTML = 'Light spreads into a fan of ' + M + ' guides, each longer than the last by the same amount. At the end the waves meet with a phase that grows from guide to guide, so they focus at a point that <strong>depends on the colour</strong>. This one lands ' + (Math.abs(ch - k) < 0.11 ? 'right in output ' + (k > 0 ? '+' : k < 0 ? '−' : '') + Math.abs(k) : 'between two outputs') + ', with ' + pct(v1, 0) + ' in the nearest and ' + pct(xt, xt < 0.01 ? 2 : 0) + ' leaking next door. ' + (M < 10 ? 'So few guides give a broad spot and bad separation.' : 'More guides give a sharper spot, but a larger chip.') + NOTE + 'Sum of the waves from all guides. At most 14 are drawn.</span>';
    }
    live(draw);
  }); };

  /* Figure: edge of chip */
  FIG['fig-ph9-edge'] = function (figEl) { mk(figEl, function (q) {
    var T = 50, n = 8, r = 100, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph9-t', 'Data in and out of the chip', 5, 400, 5, T, 'Tbit/s', function (x) { T = x; draw(); }); sld(ctr, 'ph9-n', 'Colours per fibre', 1, 32, 1, n, '', function (x) { n = x; draw(); }); sld(ctr, 'ph9-r', 'Data per colour', 25, 200, 25, r, 'Gbit/s', function (x) { r = x; draw(); }); var out = readout(q);
    function draw() {
      var F = Math.ceil(2 * T * 1000 / (n * r)), mm = F * 0.127, tot = 100, c = C(), A = newSVG(w, q, 250, 'Fibres along the four edges of a chip'), svg = A.svg, fs = A.fs, a = 150, x0 = A.W / 2 - a / 2, y0 = 46, full = Math.floor(tot / 0.127), sh = Math.min(F, 120), i; el('rect', { x: x0, y: y0, width: a, height: a, rx: 4, fill: c.raised, stroke: c.ink2 }, svg); txt(svg, A.W / 2, y0 + a / 2 - 6, F.toLocaleString('en-GB') + ' fibres', { size: fs(13), weight: 700, fill: mm > tot ? RED : GREEN }); txt(svg, A.W / 2, y0 + a / 2 + 14, 'chip, 25 mm wide', { size: fs(9.5), fill: c.muted }); var fr = Math.min(1, F / full), cnt = Math.max(1, Math.round(fr * 120)); for (i = 0; i < cnt; i++) { var s = i % 4, t = (Math.floor(i / 4) + 0.5) / Math.ceil(cnt / 4) * a, col = mm > tot ? RED : BLUE; el('line', s === 0 ? { x1: x0 + t, y1: y0, x2: x0 + t, y2: y0 - 26, stroke: col } : s === 1 ? { x1: x0 + a, y1: y0 + t, x2: x0 + a + 26, y2: y0 + t, stroke: col } : s === 2 ? { x1: x0 + a - t, y1: y0 + a, x2: x0 + a - t, y2: y0 + a + 26, stroke: col } : { x1: x0, y1: y0 + a - t, x2: x0 - 26, y2: y0 + a - t, stroke: col }, svg); }
      out.innerHTML = 'To carry ' + T + ' Tbit/s each way with ' + n + (n > 1 ? ' colours' : ' colour') + ' of ' + r + ' Gbit/s per fibre takes <strong>' + F.toLocaleString('en-GB') + ' fibres</strong>. Laid side by side they need ' + num(mm, 0) + ' mm of edge. A chip 25 mm wide has 100 mm. ' + (mm > tot ? '<strong>They do not fit.</strong> More colours are the way out.' : mm > 50 ? 'That fits, but leaves little room for anything else.' : 'That fits comfortably.') + ' The more data a processor moves, the more precious its edge becomes.' + NOTE + 'Fibres in rows are usually 0.127 or 0.25 mm apart, here 0.127. Fibres for steady laser light are not counted.</span>';
    }
    live(draw);
  }); };

  /* Figure: energy of a data centre link */
  FIG['fig-ph9-pow'] = function (figEl) { mk(figEl, function (q) {
    var T = 50, e1 = 15, e2 = 5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ph9-T', 'Capacity of the switch', 10, 200, 10, T, 'Tbit/s', function (x) { T = x; draw(); }); sld(ctr, 'ph9-e1', 'Pluggable module', 5, 25, 1, e1, 'pJ/bit', function (x) { e1 = x; draw(); }); sld(ctr, 'ph9-e2', 'Optics in the package', 1, 15, 0.5, e2, 'pJ/bit', function (x) { e2 = x; draw(); }); var out = readout(q);
    function draw() {
      var a = T * e1, b = T * e2, mx = Math.max(a, b, 100) * 1.15, c = C(), A = newSVG(w, q, 210, 'Power of the optics in one switch'), svg = A.svg, fs = A.fs, L = 20, R = A.W - 70, k = (R - L) / mx; [[a, AMBER, 'At the front panel: 15–30 cm of copper'], [b, GREEN, 'Optics in the package: a few centimetres or less']].forEach(function (z, i) { var y = 30 + i * 88; txt(svg, L, y, z[2], { anchor: 'start', size: fs(10.5), fill: c.ink2 }); el('rect', { x: L, y: y + 10, width: Math.max(2, z[0] * k), height: 34, rx: 4, fill: z[1], 'fill-opacity': 0.75 }, svg); txt(svg, L + z[0] * k + 8, y + 32, num(z[0], 0) + ' W', { anchor: 'start', size: fs(12), weight: 700, fill: z[1] }); });
      var s = (a - b) * 8760 / 1000;
      out.innerHTML = 'One switch with ' + T + ' Tbit/s spends <strong>' + num(a, 0) + ' W</strong> on pluggable modules and <strong>' + num(b, 0) + ' W</strong> on optics in the package. ' + (s > 0 ? 'The difference is ' + num(s, 0) + ' kWh a year, for a single switch, before cooling. A large data centre has thousands.' : 'With these figures there is no saving.') + ' The gain comes mostly from the electronics that no longer have to repair signals damaged by copper.' + NOTE + 'The starting values are round figures in the range that makers and analysts quote. Independent long-term data are still scarce.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-ph9'] = function (figEl) { quiz(figEl, [
    ['What is wavelength-division multiplexing?', 'Sending several colours through one fibre', 'Dividing a fibre in two', 'Mixing colours to white', 'Changing the colour of the glass', 'Each colour carries its own data.'],
    ['Why can channels not be arbitrarily close?', 'Data widen each colour', 'The fibre gets full', 'Colours repel', 'It is not allowed', 'A signal of 100 billion symbols fills about 100 GHz.'],
    ['How does an arrayed waveguide grating sort colours?', 'By guides of steadily growing length', 'By a prism of glass', 'By tiny filters of paint', 'By heat', 'The phase between them depends on colour.'],
    ['What do more guides in the fan bring?', 'Sharper separation', 'More light', 'A smaller chip', 'Nothing', 'As with more slits in a grating.'],
    ['Why is the edge of a chip precious?', 'All connections must pass there', 'It is made of gold', 'It is the coldest place', 'It is fragile', 'Data grow with area, the edge does not.'],
    ['What does co-packaged optics mean?', 'Optics in the same package as the switch chip', 'Fibres sold in packs', 'Two lasers in one box', 'A software package', 'The copper path shrinks to centimetres.'],
    ['Where does most of the energy saving come from?', 'Electronics that need not repair signals from copper', 'Brighter lasers', 'Thinner fibres', 'Smaller screws', 'Short paths do little damage.'],
    ['What is a drawback of optics in the package?', 'A fault is harder to repair', 'It needs more copper', 'It is slower', 'It works only in the dark', 'A pluggable module is exchanged in seconds.'],
    ['What can a microcomb replace?', 'A whole row of lasers', 'The fibre', 'The detector', 'The switch', 'One laser and one ring give many colours.'],
    ['What is a coarse grid good for?', 'Lasers need no exact temperature control', 'More channels', 'Longer distances', 'Darker colours', 'The channels are so wide that drift does no harm.']
  ]); };
})();
