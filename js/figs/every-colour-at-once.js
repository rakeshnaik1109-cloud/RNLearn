/* ==========================================================================
   RNLearn — Spectroscopy: Reading Light | Every Colour at Once, Part 5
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
  var SER_PART = 5;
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
  var ERAS = [{ name: 'By eye', color: '#7c3aed' }, { name: 'With computers', color: '#2563eb' }, { name: 'Everywhere', color: '#0d9488' }];
  var EVENTS = [
    { year: '1881', icon: '🪞', era: 0, sec: 3, title: 'Two paths of light', text: 'Albert Michelson builds his interferometer.' },
    { year: '1890s', icon: '👁️', era: 0, sec: 3, title: 'Double lines', text: 'Michelson concludes from the fading of the stripes how lines are built.' },
    { year: '1949', icon: '📄', era: 1, sec: 5, title: 'All at once', text: 'Peter Fellgett describes the gain in his doctoral thesis.' },
    { year: '1965', icon: '💻', era: 1, sec: 1, title: 'A fast way', text: 'James Cooley and John Tukey publish their method for the Fourier transform.' },
    { year: '1966', icon: '🪐', era: 1, sec: 1, title: 'Venus and Mars', text: 'Janine and Pierre Connes publish infrared spectra of planets.' },
    { year: '1969', icon: '🧪', era: 2, sec: 1, title: 'Into the laboratory', text: 'The first instruments with a built-in small computer are sold.' },
    { year: '2006', icon: '🛰️', era: 2, sec: 6, title: 'In orbit', text: 'The weather satellite MetOp-A carries such an instrument and scans the air of the whole Earth.' }
  ];
  FIG['fig-sc5-timeline'] = function (figEl) {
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
  /* Figure: moving mirror */
  FIG['fig-sc5-mirror'] = function (figEl) { mk(figEl, function (q) {
    // sources: list of [wavenumber per cm, strength, width]
    var N = ['Laser', 'Two lines', 'Lamp', 'Lamp through gas'], k = 0, x = 14, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, N, function (i) { k = i; draw(); }); sld(ctr, 'sc5-x', 'Position of the mirror', -50, 50, 0.1, x, 'µm', function (v) { x = v; draw(); }); var out = readout(q), Q = [];
    function B(n) { return k === 0 ? gl(n, 2000, 4) : k === 1 ? gl(n, 1900, 4) + gl(n, 2100, 4) : gl(n, 2000, 620) * (k === 3 ? 1 - 0.95 * gl(n, 2350, 45) - 0.8 * gl(n, 1600, 60) : 1); }
    [0, 1, 2, 3].forEach(function (j) { k = j; var A = [], s, n, T = 0; for (n = 600; n <= 3800; n += 4) T += B(n); for (s = 0; s <= 1000; s++) { var d = (s / 10) * 1e-4, v = 0; for (n = 600; n <= 3800; n += 4) v += B(n) * (1 + Math.cos(2 * Math.PI * n * d)); A.push(v / T / 2); } Q.push(A); }); k = 0; function I(m) { var s = Math.min(1000, Math.round(Math.abs(2 * m) * 10)); return Q[k][s]; }
    function draw() {
      set(k); var c = C(), W0 = w.clientWidth || 800, two = W0 > 560, S = newSVG(w, q, two ? 370 : 470, 'Interferometer with a moving mirror, its signal and the spectrum'), svg = S.svg, fs = S.fs, W = S.W, bx = two ? 190 : W / 2 - 20, by = 118, mx = bx + 88 + x * 0.55, v = I(x), col = '#dc2626';
      box(svg, bx - 118, by - 13, 30, 26, c.ink2, 1); txt(svg, bx - 103, by + 28, 'source', { size: fs(9.5), fill: c.ink2 }); line(svg, bx - 88, by, bx, by, col, 3); line(svg, bx, by, bx, 34, col, 2); line(svg, bx, by, mx, by, col, 2); line(svg, bx, by, bx, by + 50, col, 0.6 + 5 * v); line(svg, bx - 18, by + 18, bx + 18, by - 18, '#60a5fa', 4); box(svg, bx - 24, 26, 48, 8, c.ink2); box(svg, mx, by - 24, 8, 48, c.ink2); arrow(svg, mx + 14, by - 32, mx + 34, by - 32, c.muted, 1.5); arrow(svg, mx + 12, by - 32, mx - 8, by - 32, c.muted, 1.5); box(svg, bx - 14, by + 50, 28, 16, hue([v * 1, v * 1, v * 1], 1.3), 1, c.ink2); txt(svg, bx + 20, by + 63, 'detector', { size: fs(9.5), fill: c.ink2, anchor: 'start' });
      var o = { L: two ? W * 0.47 : 34, R: W - 14, T: two ? 24 : 206, B: two ? 156 : 300, x0: 1000, x1: 3000, y0: 0, y1: 1.1, xl: 'wavenumber (per cm)', yl: 'spectrum' }, ax = axes(svg, c, fs, ext(o, { xt: niceTicks(1000, 3000, 4), yt: [] })); fplot(svg, ax, o, B, { stroke: PURPLE, 'stroke-width': 2.2 }, 700); var u = { L: 34, R: W - 14, T: two ? 212 : 350, B: two ? 322 : 424, x0: -50, x1: 50, y0: 0, y1: 1.08, xl: 'position of the mirror (µm)', yl: 'signal' }, ux = axes(svg, c, fs, ext(u, { xt: niceTicks(-50, 50, 5), yt: [] })); fplot(svg, ux, u, I, { stroke: RED, 'stroke-width': 1.5 }, 1000); dot(svg, ux.X(x), ux.Y(v), 7, AMBER, c.surface);
      out.innerHTML = 'The detector receives <strong>' + num(100 * v, 0) + '%</strong> of the light. ' + ['One colour gives an <strong>even beat</strong>. Every 2.5 µm of mirror movement it is bright again, half a wavelength.', 'Two beats swell and fade. Every 25 µm they cancel each other.', 'Many colours agree only at zero, where <strong>a high peak</strong> stands. Beside it they cancel.', 'The gas has cut two gaps in the spectrum. In the signal they appear as a <strong>faint, long trembling</strong> beside the peak.'][k] + NOTE + 'Signal calculated from the spectrum shown. The movement of the mirror is drawn far too large.</span>';
    }
    live(draw);
  }); };

  /* Figure: path length and apodisation */
  FIG['fig-sc5-path'] = function (figEl) { mk(figEl, function (q) {
    var D = 0.6, s = 1, ap = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Abrupt end', 'Gentle end'], function (i) { ap = i; draw(); }); sld(ctr, 'sc5-d', 'Greatest path difference', 0.1, 4, 0.05, D, 'cm', function (x) { D = x; draw(); }); sld(ctr, 'sc5-s', 'Distance of the two lines', 0.3, 4, 0.1, s, 'per cm', function (x) { s = x; draw(); }); var out = readout(q);
    function sinc(x) { return Math.abs(x) < 1e-6 ? 1 : Math.sin(x) / x; } function L(n) { var a = 2 * Math.PI * n * D; return ap ? sinc(a) + 0.5 * sinc(a - Math.PI) + 0.5 * sinc(a + Math.PI) : sinc(a); }
    function draw() {
      set(ap); var c = C(), P = panes(q, 2, 240), S = newSVG(w, q, P.H, 'Signal of two lines and the calculated spectrum'), svg = S.svg, fs = S.fs, a = P.P[0], b = P.P[1], o = ext(a, { x0: 0, x1: 4, y0: -1.1, y1: 1.1, xl: 'path difference (cm)', yl: 'signal' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 4, 4), yt: [] })), f0 = 12; function W(x) { return x > D ? 0 : ap ? 0.5 + 0.5 * Math.cos(Math.PI * x / D) : 1; } function g(x) { return (Math.cos(2 * Math.PI * (f0 - s / 2) * x) + 0.6 * Math.cos(2 * Math.PI * (f0 + s / 2) * x)) / 1.6; } fplot(svg, ax, o, g, { stroke: c.faint, 'stroke-width': 1 }, 1200); fplot(svg, ax, ext(o, { x1: D }), function (x) { return g(x) * W(x); }, { stroke: RED, 'stroke-width': 1.6 }, 900); fplot(svg, ax, ext(o, { x1: D }), W, { stroke: AMBER, 'stroke-width': 2 }); vline(svg, ax, o, D, AMBER);
      var u = ext(b, { x0: -5, x1: 5, y0: -0.35, y1: 1.2, xl: 'wavenumber (per cm, from the centre)', yl: 'spectrum' }), bx = axes(svg, c, fs, ext(u, { xt: niceTicks(-5, 5, 5), yt: [[0, '0']] })), F = function (n) { return L(n + s / 2) + 0.6 * L(n - s / 2); }; hline(svg, bx, u, 0, c.faint); [[-s / 2, 1], [s / 2, 0.6]].forEach(function (z) { line(svg, bx.X(z[0]), bx.Y(0), bx.X(z[0]), bx.Y(z[1]), GREEN, 2.5); }); var cl = clipO(svg, u); fplot(cl, bx, u, F, { stroke: PURPLE, 'stroke-width': 2.3 }, 900);
      var need = (ap ? 2 : 1.21) / 2 / D, sep = s > need * 1.0; out.innerHTML = 'With ' + num(D, 2) + ' cm the finest detail is about <strong>' + num(1 / D * (ap ? 1.0 : 0.6), 2) + ' per cm</strong>. ' + (sep ? 'The two lines are <strong>separate</strong>.' : 'The two lines still look like <strong>one</strong>.') + (ap ? ' The ripples are gone, but the lines are broader.' : ' The ripples beside the lines, some even below zero, are <strong>not real</strong>. They come from the abrupt end.') + NOTE + 'Green: the true lines. Orange: the weight given to the signal. Left, the beat is drawn far slower than for real infrared light.</span>';
    }
    live(draw);
  }); };

  /* Figure: race */
  FIG['fig-sc5-race'] = function (figEl) { mk(figEl, function (q) {
    var ns = 0, lt = 1, n = 256, seed = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Noise from the detector', 'Noise from the light'], function (i) { ns = i; draw(); }); sld(ctr, 'sc5-t', 'Measuring time', 0, 3, 0.1, lt, '', function (x) { lt = x; draw(); }); btn('Measure again', div('', ctr)).addEventListener('click', function () { seed++; draw(); }); var out = readout(q), TR = [], i, sum = 0; for (i = 0; i < n; i++) { TR.push(gl(i, 60, 3) + 0.45 * gl(i, 100, 2.5) + 0.12 * gl(i, 140, 3) + 0.7 * gl(i, 190, 5) + 0.05); sum += TR[i]; }
    function draw() {
      set(ns); var t = Math.pow(10, lt), r = warm(seed * 7 + 3), c = C(), P = panes(q, 2, 230), S = newSVG(w, q, P.H, 'Spectra from a grating and from a moving mirror'), svg = S.svg, fs = S.fs, A = [], B = [], ea = 0, eb = 0; setVal(ctr, 'sc5-t', p2(t) + ' s');
      // light rate per colour 40/s; detector noise 6 per root second; the mirror instrument sees half of the light
      for (i = 0; i < n; i++) { var ta = t / n, sa = ns ? Math.sqrt(40 * TR[i] * ta + 1e-6) : 6 * Math.sqrt(ta) * 0.35, va = TR[i] + sa * gauss(r) / (40 * ta), sb = ns ? Math.sqrt(40 * sum * t / 2) * 2 : 6 * Math.sqrt(t) * 0.35 * 2 * 1.4, vb = TR[i] + sb * gauss(r) / (40 * t); A.push([i, va]); B.push([i, vb]); ea += Math.pow(va - TR[i], 2); eb += Math.pow(vb - TR[i], 2); } ea = Math.sqrt(ea / n); eb = Math.sqrt(eb / n);
      [[P.P[0], A, BLUE, 'grating, one colour at a time', ea], [P.P[1], B, RED, 'moving mirror, all at once', eb]].forEach(function (z) { var o = ext(z[0], { x0: 0, x1: n, y0: -0.4, y1: 1.5, xl: 'colour', yl: 'signal' }), ax = axes(svg, c, fs, ext(o, { xt: [], yt: [[0, '0'], [1, '1']] })), g = clipO(svg, o); poly(g, z[1], ax.X, ax.Y, { stroke: z[2], 'stroke-width': 1.2 }); poly(g, TR.map(function (v, j) { return [j, v]; }), ax.X, ax.Y, { stroke: c.ink, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }); txt(svg, (o.L + o.R) / 2, o.T - 4, z[3], { size: fs(10.5), fill: c.ink, weight: 600 }); });
      var g0 = ea / eb; out.innerHTML = 'Same lamp, same ' + p2(t) + ' seconds. The noise of the mirror instrument is <strong>' + (g0 > 1 ? num(g0, 1) + ' times smaller' : num(1 / g0, 1) + ' times larger') + '</strong>. ' + (ns ? 'Now each photon of a bright line also brings noise into all other colours. The advantage is ' + (g0 > 1.3 ? 'small' : 'gone') + ', and the weak line suffers most.' : 'The detector hums all the time. Whoever sees each colour 256 times longer beats the hum.') + NOTE + 'Simulated with 256 colours. Black dashed: the true spectrum. Both instruments receive the same light. The mirror instrument loses half of it at its divider.</span>';
    }
    live(draw);
  }); };

  /* Figure: air */
  FIG['fig-sc5-air'] = function (figEl) { mk(figEl, function (q) {
    var hu = 0, co = 0, mode = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['The two measurements', 'Divided'], function (i) { mode = i; draw(); }); sld(ctr, 'sc5-h', 'Change of humidity between them', -50, 50, 5, hu, '%', function (x) { hu = x; draw(); }); sld(ctr, 'sc5-c', 'Change of carbon dioxide', -50, 100, 5, co, '%', function (x) { co = x; draw(); }); var out = readout(q), r = warm(21), WL = [], i; for (i = 0; i < 60; i++) WL.push([1595 + (i % 2 ? 1 : -1) * (12 + 260 * Math.pow(r(), 0.9)), 0.12 + 0.5 * r() * r(), 2.5]); for (i = 0; i < 34; i++) WL.push([3750 + (i % 2 ? 1 : -1) * (10 + 170 * r()), 0.1 + 0.4 * r() * r(), 2.5]);
    var N = [], n; for (n = 600; n <= 4000; n += 3) { var tw = 0, tc = 0.75 * (gl(n, 2338, 14) + gl(n, 2362, 9)) + 0.5 * gl(n, 667, 5); WL.forEach(function (z) { tw += z[1] * lor(n, z[0], z[2]); }); var lamp = gl(n, 1900, 1050) * (1 - 0.25 * gl(n, 1250, 60) - 0.15 * gl(n, 2900, 40)) * Math.min(1, (n - 560) / 200), sm = 0.35 * lor(n, 3340, 0) + 0; sm = 1 - (0.5 * gl(n, 2930, 28) + 0.35 * gl(n, 2855, 18) + 0.75 * gl(n, 1735, 13) + 0.35 * gl(n, 1455, 14) + 0.6 * gl(n, 1240, 22) + 0.4 * gl(n, 1100, 26)); N.push([n, lamp, tw, tc, sm]); }
    function draw() {
      set(mode); var c = C(), S = newSVG(w, q, 300, 'Infrared spectrum with lines of the air'), svg = S.svg, fs = S.fs, o = wide({ L: 44, R: S.W - 14, T: 28, B: 252, x0: 4000, x1: 600, y0: 0, y1: 1.25, xl: 'wavenumber (per cm)', yl: mode ? 'light through the sample' : 'light' }, S.W, 860, 44), ax = axes(svg, c, fs, ext(o, { xt: (S.W < 520 ? [3500, 2500, 1500] : [4000, 3500, 3000, 2500, 2000, 1500, 1000]).map(function (v) { return [v, num(v / 1000, 1).replace('.', ',') + '00']; }), yt: mode ? [[0, '0%'], [0.5, '50%'], [1, '100%']] : [] })), g = clipO(svg, o), E = [], F = [], R = []; N.forEach(function (z) { var a = z[1] * Math.exp(-z[2] - z[3]), b = z[1] * z[4] * Math.exp(-z[2] * (1 + hu / 100) - z[3] * (1 + co / 100)); E.push([z[0], a]); F.push([z[0], b]); R.push([z[0], b / a]); }); if (mode) { poly(g, N.map(function (z) { return [z[0], z[4]]; }), ax.X, ax.Y, { stroke: c.faint, 'stroke-width': 4 }); poly(g, R, ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.6 }); vleg(svg, [[RED, 'result'], [c.faint, 'true sample']], o.L + 12, o.T + 6, fs, c.ink2); } else { poly(g, E, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 1.5 }); poly(g, F, ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.5 }); vleg(svg, [[BLUE, 'without the sample'], [RED, 'with the sample']], o.L + 12, o.T + 6, fs, c.ink2); } if (!mode || hu || co) { txt(svg, ax.X(1600), o.T - 10, 'water', { size: fs(9.5), fill: c.ink2 }); txt(svg, ax.X(2350), o.T - 10, S.W < 520 ? 'CO₂' : 'carbon dioxide', { size: fs(9.5), fill: c.ink2 }); txt(svg, ax.X(3720), o.T - 10, 'water', { size: fs(9.5), fill: c.ink2 }); }
      out.innerHTML = !mode ? 'Both curves are full of lines from the <strong>air</strong>. The sample hides in the small differences. Press “Divided”.' : !hu && !co ? 'Lamp and air are gone. <strong>What remains is the sample</strong>, here a simple ester.' : 'The air has changed, and its lines remain in the result: ' + [hu ? 'water as ' + (hu > 0 ? 'dips' : 'peaks') : '', co ? 'carbon dioxide as a ' + (co > 0 ? 'dip' : 'peak') : ''].filter(Boolean).join(', ') + '. <strong>They do not belong to the sample.</strong>'; out.innerHTML += NOTE + 'Invented sample and simplified lines of air at the right places. Real water vapour has many more.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-sc5'] = function (figEl) { quiz(figEl, [
    ['What moves in this spectrometer?', 'A mirror', 'A prism', 'The lamp', 'The detector', 'It changes the path difference.'],
    ['What does light of one colour give on the detector?', 'An even up and down', 'A single peak', 'Nothing', 'Random noise', 'Its beat tells the wavelength.'],
    ['Why does white light give a high peak at one place?', 'Only there do all colours agree', 'The lamp flashes there', 'The mirror is dirty', 'The detector starts there', 'Where both paths are equal.'],
    ['How does one get the spectrum from the signal?', 'With a Fourier transform', 'With a ruler', 'By photographing', 'By weighing', 'It asks how much of each beat is in it.'],
    ['What is needed for finer detail?', 'A longer path', 'A brighter lamp', 'A smaller mirror', 'A warmer room', 'Detail is one divided by the path difference.'],
    ['Where do the ripples beside a line come from?', 'From the abrupt end of the signal', 'From the sample', 'From the Sun', 'From dust', 'A gentle end removes them.'],
    ['When does measuring all at once pay off?', 'When the noise comes from the detector', 'Always', 'Never', 'Only at night', 'As in the infrared.'],
    ['Why does one measure once without the sample?', 'To divide out lamp and air', 'To save time', 'To cool the lamp', 'For practice', 'What is the same in both disappears.'],
    ['What are sharp lines near 1,600 that remain in the result?', 'Water vapour from the air', 'Gold', 'The laser', 'Always the sample', 'The air has changed between the measurements.'],
    ['Whose planets’ spectra made the method famous?', 'Those of Janine and Pierre Connes', 'Those of Isaac Newton', 'Those of Robert Bunsen', 'Those of August Beer', 'Venus and Mars, 1966.']
  ]); };
})();
