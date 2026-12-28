/* ==========================================================================
   RNLearn — Spectroscopy: Reading Light | Bonds That Swing, Part 4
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
  var SER_PART = 4;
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
  var ERAS = [{ name: 'Warm rays', color: '#dc2626' }, { name: 'Molecules', color: '#d97706' }, { name: 'Applications', color: '#0d9488' }];
  var EVENTS = [
    { year: '1800', icon: '🌡️', era: 0, sec: 7, title: 'Beyond red', text: 'William Herschel finds that a thermometer rises beside the red end of the spectrum.' },
    { year: '1856', icon: '☀️', era: 0, sec: 1, title: 'Two cylinders', text: 'Eunice Foote sees that carbon dioxide becomes hottest in the sun.' },
    { year: '1861', icon: '🔥', era: 0, sec: 1, title: 'A tube full of gas', text: 'John Tyndall publishes how strongly gases swallow heat radiation.' },
    { year: '1905', icon: '📚', era: 1, sec: 5, title: 'A library of spectra', text: 'William Coblentz shows that groups of atoms have fixed places.' },
    { year: '1928', icon: '🔦', era: 1, sec: 7, title: 'The other side', text: 'C. V. Raman and K. S. Krishnan find vibrations in scattered visible light.' },
    { year: '1940s', icon: '🛞', era: 2, sec: 5, title: 'Into industry', text: 'Rubber and oil laboratories use the first ready-made infrared instruments.' },
    { year: '1969', icon: '🛰️', era: 2, sec: 4, title: 'From above', text: 'The satellite Nimbus 3 measures the bite of carbon dioxide from space.' }
  ];
  FIG['fig-sc4-timeline'] = function (figEl) {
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
  /* Figure: molecule on a spring */
  FIG['fig-sc4-spring'] = function (figEl) { mk(figEl, function (q) {
    // name, atoms, masses, wavenumber measured, colours
    var M = [['Hydrogen chloride', 'H', 'Cl', 1.008, 34.969, 2886], ['Carbon monoxide', 'C', 'O', 12, 15.995, 2143], ['Nitrogen', 'N', 'N', 14.003, 14.003, 2330], ['Chlorine', 'Cl', 'Cl', 34.969, 34.969, 554]], k = 0, hv = 0, st = 1, ph = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, M.map(function (m) { return m[0]; }), function (i) { k = i; draw(); }), set2 = buttons(ctr, ['Ordinary atom', 'Heavier isotope'], function (i) { hv = i; draw(); }); sld(ctr, 'sc4-k', 'Stiffness', 0.3, 2, 0.05, st, '', function (x) { st = x; draw(); }); sld(ctr, 'sc4-p', 'Time', 0, 100, 1, ph, '', function (x) { ph = x; draw(); }); var out = readout(q), MC = { H: '#e2e8f0', D: '#94a3b8', C: '#334155', O: '#dc2626', N: '#2563eb', Cl: '#16a34a' };
    function draw() {
      set(k); set2(hv); var m = M[k], mu = m[3] * m[4] / (m[3] + m[4]), K = Math.pow(m[5] / 1302.79, 2) * mu * 100 * st, HM = { H: 2.014, C: 13.003, N: 15, Cl: 36.966 }, a = hv ? HM[m[1]] : m[3], mu2 = a * m[4] / (a + m[4]), nu = 1302.79 * Math.sqrt(K / 100 / mu2), c = C(), S = newSVG(w, q, 290, 'A vibrating molecule and its place in the spectrum'), svg = S.svg, fs = S.fs, W = S.W, cx = W / 2, y = 66, T = 1e4 / 2.9979 / nu, tt = ph / 100 * 40, u = Math.cos(2 * Math.PI * tt / T), d = 64 + 22 * u, f1 = m[4] / (a + m[4]), base = 64, x1 = cx - base - (d - 64) * 2 * f1, x2 = cx + base + (d - 64) * 2 * (1 - f1), i, P = []; setVal(ctr, 'sc4-k', num(K, 0) + ' N/m'); setVal(ctr, 'sc4-p', num(tt, 1) + ' fs');
      for (i = 0; i <= 120; i++) { var v = i / 120, e = v < 0.08 || v > 0.92 ? 0 : 11; P.push([x1 + v * (x2 - x1), y + e * Math.sin((v - 0.08) / 0.84 * 2 * Math.PI * 7)]); } poly(svg, P, function (x) { return x; }, function (z) { return z; }, { stroke: c.ink2, 'stroke-width': 2 + st }); function atom(x, n, ms) { var r = 13 + 4.2 * Math.cbrt(ms); dot(svg, x, y, r, MC[n], c.muted); txt(svg, x, y + 5, n, { size: 14, fill: n === 'H' || n === 'D' ? '#0f172a' : '#fff', weight: 700 }); } atom(x1, hv && k === 0 ? 'D' : m[1], a); atom(x2, m[2], m[4]); if (hv) txt(svg, x1, y + 46, 'mass ' + num(a, 0), { size: fs(9.5), fill: c.ink2 });
      var o = wide({ L: 30, R: W - 16, T: 140, B: 238, x0: 400, x1: 4200, y0: 0, y1: 1.1, xl: 'wavenumber (per cm)', yl: '' }, W, 800, 30), ax = axes(svg, c, fs, ext(o, { xt: W < 520 ? [[1000, '1,000'], [2000, '2,000'], [3000, '3,000'], [4000, '4,000']] : [[500, '500'], [1000, '1,000'], [1500, '1,500'], [2000, '2,000'], [2500, '2,500'], [3000, '3,000'], [3500, '3,500'], [4000, '4,000']], yt: [] })), act = k < 2; fplot(svg, ax, o, function (x) { return gl(x, m[5], 26); }, { stroke: c.faint, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, 900); if (nu < 4200) { fplot(svg, ax, o, function (x) { return gl(x, nu, 26); }, { stroke: act ? RED : c.muted, 'stroke-width': 2.5 }, 900); txt(svg, Math.max(o.L + 40, Math.min(o.R - 40, ax.X(nu))), o.T - 6, num(nu, 0), { size: fs(11), fill: c.ink, weight: 700 }); }
      out.innerHTML = 'Beat: <strong>' + num(nu, 0) + ' per cm</strong>, that is ' + num(nu * 0.029979, 0) + ' million million a second and a wavelength of ' + num(1e4 / nu, 1) + ' µm. ' + (act ? 'The charge shifts during vibration, so infrared light can push this molecule.' : '<strong>Both atoms are equal.</strong> No charge shifts, and infrared light passes through.') + (hv ? ' One atom is an isotope with extra neutrons. The spring is the same, but the beat is slower.' : '') + NOTE + 'Dashed: measured value of the ordinary molecule. The lighter atom moves more. The swing is greatly exaggerated.</span>';
    }
    live(draw);
  }); };

  /* Figure: CO2 */
  FIG['fig-sc4-co2'] = function (figEl) { mk(figEl, function (q) {
    var V = [['Bending', 667, 1], ['Stretching, opposite', 2349, 1], ['Stretching, together', 1333, 0]], k = 0, ph = 12, am = 420, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, V.map(function (v) { return v[0]; }), function (i) { k = i; draw(); }); sld(ctr, 'sc4-m', 'Moment of the vibration', 0, 100, 1, ph, '', function (x) { ph = x; draw(); }); sld(ctr, 'sc4-a', 'Carbon dioxide', 0, 1700, 20, am, 'ppm', function (x) { am = x; draw(); }); var out = readout(q);
    function BB(T, n) { return 1.191e-8 * n * n * n / (Math.exp(1.4388 * n / T) - 1) * 1000; }
    // height in km from which radiation escapes: optical depth 1 in an atmosphere thinning with 8 km
    function Te(n, x) { var tau = 9000 * x / 420 * Math.exp(-Math.abs(n - 667) / 11.5), h = 8 * Math.log(Math.max(1, tau)) * 0.55, wv = n < 560 ? 3.6 * Math.min(1, (560 - n) / 130) : n > 1250 ? 4 * Math.min(1, (n - 1250) / 90) : 0; return 288 - 6.5 * Math.min(11, Math.max(h, wv)); }
    function flux(x) { var s = 0, n; for (n = 50; n < 2500; n += 2) s += BB(Te(n, x), n) * 2 * Math.PI / 1000; return s; }
    function draw() {
      set(k); var c = C(), S = newSVG(w, q, 370, 'Vibrating carbon dioxide and the heat leaving the Earth'), svg = S.svg, fs = S.fs, W = S.W, u = Math.sin(2 * Math.PI * ph / 50), cx = W / 2, y = 56, d = 74, C0 = [cx, y], A = [cx - d, y], B = [cx + d, y]; if (k === 0) { C0[1] -= 15 * u; A[1] += 7 * u; B[1] += 7 * u; } else if (k === 1) { C0[0] += 17 * u; A[0] -= 8 * u; B[0] -= 8 * u; } else { A[0] -= 15 * u; B[0] += 15 * u; } line(svg, A[0], A[1] - 4, C0[0], C0[1] - 4, c.ink2, 3); line(svg, A[0], A[1] + 4, C0[0], C0[1] + 4, c.ink2, 3); line(svg, B[0], B[1] - 4, C0[0], C0[1] - 4, c.ink2, 3); line(svg, B[0], B[1] + 4, C0[0], C0[1] + 4, c.ink2, 3); [[A, 'O', '#dc2626', 21], [B, 'O', '#dc2626', 21], [C0, 'C', '#334155', 19]].forEach(function (z) { dot(svg, z[0][0], z[0][1], z[3], z[2], c.surface); txt(svg, z[0][0], z[0][1] + 5, z[1], { size: 14, fill: '#fff', weight: 700 }); }); if (V[k][2] && Math.abs(u) > 0.1) { if (k === 0) arrow(svg, cx + 34, y + 20 * u, cx + 34, y - 30 * u, AMBER, 3); else arrow(svg, cx - 34 * u, y + 34, cx + 34 * u, y + 34, AMBER, 3); }
      var o = wide({ L: 34, R: W - 14, T: 124, B: 318, x0: 100, x1: 2500, y0: 0, y1: 150, xl: 'wavenumber (per cm)', yl: 'heat leaving for space' }, W, 800, 34), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(500, 2500, 4), yt: [] })), P = [], Q = [], n; for (n = 100; n <= 2500; n += 4) { P.push([n, BB(288, n)]); Q.push([n, BB(Te(n, am), n)]); } shape(svg, P.concat(Q.slice().reverse()).map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }), { fill: AMBER, 'fill-opacity': 0.18, stroke: 'none' }); poly(svg, P, ax.X, ax.Y, { stroke: c.muted, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }); poly(svg, Q, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.4 }); vline(svg, ax, o, V[k][1], V[k][2] ? AMBER : c.faint); txt(svg, ax.X(V[k][1]) + 5, o.T + 10, num(V[k][1], 0), { size: fs(10), fill: c.ink2, anchor: 'start' });
      var F = flux(280) - flux(am); out.innerHTML = '<strong>' + V[k][0] + '</strong> at ' + V[k][1] + ' per cm: ' + (k === 0 ? 'charge swings up and down. Light can push it, <strong>right where the Earth radiates most</strong>.' : k === 1 ? 'charge swings left and right. It swallows strongly, but there the cool Earth sends out hardly anything.' : 'both sides remain balanced. <strong>Light cannot push it.</strong>') + ' With ' + am + ' ppm, ' + (Math.abs(F) < 0.05 ? 'as much heat leaves as before industry (280 ppm).' : 'about ' + num(Math.abs(F), 1) + ' W/m² ' + (F > 0 ? 'less' : 'more') + ' heat leaves than with 280 ppm.') + NOTE + 'Strongly simplified: ground at 15 °C, air 6.5 °C colder per kilometre, a smooth carbon dioxide band and a rough share of water vapour. Dashed: heat of the ground without an atmosphere. Clear sky, no ozone.</span>';
    }
    live(draw);
  }); };

  /* Figure: functional groups */
  FIG['fig-sc4-group'] = function (figEl) { mk(figEl, function (q) {
    // [centre per cm, depth, width]
    var FP = function (seed, n) { var r = warm(seed), a = [], i; for (i = 0; i < n; i++) a.push([620 + 850 * r(), 0.1 + 0.4 * r() * r(), 8 + 10 * r()]); return a; }, S0 = [['Ethanol', [[3340, 0.75, 130], [2975, 0.6, 28], [2890, 0.45, 35], [1050, 0.85, 22], [1380, 0.35, 20], [880, 0.4, 14]], 3], ['Acetone', [[1715, 0.95, 14], [3005, 0.12, 15], [2925, 0.08, 18], [1363, 0.65, 10], [1222, 0.7, 10], [530, 0.4, 10]], 5], ['Acetic acid', [[3050, 0.65, 260], [1712, 0.95, 24], [1410, 0.5, 28], [1290, 0.75, 26], [935, 0.45, 30]], 7], ['Hexane', [[2960, 0.85, 14], [2925, 0.9, 16], [2860, 0.75, 14], [1466, 0.5, 12], [1379, 0.35, 8], [725, 0.15, 8]], 0], ['Acetonitrile', [[2253, 0.6, 8], [3003, 0.25, 10], [2944, 0.3, 10], [1444, 0.55, 18], [1375, 0.5, 9], [1039, 0.4, 9], [918, 0.35, 8]], 0]], G = [['O–H', 3200, 3500], ['C–H', 2850, 3000], ['C≡N', 2200, 2270], ['C=O', 1670, 1760], ['fingerprint', 600, 1500]], ord = [2, 0, 4, 1, 3], i0 = 0, pick = -1, gr = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, S0.map(function (s) { return s[0]; }), function (i) { pick = i; draw(); }); sld(ctr, 'sc4-g', 'Highlight a group', 0, 5, 1, gr, '', function (x) { gr = x; draw(); }); btn('Next liquid', div('', ctr)).addEventListener('click', function () { i0 = (i0 + 1) % 5; pick = -1; draw(); }); var out = readout(q);
    function draw() {
      set(pick); setVal(ctr, 'sc4-g', gr ? G[gr - 1][0] : 'none'); var s = S0[ord[i0]], D = s[1].concat(s[2] ? FP(s[2], 7) : []), c = C(), S = newSVG(w, q, 300, 'Infrared spectrum of an unknown liquid'), svg = S.svg, fs = S.fs, o = wide({ L: 48, R: S.W - 14, T: 30, B: 250, x0: 3700, x1: 500, y0: 0, y1: 1.05, xl: 'wavenumber (per cm)', yl: 'light through' }, S.W, 860, 48), X = function (v) { return o.L + (3700 - v) / 3200 * (o.R - o.L); }, Y = function (v) { return o.B - v / 1.05 * (o.B - o.T); }, P = [], x; if (gr) { box(svg, X(G[gr - 1][2]), o.T, X(G[gr - 1][1]) - X(G[gr - 1][2]), o.B - o.T, AMBER, 0.2); txt(svg, X((G[gr - 1][1] + G[gr - 1][2]) / 2), o.T - 8, G[gr - 1][0], { size: fs(11), fill: c.ink, weight: 700 }); } line(svg, o.L, o.B, o.R, o.B, c.muted, 1); line(svg, o.L, o.T, o.L, o.B, c.muted, 1); (S.W < 520 ? [3500, 2500, 1500, 500] : [3500, 3000, 2500, 2000, 1500, 1000, 500]).forEach(function (v) { line(svg, X(v), o.B, X(v), o.B + 4, c.muted, 1); txt(svg, X(v), o.B + 17, v >= 1000 ? num(v / 1000, 1).replace('.', ',') + '00' : String(v), { size: fs(9.5), fill: c.muted }); }); txt(svg, (o.L + o.R) / 2, o.B + 36, o.xl, { size: fs(10), fill: c.ink2 }); [[0, '0%'], [0.5, '50%'], [1, '100%']].forEach(function (v) { txt(svg, o.L - 6, Y(v[0]) + 4, v[1], { size: fs(9.5), fill: c.muted, anchor: 'end' }); }); for (x = 3700; x >= 500; x -= 2) { var t = 0.97; D.forEach(function (z) { t *= 1 - z[1] * (z[2] > 100 ? gl(x, z[0], z[2]) : lor(x, z[0], z[2])); }); P.push([x, t]); } poly(svg, P, X, Y, { stroke: RED, 'stroke-width': 1.9 });
      var ok = pick === ord[i0]; out.innerHTML = 'Liquid ' + (i0 + 1) + ' of 5. ' + (pick < 0 ? '<strong>What is it?</strong> O–H is broad, C=O strong and sharp, C≡N stands almost alone.' : ok ? '<strong>Right!</strong> It is ' + s[0].toLowerCase() + '. ' + ['The broad dip on the left is the O–H group, and there is no C=O.', 'C=O at 1,715 and no O–H.', 'C=O and a very broad O–H together: an acid.', 'Only C–H. This is a simple hydrocarbon.', 'The lone dip at 2,253 is the triple bond C≡N.'][ord[i0]] : 'That does not fit. ' + S0[pick][0] + ' would look different. Use the slider to highlight the groups.') + NOTE + 'Main dips at rounded positions from tables, smaller ones in the fingerprint partly invented. By custom the wavenumber runs from right to left.</span>';
    }
    live(draw);
  }); };

  /* Figure: comb */
  FIG['fig-sc4-comb'] = function (figEl) { mk(figEl, function (q) {
    var T = 300, d = 0, ga = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Hydrogen chloride', 'With heavy hydrogen'], function (i) { d = i; draw(); }); sld(ctr, 'sc4-t', 'Temperature', 50, 1500, 10, T, 'K', function (x) { T = x; draw(); }); sld(ctr, 'sc4-w', 'Pressure', 1, 60, 1, ga, 'bar', function (x) { ga = x; draw(); }); var out = readout(q);
    function draw() {
      set(d); var K = d ? [2091.1, 5.39, 5.28, -1.45] : [2886, 10.44, 10.136, -2.05], L = [], J, Z = 0, best = 0, bi = 0; for (J = 0; J < 45; J++) { var p = (2 * J + 1) * Math.exp(-1.4388 * K[1] * J * (J + 1) / T); Z += p; if (p > best) { best = p; bi = J; } } for (J = 0; J < 40; J++) { var N = Math.exp(-1.4388 * K[1] * J * (J + 1) / T) / Z, m = J + 1, f = function (m) { return K[0] + (K[1] + K[2]) * m + (K[2] - K[1]) * m * m; }; [[0, 0.758], [K[3], 0.242]].forEach(function (i) { L.push([f(m) + i[0], N * m * i[1], m]); if (J) L.push([f(-J) + i[0], N * J * i[1], -J]); }); }
      var g = 0.35 + 0.09 * ga, mx = 0, span = d ? 200 : 330, a = K[0] - span, b = K[0] + span * 0.86, P = [], i, n = 1600; for (i = 0; i <= n; i++) { var x = a + (b - a) * i / n, v = 0; L.forEach(function (l) { if (l[1] > 1e-5 && Math.abs(x - l[0]) < 60 * g + 20) v += l[1] * lor(x, l[0], g); }); P.push([x, v]); mx = Math.max(mx, v); } var c = C(), S = newSVG(w, q, 280, 'Rotation lines of hydrogen chloride gas'), svg = S.svg, fs = S.fs, o = wide({ L: 30, R: S.W - 14, T: 26, B: 232, x0: a, x1: b, y0: 0, y1: mx * 1.08, xl: 'wavenumber (per cm)', yl: 'absorption' }, S.W, 860, 30), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(a, b, S.W < 520 ? 4 : 7), yt: [] })); poly(svg, P, ax.X, ax.Y, { stroke: d ? BLUE : RED, 'stroke-width': 1.7 }); txt(svg, ax.X(K[0] - span * 0.6), 18, 'slower rotation', { size: fs(10), fill: c.ink2 }); txt(svg, ax.X(K[0] + span * 0.55), 18, 'faster rotation', { size: fs(10), fill: c.ink2 });
      out.innerHTML = 'At ' + T + ' K most molecules turn on step <strong>' + bi + '</strong>. The teeth lie about ' + num(2 * K[1], 1) + ' per cm apart. ' + (ga > 25 ? 'Under high pressure the molecules bump so often that <strong>the comb melts into two humps</strong>.' : d ? 'With twice the weight on the light side the rotation steps are half as large and the whole comb lies lower.' : 'Every tooth is <strong>double</strong>, because chlorine has two isotopes of mass 35 and 37.') + (T > 900 ? ' Hot gas has many fast ones, so the comb becomes wide.' : T < 120 ? ' In the cold only a few teeth remain.' : '') + NOTE + 'Calculated from the measured constants of the molecule. The width of the lines with pressure is rounded.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-sc4'] = function (figEl) { quiz(figEl, [
    ['What does a bond between atoms resemble?', 'A spring', 'A stick', 'A rope', 'A magnet', 'It pulls back and pushes away.'],
    ['What makes a bond vibrate faster?', 'More stiffness and lighter atoms', 'Heavier atoms', 'A weaker bond', 'Darkness', 'As with any spring.'],
    ['Why does nitrogen let infrared light through?', 'No charge shifts when it vibrates', 'It does not vibrate', 'It is too cold', 'It is blue', 'Two equal atoms remain balanced.'],
    ['Which vibration of carbon dioxide matters most for the climate?', 'The bending', 'The stretching together', 'None', 'The rotation of the nucleus', 'It lies where the Earth radiates most.'],
    ['What happens if the amount of carbon dioxide doubles?', 'The bite becomes wider', 'Nothing, since it is saturated', 'The bite vanishes', 'The Earth radiates blue light', 'Each doubling has about the same effect.'],
    ['Where does C=O swallow?', 'Around 1,700 per cm', 'Around 50 per cm', 'At 589 nm', 'Nowhere', 'Strongly and sharply.'],
    ['What is the fingerprint region?', 'The confusing part below 1,500', 'The part above 3,000', 'A mark on the glass', 'The visible part', 'Its pattern is different for each molecule.'],
    ['Why does a gas show a comb of lines?', 'Because rotation changes with the vibration', 'Because it is coloured', 'Because the detector trembles', 'Because of the glass', 'By one step, up or down.'],
    ['What does the height of the teeth tell?', 'The temperature', 'The price', 'The colour', 'The age', 'In hot gas more molecules turn quickly.'],
    ['Who first saw that carbon dioxide becomes especially hot in the sun?', 'Eunice Foote', 'Isaac Newton', 'Marie Curie', 'Robert Bunsen', 'In 1856.']
  ]); };
})();
