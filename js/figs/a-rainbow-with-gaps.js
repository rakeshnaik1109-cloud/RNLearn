/* ==========================================================================
   RNLearn — Spectroscopy: Reading Light | A Rainbow with Gaps, Part 1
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
  var SER_PART = 1;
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
  var ERAS = [{ name: 'Dark lines', color: '#1e293b' }, { name: 'Flames', color: '#d97706' }, { name: 'The sky', color: '#2563eb' }];
  var EVENTS = [
    { year: '1802', icon: '🔪', era: 0, sec: 1, title: 'A few dark lines', text: 'William Hyde Wollaston notices gaps in the rainbow and takes them for borders of colours.' },
    { year: '1814', icon: '🔭', era: 0, sec: 1, title: 'Hundreds of them', text: 'Joseph Fraunhofer maps the lines and gives the strongest ones letters.' },
    { year: '1859', icon: '🔥', era: 1, sec: 4, title: 'Two sides of one thing', text: 'Gustav Kirchhoff finds that a gas swallows the same colours it gives off.' },
    { year: '1860', icon: '💧', era: 1, sec: 6, title: 'Sky blue', text: 'Robert Bunsen and Gustav Kirchhoff discover caesium in mineral water.' },
    { year: '1868', icon: '🌞', era: 2, sec: 6, title: 'A yellow stranger', text: 'Jules Janssen and Norman Lockyer see a line of the Sun that belongs to no known element.' },
    { year: '1895', icon: '🎈', era: 2, sec: 6, title: 'Helium on Earth', text: 'William Ramsay finds the gas in a uranium mineral.' },
    { year: '1925', icon: '⭐', era: 2, sec: 5, title: 'Mostly hydrogen', text: 'Cecilia Payne shows that stars consist above all of hydrogen and helium.' }
  ];
  FIG['fig-sc1-timeline'] = function (figEl) {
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
  /* Figure: flames */
  FIG['fig-sc1-flame'] = function (figEl) { mk(figEl, function (q) {
    var N = ['Sodium', 'Lithium', 'Potassium', 'Calcium', 'Strontium', 'Caesium'], k = 0, s = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, N, function (i) { k = i; draw(); }); sld(ctr, 'sc1-s', 'Trace of sodium', 0, 100, 1, s, '%', function (x) { s = x; draw(); }); var out = readout(q);
    // broad glows of molecules in the flame, which colour it as much as the atoms do
    var GLOW = { Calcium: [[554, 5, 0.5], [622, 8, 1]], Strontium: [[606, 5, 1], [646, 12, 0.8], [682, 10, 0.8]] };
    function draw() {
      set(k); var c = C(), S = newSVG(w, q, (w.clientWidth || 800) < 520 ? 300 : 190, 'A coloured flame and its lines'), svg = S.svg, fs = S.fs, el0 = N[k], L = LINES[el0], nar = S.W < 520, x0 = nar ? 12 : 170, W = S.W - x0 - 14, y = nar ? 190 : 80; function f(l) { var v = 0; L.forEach(function (z) { v = Math.max(v, Math.pow(z[1], 0.5) * gl(l, z[0], 0.9)); }); (GLOW[el0] || []).forEach(function (z) { v = Math.max(v, 0.75 * z[2] * gl(l, z[0], z[1])); }); if (s) v = Math.max(v, Math.min(1, Math.pow(s / 100, 0.3)) * Math.max(gl(l, 589, 0.9), gl(l, 589.6, 0.9))); return v; }
      var X = [0, 0, 0]; L.concat(s ? [[589.3, s / 100 * 6]] : []).forEach(function (z) { var e = eye(z[0]); [0, 1, 2].forEach(function (i) { X[i] += e[i] * z[1] * (GLOW[el0] && z[0] !== 589.3 ? 0.25 : 1); }); }); (GLOW[el0] || []).forEach(function (z) { var e = eye(z[0]); [0, 1, 2].forEach(function (i) { X[i] += e[i] * z[2] * 1.2; }); }); if (el0 === 'Potassium') { var ek = eye(700), eb = eye(420); [0, 1, 2].forEach(function (i) { X[i] += 0.8 * ek[i] + 0.12 * eb[i]; }); } var col = hue(X), fx = nar ? S.W / 2 : 84;
      function flame(h, r, cl, op) { el('path', { d: 'M' + fx + ' ' + (150 - h) + 'C' + (fx + r * 0.5) + ' ' + (150 - h * 0.6) + ' ' + (fx + r) + ' ' + (150 - h * 0.35) + ' ' + (fx + r * 0.55) + ' 150H' + (fx - r * 0.55) + 'C' + (fx - r) + ' ' + (150 - h * 0.35) + ' ' + (fx - r * 0.5) + ' ' + (150 - h * 0.6) + ' ' + fx + ' ' + (150 - h), fill: cl, 'fill-opacity': op }, svg); } box(svg, fx - 60, 8, 120, 164, '#0b0d12'); flame(126, 38, col, 0.55); flame(92, 26, col, 0.9); flame(44, 13, '#93c5fd', 0.9); box(svg, fx - 11, 150, 22, 22, '#64748b');
      band(svg, x0, y, W, 60, 390, 780, f, 900); box(svg, x0, y, W, 60, 'none', 0, c.muted); var ax = axes(svg, c, fs, { L: x0, R: x0 + W, T: y, B: y + 66, x0: 390, x1: 780, y0: 0, y1: 1, xt: niceTicks(400, 750, nar ? 4 : 7), yt: [], xl: 'wavelength (nm)', yl: '' });
      out.innerHTML = '<strong>' + el0 + '</strong>: strong lines at ' + L.slice(0, 3).map(function (z) { return num(z[0], 1); }).join(', ') + ' nm. ' + (s > 3 && k ? 'To the eye the yellow of sodium covers everything. In the spectrum the lines still stand <strong>side by side</strong>.' : GLOW[el0] ? 'The broad bands come from molecules that form in the flame.' : k === 2 ? 'One line at each end of the visible, together a pale violet.' : 'A pattern that no other element has.') + NOTE + 'The brightness of faint lines is raised so that they can be seen. The flame shows the calculated mixed colour.</span>';
    }
    live(draw);
  }); };

  /* Figure: Kirchhoff's cloud */
  FIG['fig-sc1-cloud'] = function (figEl) { mk(figEl, function (q) {
    var Tb = 5800, Tg = 4500, k = 0, n = 1, w = div('', q), ctr = div('fig-controls', q), N = ['Sodium', 'Hydrogen', 'Helium'], set = buttons(ctr, N, function (i) { k = i; draw(); }); sld(ctr, 'sc1-b', 'Temperature of the lamp', 0, 8000, 100, Tb, 'K', function (x) { Tb = x; draw(); }); sld(ctr, 'sc1-g', 'Temperature of the gas', 2500, 8000, 100, Tg, 'K', function (x) { Tg = x; draw(); }); sld(ctr, 'sc1-n', 'Amount of gas', 0, 3, 0.1, n, '', function (x) { n = x; draw(); }); var out = readout(q);
    function B(T, l) { return T < 800 ? 0 : planck(T, l); }
    function draw() {
      set(k); var c = C(), S = newSVG(w, q, 330, 'Lamp, gas cloud and the spectrum behind it'), svg = S.svg, fs = S.fs, L = LINES[N[k]]; function I(l) { var t = 0; L.forEach(function (z) { t += 4 * n * z[1] * gl(l, z[0], 1.6); }); var e = Math.exp(-t); return B(Tb, l) * e + B(Tg, l) * (1 - e); } var mx = 0, l; for (l = 390; l <= 750; l += 2) mx = Math.max(mx, B(Tb, l), n ? B(Tg, l) : 0); mx = mx || 1;
      var W = S.W, y = 46; function bc(T) { return T < 800 ? '#1e293b' : hue(xyzOf(function (l) { return planck(T, l); })); } dot(svg, 40, y, 24, bc(Tb), c.muted); arrow(svg, 70, y, W * 0.42, y, c.muted, 2); el('ellipse', { cx: W * 0.54, cy: y, rx: Math.min(70, W * 0.11), ry: 30, fill: bc(Tg), 'fill-opacity': 0.1 + n * 0.2, stroke: c.muted, 'stroke-dasharray': '4 3' }, svg); arrow(svg, W * 0.66, y, W * 0.84, y, c.muted, 2); shape(svg, [[W * 0.88, y + 20], [W * 0.88 + 40, y + 20], [W * 0.88 + 20, y - 16]], { fill: '#bfdbfe', 'fill-opacity': 0.6, stroke: c.muted }); txt(svg, 40, y + 40, 'lamp', { size: fs(9.5), fill: c.ink2 }); txt(svg, W * 0.54, y + 44, 'gas', { size: fs(9.5), fill: c.ink2 });
      band(svg, 44, 106, W - 58, 40, 390, 750, function (l) { return I(l) / mx; }, 900); var o = { L: 44, R: W - 14, T: 160, B: 286, x0: 390, x1: 750, y0: 0, y1: 1.08, xl: 'wavelength (nm)', yl: 'light' }, ax = axes(svg, c, fs, ext(o, { xt: niceTicks(400, 750, W < 520 ? 4 : 7), yt: [] })); if (Tb > 800) fplot(svg, ax, o, function (l) { return B(Tb, l) / mx; }, { stroke: c.faint, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }); fplot(svg, ax, o, function (l) { return Math.min(1.08, I(l) / mx); }, { stroke: RED, 'stroke-width': 2 }, 1000);
      out.innerHTML = n === 0 ? 'Without gas the lamp gives a <strong>rainbow without gaps</strong>.' : Tb < 800 ? 'The lamp is off. The hot gas alone shows <strong>bright lines</strong> on black.' : Math.abs(Tb - Tg) < 60 ? 'Lamp and gas are equally hot. <strong>The lines have vanished</strong>: the gas gives as much as it takes.' : Tb > Tg ? 'The gas is cooler than the lamp. It takes out more than it gives: <strong>dark lines</strong>, as in the Sun.' : 'The gas is hotter than the lamp. It adds light: <strong>bright lines</strong> on the rainbow.'; out.innerHTML += NOTE + 'Calculated from Planck’s law for lamp and gas. The lines are drawn far too broad, and it is not checked whether the gas has enough atoms on the right step at this temperature.</span>';
    }
    live(draw);
  }); };

  /* Figure: the Sun */
  FIG['fig-sc1-sun'] = function (figEl) { mk(figEl, function (q) {
    // strong dark lines of sunlight: wavelength, depth, width, letter, source
    var F = [[393.4, 1, 1.6, 'K', 'Calcium'], [396.8, 1, 1.5, 'H', 'Calcium'], [410.2, 0.5, 0.6, 'h', 'Hydrogen'], [422.7, 0.5, 0.5, 'g', 'Calcium'], [430.8, 0.7, 1.2, 'G', 'Iron'], [434, 0.5, 0.6, '', 'Hydrogen'], [438.4, 0.45, 0.4, 'd', 'Iron'], [486.1, 0.75, 0.7, 'F', 'Hydrogen'], [495.8, 0.35, 0.4, 'c', 'Iron'], [517.3, 0.6, 0.5, 'b', 'Magnesium'], [518.4, 0.65, 0.5, '', 'Magnesium'], [516.7, 0.5, 0.4, '', 'Magnesium'], [527, 0.55, 0.5, 'E', 'Iron'], [589, 0.75, 0.4, 'D', 'Sodium'], [589.6, 0.7, 0.4, '', 'Sodium'], [627.7, 0.25, 0.8, 'a', 'Oxygen (our air)'], [656.3, 0.8, 0.8, 'C', 'Hydrogen'], [686.7, 0.6, 1.4, 'B', 'Oxygen (our air)'], [759.4, 0.95, 2.2, 'A', 'Oxygen (our air)']], X = { Iron: [[430.8, 1], [438.4, 0.9], [495.8, 0.6], [527, 0.8], [404.6, 0.7], [516.7, 0.4]], Magnesium: [[516.7, 0.7], [517.3, 0.9], [518.4, 1]], 'Oxygen (our air)': [[627.7, 0.3], [686.7, 0.7], [759.4, 1]] }, N = ['Hydrogen', 'Sodium', 'Calcium', 'Iron', 'Magnesium', 'Helium', 'Oxygen (our air)'], k = 1, h = 50, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, N, function (i) { k = i; draw(); }); sld(ctr, 'sc1-h', 'Height of the Sun', 5, 90, 1, h, '°', function (x) { h = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); var c = C(), S = newSVG(w, q, 230, 'Sunlight with dark lines and the lines of an element'), svg = S.svg, fs = S.fs, W = S.W - 28, x0 = 14, m = 1 / Math.sin(rad(h)), L = X[N[k]] || LINES[N[k]], sx = function (l) { return x0 + (l - 385) / 390 * W; };
      band(svg, x0, 26, W, 62, 385, 775, function (l) { var v = 1; F.forEach(function (z) { var d = z[1]; if (z[4][0] === 'O') d = 1 - Math.pow(1 - Math.min(0.97, d * 0.75), m); v *= 1 - d * gl(l, z[0], z[2]); }); return 0.9 * v * Math.exp(-0.09 * m * Math.pow(550 / l, 4)); }, 1300); F.forEach(function (z) { if (z[3] && (S.W > 560 || 'KFDCBA'.indexOf(z[3]) >= 0)) txt(svg, sx(z[0]) + (z[3] === 'H' ? 4 : z[3] === 'K' ? -4 : 0), 18, z[3], { size: fs(10), fill: c.ink2 }); });
      band(svg, x0, 112, W, 46, 385, 775, function (l) { var v = 0; L.forEach(function (z) { v = Math.max(v, Math.pow(z[1], 0.5) * gl(l, z[0], 0.8)); }); return v; }, 1300); var hit = 0; L.forEach(function (z) { var ok = F.some(function (f) { return Math.abs(f[0] - z[0]) < 0.35; }); if (ok) hit++; line(svg, sx(z[0]), 90, sx(z[0]), 111, ok ? GREEN : RED, 1.5, ok ? null : '3 3'); }); axes(svg, c, fs, { L: x0, R: x0 + W, T: 112, B: 164, x0: 385, x1: 775, y0: 0, y1: 1, xt: niceTicks(400, 760, S.W < 520 ? 4 : 8), yt: [], xl: 'wavelength (nm)', yl: '' });
      out.innerHTML = '<strong>' + N[k] + '</strong>: ' + hit + ' of ' + L.length + ' strong lines have a dark partner in sunlight. ' + (k === 5 ? 'The yellow line at 587.6 nm lies <strong>beside</strong> the sodium lines. In ordinary sunlight it is missing. It shows only at the Sun’s edge.' : k === 6 ? 'They become darker when the Sun is low, because the light then crosses more air. <strong>They do not come from the Sun.</strong>' : hit === L.length ? 'All are there. The element is in the Sun.' : 'The others are too weak to show here.') + NOTE + 'Only the strongest of many thousands of lines, with rounded depths. Upper band: the Sun. Lower band: the element in the laboratory. Green: match. The letters are Fraunhofer’s. His G is a blend, with iron in it.</span>';
    }
    live(draw);
  }); };

  /* Figure: unknown sample */
  FIG['fig-sc1-unknown'] = function (figEl) { mk(figEl, function (q) {
    var N = ['Hydrogen', 'Helium', 'Lithium', 'Sodium', 'Mercury', 'Neon', 'Strontium', 'Caesium'], SM = [[3, 2], [4, 7], [0, 1], [5, 3, 6], [1, 4], [0, 2, 7], [6, 5], [1, 3]], sm = 0, on = {}, w = div('', q), ctr = div('fig-controls', q), row = div('', ctr), B = (row.style.cssText = ROW_CSS, N).map(function (n, i) { var b = btn(n, row); b.addEventListener('click', function () { on[i] = !on[i]; draw(); }); return b; }); var nb = btn('New sample', div('', ctr)); nb.addEventListener('click', function () { sm = (sm + 1) % SM.length; on = {}; draw(); }); var out = readout(q);
    function f(S) { return function (l) { var v = 0; S.forEach(function (i) { LINES[N[i]].forEach(function (z) { v = Math.max(v, Math.pow(z[1], 0.5) * gl(l, z[0], 0.9)); }); }); return v; }; }
    function draw() {
      B.forEach(function (b, i) { b.classList.toggle('active', !!on[i]); b.setAttribute('aria-pressed', !!on[i]); }); var c = C(), S = newSVG(w, q, 210, 'Spectrum of a sample and of your choice'), svg = S.svg, fs = S.fs, W = S.W - 28, x0 = 14, M = N.map(function (n, i) { return i; }).filter(function (i) { return on[i]; }), T = SM[sm]; txt(svg, x0, 16, 'the sample', { size: fs(10), fill: c.ink2, anchor: 'start' }); band(svg, x0, 22, W, 52, 395, 715, f(T), 1000); txt(svg, x0, 96, 'your choice', { size: fs(10), fill: c.ink2, anchor: 'start' }); band(svg, x0, 102, W, 52, 395, 715, f(M), 1000); axes(svg, c, fs, { L: x0, R: x0 + W, T: 102, B: 158, x0: 395, x1: 715, y0: 0, y1: 1, xt: niceTicks(400, 700, S.W < 520 ? 4 : 7), yt: [], xl: 'wavelength (nm)', yl: '' });
      var miss = T.filter(function (i) { return !on[i]; }).length, ex = M.filter(function (i) { return T.indexOf(i) < 0; }).length; out.innerHTML = 'Sample ' + (sm + 1) + '. ' + (!M.length ? 'It contains two or three elements. <strong>Which?</strong>' : !miss && !ex ? '<strong>Solved!</strong> It contains ' + T.map(function (i) { return N[i].toLowerCase(); }).join(' and ') + '.' : (ex ? ex + ' of your elements ' + (ex > 1 ? 'have' : 'has') + ' lines that the sample does not show. ' : 'So far everything fits. ') + (miss ? 'Some lines of the sample are still unexplained.' : '')) + NOTE + 'Strong visible lines only. The brightness of faint lines is raised.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-sc1'] = function (figEl) { quiz(figEl, [
    ['What did Fraunhofer see in sunlight?', 'Hundreds of dark lines', 'New colours', 'Nothing special', 'Sunspots only', 'He gave the strongest ones letters.'],
    ['Why does each element have its own lines?', 'Its electrons have their own energy steps', 'It has its own smell', 'Its atoms are coloured', 'It melts at another temperature', 'Light carries off the difference between two steps.'],
    ['When does a gas show dark lines?', 'When something hotter shines behind it', 'When it is hotter than the background', 'Always', 'When it is frozen', 'It takes more than it gives.'],
    ['What happens if gas and lamp are equally hot?', 'The lines vanish', 'The lines become blue', 'The lamp goes out', 'The lines double', 'It gives as much as it takes.'],
    ['What are Fraunhofer’s A and B lines?', 'Oxygen in our own air', 'Gold in the Sun', 'Faults in the glass', 'Helium', 'They grow stronger when the Sun is low.'],
    ['How was caesium found?', 'By two blue lines from mineral water', 'In a meteorite', 'By its weight', 'By its smell', 'Its name means sky blue.'],
    ['Where was helium seen first?', 'In the light of the Sun', 'In a balloon', 'In a mine', 'In the sea', 'In 1868, long before 1895.'],
    ['Calcium lines are the strongest in visible sunlight. What follows?', 'Not that the Sun is mostly calcium', 'That the Sun is mostly calcium', 'That the Sun is cold', 'That there is no hydrogen', 'Strength depends on temperature too.'],
    ['What did Cecilia Payne show?', 'That stars consist mostly of hydrogen', 'That stars are made of iron', 'That the Sun has no lines', 'That light has a weight', 'She was at first not believed.'],
    ['The strongest line of an element is missing in a sample. What does that mean?', 'The element is most likely not in it', 'There is very much of it', 'The device is upside down', 'Nothing', 'One also has to ask what is missing.']
  ]); };
})();
