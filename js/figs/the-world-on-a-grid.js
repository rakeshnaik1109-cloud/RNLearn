/* ==========================================================================
   RNLearn — Solving Physics on a Computer | The World on a Grid, Part 5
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
  var SER_PART = 5;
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
  var ERAS = [{ name: 'By hand', color: '#7c3aed' }, { name: 'Mathematics', color: '#2563eb' }, { name: 'Machines', color: '#0d9488' }];
  var EVENTS = [
    { year: '1922', icon: '🌾', era: 0, sec: 1, title: 'A forecast that failed', text: 'Lewis Fry Richardson publishes his calculated weather and the dream of a hall of 64,000 people.' },
    { year: '1928', icon: '🚦', era: 1, sec: 4, title: 'The speed limit', text: 'Courant, Friedrichs and Lewy find the condition that every grid must keep.' },
    { year: '1947', icon: '🔥', era: 1, sec: 3, title: 'Heat without teeth', text: 'John Crank and Phyllis Nicolson publish a method that is calm at any step.' },
    { year: '1950', icon: '🌦️', era: 2, sec: 6, title: 'Weather from ENIAC', text: 'The first forecasts by an electronic computer resemble the real weather.' },
    { year: '1959', icon: '〰️', era: 1, sec: 4, title: 'Blur or ripples', text: 'Sergei Godunov proves that simple methods cannot avoid both.' },
    { year: '1979', icon: '🇪🇺', era: 2, sec: 6, title: 'Ten days ahead', text: 'The European centre in Reading starts its medium-range forecasts.' },
    { year: '2023', icon: '🧠', era: 2, sec: 7, title: 'Learned weather', text: 'Neural networks forecast ten days within a minute, about as well as the best models.' }
  ];
  FIG['fig-nu5-timeline'] = function (figEl) {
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
  /* Figure: bar */
  FIG['fig-nu5-bar'] = function (figEl) { mk(figEl, function (q) {
    var r = 0.4, n = 30, m = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Ask the neighbours now', 'Look ahead'], function (i) { m = i; draw(); }); sld(ctr, 'nu5-r', 'Share passed on per step', 0.05, 1, 0.01, r, '', function (v) { r = v; draw(); }); sld(ctr, 'nu5-n', 'Steps', 0, 120, 1, n, '', function (v) { n = v; draw(); }); var out = readout(q), N = 41;
    function step(u) { var i, v = u.slice(); if (!m) { for (i = 1; i < N - 1; i++) v[i] = u[i] + r * (u[i - 1] - 2 * u[i] + u[i + 1]); return v; } var c = [], d = [0]; c[0] = 0; for (i = 1; i < N - 1; i++) { var b = 1 + 2 * r + r * c[i - 1]; c[i] = -r / b; d[i] = (u[i] + r * d[i - 1]) / b; } v[N - 1] = 0; for (i = N - 2; i > 0; i--) v[i] = d[i] - c[i] * v[i + 1]; v[0] = 0; return v; }
    function draw() {
      set(m); var u = [], i, k; for (i = 0; i < N; i++) u.push(i > 11 && i < 18 ? 80 : i > 25 && i < 29 ? 50 : 0); var s = u; for (k = 0; k < n; k++) u = step(u); var mx = Math.max.apply(null, u.map(Math.abs)), c = C(), S = newSVG(w, q, 310, 'Temperature along a bar'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 14, B: 208, x0: -0.5, x1: N - 0.5, y0: -30, y1: 100, yl: 'temperature (°C)' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: [], yt: niceTicks(-20, 100, 6) })), g = clipO(svg, o); line(svg, o.L, ax.Y(0), o.R, ax.Y(0), c.muted, 1); poly(g, s.map(function (v, i) { return [i, v]; }), ax.X, ax.Y, { stroke: c.muted, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }); poly(g, u.map(function (v, i) { return [i, Math.max(-500, Math.min(500, v))]; }), ax.X, ax.Y, { stroke: RED, 'stroke-width': 2 }); u.forEach(function (v, i) { if (Math.abs(v) < 120) dot(g, ax.X(i), ax.Y(v), 2.8, RED); });
      raster(svg, o.L, 226, o.R - o.L, 34, N, 1, function (i) { return fire(Math.max(0, Math.min(1, u[i] / 80))); }, true); txt(svg, (o.L + o.R) / 2, 282, 'the bar, cut into ' + N + ' pieces', { size: fs(10), fill: c.ink2 }); vleg(svg, [[c.muted, 'at the start', '4 4'], [RED, 'after ' + n + ' steps']], o.R - 130, o.T + 8, fs, c.ink2);
      out.innerHTML = 'Each piece passes <strong>' + Math.round(100 * r) + '%</strong> of the difference to each neighbour per step. ' + (mx > 81 ? '<strong>Teeth!</strong> The highest value is ' + big(mx) + ' °C, although nothing was ever hotter than 80.' : !m && r > 0.5 ? 'This is above the limit of 50%. Take more steps and wait.' : 'All is smooth, and the bar slowly cools at its cold ends.') + (m ? ' Looking ahead allows any step.' : r <= 0.5 ? ' Up to 50% that stays so for ever.' : '') + NOTE + 'Both ends are held at 0 °C.</span>';
    }
    live(draw);
  }); };

  /* Figure: hump */
  FIG['fig-nu5-hump'] = function (figEl) { mk(figEl, function (q) {
    var cr = 0.5, m = 0, rd = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Ask upwind', 'Clever (Lax–Wendroff)', 'With a switch'], function (i) { m = i; draw(); }); sld(ctr, 'nu5-c', 'Squares per step', 0.1, 1.2, 0.02, cr, '', function (v) { cr = v; draw(); }); sld(ctr, 'nu5-u', 'Rounds', 0, 4, 0.25, rd, '', function (v) { rd = v; draw(); }); var out = readout(q), N = 120;
    function f0(x) { x = ((x % N) + N) % N; return (x > 20 && x < 40 ? 1 : 0) + gl(x, 78, 6); }
    function step(u) { var F = [], i, v = []; for (i = 0; i < N; i++) { var a = u[(i + N - 1) % N], b = u[i], d = u[(i + 1) % N], s = d - b, ph = m === 0 ? 0 : 1; if (m === 2) { var t = Math.abs(s) < 1e-12 ? 0 : (b - a) / s; ph = Math.max(0, Math.min(2 * t, (1 + t) / 2, 2)); } F.push(cr * (b + 0.5 * (1 - cr) * ph * s)); } for (i = 0; i < N; i++) v.push(u[i] - F[i] + F[(i + N - 1) % N]); return v; }
    function draw() {
      set(m); var u = [], i, n = Math.round(rd * N / cr), bad = 0; for (i = 0; i < N; i++) u.push(f0(i + 0.5)); for (i = 0; i < n; i++) { u = step(u); if (Math.abs(u[7]) > 1e6 || Math.abs(u[60]) > 1e6) { bad = 1; break; } } var sh = n * cr, c = C(), S = newSVG(w, q, 280, 'Two humps after travelling round the grid'), svg = S.svg, fs = S.fs, o = wide({ L: 44, R: S.W - 14, T: 16, B: 234, x0: 0, x1: N, y0: -0.4, y1: 1.5, xl: 'place (squares)', yl: 'height' }, S.W, 820, 44), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, N, 6), yt: niceTicks(0, 1, 2) })), g = clipO(svg, o); fplot(g, ax, o, function (x) { return f0(x - sh); }, { stroke: c.muted, 'stroke-width': 5, 'stroke-opacity': 0.35 }, 900); poly(g, u.map(function (v, i) { return [i + 0.5, Math.max(-9, Math.min(9, v))]; }), ax.X, ax.Y, { stroke: [BLUE, RED, GREEN][m], 'stroke-width': 2 }); u.forEach(function (v, i) { if (Math.abs(v) < 2) dot(g, ax.X(i + 0.5), ax.Y(v), 2, [BLUE, RED, GREEN][m]); }); vleg(svg, [[c.muted, 'as it should be'], [[BLUE, RED, GREEN][m], 'calculated']], o.R - 128, o.T + 6, fs, c.ink2); var top = Math.max.apply(null, u), lo = Math.min.apply(null, u);
      out.innerHTML = cr > 1.001 ? (bad || top > 2 ? '<strong>Exploded.</strong> ' : 'The first teeth appear. ') + 'More than one square per step breaks the speed limit.' : 'Highest value ' + num(top, 2) + ', lowest ' + num(lo, 2) + '. ' + (Math.abs(cr - 1) < 0.001 ? 'With exactly one square per step nothing is lost: a lucky special case.' : m === 0 ? 'The humps become <strong>flat and wide</strong>. The grid blurs them.' : m === 1 ? 'The heights stay, but the edges get <strong>ripples</strong>, even below zero.' : 'No ripples and little blur. The method is careful only at the edges.'); out.innerHTML += NOTE + 'The two shapes run to the right and come in again on the left. After each full round they should look exactly as at the start.</span>';
    }
    live(draw);
  }); };

  /* Figure: front */
  FIG['fig-nu5-wind'] = function (figEl) { mk(figEl, function (q) {
    var S0 = [16, 24, 32, 48, 64, 96, 128], k = 2, T = 5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'nu5-g', 'Squares across', 0, 6, 1, k, '', function (v) { k = v; draw(); }); sld(ctr, 'nu5-t', 'Time', 0, 12, 0.25, T, '', function (v) { T = v; draw(); }); var out = readout(q);
    function om(r) { if (r < 1e-6) return 2.6; var s = 1 / Math.cosh(r); return 2.6 * s * s * Math.tanh(r) / r; }
    function tru(x, y, t) { var a = om(Math.hypot(x, y)) * t; return Math.tanh((-x * Math.sin(a) + y * Math.cos(a)) / 0.12); }
    function run(N) { var L = 4, dx = 2 * L / N, dt = Math.min(0.5, 1.0 * dx), n = Math.max(1, Math.round(T / dt)), u = new Float64Array(N * N), i, j, s, X = new Float64Array(N * N), Y = new Float64Array(N * N); if (!T) n = 0; dt = n ? T / n : 0; for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var x = -L + (i + 0.5) * dx, y = -L + (j + 0.5) * dx, a = om(Math.hypot(x, y)) * dt, c = Math.cos(a), z = Math.sin(a); u[j * N + i] = tru(x, y, 0); X[j * N + i] = Math.max(0, Math.min(N - 1.0001, (x * c + y * z + L) / dx - 0.5)); Y[j * N + i] = Math.max(0, Math.min(N - 1.0001, (-x * z + y * c + L) / dx - 0.5)); } for (s = 0; s < n; s++) { var v = new Float64Array(N * N); for (i = 0; i < N * N; i++) { var a0 = Math.floor(X[i]), b0 = Math.floor(Y[i]), p = X[i] - a0, r = Y[i] - b0, q0 = b0 * N + a0; v[i] = (1 - r) * ((1 - p) * u[q0] + p * u[q0 + 1]) + r * ((1 - p) * u[q0 + N] + p * u[q0 + N + 1]); } u = v; } return u; }
    function col(v) { v = Math.max(-1, Math.min(1, v)); var a = [37, 99, 235], m = [238, 240, 245], b = [220, 60, 50], e = v < 0 ? a : b, t = Math.abs(v); return [0, 1, 2].map(function (i) { return Math.round(m[i] + (e[i] - m[i]) * t); }); }
    function draw() {
      var N = S0[k], u = run(N), c = C(), st = (w.clientWidth || 700) < 560, S = newSVG(w, q, st ? 620 : 320, 'A front wound up by a low: calculated and true'), svg = S.svg, sz = Math.min(280, S.W - 30), xa = st ? (S.W - sz) / 2 : S.W / 2 - sz - 12, xb = st ? xa : S.W / 2 + 12, yb = st ? 30 + sz + 30 : 26, e = 0, i, j, n = 150; setVal(ctr, 'nu5-g', N + ' × ' + N); txt(svg, xa, 18, 'calculated', { size: S.fs(11), fill: c.ink, anchor: 'start', weight: 700 }); raster(svg, xa, 26, sz, sz, N, N, function (i, j) { return col(u[(N - 1 - j) * N + i]); }, true); txt(svg, xb, yb - 8, 'true', { size: S.fs(11), fill: c.ink, anchor: 'start', weight: 700 }); raster(svg, xb, yb, sz, sz, n, n, function (i, j) { return col(tru(-4 + 8 * (i + 0.5) / n, 4 - 8 * (j + 0.5) / n, T)); }); for (j = 0; j < N; j++) for (i = 0; i < N; i++) e += Math.abs(u[j * N + i] - tru(-4 + 8 * (i + 0.5) / N, -4 + 8 * (j + 0.5) / N, T)); e /= N * N;
      out.innerHTML = N + ' squares across. On average the temperature is wrong by <strong>' + p2(50 * e) + '%</strong> of the difference between warm and cold. ' + (T < 0.3 ? 'Still a straight front. Let time run.' : e > 0.2 ? 'In the centre warm and cold have <strong>melted into one</strong>. The strips were thinner than the squares.' : e > 0.07 ? 'The inner windings are already <strong>blurred</strong>.' : 'The windings can still be made out well.') + NOTE + 'Red: warm, blue: cold. The wind turns round the centre and does not change. The air itself does not mix here, so all the blurring on the left comes from the grid.</span>';
    }
    live(draw);
  }); };

  /* Figure: bill */
  FIG['fig-nu5-bill'] = function (figEl) { mk(figEl, function (q) {
    var ld = 1, ly = 100, dy = 10, m = 2, M = [['ENIAC, 1950', 400], ['Laptop', 1e11], ['Weather centre', 5e15], ['Fastest machine', 1e18]], w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, M.map(function (x) { return x[0]; }), function (i) { m = i; draw(); }); sld(ctr, 'nu5-s', 'Side of a square', 0, 2.9, 0.05, ld, '', function (v) { ld = v; draw(); }); sld(ctr, 'nu5-l', 'Layers', 1, 150, 1, ly, '', function (v) { ly = v; draw(); }); sld(ctr, 'nu5-d', 'Forecast', 1, 15, 1, dy, 'days', function (v) { dy = v; draw(); }); var out = readout(q);
    function secs(l, i) { var dx = Math.pow(10, l) * 1000, cells = 5.1e14 / dx / dx * ly, steps = dy * 86400 / (dx / 100); return [cells, steps, cells * steps * 5000, cells * steps * 5000 / (M[i][1] * (i > 1 ? 0.03 : i ? 0.1 : 1))]; }
    function dur(s) { return s < 1 ? 'less than a second' : s < 120 ? p2(s) + ' seconds' : s < 7200 ? p2(s / 60) + ' minutes' : s < 172800 ? p2(s / 3600) + ' hours' : s < 6.3e7 ? p2(s / 86400) + ' days' : s < 6.3e13 ? big(s / 3.156e7) + ' years' : sci(s / 3.156e7, 2) + ' years'; }
    function draw() {
      set(m); var r = secs(ld, m), dx = Math.pow(10, ld), c = C(), S = newSVG(w, q, 300, 'Time needed for a forecast against the size of the squares'), svg = S.svg, fs = S.fs, o = wide({ L: 60, R: S.W - 14, T: 16, B: 252, x0: 0, x1: 2.9, y0: -2, y1: 18, xl: 'side of a square (km)', yl: 'computing time (s)' }, S.W, 780, 60), ax = axes(svg, c, fs, ext(o, { xt: [1, 3, 10, 30, 100, 300].map(function (v) { return [lg(v), String(v)]; }), yt: logT(0, 16, 4) })), g = clipO(svg, o), CL = [PURPLE, AMBER, TEAL, BLUE], lim = lg(dy * 86400 / 40); box(g, o.L, ax.Y(lim), o.R - o.L, o.B - ax.Y(lim), GREEN, 0.12); txt(svg, o.L + 8, o.B - 7, 'ready in time', { size: fs(10), fill: GREEN, anchor: 'start', weight: 600 }); M.forEach(function (x, i) { fplot(g, ax, o, function (l) { return lg(secs(l, i)[3]); }, { stroke: CL[i], 'stroke-width': i === m ? 3 : 1.4, 'stroke-opacity': i === m ? 1 : 0.55 }); }); dot(svg, ax.X(ld), Math.max(o.T, Math.min(o.B, ax.Y(lg(r[3])))), 6, RED, c.surface); vleg(svg, M.map(function (x, i) { return [CL[i], x[0]]; }), o.R - 124, o.T + 8, fs, c.ink2); setVal(ctr, 'nu5-s', p2(dx) + ' km');
      out.innerHTML = 'The whole Earth in squares of ' + p2(dx) + ' km: ' + big(r[0]) + ' cells, ' + big(r[1]) + ' steps. ' + M[m][0] + ' needs <strong>' + dur(r[3]) + '</strong>. ' + (r[3] < dy * 2160 ? 'That is <strong>in time</strong>.' : r[3] < dy * 86400 ? 'That is faster than the weather, but too late to be useful.' : '<strong>The weather is faster.</strong>') + NOTE + 'Rough estimate with 5,000 operations per cell and step and winds of up to 100 m/s. Large machines reach only a few per cent of their top speed. “In time” means at least 40 times as fast as the weather.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-nu5'] = function (figEl) { quiz(figEl, [
    ['How did Richardson work out the weather?', 'He divided the map into squares and calculated by hand', 'He looked at frogs', 'With ENIAC', 'By asking farmers', 'Behind the front in the First World War.'],
    ['Why did the forecast fail?', 'The measured starting values did not fit together', 'The weather was too good', 'He could not add', 'The squares were round', 'The method itself was sound.'],
    ['How does a piece of the bar find its new temperature?', 'From its own and those of its neighbours', 'From the hottest piece', 'By chance', 'From the mean of the entire bar', 'If their mean is higher, it gets warmer.'],
    ['What do teeth in the temperature mean?', 'The time step is too long', 'The bar is melting', 'It is getting colder', 'The computer is broken', 'The pieces overshoot at each step.'],
    ['What does the rule of Courant, Friedrichs and Lewy say?', 'In one step nothing may move further than one square', 'Every step must be one second', 'Squares must be round', 'Only three people may calculate', 'Otherwise the calculation explodes.'],
    ['What does the simple upwind method do to a hump?', 'It makes it flat and wide', 'It doubles it', 'It makes it sharp', 'Nothing at all', 'This is numerical diffusion.'],
    ['What do cleverer simple methods leave behind?', 'Ripples', 'Holes', 'Colours', 'Heat', 'Godunov showed that one has to choose.'],
    ['How are single clouds treated in a model with 10 km squares?', 'By rules of thumb', 'They are counted', 'They are drawn by hand', 'They are forbidden', 'They are smaller than a square.'],
    ['How much more work is half the side of a square, with the same layers?', 'Eight times', 'Twice', 'Half', 'A hundred times', 'Four times the squares and twice the steps.'],
    ['What is called the quiet revolution?', 'That forecasts have gained about one day per decade', 'That it rains less', 'That computers make no noise', 'That Richardson was forgotten', 'Hardly anyone noticed.']
  ]); };
})();
