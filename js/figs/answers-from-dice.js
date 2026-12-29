/* ==========================================================================
   RNLearn — Solving Physics on a Computer | Answers from Dice, Part 8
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

  /* Simulation series helpers */
  // many small points as one path; P in pixels
  function specks(svg, P, s, col, op) { var d = P.map(function (p) { return 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'h' + s + 'v' + s + 'h-' + s + 'z'; }).join(''); return el('path', { d: d, fill: col, 'fill-opacity': op || 1 }, svg); }
  // a picture of nx × ny cells coloured by fn(i, j) → [r, g, b]; row 0 at the top; hard: show the cells as squares
  function raster(svg, x, y, w, h, nx, ny, fn, hard) {
    var cv = document.createElement('canvas'); cv.width = nx; cv.height = ny; var g = cv.getContext('2d'), im = g.createImageData(nx, ny), i, j, k = 0;
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var c = fn(i, j); im.data[k++] = c[0]; im.data[k++] = c[1]; im.data[k++] = c[2]; im.data[k++] = 255; }
    g.putImageData(im, 0, 0); var a = { x: x, y: y, width: w, height: h, href: cv.toDataURL(), preserveAspectRatio: 'none' }; if (hard) a.style = 'image-rendering:pixelated'; return el('image', a, svg);
  }
  function box(svg, x, y, w, h, col, op, st) { return el('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), fill: col, 'fill-opacity': op === undefined ? 1 : op, stroke: st || 'none' }, svg); }
  function line(svg, x1, y1, x2, y2, col, w, da) { return el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': w || 1.5, 'stroke-dasharray': da || 'none' }, svg); }
  function shape(svg, P, attrs) { var a = { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') }; for (var k in attrs) a[k] = attrs[k]; return el('polygon', a, svg); }
  function clipO(svg, o) { return clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); }
  function gl(x, m, s) { var t = (x - m) / s; return Math.exp(-t * t / 2); }
  // a colour scale from dark to light for strengths v between 0 and 1
  function fire(v) { v = Math.max(0, Math.min(1, v)); var S = [[12, 10, 40], [84, 20, 110], [187, 55, 84], [249, 142, 9], [252, 255, 164]], i = Math.min(3, Math.floor(v * 4)), t = v * 4 - i; return [0, 1, 2].map(function (k) { return Math.round(S[i][k] + (S[i + 1][k] - S[i][k]) * t); }); }
  function lg(v) { return Math.log(v) / Math.LN10; }
  // a number with thousands separators, or as a power of ten when it is very large or small
  function big(v) { var a = Math.abs(v); return a >= 1e7 || (a > 0 && a < 1e-3) ? sci(v, 2) : a >= 1000 ? Math.round(v).toLocaleString('en-GB') : p3(v); }
  // one step of the classical Runge–Kutta method for y' = f(t, y), y an array
  function rk4(f, t, y, h) { var n = y.length, k1 = f(t, y), w = function (k, s) { var z = new Array(n), i; for (i = 0; i < n; i++) z[i] = y[i] + s * k[i]; return z; }, k2 = f(t + h / 2, w(k1, h / 2)), k3 = f(t + h / 2, w(k2, h / 2)), k4 = f(t + h, w(k3, h)), z = new Array(n), i; for (i = 0; i < n; i++) z[i] = y[i] + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]); return z; }
  // a row of buttons that can each be on or off
  function toggles(ctr, names, on, cb) { var row = div('', ctr); row.style.cssText = ROW_CSS; var B = names.map(function (n, i) { var b = btn(n, row); b.classList.toggle('active', !!on[i]); b.addEventListener('click', function () { on[i] = on[i] ? 0 : 1; b.classList.toggle('active', !!on[i]); cb(); }); return b; }); return B; }
  /* Series map */
  var SER_PART = 8;
  var SER_SLUGS = ['numbers-that-almost-fit', 'one-step-at-a-time', 'orbits-that-last', 'the-impatient-equation', 'the-world-on-a-grid', 'a-million-unknowns', 'pieces-that-fit', 'answers-from-dice', 'atoms-in-a-box', 'when-to-believe-it'];
  var SER_PARTS = [
    ['Numbers That Almost Fit', 'Why a computer cannot store one tenth, and when it matters.'],
    ['One Step at a Time', 'From a rule for change to a path, by small steps.'],
    ['Orbits That Last', 'Methods that keep a planet in place for a billion years.'],
    ['The Impatient Equation', 'Fast and slow together, and the trick of looking ahead.'],
    ['The World on a Grid', 'Heat, waves and weather in small squares.'],
    ['A Million Unknowns', 'Solving huge sets of equations by guessing better and better.'],
    ['Pieces That Fit', 'Bridges and machines made of small triangles.'],
    ['Answers from Dice', 'How chance solves what no sum can.'],
    ['Atoms in a Box', 'Matter from nothing but pushes and pulls.'],
    ['When to Believe It', 'Tests that tell a good simulation from a pretty one.']
  ];
  var SER_SHORT = ['Numbers', 'Steps', 'Orbits', 'Stiff', 'Grids', 'Solvers', 'Elements', 'Dice', 'Atoms', 'Trust'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: numbers and steps in time (Parts 1–4).'], [4, '#0d9488', 'Teal: space cut into pieces (5–7).'], [7, '#d97706', 'Amber: many particles and chance (8–9).'], [9, '#b91c1c', 'Red: trust (10).']];
  FIG['fig-nu-map'] = function (figEl) {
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
  var ERAS = [{ name: 'By hand', color: '#7c3aed' }, { name: 'Los Alamos', color: '#dc2626' }, { name: 'Everywhere', color: '#0d9488' }];
  var EVENTS = [
    { year: '1777', icon: '🪡', era: 0, sec: 3, title: 'Needles on the floor', text: 'Georges-Louis de Buffon describes a game in which thrown needles are connected with π.' },
    { year: '1946', icon: '🃏', era: 1, sec: 1, title: 'Solitaire', text: 'Stanislaw Ulam would rather play a hundred games than calculate.' },
    { year: '1948', icon: '☢️', era: 1, sec: 1, title: 'Neutrons on ENIAC', text: 'The first large calculations with dice run on an electronic computer.' },
    { year: '1953', icon: '💃', era: 1, sec: 6, title: 'The rule', text: 'Five authors show how to explore a crowd with small random steps.' },
    { year: '1968', icon: '🎲', era: 2, sec: 3, title: 'Suspicious planes', text: 'George Marsaglia finds the pattern in the usual random numbers.' },
    { year: '1986', icon: '🎬', era: 2, sec: 5, title: 'Light by lot', text: 'James Kajiya describes how to calculate pictures with random rays of light.' }
  ];
  FIG['fig-nu8-timeline'] = function (figEl) {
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
  /* Figure: darts */
  FIG['fig-nu8-darts'] = function (figEl) { mk(figEl, function (q) {
    var k = 3, m = 0, sd = 1, NM = ['Good dice', 'Bad dice', 'Evenly spread'], CL = [BLUE, RED, GREEN], w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, NM, function (i) { m = i; draw(); }); sld(ctr, 'nu8-n', 'Throws', 1, 5, 0.1, k, '', function (v) { k = v; draw(); }); btn('Throw again', div('', ctr)).addEventListener('click', function () { sd++; draw(); }); var out = readout(q);
    function gen(m) { if (m === 0) { var r = warm(sd); return function () { return [r(), r()]; }; } if (m === 1) { var s = (sd * 37) % 1024, f = function () { s = (s * 69 + 21) % 1024; return s / 1024; }; return function () { return [f(), f()]; }; } var i = sd * 17, h = function (i, b) { var f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }; return function () { i++; return [h(i, 2), h(i, 3)]; }; }
    function run(m, n) { var g = gen(m), P = [], I = 0, L = [], nx = 10, i; for (i = 1; i <= n; i++) { var p = g(), a = p[0] * p[0] + p[1] * p[1] < 1; I += a; if (i <= 4000) P.push([p[0], p[1], a]); if (i >= nx) { L.push([lg(i), Math.abs(4 * I / i - Math.PI)]); nx = Math.ceil(nx * 1.12); } } return { P: P, L: L, v: 4 * I / n }; }
    function draw() {
      set(m); var n = Math.round(Math.pow(10, k)), D = [0, 1, 2].map(function (j) { return run(j, j === m ? n : 1e5); }), d = D[m], c = C(), P = panes(q, 2, 280, [0.85, 1.15]), S = newSVG(w, q, P.H, 'Darts at a quarter circle and the error of pi'), svg = S.svg, fs = S.fs, a = P.P[0], b = P.P[1], sz = Math.min(a.R - a.L + 30, 240), x0 = (a.L + a.R) / 2 - sz / 2 - 12, y0 = a.T + sz, A = '', B = '', rr = n > 1500 ? 1.1 : 2; setVal(ctr, 'nu8-n', n.toLocaleString('en-GB')); box(svg, x0, a.T, sz, sz, c.muted, 0.06, c.faint); d.P.forEach(function (p) { var s = 'M' + (x0 + p[0] * sz - rr).toFixed(1) + ' ' + (y0 - p[1] * sz).toFixed(1) + 'h' + 2 * rr; if (p[2]) A += s; else B += s; }); el('path', { d: A, stroke: CL[m], 'stroke-width': 2 * rr }, svg); el('path', { d: B, stroke: c.muted, 'stroke-width': 2 * rr, 'stroke-opacity': 0.6 }, svg); var Q = [], i; for (i = 0; i <= 60; i++) Q.push([x0 + sz * Math.cos(i / 60 * Math.PI / 2), y0 - sz * Math.sin(i / 60 * Math.PI / 2)]); poly(svg, Q, function (x) { return x; }, function (y) { return y; }, { stroke: c.ink, 'stroke-width': 1.4 });
      var o = ext(b, { x0: 1, x1: 5, y0: -5, y1: 0.4, xl: 'number of throws', yl: 'error of π' }), ax = axes(svg, c, fs, ext(o, { xt: logT(1, 5, 1), yt: logT(-5, 0, 1) })), g = clipO(svg, o); fplot(g, ax, o, function (x) { return lg(1.64) - x / 2; }, { stroke: c.muted, 'stroke-dasharray': '5 4', 'stroke-width': 1.5 }); D.forEach(function (z, j) { poly(g, z.L.map(function (p) { return [p[0], lg(Math.max(1e-7, p[1]))]; }), ax.X, ax.Y, { stroke: CL[j], 'stroke-width': j === m ? 2.4 : 1, 'stroke-opacity': j === m ? 1 : 0.45 }); }); vleg(svg, [[c.muted, 'expected for true chance', '5 4']].concat(NM.map(function (x, j) { return [CL[j], x.toLowerCase()]; })), o.L + 10, o.B - 58, fs, c.ink2);
      out.innerHTML = 'π ≈ <strong>' + num(d.v, 4) + '</strong>, wrong by ' + num(Math.abs(d.v - Math.PI), 4) + '. ' + (m === 0 ? 'Typical would be ' + num(1.64 / Math.sqrt(n), 4) + '.' : m === 1 ? (n > 600 ? 'These dice repeat themselves after 512 throws. From then on <strong>nothing improves</strong>.' : 'Look closely: the points lie on straight lines.') : 'The points avoid each other, so the error falls <strong>faster</strong> than with chance.') + NOTE + 'At most 4,000 throws are drawn. The bad dice know only 1,024 different numbers.</span>';
    }
    live(draw);
  }); };

  /* Figure: dims */
  FIG['fig-nu8-dims'] = function (figEl) { mk(figEl, function (q) {
    var d = 3, k = 6, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'nu8-d', 'Dimensions', 1, 30, 1, d, '', function (v) { d = v; draw(); }); sld(ctr, 'nu8-k', 'Points', 2, 12, 0.5, k, '', function (v) { k = v; draw(); }); var out = readout(q);
    function gr(l) { var n = Math.max(1, Math.pow(10, l / d)), a = Math.PI / 2 / n; return d * Math.log(a / Math.sin(a)) / Math.LN10 < 0.04 ? Math.pow(a / Math.sin(a), d) - 1 || 1e-16 : Math.pow(a / Math.sin(a), d) - 1; }
    function dc(l) { return Math.sqrt(Math.pow(Math.PI * Math.PI / 8, d) - 1) / Math.pow(10, l / 2); }
    function pc(v) { return v < 1e-6 ? 'less than a ten-thousandth of a per cent' : v > 10 ? 'more than ten times the value' : p2(100 * v) + '%'; }
    function draw() {
      var a = gr(k), b = dc(k), c = C(), S = newSVG(w, q, 300, 'Error of a grid and of dice against the number of points'), svg = S.svg, fs = S.fs, o = wide({ L: 58, R: S.W - 14, T: 16, B: 252, x0: 2, x1: 12, y0: -8, y1: 2, xl: 'number of points', yl: 'relative error' }, S.W, 780, 58), ax = axes(svg, c, fs, ext(o, { xt: logT(2, 12, 2), yt: logT(-8, 2, 2) })), g = clipO(svg, o); fplot(g, ax, o, function (x) { return lg(Math.max(1e-15, gr(x))); }, { stroke: AMBER, 'stroke-width': 2.6 }, 300); fplot(g, ax, o, function (x) { return lg(dc(x)); }, { stroke: BLUE, 'stroke-width': 2.6 }); vline(svg, ax, o, k, c.muted); [[a, AMBER], [b, BLUE]].forEach(function (z) { var y = lg(z[0]); if (y > -8 && y < 2) dot(svg, ax.X(k), ax.Y(y), 5.5, z[1], c.surface); }); vleg(svg, [[AMBER, 'grid'], [BLUE, 'dice']], o.R - 80, o.T + 8, fs, c.ink2); setVal(ctr, 'nu8-k', big(Math.pow(10, k)));
      out.innerHTML = 'In ' + d + ' dimension' + (d > 1 ? 's' : '') + ' the grid has ' + (Math.pow(10, k / d) < 10 ? 'only <strong>' + num(Math.pow(10, k / d), 1) + '</strong>' : '<strong>' + big(Math.pow(10, k / d)) + '</strong>') + ' points along each axis. Error of the grid: <strong>' + pc(a) + '</strong>, of the dice: <strong>' + pc(b) + '</strong>. ' + (a < b ? 'The grid wins.' : '<strong>The dice win.</strong>') + NOTE + 'The task is the mean of a smooth hill, sin πx in every direction, with a grid that takes the middle of each cell. Both errors follow from formulas. Cleverer grids move the crossing to somewhat higher dimensions.</span>';
    }
    live(draw);
  }); };

  /* Figure: shield */
  FIG['fig-nu8-shield'] = function (figEl) { mk(figEl, function (q) {
    var T = 8, ab = 0.3, k = 3.5, sp = 0, sd = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Simple', 'With splitting'], function (i) { sp = i; draw(); }); sld(ctr, 'nu8-t', 'Thickness', 1, 16, 1, T, 'free paths', function (v) { T = v; draw(); }); sld(ctr, 'nu8-a', 'Swallowed per hit', 5, 60, 1, 30, '%', function (v) { ab = v / 100; draw(); }); sld(ctr, 'nu8-h', 'Neutrons played', 2, 4, 0.1, k, '', function (v) { k = v; draw(); }); btn('Play again', div('', ctr)).addEventListener('click', function () { sd++; draw(); }); var out = readout(q);
    function kap() { var c = 1 - ab, a = 1e-4, b = 0.99999, i; for (i = 0; i < 40; i++) { var k = (a + b) / 2; if (c / 2 / k * Math.log((1 + k) / (1 - k)) < 1) a = k; else b = k; } return Math.exp(a); }
    function run(n, sp, keep) { var r = warm(sd + 3), ff = kap(), D = [], s2 = 0, s1 = 0, TR = [], i, j, col = 0; for (j = 0; j <= T; j++) D.push(0); for (i = 0; i < n; i++) { var st = [[0, 0, 1, 0, 1, 0]], sc = 0; while (st.length) { var p = st.pop(), x = p[0], y = p[1], u = p[2], v = p[3], W = p[4], mx = p[5], L = i < keep ? [[x, y]] : null; for (;;) { var s = -Math.log(1 - r()), X = x + s * u, lv = Math.min(T, Math.floor(X)); if (lv > mx) { if (sp) { var t = (mx + 1 - x) / u; y += t * v; x = mx + 1; mx++; D[mx] += W; if (mx < T) { W /= ff; var cp = Math.floor(ff + r()) - 1; for (j = 0; j < cp; j++) st.push([x, y, u, v, W, mx]); } if (mx >= T) { sc += W; if (L) L.push([x + 0.5 * u, y + 0.5 * v]); break; } if (L) L.push([x, y]); continue; } for (j = mx + 1; j <= lv; j++) D[j] += W; mx = lv; if (lv >= T) { sc += W; if (L) L.push([X, y + s * v]); break; } } x = X; y += s * v; if (L) L.push([x, y]); if (x < 0) break; col++; if (r() < ab) break; u = 2 * r() - 1; v = Math.sqrt(1 - u * u) * Math.cos(2 * Math.PI * r()); } if (L) TR.push([L, x >= T]); } s1 += sc; s2 += sc * sc; } return { D: D.map(function (d, j) { return j ? d / n : 1; }), m: s1 / n, e: Math.sqrt(Math.max(0, s2 / n - s1 * s1 / n / n) / n), TR: TR, col: col }; }
    function draw() {
      set(sp); var n = Math.round(Math.pow(10, k)), A = run(n, 0, sp ? 0 : 50), B = run(n, 1, sp ? 25 : 0), R = sp ? B : A, c = C(), P = panes(q, 2, 280, [1.1, 0.9]), S = newSVG(w, q, P.H, 'Paths of neutrons in a wall and the share that gets to each depth'), svg = S.svg, fs = S.fs, a = P.P[0], b = P.P[1], x0 = a.L - 14, wd = a.R - a.L - 10, sx = wd / T, ym = a.T + 115, cl = clipG(svg, x0 - 26, a.T, wd + 52, 230); box(svg, x0, a.T, wd, 230, c.muted, 0.16); if (sp) for (var i = 1; i < T; i++) line(svg, x0 + i * sx, a.T, x0 + i * sx, a.T + 230, c.faint, 1, '3 4'); var sy = Math.min(sx, 30); R.TR.forEach(function (t) { poly(cl, t[0], function (x) { return x0 + x * sx; }, function (y) { return ym + y * sy; }, { stroke: t[1] ? RED : BLUE, 'stroke-width': t[1] ? 1.8 : 0.9, 'stroke-opacity': t[1] ? 0.9 : 0.55 }); }); arrow(svg, x0 - 26, ym, x0 - 3, ym, AMBER, 2.5); setVal(ctr, 'nu8-h', n.toLocaleString('en-GB'));
      var o = ext(b, { x0: 0, x1: T, y0: -7, y1: 0.2, xl: 'depth (free paths)', yl: 'share that gets so far' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, T, 4), yt: logT(-7, 0, 1) })), g = clipO(svg, o); [[A, BLUE], [B, GREEN]].forEach(function (z, i) { var L = z[0].D.map(function (d, j) { return [j, d]; }).filter(function (p) { return p[1] > 0; }); poly(g, L.map(function (p) { return [p[0], lg(p[1])]; }), ax.X, ax.Y, { stroke: z[1], 'stroke-width': i === sp ? 2.6 : 1.2, 'stroke-opacity': i === sp ? 1 : 0.5 }); L.forEach(function (p) { dot(g, ax.X(p[0]), ax.Y(lg(p[1])), i === sp ? 3.6 : 2.2, z[1]); }); }); vleg(svg, [[BLUE, 'simple'], [GREEN, 'with splitting']], o.L + 10, o.B - 26, fs, c.ink2);
      out.innerHTML = R.m > 0 ? 'About <strong>one in ' + big(1 / R.m) + '</strong> gets through, with an error of ±' + p2(100 * R.e / R.m) + '%. ' + (R.e / R.m > 0.3 ? 'That is hardly more than a <strong>guess</strong>.' : sp ? 'Simple dice have ' + (A.m > 0 ? '±' + p2(100 * A.e / A.m) + '%' : 'not seen a single one') + ' with the same number of neutrons.' : '') : '<strong>Not a single one</strong> got through. So the share is probably smaller than one in ' + big(n / 3) + ', but that is all we know.'; out.innerHTML += NOTE + 'Really played. The first ' + (sp ? 25 : 50) + ' neutrons are drawn, red ones have got through. A free path is the mean distance between two hits. At each dashed line a neutron is split into ' + num(kap(), 1) + ' on average, just enough to make up for the losses. Splitting makes about ' + (B.col / Math.max(1, A.col) < 1.5 ? 'as much' : p2(B.col / A.col) + ' times as much') + ' work here.</span>';
    }
    live(draw);
  }); };

  /* Figure: discs */
  FIG['fig-nu8-discs'] = function (figEl) { mk(figEl, function (q) {
    var et = 0.45, st = 0.3, k = 400, NX = 8, NY = 8, N = 64, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'nu8-e', 'Share of the floor covered', 0.1, 0.85, 0.01, et, '', function (v) { et = v; draw(); }); sld(ctr, 'nu8-s', 'Longest step', 0.02, 1.5, 0.02, st, 'diameters', function (v) { st = v; draw(); }); sld(ctr, 'nu8-r', 'Rounds', 0, 1500, 10, k, '', function (v) { k = v; draw(); }); var out = readout(q);
    function draw() {
      var A = N * Math.PI / 4 / et, ra = NX / (NY * Math.sqrt(3) / 2), Ly = Math.sqrt(A / ra), Lx = A / Ly, r = warm(9), X = [], Y = [], i, j, s, ac = 0, H = [], nb = 40, rm = Math.min(3.4, Math.min(Lx, Ly) / 2), cnt = 0, tr = []; for (i = 0; i < nb; i++) H.push(0); for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) { X.push((i + (j % 2 ? 0.75 : 0.25)) * Lx / NX); Y.push((j + 0.5) * Ly / NY); }
      for (s = 0; s < k; s++) { for (i = 0; i < N; i++) { var p = Math.floor(r() * N), x = X[p] + st * (2 * r() - 1), y = Y[p] + st * (2 * r() - 1), ok = true; x -= Lx * Math.floor(x / Lx); y -= Ly * Math.floor(y / Ly); for (j = 0; j < N; j++) { if (j === p) continue; var a = Math.abs(x - X[j]), b = Math.abs(y - Y[j]); if (a > Lx / 2) a = Lx - a; if (b > Ly / 2) b = Ly - b; if (a * a + b * b < 1) { ok = false; break; } } if (ok) { X[p] = x; Y[p] = y; ac++; } } tr.push([X[27], Y[27]]); if (s % 5 === 0 && s >= k / 3) { cnt++; for (i = 0; i < N; i++) for (j = i + 1; j < N; j++) { var u = Math.abs(X[i] - X[j]), v = Math.abs(Y[i] - Y[j]); if (u > Lx / 2) u = Lx - u; if (v > Ly / 2) v = Ly - v; var d = Math.sqrt(u * u + v * v); if (d < rm) H[Math.floor(d / rm * nb)] += 2; } } }
      var c = C(), P = panes(q, 2, 290, [1, 1]), S = newSVG(w, q, P.H, 'Discs moved at random and how their distances are distributed'), svg = S.svg, fs = S.fs, a0 = P.P[0], b0 = P.P[1], sc = Math.min((a0.R - a0.L + 30) / Lx, 240 / Ly), x0 = (a0.L + a0.R) / 2 - sc * Lx / 2 - 12, y0 = a0.T, cl = clipG(svg, x0, y0, sc * Lx, sc * Ly); box(svg, x0, y0, sc * Lx, sc * Ly, c.muted, 0.08, c.faint); X.forEach(function (x, i) { [-1, 0, 1].forEach(function (u) { [-1, 0, 1].forEach(function (v) { var px = x + u * Lx, py = Y[i] + v * Ly; if (px > -0.5 && px < Lx + 0.5 && py > -0.5 && py < Ly + 0.5) el('circle', { cx: x0 + sc * px, cy: y0 + sc * py, r: sc * 0.49, fill: i === 27 ? AMBER : BLUE, 'fill-opacity': i === 27 ? 1 : 0.7 }, cl); }); }); }); var seg = [], sg = [seg]; tr.slice(-200).forEach(function (p, i, T) { if (i && (Math.abs(p[0] - T[i - 1][0]) > Lx / 2 || Math.abs(p[1] - T[i - 1][1]) > Ly / 2)) sg.push(seg = []); seg.push(p); }); sg.forEach(function (z) { if (z.length > 1) poly(cl, z, function (x) { return x0 + sc * x; }, function (y) { return y0 + sc * y; }, { stroke: c.ink, 'stroke-width': 1 }); });
      var o = ext(b0, { x0: 0, x1: rm, y0: 0, y1: 5, xl: 'distance (diameters)', yl: 'how often, compared with chance' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 3, 3), yt: niceTicks(0, 5, 5) })), g = clipO(svg, o); hline(svg, ax, o, 1, c.muted); if (cnt) { var G = H.map(function (h, i) { var r0 = i * rm / nb, r1 = (i + 1) * rm / nb; return [(r0 + r1) / 2, h / cnt / N / (Math.PI * (r1 * r1 - r0 * r0) * N / A)]; }); poly(g, G, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.2 }); } var acr = k ? ac / k / N : 0;
      out.innerHTML = (k ? '<strong>' + Math.round(100 * acr) + '%</strong> of the steps were possible. ' : 'The discs start in neat rows. ') + (k < 100 ? 'Too few rounds: the arrangement still remembers its start.' : (acr < 0.1 ? 'Nearly every step ends in a bump, so shorter ones would help. ' : acr > 0.85 ? 'Nearly every step succeeds, so longer ones would explore faster. ' : '') + (et < 0.3 ? 'A thin <strong>gas</strong>: apart from the ban on overlapping, the distances are left to chance.' : et < 0.7 ? 'A <strong>liquid</strong>: neighbours keep a preferred distance, but there is no order further out.' : 'They <strong>line up</strong> like a crystal, although nothing attracts them.')) + NOTE + '64 discs. Whoever leaves on the right comes in on the left. One round is one attempt per disc. Black: the last way of the orange one. Order sets in at a share of about 0.70 to 0.72.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-nu8'] = function (figEl) { quiz(figEl, [
    ['What gave Ulam the idea?', 'Playing solitaire', 'A night at the casino', 'A game of chess', 'A lottery ticket', 'Playing and counting is easier than calculating.'],
    ['What was the first great task of the method?', 'Neutrons in matter', 'The weather', 'The stock market', 'The Moon', 'It ran on ENIAC in 1948.'],
    ['How does the error shrink?', 'With the square root of the number of throws', 'With the number of throws', 'With its square', 'It does not shrink', 'For one more decimal one needs a hundred times as many.'],
    ['What is wrong with bad calculated dice?', 'They have hidden patterns', 'They are too slow', 'They show too many sixes', 'They are too random', 'Marsaglia found planes.'],
    ['When are dice better than a grid?', 'In many dimensions', 'In one dimension', 'Always', 'Never', 'A grid with ten points along thirty axes has 10³⁰ points.'],
    ['How do you help with rare events?', 'With many copies of smaller weight', 'By making the wall thinner', 'By leaving out the failures', 'By rounding up', 'The mean remains right.'],
    ['What do you do if a disc bumps into another?', 'Take the step back', 'Remove the disc', 'Start again', 'Make it smaller', 'And count the old arrangement once more.'],
    ['How are steps to a higher energy treated?', 'They are accepted sometimes', 'Never accepted', 'Always accepted', 'Accepted on every second day', 'The more rarely, the higher and colder.'],
    ['What do dice offer that a grid does not?', 'They show their own error', 'They are exact', 'They need no computer', 'They are always faster', 'Repeat and see how much the results differ.'],
    ['What does the walk through a crowd not show?', 'How the particles really move in time', 'How they are arranged', 'How dense they are', 'How often they touch', 'The steps are invented.']
  ]); };
})();
