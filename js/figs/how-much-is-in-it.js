/* ==========================================================================
   RNLearn — Spectroscopy: Reading Light | How Much Is in It?, Part 3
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
  /* more shared helpers */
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
  // spins: one kicked cycle of a large cluster in which every spin feels the average of all (exact for infinitely many spins)
  function kick(m, eps, J) { var a = Math.PI * (1 - eps), y = m[1] * Math.cos(a) - m[2] * Math.sin(a), z = m[1] * Math.sin(a) + m[2] * Math.cos(a), b = J * z; return [m[0] * Math.cos(b) - y * Math.sin(b), m[0] * Math.sin(b) + y * Math.cos(b), z]; }
  function kicks(eps, J, n, tilt) { var m = [Math.sin(tilt || 0), 0, Math.cos(tilt || 0)], z = [m[2]], i; for (i = 0; i < n; i++) { m = kick(m, eps, J); z.push(m[2]); } return z; }
  // strength of a series at frequency f (cycles per beat), 0..1
  function tone(z, f) { var a = 0, b = 0, W = 0; z.forEach(function (v, i) { var w = 0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / z.length); a += w * v * Math.cos(2 * Math.PI * f * i); b += w * v * Math.sin(2 * Math.PI * f * i); W += w; }); return Math.hypot(a, b) / W; }
  function rgbmix(a, b, t) { return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(a[i] + (b[i] - a[i]) * t); }).join(',') + ')'; }
  function redblue(v) { v = Math.max(-1, Math.min(1, v)); return v > 0 ? rgbmix([240, 240, 244], [37, 99, 235], v) : rgbmix([240, 240, 244], [220, 38, 38], -v); }
  function cell(svg, x, y, w, h, f) { return el('rect', { x: x.toFixed(1), y: y.toFixed(1), width: (w + 0.4).toFixed(1), height: (h + 0.4).toFixed(1), fill: f, 'shape-rendering': 'crispEdges' }, svg); }

  /* Spectroscopy series helpers */
  // many small points as one path; P in pixels
  function specks(svg, P, s, col, op) { var d = P.map(function (p) { return 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'h' + s + 'v' + s + 'h-' + s + 'z'; }).join(''); return el('path', { d: d, fill: col, 'fill-opacity': op || 1 }, svg); }
  // a picture of nx × ny cells coloured by fn(i, j) → [r, g, b]; row 0 at the top
  function raster(svg, x, y, w, h, nx, ny, fn) {
    var cv = document.createElement('canvas'); cv.width = nx; cv.height = ny; var g = cv.getContext('2d'), im = g.createImageData(nx, ny), i, j, k = 0;
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var c = fn(i, j); im.data[k++] = c[0]; im.data[k++] = c[1]; im.data[k++] = c[2]; im.data[k++] = 255; }
    g.putImageData(im, 0, 0); return el('image', { x: x, y: y, width: w, height: h, href: cv.toDataURL(), preserveAspectRatio: 'none' }, svg);
  }
  // a CSS colour as [r, g, b]
  function rgbOf(s) { var cv = document.createElement('canvas'); cv.width = cv.height = 1; var g = cv.getContext('2d'); g.fillStyle = s; g.fillRect(0, 0, 1, 1); return [].slice.call(g.getImageData(0, 0, 1, 1).data, 0, 3); }
  // a filled rectangle; op is its opacity
  function box(svg, x, y, w, h, col, op, st) { return el('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), fill: col, 'fill-opacity': op === undefined ? 1 : op, stroke: st || 'none' }, svg); }
  function line(svg, x1, y1, x2, y2, col, w, da) { return el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': w || 1.5, 'stroke-dasharray': da || 'none' }, svg); }
  function shape(svg, P, attrs) { var a = { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') }; for (var k in attrs) a[k] = attrs[k]; return el('polygon', a, svg); }
  // a length in metres in everyday units
  function len(m) { var a = Math.abs(m); return a < 1e-6 ? p2(m * 1e9) + ' nm' : a < 1e-3 ? p2(m * 1e6) + ' µm' : a < 1e-2 ? p2(m * 1e3) + ' mm' : a < 1 ? p2(m * 100) + ' cm' : a < 1000 ? p2(m) + ' m' : p2(m / 1000) + ' km'; }
  // a value with an SI prefix: eng(0.0047, 'F') → 4.7 mF
  function eng(v, u) { if (!v) return '0 ' + u; var a = Math.abs(v), P = [[1e12, 'T'], [1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f']], i; for (i = 0; i < P.length - 1; i++) if (a >= P[i][0] * 0.9995) break; var x = v / P[i][0]; return (Math.abs(x) >= 100 ? String(Math.round(x)) : String(Number(x.toPrecision(3)))).replace('-', '−') + ' ' + P[i][1] + u; }
  // the eye's response to a wavelength in nm (fit by Wyman, Sloan and Shirley) and the screen colour of a spectrum
  function eye(l) { function g(m, a, b) { var t = (l - m) / (l < m ? a : b); return Math.exp(-t * t / 2); } return [1.056 * g(599.8, 37.9, 31) + 0.362 * g(442, 16, 26.7) - 0.065 * g(501.1, 20.4, 26.2), 0.821 * g(568.8, 46.9, 40.5) + 0.286 * g(530.9, 16.3, 31.1), 1.217 * g(437, 11.8, 36) + 0.681 * g(459, 26, 13.8)]; }
  function xyzOf(f) { var s = [0, 0, 0], l; for (l = 380; l <= 760; l += 2) { var e = eye(l), v = f(l); s[0] += e[0] * v; s[1] += e[1] * v; s[2] += e[2] * v; } return s; }
  // white: a brightness to divide by, or nothing to make the colour as bright as possible
  function hue(s, white) { var r = [3.2406 * s[0] - 1.5372 * s[1] - 0.4986 * s[2], -0.9689 * s[0] + 1.8758 * s[1] + 0.0415 * s[2], 0.0557 * s[0] - 0.204 * s[1] + 1.057 * s[2]], m = white || Math.max(r[0], r[1], r[2], 1e-9); return 'rgb(' + r.map(function (v) { v = Math.max(0, Math.min(1, v / m)); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)); }).join(',') + ')'; }
  function wave(l) { var e = eye(l); return hue([e[0], e[1], e[2]], 1); }
  // white light after a filter f(wavelength), as a colour as bright as it would look
  var WHITE = null;
  function lit(f, gain) { WHITE = WHITE || xyzOf(function () { return 1; }); var s = xyzOf(f), w = 3.2406 * WHITE[0] - 1.5372 * WHITE[1] - 0.4986 * WHITE[2], v = 0.0557 * WHITE[0] - 0.204 * WHITE[1] + 1.057 * WHITE[2], g = -0.9689 * WHITE[0] + 1.8758 * WHITE[1] + 0.0415 * WHITE[2], a = [3.2406 * s[0] - 1.5372 * s[1] - 0.4986 * s[2], -0.9689 * s[0] + 1.8758 * s[1] + 0.0415 * s[2], 0.0557 * s[0] - 0.204 * s[1] + 1.057 * s[2]], c = [a[0] / w, a[1] / g, a[2] / v], m = gain === 'max' ? 1 / Math.max(c[0], c[1], c[2], 1e-9) : gain || 1; return 'rgb(' + c.map(function (u) { u = Math.max(0, Math.min(1, u * m)); return Math.round(255 * (u <= 0.0031308 ? 12.92 * u : 1.055 * Math.pow(u, 1 / 2.4) - 0.055)); }).join(',') + ')'; }
  // a strip of the visible spectrum under a plot whose horizontal axis is the wavelength
  function rainbow(svg, ax, o, h) { var l, a = Math.max(390, o.x0), b = Math.min(740, o.x1); for (l = a; l < b; l += 5) box(svg, ax.X(l), o.B - (h || 6), ax.X(Math.min(b, l + 5)) - ax.X(l) + 0.5, h || 6, wave(l)); }
  function peak(f, a, b, st) { var x, m = -1e99, at = a; for (x = a; x <= b; x += st || 1) { var y = f(x); if (y > m) { m = y; at = x; } } return [at, m]; }
  function fire(v) { v = Math.max(0, Math.min(1, v)); var S = [[12, 10, 40], [84, 20, 110], [187, 55, 84], [249, 142, 9], [252, 255, 164]], i = Math.min(3, Math.floor(v * 4)), t = v * 4 - i; return [0, 1, 2].map(function (k) { return Math.round(S[i][k] + (S[i + 1][k] - S[i][k]) * t); }); }
  // line shapes of height 1
  function gl(x, m, s) { var t = (x - m) / s; return Math.exp(-t * t / 2); }
  function lor(x, m, w) { var t = (x - m) / w; return 1 / (1 + t * t); }
  // the colour of a wavelength as [r, g, b], remembered; darker at the ends, but never so dark that a line there is lost
  var WRGB = {};
  function wrgb(l) { var k = Math.round(l); if (!WRGB[k]) { var n = function (t) { return t.match(/[0-9]+/g).map(Number); }, m = Math.max.apply(null, n(wave(k))) / 255, e = 0.45 + 0.55 * m; WRGB[k] = n(hue(eye(Math.max(415, Math.min(655, k))))).map(function (v) { return Math.round(v * e); }); } return WRGB[k]; }
  // a spectrum as a coloured band from l0 to l1 (nm); f gives the brightness between 0 and 1
  function band(svg, x, y, w, h, l0, l1, f, n) { n = n || 700; return raster(svg, x, y, w, h, n, 1, function (i) { var l = l0 + (i + 0.5) / n * (l1 - l0), c = wrgb(l), v = Math.pow(Math.max(0, Math.min(1, f(l))), 0.6); return [c[0] * v, c[1] * v, c[2] * v]; }); }
  // Planck's law by wavelength in nm, relative units
  function planck(T, l) { return Math.pow(l / 1000, -5) / (Math.exp(14387.8 / (l / 1000) / T) - 1); }
  // strong visible lines of free atoms: [wavelength in nm, rough strength]
  var LINES = {
    Hydrogen: [[656.3, 1], [486.1, 0.5], [434, 0.3], [410.2, 0.18]],
    Helium: [[587.6, 1], [667.8, 0.5], [447.1, 0.4], [501.6, 0.35], [492.2, 0.15], [471.3, 0.12], [706.5, 0.4]],
    Lithium: [[670.8, 1], [610.4, 0.25]],
    Sodium: [[589, 1], [589.6, 0.9], [568.8, 0.06]],
    Potassium: [[766.5, 1], [769.9, 0.8], [404.4, 0.35]],
    Calcium: [[422.7, 1], [393.4, 0.5], [396.8, 0.45]],
    Strontium: [[460.7, 1], [407.8, 0.3], [421.6, 0.25]],
    Caesium: [[455.5, 1], [459.3, 0.8]],
    Mercury: [[435.8, 1], [546.1, 0.9], [404.7, 0.5], [577, 0.35], [579.1, 0.35]],
    Neon: [[640.2, 1], [585.2, 0.7], [703.2, 0.8], [614.3, 0.6], [633.4, 0.6], [650.7, 0.5], [667.8, 0.4], [609.6, 0.4], [594.5, 0.35], [540.1, 0.15]]
  };
  function wcol(l) { return 'rgb(' + wrgb(l).join(',') + ')'; }
  function clipO(svg, o) { return clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); }
  /* Series map */
  var SER_PART = 3;
  var SER_SLUGS = ['a-rainbow-with-gaps', 'how-to-split-light', 'how-much-is-in-it', 'bonds-that-swing', 'every-colour-at-once', 'glow-and-afterglow', 'nuclei-that-answer', 'the-weight-of-a-molecule', 'electrons-knocked-loose', 'reading-distant-worlds'];
  var SER_PARTS = [
    ['A Rainbow with Gaps', 'Dark lines in sunlight, coloured flames and a new element.'],
    ['How to Split Light', 'Prisms, gratings, slits and what makes a line sharp.'],
    ['How Much Is in It?', 'Counting molecules by the colour they take away.'],
    ['Bonds That Swing', 'Infrared light and the springs between atoms.'],
    ['Every Colour at Once', 'How a moving mirror measures a whole spectrum in one go.'],
    ['Glow and Afterglow', 'Light that comes back changed, and what its delay tells.'],
    ['Nuclei That Answer', 'Radio waves, strong magnets and the shape of molecules.'],
    ['The Weight of a Molecule', 'Sorting flying ions by mass, down to a single atom.'],
    ['Electrons Knocked Loose', 'X-rays that name the elements of a surface or a painting.'],
    ['Reading Distant Worlds', 'Planets, leaking gas and the faintest traces.']
  ];
  var SER_SHORT = ['Lines', 'Splitting', 'Absorption', 'Infrared', 'Fourier', 'Glow', 'NMR', 'Mass', 'X-rays', 'Far away'];
  var SER_GROUPS = [[0, '#b91c1c', 'Red: light and its colours (Parts 1–3).'], [3, '#d97706', 'Amber: molecules that answer (4–6).'], [6, '#2563eb', 'Blue: beyond visible light (7–9).'], [9, '#0d9488', 'Teal: from afar (10).']];
  FIG['fig-sc-map'] = function (figEl) {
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
  var ERAS = [{ name: 'The law', color: '#7c3aed' }, { name: 'Colour and molecule', color: '#d97706' }, { name: 'Instruments', color: '#0d9488' }];
  var EVENTS = [
    { year: '1729', icon: '🪟', era: 0, sec: 1, title: 'Panes of glass', text: 'Pierre Bouguer finds that each layer takes the same share of the light.' },
    { year: '1760', icon: '📐', era: 0, sec: 1, title: 'In mathematics', text: 'Johann Heinrich Lambert writes the law down in his book on the measurement of light.' },
    { year: '1852', icon: '🧪', era: 0, sec: 1, title: 'Coloured solutions', text: 'August Beer measures red light in salt solutions.' },
    { year: '1941', icon: '🎛️', era: 2, sec: 6, title: 'An instrument for everyone', text: 'The Beckman DU makes measuring absorbance a matter of minutes. Over 30,000 are built.' },
    { year: '1948', icon: '📦', era: 1, sec: 4, title: 'Electrons in a box', text: 'Hans Kuhn explains the colour of dyes by the length of their chains.' },
    { year: '1972', icon: '👂', era: 2, sec: 5, title: 'The pulse helps', text: 'Takuo Aoyagi uses the heartbeat to see only the arteries.' },
    { year: '2020', icon: '⚖️', era: 2, sec: 5, title: 'Not equally good for all', text: 'A large study shows that oximeters more often overlook low oxygen in Black patients.' }
  ];
  FIG['fig-sc3-timeline'] = function (figEl) {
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
  /* Figure: Beer's law */
  FIG['fig-sc3-beer'] = function (figEl) { mk(figEl, function (q) {
    // [name, largest concentration in mmol/L, humps [centre nm, width nm, epsilon]]
    var D = [['Permanganate', 1, [[526, 22, 2300], [546, 16, 1300], [310, 30, 1700]]], ['Copper sulphate', 200, [[810, 95, 12]]], ['Food colour, blue', 0.02, [[630, 20, 130000], [590, 22, 40000], [410, 15, 12000]]], ['Food colour, yellow', 0.05, [[427, 32, 25000]]]], k = 0, cc = 30, l0 = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, D.map(function (d) { return d[0]; }), function (i) { k = i; draw(); }); sld(ctr, 'sc3-c', 'Concentration', 0, 100, 1, cc, '', function (x) { cc = x; draw(); }); sld(ctr, 'sc3-l', 'Path through the liquid', 0.5, 5, 0.1, l0, 'cm', function (x) { l0 = x; draw(); }); var out = readout(q);
    function ep(l) { var v = 0; D[k][2].forEach(function (z) { v += z[2] * gl(l, z[0], z[1]); }); return v; }
    function draw() {
      set(k); var conc = cc / 100 * D[k][1], M = conc / 1000, c = C(), S = newSVG(w, q, 360, 'A coloured solution and its absorption'), svg = S.svg, fs = S.fs, W = S.W, pk = 0, l; setVal(ctr, 'sc3-c', p2(conc) + ' mmol/L'); for (l = 390; l <= 750; l++) if (ep(l) > ep(pk || 390)) pk = l; pk = pk || 390; function T(l, d) { return Math.pow(10, -ep(l) * M * d); }
      var x0 = 70, sc = Math.min(60, (W - 170) / 5), y = 18, i, n = 40; box(svg, 8, y + 14, 34, 34, wcol(pk)); arrow(svg, 44, y + 31, x0 - 4, y + 31, wcol(pk), 3); for (i = 0; i < n; i++) box(svg, x0 + i * l0 * sc / n, y, l0 * sc / n + 0.6, 62, hue(xyzOf(function (l) { return T(l, l0 * 0.6); }), WH())); box(svg, x0, y, l0 * sc, 62, 'none', 0, c.ink2); for (i = 0; i < n; i++) line(svg, x0 + i * l0 * sc / n, y + 31, x0 + (i + 1) * l0 * sc / n, y + 31, wcol(pk), 1 + 7 * T(pk, i / n * l0)); var xe = x0 + l0 * sc, t = T(pk, l0); line(svg, xe, y + 31, xe + 30, y + 31, wcol(pk), Math.max(0.3, 8 * t)); txt(svg, xe + 36, y + 35, (t > 0.0995 ? num(100 * t, 0) : p2(100 * t)) + '% left', { size: fs(11), fill: c.ink, anchor: 'start', weight: 600 });
      function WH() { var s = xyzOf(function () { return 1; }), m = 0; m = Math.max(3.2406 * s[0] - 1.5372 * s[1] - 0.4986 * s[2], -0.9689 * s[0] + 1.8758 * s[1] + 0.0415 * s[2], 0.0557 * s[0] - 0.204 * s[1] + 1.057 * s[2]); return m; }
      var two = W > 560, a = { L: 48, R: two ? W / 2 - 16 : W - 14, T: 118, B: two ? 312 : 204, x0: 390, x1: 750, y0: 0, y1: 2, xl: 'wavelength (nm)', yl: 'absorbance' }, b = { L: two ? W / 2 + 48 : 48, R: W - 14, T: two ? 118 : 246, B: two ? 312 : 318, x0: 0, x1: l0, y0: 0, y1: 1.05, xl: 'depth in the liquid (cm)', yl: 'light left' };
      var ax = axes(svg, c, fs, ext(a, { xt: niceTicks(400, 750, 4), yt: two ? niceTicks(0, 2, 4) : [[0, '0'], [1, '1'], [2, '2']] })), g = clipO(svg, a); fplot(g, ax, a, function (l) { return Math.min(2.2, ep(l) * M * l0); }, { stroke: PURPLE, 'stroke-width': 2.5 }); for (l = 390; l < 750; l += 6) line(svg, ax.X(l), a.B + 3, ax.X(l + 6), a.B + 3, wcol(l + 3), 5); var bx = axes(svg, c, fs, ext(b, { xt: niceTicks(0, l0, 4), yt: two ? [[0, '0'], [0.5, '50%'], [1, '100%']] : [[0, '0'], [1, '100%']] })); fplot(svg, bx, b, function (d) { return T(pk, d); }, { stroke: wcol(pk), 'stroke-width': 3.5 });
      out.innerHTML = 'At ' + pk + ' nm the absorbance is <strong>' + p2(ep(pk) * M * l0) + '</strong>. ' + (t < 0.01 ? 'Almost nothing of this colour comes through.' : 'Of 100 light particles about ' + Math.round(100 * t) + ' come through.') + ' The liquid shows the colours that are <strong>left over</strong>.' + NOTE + 'Spectra rounded to a few smooth humps. The real one of permanganate has finer ripples. The colour of the liquid is calculated for white light and the path shown, as seen from above.</span>';
    }
    live(draw);
  }); };

  /* Figure: dye as a box */
  FIG['fig-sc3-box'] = function (figEl) { mk(figEl, function (q) {
    // rule of thumb for simple chain dyes: about 310 nm for the first, 100 nm more for each further link
    var EX = [0, 310, 410, 510, 610, 710], n = 2, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sc3-n', 'Links in the chain', 1, 5, 1, n, '', function (x) { n = x; draw(); }); var out = readout(q);
    function model(m) { var L = (2 * m + 4) * 0.139; return 3297 * L * L / (2 * m + 5); }
    function draw() {
      var c = C(), S = newSVG(w, q, S0(), 'A chain molecule, its electron waves and its colour'), svg = S.svg, fs = S.fs, W = S.W, two = W > 560, at = 2 * n + 3, L = (2 * n + 4) * 0.139, sc = Math.min(130, (two ? W / 2 - 60 : W - 80) / 2), x0 = 46, lam = EX[n], i, N = 2 * n + 4, H = N / 2; function S0() { return (w.clientWidth || 800) > 560 ? 300 : 470; }
      for (i = 0; i < at; i++) { var xa = x0 + (i + 1) * 0.139 * sc, ya = 26 + (i % 2 ? -8 : 8); if (i) line(svg, xa - 0.139 * sc, 26 + ((i - 1) % 2 ? -8 : 8), xa, ya, c.ink2, 2); } for (i = 0; i < at; i++) dot(svg, x0 + (i + 1) * 0.139 * sc, 26 + (i % 2 ? -8 : 8), 6, i === 0 || i === at - 1 ? BLUE : c.ink2, c.surface);
      var yb = 270, yt = 62, Em = H + 1.4, Y = function (m) { return yb - (yb - yt) * m * m / (Em * Em); }; line(svg, x0, yt, x0, yb, c.muted, 2.5); line(svg, x0 + L * sc, yt, x0 + L * sc, yb, c.muted, 2.5); line(svg, x0, yb, x0 + L * sc, yb, c.muted, 2.5); for (i = 1; i <= H + 1; i++) { var P = [], u; for (u = 0; u <= 1.001; u += 0.01) P.push([x0 + u * L * sc, Y(i) - 7 * Math.sin(Math.PI * i * u)]); line(svg, x0, Y(i), x0 + L * sc, Y(i), c.faint, 1, '3 3'); poly(svg, P, function (x) { return x; }, function (y) { return y; }, { stroke: i <= H ? BLUE : AMBER, 'stroke-width': i <= H ? 1.8 : 2 }); } var xr = x0 + L * sc + 12; arrow(svg, xr, Y(H), xr, Y(H + 1), lam > 390 && lam < 760 ? wcol(lam) : c.ink, 3); txt(svg, xr + 6, (Y(H) + Y(H + 1)) / 2 + 4, num(1240 / lam, 1) + ' eV', { size: fs(9.5), fill: c.ink, anchor: 'start' }); txt(svg, x0 + L * sc / 2, 288, 'box of ' + num(L, 2) + ' nm', { size: fs(9.5), fill: c.ink2 });
      var X = two ? W / 2 + 46 : 48, o = { L: X, R: W - 14, T: two ? 20 : 316, B: two ? 180 : 396, x0: 0.7, x1: 5.3, y0: 250, y1: 850, xl: 'links', yl: 'swallowed (nm)' }, ax = axes(svg, c, fs, ext(o, { xt: [1, 2, 3, 4, 5].map(function (v) { return [v, String(v)]; }), yt: [[400, '400'], [600, '600'], [800, '800']] })); for (i = 390; i < 740; i += 10) box(svg, o.L, ax.Y(i + 10), o.R - o.L, ax.Y(i) - ax.Y(i + 10) + 0.5, wcol(i + 5), 0.22); poly(svg, [1, 2, 3, 4, 5].map(function (j) { return [j, Math.min(850, model(j))]; }), ax.X, ax.Y, { stroke: c.muted, 'stroke-width': 2, 'stroke-dasharray': '5 4' }); EX.forEach(function (v, j) { if (j) dot(svg, ax.X(j), ax.Y(v), j === n ? 7 : 4, j === n ? RED : c.ink2, c.surface); });
      var y2 = two ? 222 : 432, col = hue(xyzOf(function (l) { return Math.pow(10, -1.6 * gl(l, lam, 26)); }), null); box(svg, X, y2, 60, 34, col, 1, c.muted); txt(svg, X + 70, y2 + 21, 'what you see', { size: fs(10.5), fill: c.ink, anchor: 'start' });
      out.innerHTML = 'A chain with ' + n + ' link' + (n === 1 ? '' : 's') + ' has ' + N + ' shared electrons and swallows light around <strong>' + lam + ' nm</strong>. ' + (lam < 380 ? 'This is ultraviolet. The substance looks <strong>colourless</strong>.' : lam < 450 ? 'Violet is missing. It looks <strong>yellow</strong>.' : lam < 560 ? 'Green is missing. It looks <strong>pink to purple</strong>.' : lam < 700 ? 'Orange and red are missing. It looks <strong>blue</strong>.' : 'It swallows at the edge of infrared and leaves only a pale tint.') + NOTE + 'Points: chemists’ rule of thumb for simple dyes with a nitrogen at each end, about 100 nm per link. Dashed: electrons in a box without any adjustment. It gives the right trend, but too much per link.</span>';
    }
    live(draw);
  }); };

  /* Figure: pulse oximeter */
  FIG['fig-sc3-oxi'] = function (figEl) { mk(figEl, function (q) {
    // absorption of blood dye without and with oxygen, 1/(cm mol/L), rounded from tables
    var T = [[620, 6510, 942], [640, 4345, 442], [660, 3227, 320], [680, 2407, 278], [700, 1794, 290], [720, 1326, 348], [740, 1116, 446], [760, 1549, 586], [780, 1075, 710], [800, 762, 816], [820, 694, 916], [840, 692, 1022], [860, 691, 1092], [880, 726, 1154], [900, 762, 1198], [920, 775, 1220], [940, 693, 1214], [960, 560, 1200]], s = 97, nz = 10, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sc3-s', 'Blood loaded with oxygen', 60, 100, 1, s, '%', function (x) { s = x; draw(); }); sld(ctr, 'sc3-z', 'Movement and noise', 0, 100, 1, nz, '%', function (x) { nz = x; draw(); }); var out = readout(q); function ab(l, f) { var i = T.findIndex(function (t) { return t[0] >= l; }), a = T[Math.max(0, i - 1)], b = T[i], u = b === a ? 0 : (l - a[0]) / (b[0] - a[0]), g = function (j) { return a[j] + u * (b[j] - a[j]); }; return (1 - f) * g(1) + f * g(2); }
    function draw() {
      var f = s / 100, c = C(), P = panes(q, 2, 250), S = newSVG(w, q, P.H, 'Absorption of blood and the two pulses'), svg = S.svg, fs = S.fs, a = P.P[0], b = P.P[1], o = ext(a, { x0: 620, x1: 960, y0: 2.3, y1: 3.9, xl: 'wavelength (nm)', yl: 'absorption' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(650, 950, 4), yt: [] })); [[1, RED, 'with oxygen'], [0, BLUE, 'without']].forEach(function (z) { fplot(svg, ax, o, function (l) { return Math.log10(ab(l, z[0])); }, { stroke: z[1], 'stroke-width': 2.2 }); }); fplot(svg, ax, o, function (l) { return Math.log10(ab(l, f)); }, { stroke: c.ink, 'stroke-width': 2, 'stroke-dasharray': '5 4' }); [660, 940].forEach(function (l) { vline(svg, ax, o, l, c.muted); dot(svg, ax.X(l), ax.Y(Math.log10(ab(l, f))), 5, c.ink, c.surface); }); vleg(svg, [[RED, 'with oxygen'], [BLUE, 'without oxygen'], [c.ink, 'this blood']], a.L + (a.R - a.L) * 0.42, a.T + 12, fs, c.ink2);
      var u = ext(b, { x0: 0, x1: 4, y0: 0, y1: 2, xl: 'time (s)', yl: '' }), bx = axes(svg, c, fs, ext(u, { xt: niceTicks(0, 4, 4), yt: [] })), r = warm(4), A1 = ab(660, f), A2 = ab(940, f), k = 0.62 / 1500, sr = 0, sx = 0, sy = 0; [[1.12, A1, '#dc2626', 'red, 660 nm'], [0.12, A2, '#7c3aed', 'infrared, 940 nm']].forEach(function (z) { var Q = [], t; for (t = 0; t <= 4.001; t += 0.02) { var p = (t * 1.2) % 1, h = Math.pow(Math.sin(Math.PI * Math.pow(p, 0.55)), 2) + 0.22 * gl(p, 0.62, 0.07); Q.push([t, z[0] + 0.12 + Math.min(0.68, z[1] * k * h * 0.75) + nz / 100 * 0.12 * (gauss(r) * 0.4 + Math.sin(t * 2.3 + z[0]))]); } poly(svg, Q, bx.X, bx.Y, { stroke: z[2], 'stroke-width': 2 }); txt(svg, b.R - 4, bx.Y(z[0] + 0.84) + 4, z[3], { size: fs(10), fill: z[2], anchor: 'end', weight: 600 }); });
      var R = A1 / A2; out.innerHTML = 'Ratio of the pulses, red to infrared: <strong>' + num(R, 2) + '</strong>. From it the instrument reads a saturation of <strong>' + s + '%</strong>. ' + (s >= 95 ? 'This is the normal range at sea level.' : s >= 90 ? 'This is low. A doctor would look into it.' : 'This is <strong>dangerously low</strong>.') + (nz > 60 ? ' With so much trembling a real device would hesitate or be wrong.' : '') + NOTE + 'Ratio calculated from the pure absorption. Light is also scattered in tissue, therefore real devices use a table measured on volunteers. The pulse curves are drawn schematically. Vertical scale on the left is logarithmic.</span>';
    }
    live(draw);
  }); };

  /* Figure: limits */
  FIG['fig-sc3-limit'] = function (figEl) { mk(figEl, function (q) {
    var st = 0.3, nz = 0.3, tr = 1.2, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sc3-t', 'Stray light', 0, 3, 0.05, st, '%', function (x) { st = x; draw(); }); sld(ctr, 'sc3-e', 'Noise', 0, 1, 0.05, nz, '%', function (x) { nz = x; draw(); }); sld(ctr, 'sc3-a', 'True absorbance of the sample', 0.02, 4, 0.02, tr, '', function (x) { tr = x; draw(); }); var out = readout(q);
    function me(a) { var s = st / 100; return -Math.log10((Math.pow(10, -a) + s) / (1 + s)); } function err(a) { var T = Math.pow(10, -a), n = nz / 100, sl = Math.log(10) * Math.max(1e-9, T); return Math.hypot(n / sl, n / Math.log(10)) / a; }
    function draw() {
      var c = C(), P = panes(q, 2, 250), S = newSVG(w, q, P.H, 'Calibration curve and error'), svg = S.svg, fs = S.fs, a = P.P[0], b = P.P[1], o = ext(a, { x0: 0, x1: 4, y0: 0, y1: 4, xl: 'true absorbance', yl: 'shown' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 4, 4), yt: niceTicks(0, 4, 4) })), r = warm(2), g; line(svg, ax.X(0), ax.Y(0), ax.X(4), ax.Y(4), c.muted, 1.5, '5 4'); g = clipO(svg, o); fplot(g, ax, o, me, { stroke: PURPLE, 'stroke-width': 2.5 }); for (var x = 0.1; x < 4; x += 0.2) { var T = Math.pow(10, -x), s = st / 100, v = (T + s + nz / 100 * gauss(r)) / (1 + s + nz / 100 * gauss(r)); dot(g, ax.X(x), ax.Y(v > 1e-5 ? -Math.log10(v) : 5), 3, c.ink2); } dot(svg, ax.X(tr), ax.Y(me(tr)), 7, RED, c.surface);
      function tot(a) { return 100 * Math.hypot(err(a), (me(a) - a) / a); } var u = ext(b, { x0: 0, x1: 4, y0: 0, y1: 40, xl: 'true absorbance', yl: 'error of the result' }), bx = axes(svg, c, fs, ext(u, { xt: niceTicks(0, 4, 4), yt: [[0, '0%'], [20, '20%'], [40, '40%']] })), i, lo = null, hi = null; for (i = 0.02; i <= 4; i += 0.02) if (tot(i) < 5) { if (lo === null) lo = i; hi = i; } if (lo !== null) box(svg, bx.X(lo), b.T, bx.X(hi) - bx.X(lo), b.B - b.T, GREEN, 0.13); g = clipO(svg, u); fplot(g, bx, u, function (x) { return Math.min(60, tot(Math.max(0.01, x))); }, { stroke: RED, 'stroke-width': 2.5 });
      var e = tot(tr); out.innerHTML = 'True: ' + num(tr, 2) + ', shown: <strong>' + num(me(tr), 2) + '</strong>. Expected error about <strong>' + (e > 100 ? 'over 100' : p2(e)) + '%</strong>. ' + (e < 5 ? 'You can trust this.' : tr > 1 ? '<strong>Dilute the sample</strong> and measure again.' : '<strong>Take a longer path</strong> or a stronger sample.') + (lo === null ? ' With this instrument there is no range with less than 5% error.' : ' Below 5% error lies the green range from ' + num(lo, 2) + ' to ' + num(hi, 2) + '.') + NOTE + 'Stray light and noise as shares of the light without a sample. The error adds the shift by stray light and a typical noise.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-sc3'] = function (figEl) { quiz(figEl, [
    ['A pane lets half the light through. How much do two let through?', 'A quarter', 'Nothing', 'Half', 'All', 'Each takes half of what arrives.'],
    ['What does an absorbance of 2 mean?', 'A hundredth is left', 'Half is left', 'Two per cent is swallowed', 'Nothing is swallowed', 'Two powers of ten are lost.'],
    ['On what does absorbance depend?', 'On greed, concentration and path', 'Only on the lamp', 'On the weight of the glass', 'On the time of day', 'A = ε c l.'],
    ['Which colour does a purple liquid swallow most?', 'Green', 'Purple', 'Red', 'None', 'You see what is left over.'],
    ['What happens if the chain of a dye is lengthened?', 'It swallows longer waves', 'It swallows shorter waves', 'It becomes a gas', 'Nothing', 'A longer box has closer steps.'],
    ['Why are carrots orange?', 'Carotene has a long chain of double bonds', 'They contain iron', 'They glow', 'They contain gold', 'Eleven double bonds in a row swallow blue.'],
    ['What was Aoyagi’s idea?', 'To use only the pulsing part of the light', 'To take more blood', 'To measure at night', 'To warm the ear', 'Only the arteries beat.'],
    ['Why does an oximeter need two colours?', 'To compare blood with and without oxygen', 'For decoration', 'For safety', 'Because one lamp may fail', 'Two unknowns need two measurements.'],
    ['Why does the curve bend for strong samples?', 'Because of stray light', 'Because light gets tired', 'Because the glass melts', 'It never bends', 'The stray light is then as bright as the signal.'],
    ['What does one do with a sample that is too strong?', 'Dilute it', 'Throw it away', 'Heat it', 'Freeze it', 'The best range is about 0.1 to 1.']
  ]); };
})();
