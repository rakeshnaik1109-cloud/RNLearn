/* ==========================================================================
   RNLearn — Spectroscopy: Reading Light | Electrons Knocked Loose, Part 9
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
  var SER_PART = 9;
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
  var ERAS = [{ name: 'X-ray lines', color: '#7c3aed' }, { name: 'Electrons', color: '#2563eb' }, { name: 'Applications', color: '#0d9488' }];
  var EVENTS = [
    { year: '1905', icon: '💡', era: 1, sec: 3, title: 'One photon, one electron', text: 'Albert Einstein explains why light knocks electrons loose.' },
    { year: '1913', icon: '📏', era: 0, sec: 6, title: 'A straight line', text: 'Henry Moseley puts the elements in order by their X-ray lines.' },
    { year: '1922', icon: '🎯', era: 1, sec: 3, title: 'A second electron', text: 'Lise Meitner describes electrons that fly out instead of X-ray light. Pierre Auger studies them in the following year.' },
    { year: '1957', icon: '📈', era: 1, sec: 3, title: 'Sharp lines', text: 'Kai Siegbahn’s group in Uppsala measures binding energies exactly.' },
    { year: '1981', icon: '🏅', era: 1, sec: 4, title: 'Like father, like son', text: 'Kai Siegbahn receives the Nobel Prize, as his father Manne had for 1924.' },
    { year: '1997', icon: '🚙', era: 2, sec: 7, title: 'On Mars', text: 'The small rover Sojourner analyses rocks with X-ray light.' },
    { year: '2008', icon: '🖼️', era: 2, sec: 1, title: 'A hidden face', text: 'Joris Dik, Koen Janssens and others make a woman under a van Gogh visible.' }
  ];
  FIG['fig-sc9-timeline'] = function (figEl) {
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
  /* Figure: survey */
  FIG['fig-sc9-survey'] = function (figEl) { mk(figEl, function (q) {
    // lines: [name, binding energy eV, height, width]; Auger: [name, kinetic energy, height, width]
    var SM = [['Gold', [['Au 4f', 85, 1, 4], ['Au 4d', 340, 0.75, 14], ['Au 4p', 547, 0.3, 14], ['C 1s', 285, 0.1, 4]], []], ['Window glass', [['O 1s', 532, 1, 4], ['Si 2p', 103, 0.18, 4], ['Si 2s', 154, 0.17, 4], ['Na 1s', 1072, 0.55, 4], ['Ca 2p', 348, 0.17, 5], ['C 1s', 285, 0.13, 4]], [['O KLL', 508, 0.4, 14]]], ['Plastic bottle', [['C 1s', 285, 1, 4], ['O 1s', 532, 0.75, 4]], [['O KLL', 508, 0.25, 14], ['C KLL', 262, 0.25, 18]]], ['Kitchen foil', [['O 1s', 532, 1, 4], ['Al 2p', 75, 0.18, 4], ['Al 2s', 120, 0.17, 4], ['C 1s', 285, 0.25, 4]], [['O KLL', 508, 0.4, 14]]]], k = 1, s = 1, ax2 = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, SM.map(function (x) { return x[0]; }), function (i) { k = i; draw(); }), set2 = buttons(ctr, ['Magnesium light, 1,254 eV', 'Aluminium light, 1,487 eV'], function (i) { s = i; draw(); }), set3 = buttons(ctr, ['Show speed', 'Show binding'], function (i) { ax2 = i; draw(); }), out = readout(q);
    function draw() {
      set(k); set2(s); set3(ax2); var hv = s ? 1486.6 : 1253.6, c = C(), L = SM[k][1].map(function (z) { return [z[0], ax2 ? z[1] : hv - z[1], z[2], z[3], 0]; }).concat(SM[k][2].map(function (z) { return [z[0], ax2 ? hv - z[1] : z[1], z[2], z[3], 1]; })), S = newSVG(w, q, 310, 'Survey spectrum of electrons from a surface'), svg = S.svg, fs = S.fs, o = wide({ L: 30, R: S.W - 14, T: 40, B: 262, x0: 0, x1: 1500, y0: 0, y1: 1.75, xl: ax2 ? 'binding energy (eV)' : 'energy of flight (eV)', yl: 'electrons' }, S.W, 880, 30), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 1500, S.W < 520 ? 3 : 6), yt: [] })), r = warm(k + 2), P = [], x; for (x = 0; x <= 1500; x += 2.5) { var ke = ax2 ? hv - x : x, v = 0; if (ke > 0 && ke < hv) { v = 0.07; L.forEach(function (z) { v += z[2] * gl(x, z[1], z[3]); var kz = ax2 ? hv - z[1] : z[1]; if (ke < kz) v += 0.1 * z[2] * Math.min(1, (kz - ke) / 25); }); v += 0.2 * Math.exp(-ke / 130) + 0.012 * gauss(r); } P.push([x, Math.max(0, v)]); } var cl = clipO(svg, o); poly(cl, P, ax.X, ax.Y, { stroke: c.ink2, 'stroke-width': 1.5 });
      L.sort(function (a, b) { return a[1] - b[1]; }); var last = -99, lv = 0; L.forEach(function (z) { if (z[1] < 0 || z[1] > 1500) return; var X = ax.X(z[1]); lv = X - last < 46 ? (lv + 1) % 3 : 0; last = X; var y = 34 + lv * 14, col = z[4] ? AMBER : BLUE; line(svg, X, y + 4, X, Math.max(y + 8, ax.Y(z[2] + 0.35)), col, 1, '2 3'); txt(svg, X, y, z[0], { size: fs(10), fill: col, weight: 700 }); });
      out.innerHTML = '<strong>' + SM[k][0] + '</strong>. ' + ['Only gold and a trace of carbon from the air.', 'Oxygen and silicon, along with sodium and calcium: ordinary glass.', 'Only carbon and oxygen. Hydrogen has no inner electrons and does not show.', 'Aluminium, but above all <strong>oxygen</strong>: every aluminium foil has a skin of oxide.'][k] + ' ' + (SM[k][2].length ? 'Blue lines are electrons knocked out by light, orange ones second electrons. ' + (ax2 ? 'On this axis the <strong>blue</strong> ones stay in place when you change the light.' : 'When you change the light the blue ones move, <strong>the orange ones stay</strong>.') : 'If you change the light, all lines move together in the picture of speed.') + NOTE + 'Lines at the places given in tables, heights rounded. Specialists label them by element and shell.</span>';
    }
    live(draw);
  }); };

  /* Figure: carbon bonds */
  FIG['fig-sc9-bond'] = function (figEl) { mk(figEl, function (q) {
    var SM = [['Bin bag (polyethylene)', [[285, 1, 'CH₂']]], ['Drinks bottle (PET)', [[284.8, 6, 'ring'], [286.4, 2, 'C–O'], [288.8, 2, 'O–C=O']]], ['Pan coating (PTFE)', [[292.4, 1, 'CF₂']]], ['Dirty PTFE', [[292.4, 1, 'CF₂'], [285, 0.5, 'grease']]]], k = 1, lw = 0.9, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, SM.map(function (x) { return x[0]; }), function (i) { k = i; draw(); }); sld(ctr, 'sc9-w', 'Blur of the instrument', 0.3, 3, 0.1, lw, 'eV', function (x) { lw = x; draw(); }); var out = readout(q), CL = [BLUE, AMBER, RED];
    function draw() {
      set(k); var s = lw / 2.355, L = SM[k][1], mx = 0, x, f = function (x) { return L.reduce(function (a, z) { return a + z[1] * gl(x, z[0], s); }, 0); }; for (x = 281; x < 296; x += 0.05) mx = Math.max(mx, f(x)); var c = C(), S = newSVG(w, q, 290, 'Carbon line of a plastic'), svg = S.svg, fs = S.fs, o = wide({ L: 30, R: S.W - 14, T: 34, B: 242 }, S.W, 760, 30), X = function (v) { return o.L + (296 - v) / 15 * (o.R - o.L); }, Y = function (v) { return o.B - v / mx * (o.B - o.T) * 0.92; }, r = warm(4), P = [], t = 0; line(svg, o.L, o.B, o.R, o.B, c.muted, 1); [295, 293, 291, 289, 287, 285, 283].forEach(function (v) { line(svg, X(v), o.B, X(v), o.B + 4, c.muted, 1); txt(svg, X(v), o.B + 17, String(v), { size: fs(9.5), fill: c.muted }); }); txt(svg, (o.L + o.R) / 2, o.B + 36, 'binding energy (eV)', { size: fs(10), fill: c.ink2 }); L.forEach(function (z, i) { var Q = [[X(z[0] - 4 * s), Y(0)]], u; for (u = -4; u <= 4; u += 0.1) Q.push([X(z[0] + u * s), Y(z[1] * gl(u, 0, 1))]); Q.push([X(z[0] + 4 * s), Y(0)]); shape(svg, Q, { fill: CL[i], 'fill-opacity': 0.3, stroke: CL[i], 'stroke-width': 1.5 }); txt(svg, X(z[0]), Math.max(18, Y(z[1]) - 12), z[2], { size: fs(11), fill: CL[i], weight: 700 }); t += z[1]; }); for (x = 281; x <= 296; x += 0.1) P.push([x, f(x) + 0.015 * mx * gauss(r)]); P.forEach(function (p) { dot(svg, X(p[0]), Y(Math.max(0, p[1])), 1.8, c.ink); });
      out.innerHTML = ['All carbon atoms sit between hydrogen. <strong>One line.</strong>', 'Three kinds in the ratio <strong>6 : 2 : 2</strong>: six in the ring, two beside one oxygen, two beside two.', 'Two fluorine atoms pull so strongly that the line lies <strong>more than 7 eV higher</strong>.', 'The second line at 285 does not belong to the coating. It comes from <strong>grease or fingers</strong>.'][k] + (lw > 1.7 && k === 1 ? ' But with this blur they can hardly be told apart.' : '') + ' The more a neighbour pulls electrons away, the further left the line.' + NOTE + 'Positions after tables, rounded. By custom the binding energy runs from right to left. Points: simulated measurement.</span>';
    }
    live(draw);
  }); };

  /* Figure: skin */
  FIG['fig-sc9-skin'] = function (figEl) { mk(figEl, function (q) {
    var d = 2, a = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sc9-d', 'Thickness of the oxide', 0, 10, 0.1, d, 'nm', function (x) { d = x; draw(); }); sld(ctr, 'sc9-a', 'Angle to the perpendicular', 0, 80, 1, a, '°', function (x) { a = x; draw(); }); var out = readout(q);
    function draw() {
      var lam = 3, cs = Math.cos(rad(a)), I = Math.exp(-d / lam / cs), Ox = 0.7 * (1 - I), c = C(), P = panes(q, 2, 250), S = newSVG(w, q, P.H, 'Oxide on silicon and the two silicon lines'), svg = S.svg, fs = S.fs, A = P.P[0], b = P.P[1], x0 = A.L - 20, W = A.R - x0, ys = A.T + 74, sc = 9, yb = A.B + 26, r = warm(12), i; box(svg, x0, ys, W, d * sc, '#60a5fa', 0.55); box(svg, x0, ys + d * sc, W, yb - ys - d * sc, '#64748b', 0.6); txt(svg, x0 + 6, yb - 8, 'silicon', { size: fs(10), fill: c.ink, anchor: 'start', weight: 600 }); if (d > 1.2) txt(svg, x0 + 6, ys + Math.min(d * sc - 3, 14), 'oxide', { size: fs(10), fill: c.ink, anchor: 'start', weight: 600 });
      for (i = 0; i < 26; i++) { var dep = 11 * (i + 0.5) / 26, xs = x0 + 60 + (W - 130) * r(), y0 = ys + dep * sc, p = Math.exp(-dep / lam / cs), ok = r() < p, co = dep < d ? BLUE : RED, len0 = ok ? dep * sc / cs + 26 : (0.2 + 0.7 * r()) * dep * sc / cs, x2 = xs + len0 * Math.sin(rad(a)), y2 = y0 - len0 * cs; if (y2 < 8) { var q0 = (y0 - 8) / (y0 - y2); x2 = xs + (x2 - xs) * q0; y2 = 8; } if (x2 > A.R) { var q1 = (A.R - xs) / (x2 - xs); y2 = y0 + (y2 - y0) * q1; x2 = A.R; } line(svg, xs, y0, x2, y2, ok ? co : c.faint, ok ? 1.8 : 1); dot(svg, xs, y0, 3, co); if (ok) dot(svg, x2, y2, 2.5, co); }
      var o = ext(b, { x0: 96, x1: 107, y0: 0, y1: 1.12, xl: 'binding energy (eV)', yl: 'electrons' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(96, 107, 5), yt: [] })), f = function (x) { return I * gl(x, 99.4, 0.5) + Ox * gl(x, 103.4, 0.75); }, mx = Math.max(I, Ox, 1e-6); fplot(svg, ax, o, function (x) { return f(x) / mx; }, { stroke: c.ink, 'stroke-width': 2.4 }, 400); txt(svg, ax.X(99.4), b.T - 2, 'silicon', { size: fs(10), fill: RED, weight: 700 }); txt(svg, ax.X(103.4), b.T - 2, 'oxide', { size: fs(10), fill: BLUE, weight: 700 });
      out.innerHTML = 'Of the silicon beneath the skin <strong>' + (I < 0.001 ? 'less than 0.1' : p2(100 * I)) + '%</strong> of the signal gets through. One sees about ' + num(3 * lam * cs, 1) + ' nm deep. ' + (d === 0 ? 'Bare silicon has only one line. In air it would get a skin of oxide within hours.' : I < 0.02 ? 'The silicon has <strong>practically vanished</strong>.' : a > 50 ? 'At a slant one sees almost only the skin.' : 'Both can be seen, and from the ratio follows the thickness.') + NOTE + 'Electrons travel 3 nm on average, here rounded alike for both materials. Red from the silicon, blue from the oxide, grey: electrons that lose energy on the way. The higher curve always fills the picture.</span>';
    }
    live(draw);
  }); };

  /* Figure: painting */
  FIG['fig-sc9-paint'] = function (figEl) { mk(figEl, function (q) {
    // tuned element: name, Z, line name, energy keV measured
    var E = [['Zinc', 30, 'Kα', 8.64], ['Mercury', 80, 'Lα', 9.99], ['Lead', 82, 'Lα', 10.55], ['Antimony', 51, 'Kα', 26.36], ['Copper', 29, 'Kα', 8.05]], k = -1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Visible picture'].concat(E.map(function (e) { return e[0]; })), function (i) { k = i - 1; draw(); }), t = 60; sld(ctr, 'sc9-t', 'Time per point', 0, 100, 1, t, '%', function (x) { t = x; draw(); }); var out = readout(q);
    // invented picture: a meadow above a portrait; coordinates from 0 to 1
    function grass(x, y) { return 0.5 + 0.5 * Math.sin(60 * x + 9 * Math.sin(7 * y + 5 * x) + 25 * y) * Math.sin(22 * y + 6 * Math.sin(9 * x)); }
    function el2(x, y, cx, cy, a, b) { return Math.pow((x - cx) / a, 2) + Math.pow((y - cy) / b, 2) < 1; }
    function face(x, y) { var h = el2(x, y, 0.5, 0.43, 0.17, 0.25), hood = el2(x, y, 0.5, 0.42, 0.25, 0.35) && y < 0.75, body = y > 0.68 && Math.abs(x - 0.5) < 0.18 + 0.75 * (y - 0.68), r = { zn: 0, hg: 0, pb: 0.15, sb: 0, cu: 0 }; if (body) r.cu = 0.35; if (hood) r.pb = 0.3; if (h) { r.pb = 0.75; r.hg = 0.28; r.sb = 0.25; if (el2(x, y, 0.4, 0.5, 0.05, 0.045) || el2(x, y, 0.6, 0.5, 0.05, 0.045)) r.hg = 0.65; if (el2(x, y, 0.5, 0.45, 0.022, 0.09)) { r.sb = 0.9; r.pb = 1; } if (el2(x, y, 0.5, 0.29, 0.1, 0.05)) r.sb = 0.75; if (el2(x, y, 0.5, 0.57, 0.055, 0.02)) { r.hg = 1; r.pb = 0.3; } if (el2(x, y, 0.43, 0.41, 0.032, 0.014) || el2(x, y, 0.57, 0.41, 0.032, 0.014)) { r.hg = 0.05; r.pb = 0.1; r.sb = 0; } } return r; }
    function draw() {
      set(k + 1); var c = C(), P = panes(q, 2, 290, [0.8, 1.2]), S = newSVG(w, q, P.H, 'A painting and the X-ray map of one element'), svg = S.svg, fs = S.fs, a = P.P[0], b = P.P[1], sz = Math.min(a.R - a.L + 34, 250), x0 = (a.L + a.R) / 2 - sz / 2 - 14, y0 = a.T - 8, n = 110, r = warm(19), cnt = Math.pow(10, 0.3 + 2.2 * t / 100), key = ['zn', 'hg', 'pb', 'sb', 'cu'][k]; raster(svg, x0, y0, sz, sz, n, n, function (i, j) { var x = (i + 0.5) / n, y = (j + 0.5) / n, g = grass(x, y); if (k < 0) { var fl = Math.sin(151 * Math.floor(x * 26) + 77 * Math.floor(y * 26)) > 0.93; return fl ? [235, 225, 150] : [70 + 70 * g, 115 + 85 * g, 45 + 35 * g]; } var f = face(x, y), v = key === 'zn' ? 0.25 + 0.75 * g : key === 'cu' ? 0.2 + 0.4 * g + f.cu : key === 'pb' ? 0.85 * f.pb + 0.1 * g : 0.95 * f[key] + 0.03; var e = v * cnt, m = e > 30 ? e + Math.sqrt(e) * gauss(r) : poisson(e, r); return fire(Math.max(0, Math.min(1, m / cnt))); });
      var o = ext(b, { x0: 0, x1: 95, y0: 0, y1: 6, xl: 'charge of the nucleus Z', yl: 'root of the energy (√keV)' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 90, 5), yt: niceTicks(0, 6, 4) })), g = clipO(svg, o); fplot(g, ax, o, function (z) { return Math.sqrt(0.0102) * Math.max(0, z - 1); }, { stroke: PURPLE, 'stroke-width': 2 }); fplot(g, ax, o, function (z) { return Math.sqrt(0.001890) * Math.max(0, z - 7.4); }, { stroke: TEAL, 'stroke-width': 2 }); [[20, 3.69], [26, 6.4], [29, 8.05], [30, 8.64], [38, 14.16], [47, 22.16], [51, 26.36]].forEach(function (p) { dot(g, ax.X(p[0]), ax.Y(Math.sqrt(p[1])), 3.5, PURPLE); }); [[47, 2.98], [56, 4.47], [74, 8.4], [79, 9.71], [80, 9.99], [82, 10.55]].forEach(function (p) { dot(g, ax.X(p[0]), ax.Y(Math.sqrt(p[1])), 3.5, TEAL); }); txt(svg, ax.X(41), ax.Y(5.2), 'innermost shell (Kα)', { size: fs(10), fill: PURPLE, anchor: 'end', weight: 600 }); txt(svg, ax.X(93), ax.Y(1.5), 'next shell (Lα)', { size: fs(10), fill: TEAL, anchor: 'end', weight: 600 }); if (k >= 0) { dot(svg, ax.X(E[k][1]), ax.Y(Math.sqrt(E[k][3])), 8, RED, c.surface); hline(svg, ax, o, Math.sqrt(E[k][3]), RED); }
      out.innerHTML = k < 0 ? 'To the eye there is only a <strong>meadow</strong>. Tune in to the elements.' : '<strong>' + E[k][0] + '</strong>, ' + E[k][2] + ' at ' + num(E[k][3], 2) + ' keV. ' + ['Zinc white was mixed into the grass. This is the <strong>upper</strong> picture.', 'Mercury is in vermilion, a red: <strong>lips and cheeks</strong>.', 'Lead white shaped the <strong>face</strong> underneath.', 'Antimony is in Naples yellow: <strong>the highlights</strong> on nose and forehead.', 'Copper green lies in the grass and also in the clothes. Two layers overlap.'][k] + (t < 25 ? ' With so little time per point there is much noise.' : ''); out.innerHTML += NOTE + 'Invented picture, inspired by the investigation of 2008. On the right real values: the root of the energy grows evenly with the nuclear charge.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-sc9'] = function (figEl) { quiz(figEl, [
    ['How was the woman under van Gogh’s meadow found?', 'By scanning with X-rays', 'By scratching off the paint', 'By a dream', 'With a magnifying glass', 'Each element shone in its own tone.'],
    ['How does one find how firmly an electron was bound?', 'Energy of light minus energy of flight', 'By weighing', 'By counting', 'By its colour', 'The photon gives all its energy to one electron.'],
    ['Which electrons keep their speed when one changes the X-rays?', 'Auger electrons', 'All', 'None', 'Those of gold', 'Their energy depends only on the atom.'],
    ['Why does the line shift when a neighbour pulls electrons away?', 'The rest are held more firmly', 'The atom becomes heavier', 'The light becomes weaker', 'The nucleus changes', 'Fewer others shield the nucleus.'],
    ['How deep does one look with photoelectrons?', 'A few nanometres', 'A metre', 'A millimetre', 'Through everything', 'Then they lose energy.'],
    ['What happens if one looks at a slant?', 'One sees less deep', 'One sees deeper', 'Nothing', 'The sample melts', 'The path to the outside is longer.'],
    ['What did Moseley find?', 'The root of the frequency grows evenly with the nuclear charge', 'Atoms have no nucleus', 'X-rays are sound', 'Gold is an alloy', 'So he put the elements in order.'],
    ['Why does stainless steel not rust?', 'A very thin skin of chromium oxide protects it', 'It contains no iron', 'It is painted', 'It is too cold', 'About two nanometres are enough.'],
    ['Which element betrays the red of lips in old paintings?', 'Mercury', 'Sodium', 'Helium', 'Carbon', 'It is in vermilion.'],
    ['Which element cannot be seen with this method?', 'Hydrogen', 'Gold', 'Oxygen', 'Silicon', 'It has no inner electrons.']
  ]); };
})();
