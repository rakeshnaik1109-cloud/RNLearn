/* ==========================================================================
   RNLearn — Spectroscopy: Reading Light | Reading Distant Worlds, Part 10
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
  var SER_PART = 10;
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
  var ERAS = [{ name: 'Planets', color: '#7c3aed' }, { name: 'Traces', color: '#d97706' }, { name: 'Our Earth', color: '#0d9488' }];
  var EVENTS = [
    { year: '1952', icon: '💭', era: 0, sec: 3, title: 'An overlooked proposal', text: 'Otto Struve suggests looking for planets by the speed of stars.' },
    { year: '1988', icon: '🪞', era: 1, sec: 5, title: 'Light that fades', text: 'Anthony O’Keefe and David Deacon catch a pulse between two mirrors.' },
    { year: '1995', icon: '🪐', era: 0, sec: 1, title: '51 Pegasi b', text: 'Michel Mayor and Didier Queloz find a planet around a Sun-like star.' },
    { year: '2002', icon: '🧂', era: 0, sec: 4, title: 'Sodium on another world', text: 'David Charbonneau and colleagues detect the air of a planet for the first time.' },
    { year: '2011', icon: '⏳', era: 1, sec: 5, title: 'One in a million million', text: 'A group in Florence measures radioactive carbon dioxide with light.' },
    { year: '2017', icon: '🛰️', era: 2, sec: 6, title: 'The whole Earth each day', text: 'The satellite Sentinel-5P with the instrument TROPOMI is launched.' },
    { year: '2022', icon: '🌫️', era: 0, sec: 4, title: 'Carbon dioxide at WASP-39b', text: 'The James Webb telescope shows the clear trace of a molecule.' }
  ];
  FIG['fig-sc10-timeline'] = function (figEl) {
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
  /* Figure: radial velocity */
  FIG['fig-sc10-wobble'] = function (figEl) { mk(figEl, function (q) {
    var lm = Math.log10(150), lp = Math.log10(4.23), nz = 1, w = div('', q), ctr = div('fig-controls', q), PS = [['51 Pegasi b', 150, 4.23, 10], ['Jupiter', 318, 4333, 3], ['Earth', 1, 365.25, 0.3]], set = buttons(ctr, PS.map(function (p) { return p[0]; }), function (i) { lm = Math.log10(PS[i][1]); lp = Math.log10(PS[i][2]); nz = Math.log10(PS[i][3]); setR(ctr, 'sc10-m', lm); setR(ctr, 'sc10-p', lp); setR(ctr, 'sc10-e', nz); draw(i); }); sld(ctr, 'sc10-m', 'Mass of the planet', 0, 3.6, 0.02, lm, '', function (x) { lm = x; draw(); }); sld(ctr, 'sc10-p', 'Length of its year', 0, 3.7, 0.02, lp, '', function (x) { lp = x; draw(); }); sld(ctr, 'sc10-e', 'Error of one measurement', -2, 1.5, 0.05, nz, '', function (x) { nz = x; draw(); }); var out = readout(q);
    function draw(pre) {
      set(typeof pre === 'number' ? pre : -1); var M = Math.pow(10, lm), P = Math.pow(10, lp), e = Math.pow(10, nz), K = 28.43 * (M / 317.8) * Math.pow(P / 365.25, -1 / 3), r = warm(17), c = C(), i; setVal(ctr, 'sc10-m', p2(M) + (M < 1.5 ? ' Earth mass' : ' Earth masses')); setVal(ctr, 'sc10-p', P < 60 ? p2(P) + ' days' : P < 700 ? Math.round(P) + ' days' : num(P / 365.25, 1) + ' years'); setVal(ctr, 'sc10-e', p2(e) + ' m/s');
      var P2 = panes(q, 2, 250, [0.7, 1.3]), S = newSVG(w, q, P2.H, 'Star, planet and the measured speed of the star'), svg = S.svg, fs = S.fs, a = P2.P[0], b = P2.P[1], cx = (a.L + a.R) / 2 - 16, cy = (a.T + a.B) / 2 + 8, R = Math.min(88, (a.R - a.L) / 2); el('circle', { cx: cx, cy: cy, r: R, fill: 'none', stroke: c.faint, 'stroke-dasharray': '4 4' }, svg); var an = -0.6, ds = 5 + 3 * Math.min(1, lm / 3.6); el('circle', { cx: cx, cy: cy, r: ds, fill: 'none', stroke: c.muted }, svg); dot(svg, cx - ds * Math.cos(an), cy - ds * Math.sin(an), 22, '#fbbf24', c.surface); dot(svg, cx + R * Math.cos(an), cy + R * Math.sin(an), 4 + 2.2 * lm, BLUE, c.surface); el('circle', { cx: cx, cy: cy, r: 2, fill: c.ink }, svg); txt(svg, cx, a.T - 2, 'both orbit one point', { size: fs(9.5), fill: c.ink2 });
      var n = 60, Q = [], ym = Math.max(K, e * 2) * 1.35, o = ext(b, { x0: 0, x1: 2, y0: -ym, y1: ym, xl: 'time (in years of the planet)', yl: 'speed of the star (m/s)' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 2, 4), yt: niceTicks(-ym, ym, 4) })), g = clipO(svg, o), sc = 0, cc = 0; for (i = 0; i < n; i++) { var t = 2 * r(), v = K * Math.sin(2 * Math.PI * t) + e * gauss(r); Q.push([t, v]); sc += v * Math.sin(2 * Math.PI * t); cc += v * Math.cos(2 * Math.PI * t); } fplot(g, ax, o, function (t) { return K * Math.sin(2 * Math.PI * t); }, { stroke: PURPLE, 'stroke-width': 2.2 }); Q.forEach(function (p) { line(g, ax.X(p[0]), ax.Y(p[1] - e), ax.X(p[0]), ax.Y(p[1] + e), c.faint, 1); dot(g, ax.X(p[0]), ax.Y(p[1]), 3, RED); });
      var sn = K / e * Math.sqrt(n / 2), sh = K / 2.998e8; out.innerHTML = 'The star swings by <strong>' + p2(K) + ' m/s</strong> to and fro. A line at 500 nm shifts by ' + (500 * sh * 1e6 >= 1 ? p2(500 * sh * 1e6) + ' millionths' : num(500 * sh * 1e9, 0) + ' thousand-millionths') + ' of a nanometre. ' + (sn > 15 ? 'With 60 measurements the planet is <strong>unmistakable</strong>.' : sn > 6 ? 'With 60 measurements it can <strong>just be proved</strong>.' : '<strong>It is lost in the noise.</strong> One would need far more measurements or a steadier instrument.') + (P > 1500 ? ' For it one has to wait ' + num(2 * P / 365.25, 0) + ' years for two orbits.' : '') + NOTE + 'Star of one solar mass, circular orbit seen from the side. Radii not to scale. The star’s own trembling, often 1 m/s and more, is left out.</span>';
    }
    live(draw);
  }); };

  /* Figure: transmission spectrum */
  FIG['fig-sc10-air'] = function (figEl) { mk(figEl, function (q) {
    // gases: name, colour, bands [micrometres, width, strength in scale heights]
    var G = [['Water', BLUE, [[1.4, 0.09, 4], [1.87, 0.1, 4.3], [2.7, 0.2, 5], [1.15, 0.05, 2.8], [0.94, 0.04, 2]]], ['Carbon dioxide', GREEN, [[4.3, 0.13, 7], [2.75, 0.07, 3.8], [2.02, 0.05, 2]]], ['Sodium', AMBER, [[0.589, 0.018, 5.5]]], ['Methane', PURPLE, [[3.35, 0.2, 6], [2.3, 0.12, 3.6], [1.66, 0.07, 2.4]]]], on = [1, 1, 1, 0], cl = 0, w = div('', q), ctr = div('fig-controls', q), row = div('', ctr); row.style.cssText = ROW_CSS; var B = G.map(function (g, i) { var b = btn(g[0], row); b.addEventListener('click', function () { on[i] = on[i] ? 0 : 1; draw(); }); return b; }), H = 800, nz = 60; sld(ctr, 'sc10-c', 'Height of the clouds', 0, 6, 0.1, cl, '', function (x) { cl = x; draw(); }); sld(ctr, 'sc10-h', 'Thickness of the air', 8, 1000, 1, H, 'km', function (x) { H = x; draw(); }); sld(ctr, 'sc10-n', 'Error of the telescope', 5, 300, 5, nz, 'ppm', function (x) { nz = x; draw(); }); var out = readout(q);
    function h(l) { var v = 1.2 * Math.max(0, Math.log(0.75 / l)) * 2 + 0.6; G.forEach(function (g, i) { if (on[i]) g[2].forEach(function (z) { v = Math.max(v, 0.6 + z[2] * gl(l, z[0], z[1])); }); }); return Math.max(v, cl); }
    function draw() {
      B.forEach(function (b, i) { b.classList.toggle('active', !!on[i]); }); var Rs = 0.93 * 696000, Rp = 1.27 * 71492, D = function (l) { return Math.pow((Rp + h(l) * H) / Rs, 2) * 100; }, c = C(), S = newSVG(w, q, 320, 'Share of starlight missing at each wavelength'), svg = S.svg, fs = S.fs, W = S.W, two = W > 620, o = { L: two ? 230 : 56, R: W - 14, T: two ? 26 : 120, B: 272, x0: Math.log(0.5), x1: Math.log(5.2) }, lo = Math.pow(Rp / Rs, 2) * 100, rng0 = Math.max(0.03, D(4.3) - lo, D(3.35) - lo, D(0.589) - lo, D(2.7) - lo), r = warm(6), i; o.y0 = lo - 0.05 * rng0; o.y1 = lo + 1.3 * rng0; o.xl = 'wavelength (µm)'; o.yl = 'missing light (%)';
      var ax = axes(svg, c, fs, ext(o, { xt: (W < 520 ? [0.5, 1, 2, 4] : [0.5, 0.7, 1, 1.5, 2, 3, 4, 5]).map(function (v) { return [Math.log(v), String(v)]; }), yt: niceTicks(o.y0, o.y1, 4) })), g = clipO(svg, o); fplot(g, ax, o, function (x) { return D(Math.exp(x)); }, { stroke: c.muted, 'stroke-width': 2 }, 700); for (i = 0; i < 70; i++) { var x = o.x0 + (i + 0.5) / 70 * (o.x1 - o.x0), v = D(Math.exp(x)) + nz / 1e4 * gauss(r); line(g, ax.X(x), ax.Y(v - nz / 1e4), ax.X(x), ax.Y(v + nz / 1e4), c.faint, 1); dot(g, ax.X(x), ax.Y(v), 3, RED); } G.forEach(function (z, i) { if (on[i]) { var m = z[2][0]; txt(svg, Math.max(o.L + 26, ax.X(Math.log(m[0]))), Math.max(o.T + 8, ax.Y(D(m[0])) - 12), z[0] === 'Carbon dioxide' ? 'CO₂' : z[0].toLowerCase(), { size: fs(10), fill: z[1], weight: 700 }); } });
      var cx = two ? 96 : W / 2, cy = two ? 150 : 56, k = two ? 1 : 0.62; dot(svg, cx, cy, 82 * k, '#fde68a'); el('circle', { cx: cx, cy: cy, r: (34 + 3 + 16 * H / 1000) * k, fill: '#60a5fa', 'fill-opacity': 0.55 }, svg); el('circle', { cx: cx, cy: cy, r: (34 + 2.6 * cl * H / 1000) * k, fill: cl > 0.4 ? '#94a3b8' : '#1e293b' }, svg); dot(svg, cx, cy, 34 * k, '#1e293b');
      var big = 0, x1; for (x1 = 0.5; x1 < 5.2; x1 += 0.02) big = Math.max(big, D(x1)); var sig = (big - D(1.03)) * 1e4; out.innerHTML = 'The highest peak rises <strong>' + num(sig, 0) + ' millionths</strong> of the starlight above the rest. ' + (sig < nz ? 'With this telescope <strong>nothing can be recognised</strong>.' : sig < 4 * nz ? 'It can just be guessed at.' : 'The gases can be read clearly.') + (cl > 3.5 ? ' High clouds cut off almost everything.' : cl > 1.5 ? ' Clouds hide the weaker bands.' : '') + (H < 30 ? ' With thin air like that of the Earth the signal is minute.' : '') + NOTE + 'Simplified planet of the size of WASP-39b with bands at the right places. Invented measurement. The height of the clouds counts in thicknesses of the air, that is the height in which pressure falls to 37%.</span>';
    }
    live(draw);
  }); };

  /* Figure: ring-down */
  FIG['fig-sc10-ring'] = function (figEl) { mk(figEl, function (q) {
    var lr = 4.3, lg = 2, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sc10-r', 'Quality of the mirrors', 2, 5, 0.05, lr, '', function (x) { lr = x; draw(); }); sld(ctr, 'sc10-g', 'Methane in the air', -1, 5, 0.05, lg, '', function (x) { lg = x; draw(); }); var out = readout(q);
    function draw() {
      var T = Math.pow(10, -lr), ppb = Math.pow(10, lg), L = 100, al = 3.6e-10 * ppb, cs = 2.998e10, t0 = L / (cs * T) * 1e6, t1 = 1e6 / (cs * (T / L + al)), c = C(), S = newSVG(w, q, 340, 'Light bouncing between two mirrors and fading away'), svg = S.svg, fs = S.fs, W = S.W, r = warm(4), i; setVal(ctr, 'sc10-r', num(100 * (1 - T), lr > 4 ? 4 : 3) + '%'); setVal(ctr, 'sc10-g', ppb < 1000 ? p2(ppb) + ' ppb' : p2(ppb / 1000) + ' ppm'); var xa = 60, xb = W - 90; for (i = 0; i < 9; i++) line(svg, i % 2 ? xb : xa, 30 + i * 4, i % 2 ? xa : xb, 34 + i * 4, RED, 2.4 - i * 0.22); box(svg, xa - 10, 18, 10, 60, c.ink2); box(svg, xb, 18, 10, 60, c.ink2); for (i = 0; i < Math.min(70, 8 + 11 * (lg + 1)); i++) dot(svg, xa + 10 + (xb - xa - 20) * r(), 22 + 52 * r(), 2, TEAL); arrow(svg, xb + 12, 48, xb + 40, 48, RED, 1.5); txt(svg, xb + 44, 52, 'detector', { size: fs(9.5), fill: c.ink2, anchor: 'start' }); arrow(svg, 14, 32, xa - 12, 32, RED, 2);
      var tm = 4 * t0, o = wide({ L: 46, R: W - 14, T: 108, B: 292, x0: 0, x1: tm, y0: 0, y1: 1.05, xl: 'time (millionths of a second)', yl: 'light behind the mirror' }, W, 820, 46), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, tm, 5), yt: [[0, '0'], [1, '1']] })); fplot(svg, ax, o, function (t) { return Math.exp(-t / t0); }, { stroke: BLUE, 'stroke-width': 2.2, 'stroke-dasharray': '7 5' }); var P = []; for (i = 0; i <= 260; i++) { var t = tm * i / 260; P.push([t, Math.max(0, Math.exp(-t / t1) + 0.012 * gauss(r))]); } poly(svg, P, ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.7 }); vleg(svg, [[BLUE, 'empty'], [RED, 'with gas']], o.R - 90, o.T + 14, fs, c.ink2);
      var ch = 1 - t1 / t0, km = t1 * 1e-6 * 2.998e5; out.innerHTML = 'The light travels about <strong>' + p2(km) + ' km</strong> before it has fallen to 37%. Empty: ' + p3(t0) + ' µs, with gas: <strong>' + p3(t1) + ' µs</strong>, a change of ' + p2(100 * ch) + '%. ' + (ch < 0.001 ? 'That is <strong>too little</strong> to be noticed. Better mirrors help.' : ch < 0.02 ? 'Hardly visible in the curve, but a good instrument measures it <strong>easily</strong>.' : ch > 0.9 ? 'So much gas swallows the light almost at once. A simple tube would do.' : 'One sees it with the naked eye.') + (ppb > 1500 && ppb < 2500 ? ' This is about the amount in ordinary air (1.9 ppm).' : '') + NOTE + 'Tube one metre long, light at a strong methane line at 1.65 µm, rounded value. A change of one thousandth counts as the limit here.</span>';
    }
    live(draw);
  }); };

  /* Figure: plume */
  FIG['fig-sc10-plume'] = function (figEl) { mk(figEl, function (q) {
    var lq = 1.5, u = 3, px = 1, w = div('', q), ctr = div('fig-controls', q), PX = [['TROPOMI, 7 km', 7, 9], ['Fine instrument, 50 m', 0.05, 45]], set = buttons(ctr, PX.map(function (p) { return p[0]; }), function (i) { px = i; draw(); }); px = 0; sld(ctr, 'sc10-q', 'Size of the leak', -2, 2.5, 0.05, lq, '', function (x) { lq = x; draw(); }); sld(ctr, 'sc10-u', 'Wind', 1, 10, 0.5, u, 'm/s', function (x) { u = x; draw(); }); var out = readout(q);
    function draw() {
      set(px); var Q = Math.pow(10, lq), p = PX[px][1], sn = PX[px][2], nx = px ? 80 : 34, ny = px ? 40 : 17, c = C(), S = newSVG(w, q, 330, 'Methane above the ground seen from a satellite'), svg = S.svg, fs = S.fs, W = Math.min(S.W - 28, 640), x0 = (S.W - W) / 2, H = W / 2 > 270 ? 270 : W / 2, r = warm(23), sx = Math.floor(nx * 0.15), sy = Math.floor(ny / 2), D = [], mx = 0, hit = 0, i, j; setVal(ctr, 'sc10-q', Q < 1 ? num(Q * 1000, 0) + ' kg/h' : p2(Q) + ' t/h');
      // column excess in ppb: g/m2 divided by what 1 ppb of the air column weighs (5.7e-6 kg/m2)
      for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var X = (i - sx + 0.5) * p * 1000, v = 0; if (X > 0) { var sg = 0.22 * X * Math.pow(1 + 0.0001 * X, -0.5) + p * 1000 * 0.35, my = 0.25 * sg * Math.sin(X / (p * 9000)), Y = (j - sy) * p * 1000 - my, qs = Q / 3.6; v = qs / (u * Math.sqrt(2 * Math.PI) * sg) * Math.exp(-Y * Y / 2 / sg / sg) / 5.7e-6 * 1; } var m = v + sn * gauss(r); D.push(m); if (v > 2 * sn) hit++; mx = Math.max(mx, v); } var top = 5 * sn; raster(svg, x0, 10, W, H, nx, ny, function (i, j) { return fire(Math.max(0.02, Math.min(1, (D[j * nx + i] + sn) / (top + sn)))); }); var px0 = x0 + (sx) / nx * W, py0 = 10 + (sy + 0.5) / ny * H; el('circle', { cx: px0, cy: py0, r: 9, fill: 'none', stroke: '#fff', 'stroke-width': 2 }, svg); arrow(svg, x0 + 14, 28, x0 + 14 + 8 * u, 28, '#fff', 2.5); txt(svg, x0 + 14, 46, 'wind', { size: fs(10), fill: '#fff', anchor: 'start' }); var km = px ? 1 : 50, bl = km / (nx * p) * W; line(svg, x0 + W - 14 - bl, H - 6, x0 + W - 14, H - 6, '#fff', 3); txt(svg, x0 + W - 14 - bl / 2, H - 14, km + ' km', { size: fs(10), fill: '#fff' });
      for (i = 0; i < 100; i++) box(svg, x0 + i * W / 200, H + 24, W / 200 + 0.5, 10, 'rgb(' + fire(i / 100).join(',') + ')'); txt(svg, x0, H + 48, 'less', { size: fs(9.5), fill: c.ink2, anchor: 'start' }); txt(svg, x0 + W / 2, H + 48, '+' + Math.round(top) + ' ppb', { size: fs(9.5), fill: c.ink2, anchor: 'end' }); txt(svg, x0 + W, H + 33, 'pixels of ' + (px ? '50 m' : '7 km'), { size: fs(9.5), fill: c.ink2, anchor: 'end' });
      out.innerHTML = 'A leak of <strong>' + (Q < 1 ? num(Q * 1000, 0) + ' kg' : p2(Q) + ' tonnes') + ' an hour</strong> raises the methane by up to ' + p2(mx) + ' ppb per pixel. The noise is ' + sn + ' ppb. ' + (hit >= 6 ? 'The plume is <strong>clearly visible</strong>.' : hit >= 2 ? 'One can <strong>just make it out</strong>.' : '<strong>It cannot be seen.</strong>') + ' ' + (u > 6 ? 'Strong wind thins the gas.' : u < 2 ? 'In weak wind the gas gathers.' : '') + (px ? ' This instrument sees small leaks, but only where it is pointed.' : ' This one sees the whole Earth every day, but only giants.') + NOTE + 'Simple plume model with steady wind and rounded noise. Circle: the leak. Large leaks reach some ten to a hundred tonnes an hour.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-sc10'] = function (figEl) { quiz(figEl, [
    ['Why does a star with a planet tremble?', 'Both orbit their common centre of gravity', 'The planet hits it', 'It is cold', 'The telescope shakes', 'The star makes a tiny circle.'],
    ['How fast did 51 Pegasi swing to and fro?', '59 metres a second', '59 kilometres a second', 'The speed of light', 'Not at all', 'And this every 4.2 days.'],
    ['How can one measure a shift much smaller than a line?', 'By using thousands of lines together', 'With a magnifying glass', 'By waiting', 'Not at all', 'All of them shift alike.'],
    ['Why has no second Earth been found in this way yet?', 'The star’s own trembling is larger', 'There are no planets', 'The telescopes are closed', 'The Earth is too bright', 'The Earth moves the Sun by only 9 cm/s.'],
    ['How does one find the air of a distant planet?', 'In the starlight that passes through it', 'With a balloon', 'By its smell', 'By radio messages', 'When it passes in front of its star.'],
    ['What did the James Webb telescope see at 4.3 micrometres?', 'Carbon dioxide', 'Gold', 'Life', 'Plastic', 'At the planet WASP-39b.'],
    ['What does one measure between two good mirrors?', 'How quickly the light fades', 'How warm it is', 'The weight of the mirrors', 'The colour of the walls', 'A trace of gas shortens the time.'],
    ['Why does it not matter if the laser flickers?', 'One measures a time, not a brightness', 'The laser is off', 'The gas is still', 'It does matter', 'The rate of fading stays the same.'],
    ['How does a satellite see methane?', 'By the depth of its lines in reflected sunlight', 'By its smell', 'By its colour in a photograph', 'By its sound', 'At 1.7 and 2.3 micrometres.'],
    ['Would oxygen on another planet prove life?', 'No, it can arise in other ways', 'Yes, always', 'Only on Mondays', 'Yes, if it is blue', 'One looks for combinations of gases.']
  ]); };
})();
