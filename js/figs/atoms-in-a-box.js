/* ==========================================================================
   RNLearn — Solving Physics on a Computer | Atoms in a Box, Part 9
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
  var SER_PART = 9;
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
  var ERAS = [{ name: 'Forces', color: '#7c3aed' }, { name: 'First boxes', color: '#2563eb' }, { name: 'Molecules of life', color: '#0d9488' }];
  var EVENTS = [
    { year: '1924', icon: '🧲', era: 0, sec: 3, title: 'Two numbers', text: 'John Lennard-Jones describes how atoms of a gas attract and repel each other.' },
    { year: '1957', icon: '🎱', era: 1, sec: 1, title: 'Balls that freeze', text: 'Berni Alder and Thomas Wainwright let hard balls bounce, and they line up.' },
    { year: '1964', icon: '💧', era: 1, sec: 1, title: 'Liquid argon', text: 'Aneesur Rahman moves 864 atoms with realistic forces.' },
    { year: '1967', icon: '🐸', era: 1, sec: 4, title: 'The leapfrog returns', text: 'Loup Verlet uses the old method for argon. Since then it has been standard.' },
    { year: '1977', icon: '🧬', era: 2, sec: 7, title: 'A protein moves', text: 'Andrew McCammon, Bruce Gelin and Martin Karplus simulate a small protein for some trillionths of a second.' },
    { year: '2010', icon: '🖥️', era: 2, sec: 5, title: 'A millisecond', text: 'The special computer Anton follows a small protein for a thousandth of a second.' },
    { year: '2013', icon: '🏅', era: 2, sec: 7, title: 'Nobel Prize', text: 'Martin Karplus, Michael Levitt and Arieh Warshel are honoured for models of complex molecules.' }
  ];
  FIG['fig-nu9-timeline'] = function (figEl) {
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
  // Lennard-Jones atoms in a plane, periodic, leapfrog; lengths in σ, energies in ε, time in 2.156 ps
  var TAU = 2.156, EK = 119.8;
  function Box(nx, ny, rho, T, seed) { var N = nx * ny, A = N / rho, ra = nx / (ny * Math.sqrt(3) / 2), Ly = Math.sqrt(A / ra), Lx = A / Ly, r = warm(seed), i, j, s = { N: N, Lx: Lx, Ly: Ly, x: new Float64Array(N), y: new Float64Array(N), u: new Float64Array(N), v: new Float64Array(N), a: new Float64Array(N), b: new Float64Array(N) }, a = rho < 0.8 ? 1.12 : Lx / nx, ox = (Lx - a * nx) / 2, oy = (Ly - a * ny * Math.sqrt(3) / 2) / 2; for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { s.x[j * nx + i] = ox + (i + (j % 2 ? 0.75 : 0.25)) * a; s.y[j * nx + i] = oy + (j + 0.5) * a * Math.sqrt(3) / 2; } var mu = 0, mv = 0; for (i = 0; i < N; i++) { s.u[i] = gauss(r); s.v[i] = gauss(r); mu += s.u[i] / N; mv += s.v[i] / N; } for (i = 0; i < N; i++) { s.u[i] -= mu; s.v[i] -= mv; } warmTo(s, T); force(s); return s; }
  function temp(s) { var k = 0, i; for (i = 0; i < s.N; i++) k += s.u[i] * s.u[i] + s.v[i] * s.v[i]; return k / (2 * s.N - 2); }
  function warmTo(s, T) { var f = Math.sqrt(T / Math.max(1e-9, temp(s))), i; for (i = 0; i < s.N; i++) { s.u[i] *= f; s.v[i] *= f; } }
  function force(s) { var N = s.N, i, j, x = s.x, y = s.y, a = s.a, b = s.b, E = 0, Lx = s.Lx, Ly = s.Ly; a.fill(0); b.fill(0); for (i = 0; i < N; i++) for (j = i + 1; j < N; j++) { var p = x[i] - x[j], q = y[i] - y[j]; p -= Lx * Math.round(p / Lx); if (p > 2.5 || p < -2.5) continue; q -= Ly * Math.round(q / Ly); var r2 = p * p + q * q; if (r2 >= 6.25) continue; var z = 1 / r2, z6 = z * z * z, f = 24 * z * z6 * (2 * z6 - 1); E += 4 * z6 * (z6 - 1) + 0.016316891; a[i] += f * p; b[i] += f * q; a[j] -= f * p; b[j] -= f * q; } s.E = E; }
  function go(s, h) { var i; for (i = 0; i < s.N; i++) { s.u[i] += h / 2 * s.a[i]; s.v[i] += h / 2 * s.b[i]; s.x[i] += h * s.u[i]; s.y[i] += h * s.v[i]; } force(s); for (i = 0; i < s.N; i++) { s.u[i] += h / 2 * s.a[i]; s.v[i] += h / 2 * s.b[i]; } }
  /* Figure: pair */
  FIG['fig-nu9-pair'] = function (figEl) { mk(figEl, function (q) {
    var d = 0.45, T = 40, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'nu9-d', 'Distance', 0.33, 0.9, 0.005, d, 'nm', function (v) { d = v; draw(); }); sld(ctr, 'nu9-t', 'Temperature', 5, 300, 5, T, 'K', function (v) { T = v; draw(); }); var out = readout(q);
    function U(r) { var z = Math.pow(0.3405 / r, 6); return 4 * EK * (z * z - z); }
    function draw() {
      var z = Math.pow(0.3405 / d, 6), F = 24 * EK * (2 * z * z - z) / d * 1.380649e-23 / 1e-9 * 1e12, c = C(), P = panes(q, 2, 270, [0.8, 1.2]), S = newSVG(w, q, P.H, 'Two argon atoms and their energy against distance'), svg = S.svg, fs = S.fs, a = P.P[0], b = P.P[1], sc = (a.R - a.L) / 1.25, xm = (a.L + a.R) / 2 - 10, y = a.T + 90, l = Math.min(sc * 0.3, 8 + 9 * Math.abs(F) * 1), o = ext(b, { x0: 0.3, x1: 0.9, y0: -140, y1: 160, xl: 'distance (nm)', yl: 'energy (K)' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0.3, 0.9, 6), yt: niceTicks(-100, 150, 5) })), g = clipO(svg, o); [-1, 1].forEach(function (s) { var x = xm + s * d / 2 * sc, e = svg; el('circle', { cx: x, cy: y, r: sc * 0.17, fill: s < 0 ? BLUE : TEAL, 'fill-opacity': 0.55 }, svg); dot(svg, x, y, 3, c.ink); if (Math.abs(F) > 0.15) { var dir = F > 0 ? s : -s, yy = y + sc * 0.17 + 18; arrow(svg, x - dir * l / 2, yy, x + dir * l / 2, yy, F > 0 ? RED : GREEN, 3); } }); txt(svg, xm, a.T + 14, Math.abs(F) < 0.15 ? 'at rest' : F > 0 ? 'pushed apart' : 'pulled together', { size: fs(12), fill: Math.abs(F) < 0.15 ? c.ink2 : F > 0 ? RED : GREEN, weight: 700 });
      line(svg, o.L, ax.Y(0), o.R, ax.Y(0), c.muted, 1); fplot(g, ax, o, U, { stroke: PURPLE, 'stroke-width': 2.4 }, 400); box(g, o.L, ax.Y(-EK + T), o.R - o.L, ax.Y(-EK) - ax.Y(-EK + T), AMBER, 0.2); txt(svg, o.R - 6, ax.Y(-EK) - 5, 'energy of motion', { size: fs(9.5), fill: AMBER, anchor: 'end', weight: 600 }); if (U(d) < 160) dot(svg, ax.X(d), ax.Y(U(d)), 6, RED, c.surface);
      out.innerHTML = 'At ' + num(d, 3) + ' nm the force is <strong>' + num(Math.abs(F), 1) + ' trillionths of a newton</strong>' + (Math.abs(F) < 0.15 ? ', practically nothing.' : F > 0 ? ' and pushes.' : ' and pulls.') + ' The hollow is 120 K deep. ' + (T < 60 ? 'At ' + T + ' K the atoms <strong>stay caught</strong> in it for a long time.' : T < 130 ? 'At ' + T + ' K they often get out of it.' : 'At ' + T + ' K they hardly notice it.') + NOTE + 'Energy is given as a temperature, divided by Boltzmann’s constant. Orange: the typical energy of motion, k<sub>B</sub>T, above the bottom of the hollow. The deepest point is at 0.382 nm.</span>';
    }
    live(draw);
  }); };

  /* Figure: box */
  FIG['fig-nu9-box'] = function (figEl) { mk(figEl, function (q) {
    var T = 40, rh = 0.4, t = 20, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'nu9-k', 'Temperature', 10, 200, 5, T, 'K', function (v) { T = v; draw(); }); sld(ctr, 'nu9-r', 'How full the box is', 10, 90, 5, 40, '%', function (v) { rh = v / 100; draw(); }); sld(ctr, 'nu9-z', 'Time', 0, 30, 0.5, t, 'ps', function (v) { t = v; draw(); }); var out = readout(q), key = '', F;
    function calc() { var k = T + '/' + rh; if (k === key) return; key = k; var s = Box(8, 8, rh, T / EK, 4), h = 0.006, n = Math.round(30 / TAU / h), i; F = { s: s, X: [[s.x.slice(), s.y.slice()]], n: n }; for (i = 1; i <= n; i++) { go(s, h); if (i % 20 === 0) warmTo(s, T / EK); if (i % 10 === 0) F.X.push([s.x.slice(), s.y.slice()]); } }
    function draw() {
      calc(); var s = F.s, N = s.N, K = Math.min(F.X.length - 1, Math.round(t / 30 * (F.X.length - 1))), X = F.X[K][0], Y = F.X[K][1], c = C(), P = panes(q, 2, 290, [1, 1]), S = newSVG(w, q, P.H, 'Atoms in a box and the distribution of their distances'), svg = S.svg, fs = S.fs, a = P.P[0], b = P.P[1], sc = Math.min((a.R - a.L + 30) / s.Lx, 240 / s.Ly), x0 = (a.L + a.R) / 2 - sc * s.Lx / 2 - 12, y0 = a.T, cl = clipG(svg, x0, y0, sc * s.Lx, sc * s.Ly), i, j, k, nb = 45, H = [], cn = 0, near = 0, NB = [], or = 0, on = 0, nr = 0; box(svg, x0, y0, sc * s.Lx, sc * s.Ly, c.muted, 0.08, c.faint); for (i = 0; i < nb; i++) H.push(0); for (k = Math.max(0, K - 30); k <= K; k += 2) { cn++; var x = F.X[k][0], y = F.X[k][1], NN = new Float64Array(N), CC = new Float64Array(N), SS = new Float64Array(N); for (i = 0; i < N; i++) for (j = i + 1; j < N; j++) { var p = x[i] - x[j], z = y[i] - y[j]; p -= s.Lx * Math.round(p / s.Lx); z -= s.Ly * Math.round(z / s.Ly); var d = Math.sqrt(p * p + z * z); if (d < 4) H[Math.floor(d / 4 * nb)] += 2; if (d < 1.5) { var an = 6 * Math.atan2(z, p), ca = Math.cos(an), sa = Math.sin(an); NN[i]++; NN[j]++; CC[i] += ca; CC[j] += ca; SS[i] += sa; SS[j] += sa; } } for (i = 0; i < N; i++) { nr += NN[i]; if (NN[i] >= 5) { or += Math.sqrt(CC[i] * CC[i] + SS[i] * SS[i]) / NN[i]; on++; } if (k === K) NB[i] = NN[i]; } if (k === K) break; if (k + 2 > K) k = K - 2; } near = nr / cn / N; or = on ? or / on : 0; var six = 0; for (i = 0; i < N; i++) if (NB[i] === 6) six++; for (i = 0; i < N; i++) { var px = X[i] - s.Lx * Math.floor(X[i] / s.Lx), py = Y[i] - s.Ly * Math.floor(Y[i] / s.Ly); [-1, 0, 1].forEach(function (u) { [-1, 0, 1].forEach(function (v) { var gx = px + u * s.Lx, gy = py + v * s.Ly; if (gx > -0.6 && gx < s.Lx + 0.6 && gy > -0.6 && gy < s.Ly + 0.6) el('circle', { cx: x0 + sc * gx, cy: y0 + sc * gy, r: sc * 0.5, fill: NB[i] === 6 ? PURPLE : NB[i] > 2 ? BLUE : NB[i] ? TEAL : AMBER, 'fill-opacity': 0.75 }, cl); }); }); }
      var G = H.map(function (h, i) { var r0 = i * 4 / nb, r1 = (i + 1) * 4 / nb; return [(r0 + r1) / 2 * 0.3405, h / cn / N / (Math.PI * (r1 * r1 - r0 * r0))]; }), gm = Math.max(1, Math.max.apply(null, G.map(function (p) { return p[1]; }))), o = ext(b, { x0: 0, x1: 1.36, y0: 0, y1: 1.1 * gm, xl: 'distance (nm)', yl: 'atoms found there' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 1.2, 4), yt: [] })); poly(svg, G, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.2 }); hline(svg, ax, o, rh, c.muted); txt(svg, o.R - 4, ax.Y(rh) - 5, 'mean', { size: fs(9.5), fill: c.muted, anchor: 'end' });
      out.innerHTML = T + ' K after ' + num(t, 1) + ' trillionths of a second. An atom has on average <strong>' + num(near, 1) + ' neighbours</strong>, and ' + six + ' of ' + N + ' have exactly six. ' + (t < 3 ? 'The start is always a neat piece of crystal. Give it time.' : near > 4 && or > 0.7 ? '<strong>Solid</strong>: rows, and the atoms only tremble.' : near > 3 ? 'Dense and disordered: a <strong>liquid</strong>.' : near > 1.9 ? 'In between: clumps form and dissolve again.' : 'Nearly all fly freely: a <strong>gas</strong>.') + NOTE + 'Really calculated: ' + N + ' argon atoms in a plane. Violet: six neighbours, blue: three or more, green: one or two, orange: alone. In a plane there are fewer neighbours than in space, so everything melts and boils at lower temperatures.</span>';
    }
    live(draw);
  }); };

  /* Figure: step */
  FIG['fig-nu9-step'] = function (figEl) { mk(figEl, function (q) {
    var h = 10, T = 120, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'nu9-h', 'Time step', 2, 120, 2, h, 'fs', function (v) { h = v; draw(); }); sld(ctr, 'nu9-q', 'Temperature at the start', 20, 400, 10, T, 'K', function (v) { T = v; draw(); }); var out = readout(q);
    function run(h) { var s = Box(6, 6, 0.8, 2 * T / EK, 7), dt = h / 1000 / TAU, n = Math.round(12 / TAU / dt), i, K = function () { return temp(s) * (s.N - 1); }, e0 = s.E + K(), P = [[0, 0]], ex = 0, ev = Math.max(1, Math.floor(n / 500)); for (i = 1; i <= n; i++) { go(s, dt); var e = (s.E + K() - e0) / s.N * EK; if (!(Math.abs(e) < 1e5)) { ex = i; P.push([i * h / 1000, 1e6]); break; } if (i % ev === 0) P.push([i * h / 1000, e]); } P.ex = ex; P.n = n; return P; }
    function draw() {
      var A = run(h), B = run(4), sp = 0, dr, c = C(), S = newSVG(w, q, 290, 'Energy of the box over time'), svg = S.svg, fs = S.fs; A.forEach(function (p) { if (p[1] < 1e5) sp = Math.max(sp, Math.abs(p[1])); }); var ym = A.ex ? 100 : Math.max(2, sp * 1.3), o = wide({ L: 56, R: S.W - 14, T: 16, B: 242, x0: 0, x1: 12, y0: -ym, y1: ym, xl: 'time (trillionths of a second)', yl: 'change of energy per atom (K)' }, S.W, 800, 56), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 12, 6), yt: niceTicks(-ym, ym, 4) })), g = clipO(svg, o); poly(g, A, ax.X, ax.Y, { stroke: A.ex || sp > 10 ? RED : BLUE, 'stroke-width': 1.8 }); poly(g, B, ax.X, ax.Y, { stroke: GREEN, 'stroke-width': 1.6 }); vleg(svg, [[A.ex || sp > 10 ? RED : BLUE, 'steps of ' + h + ' fs'], [GREEN, 'steps of 4 fs']], o.L + 12, o.T + 8, fs, c.ink2);
      out.innerHTML = A.ex ? '<strong>Exploded</strong> after ' + A.ex + ' steps, at ' + num(A.ex * h / 1000, 2) + ' trillionths of a second. Two atoms jumped too close to each other.' : A.n.toLocaleString('en-GB') + ' steps. The energy strays by at most <strong>' + p2(sp) + ' K</strong> per atom, although it should not change at all. ' + (sp < 2 ? 'That is <strong>very good</strong>.' : sp < 10 ? 'That is still usable.' : 'That is <strong>too much</strong>. The box is heating or cooling by miscalculation.'); out.innerHTML += NOTE + '36 argon atoms, without any correction of the temperature. About half of the energy of motion at the start goes into trembling against each other. Try higher temperatures: fast atoms need shorter steps.</span>';
    }
    live(draw);
  }); };

  /* Figure: wander */
  FIG['fig-nu9-wander'] = function (figEl) { mk(figEl, function (q) {
    var m = 1, tz = 8, ST = [['Solid', 0.92, 30], ['Liquid', 0.72, 85], ['Gas', 0.12, 150]], CL = [PURPLE, BLUE, AMBER], w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ST.map(function (s) { return s[0]; }), function (i) { m = i; draw(); }); sld(ctr, 'nu9-w', 'Time', 0.2, 12, 0.2, tz, 'ps', function (v) { tz = v; draw(); }); var out = readout(q), D = null;
    function calc() { D = ST.map(function (z) { var s = Box(6, 6, z[1], z[2] / EK, 11), h = 0.006, i, k, X = [], Y = [], o, M = []; if (z[1] < 0.5) for (i = 0; i < s.N; i++) { s.x[i] = (i % 6 + 0.5) * s.Lx / 6; s.y[i] = (Math.floor(i / 6) + 0.5) * s.Ly / 6; } force(s); for (i = 0; i < 1500; i++) { go(s, h); if (i % 10 === 0) warmTo(s, z[2] / EK); } for (i = 0; i <= 2400; i++) { if (i % 8 === 0) { X.push(s.x.slice()); Y.push(s.y.slice()); } go(s, h); if (i % 40 === 0) warmTo(s, z[2] / EK); } var dt = 8 * h * TAU, nk = Math.floor(12 / dt); for (k = 0; k <= nk; k += 3) { var a = 0, n = 0; for (o = 0; o + k < X.length; o += 12) for (i = 0; i < s.N; i++) { var p = X[o + k][i] - X[o][i], r = Y[o + k][i] - Y[o][i]; a += p * p + r * r; n++; } M.push([k * dt, a / n * 0.11594]); } return { s: s, X: X, Y: Y, M: M, dt: dt }; }); }
    function draw() {
      if (!D) calc(); set(m); var R = D[m], s = R.s, c = C(), P = panes(q, 2, 290, [1, 1]), S = newSVG(w, q, P.H, 'Paths of atoms and their mean square distance from the start'), svg = S.svg, fs = S.fs, a = P.P[0], b = P.P[1], vw = Math.min(s.Lx, 8), vh = Math.min(s.Ly, 8), sc = Math.min((a.R - a.L + 30) / vw, 240 / vh), x0 = (a.L + a.R) / 2 - sc * vw / 2 - 12, y0 = a.T, cl = clipG(svg, x0, y0, sc * vw, sc * vh), n = Math.min(R.X.length - 1, Math.round(tz / R.dt)), i, k, e = 2; box(svg, x0, y0, sc * vw, sc * vh, c.muted, 0.08, c.faint); for (i = 0; i < s.N; i++) { var ox = Math.floor(R.X[0][i] / s.Lx) * s.Lx, oy = Math.floor(R.Y[0][i] / s.Ly) * s.Ly, L = []; for (k = 0; k <= n; k += 1) L.push([R.X[k][i] - ox, R.Y[k][i] - oy]); poly(cl, L, function (x) { return x0 + sc * x; }, function (y) { return y0 + sc * y; }, { stroke: [BLUE, RED, GREEN, AMBER, PURPLE, TEAL][i % 6], 'stroke-width': 1.1, 'stroke-opacity': 0.85 }); var z = L[L.length - 1]; dot(cl, x0 + sc * z[0], y0 + sc * z[1], 3, c.ink); }
      var o = ext(b, { x0: 0, x1: 12, y0: 0, y1: 0.6, xl: 'time (trillionths of a second)', yl: 'mean square distance (nm²)' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 12, 6), yt: niceTicks(0, 0.6, 3) })), g = clipO(svg, o); D.forEach(function (d, j) { poly(g, d.M, ax.X, ax.Y, { stroke: CL[j], 'stroke-width': j === m ? 3 : 1.5, 'stroke-opacity': j === m ? 1 : 0.6 }); }); vline(svg, ax, o, tz, c.muted); vleg(svg, ST.map(function (z, j) { return [CL[j], z[0].toLowerCase()]; }), o.R - 74, o.T + 8, fs, c.ink2); var M = R.M, A = M[Math.floor(M.length / 3)], B = M[M.length - 1], Df = (B[1] - A[1]) / (B[0] - A[0]) / 4 * 1e-6, at = M.reduce(function (u, p) { return Math.abs(p[0] - tz) < Math.abs(u[0] - tz) ? p : u; });
      out.innerHTML = ST[m][0] + ' at ' + ST[m][2] + ' K: after ' + num(tz, 1) + ' trillionths of a second an atom is typically <strong>' + num(Math.sqrt(at[1]), 2) + ' nm</strong> from its start. ' + (m === 0 ? 'Then it stays at that. Each atom <strong>trembles in its cage</strong>.' : 'The slope gives a diffusion coefficient of about <strong>' + sci(Df, 2) + ' m²/s</strong>. ' + (m === 1 ? 'In real liquid argon it is 2.4 × 10⁻⁹.' : 'In the gas the atoms mostly fly straight on.')) + NOTE + '36 atoms in a plane. The box contains more or fewer of them depending on the state. An atom measures 0.34 nm.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-nu9'] = function (figEl) { quiz(figEl, [
    ['What did the hard balls of Alder and Wainwright do when packed densely?', 'They lined up like a crystal', 'They stuck to the wall', 'They vanished', 'They stopped', 'Although nothing attracts them.'],
    ['How many atoms did Rahman move in 1964?', '864', '8', 'A million', 'A billion', 'It was liquid argon.'],
    ['How do two argon atoms behave at a small distance apart?', 'They attract each other weakly', 'They do not notice each other', 'They form a bond', 'They exchange electrons', 'Only when squeezed do they repel strongly.'],
    ['What is temperature in the simulation?', 'The mean energy of motion', 'The number of atoms', 'The size of the box', 'The length of the time step', 'Warmer means faster.'],
    ['What happens to an atom that leaves the box on the right?', 'It comes in on the left', 'It is lost', 'It bounces off', 'It stops', 'This avoids walls.'],
    ['How do you recognise a crystal by the distances?', 'By many sharp peaks', 'By a flat line', 'By a single number', 'By missing atoms', 'X-rays show the same on the real thing.'],
    ['How long is a typical time step?', 'One or two femtoseconds', 'A second', 'A millisecond', 'A year', 'Otherwise the box explodes.'],
    ['Why does a box explode?', 'Two atoms jump too close to each other in one step', 'It becomes too cold', 'The computer runs out of memory', 'There are too few atoms', 'The next step flings them apart.'],
    ['How does the mean square distance grow in a liquid?', 'Evenly with time', 'Not at all', 'It shrinks', 'In jumps', 'As in a random walk.'],
    ['What is the weak point of large simulations of molecules?', 'The forces are not exactly known', 'Atoms do not exist', 'Newton’s law is too complicated', 'The colours', 'Neural networks now learn them from quantum mechanics.']
  ]); };
})();
