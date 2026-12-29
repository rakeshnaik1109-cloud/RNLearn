/* ==========================================================================
   RNLearn — Solving Physics on a Computer | Numbers That Almost Fit, Part 1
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
  var SER_PART = 1;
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
  var ERAS = [{ name: 'Machines', color: '#2563eb' }, { name: 'Warnings', color: '#dc2626' }, { name: 'Remedies', color: '#0d9488' }];
  var EVENTS = [
    { year: '1938', icon: '⚙️', era: 0, sec: 3, title: 'A sliding point', text: 'Konrad Zuse’s Z1 in Berlin stores numbers as digits and a power of two.' },
    { year: '1961', icon: '🦋', era: 1, sec: 7, title: 'Three digits instead of six', text: 'Edward Lorenz types in a rounded number and gets quite different weather.' },
    { year: '1963', icon: '📘', era: 2, sec: 4, title: 'The study of errors', text: 'James Wilkinson’s book shows how rounding errors spread through a calculation.' },
    { year: '1965', icon: '➕', era: 2, sec: 6, title: 'Keeping the crumbs', text: 'William Kahan publishes a way to add without losing small pieces.' },
    { year: '1985', icon: '📐', era: 2, sec: 6, title: 'One standard for all', text: 'IEEE 754 lays down how computers store and round numbers.' },
    { year: '1991', icon: '🚀', era: 1, sec: 1, title: 'Dhahran', text: 'After 100 hours the clock of a Patriot battery is a third of a second wrong.' },
    { year: '1996', icon: '💥', era: 1, sec: 5, title: 'Ariane 5', text: 'A number too large for its place makes the new rocket break up 37 seconds after ignition of its engine.' }
  ];
  FIG['fig-nu1-timeline'] = function (figEl) {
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
  /* Figure: ruler */
  FIG['fig-nu1-ruler'] = function (figEl) { mk(figEl, function (q) {
    var p = 3, x = 5.3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'nu1-p', 'Binary digits', 1, 8, 1, p, '', function (v) { p = v; draw(); }); sld(ctr, 'nu1-x', 'Number to store', 0.3, 7.4, 0.01, x, '', function (v) { x = v; draw(); }); var out = readout(q);
    function near(x) { var e = Math.floor(Math.log2(x)), u = Math.pow(2, e - p + 1); return [Math.round(x / u) * u, u]; }
    function draw() {
      var c = C(), S = newSVG(w, q, 250, 'Numbers that can be stored, on a line from 0 to 8'), svg = S.svg, fs = S.fs, L = 22, R = S.W - 22, X = function (v) { return L + v / 8 * (R - L); }, e, m, y = 84, col = [PURPLE, BLUE, TEAL, AMBER, RED], cnt = 0; line(svg, L, y, R, y, c.muted, 1.5);
      for (e = -2; e <= 2; e++) { var u = Math.pow(2, e - p + 1); for (m = 0; m < Math.pow(2, p - 1); m++) { var v = Math.pow(2, e) + m * u; cnt++; line(svg, X(v), y - (m ? 13 : 24), X(v), y + (m ? 13 : 24), col[e + 2], p > 6 ? 0.8 : 1.6); } } line(svg, X(0), y - 24, X(0), y + 24, c.ink, 2); line(svg, X(8), y - 24, X(8), y + 24, c.ink, 2);
      [0, 0.5, 1, 2, 4, 8].forEach(function (v) { txt(svg, X(v), y + 40, String(v), { size: fs(10), fill: c.ink2 }); });
      var n = near(x), px = X(x), pn = X(n[0]); shape(svg, [[px, y - 28], [px - 6, y - 40], [px + 6, y - 40]], { fill: c.ink }); txt(svg, Math.max(L + 40, Math.min(R - 40, px)), y - 46, 'wanted ' + fmt(x, 2), { size: fs(11), fill: c.ink, weight: 700 });
      // enlarged view around the number
      var zy = 196, a = n[0] - 1.6 * n[1], b = n[0] + 1.6 * n[1], Z = function (v) { return L + 30 + (v - a) / (b - a) * (R - L - 60); }; box(svg, X(Math.max(0, a)), y - 26, X(Math.min(8, b)) - X(Math.max(0, a)), 52, c.ink, 0.07); line(svg, L + 10, zy, R - 10, zy, c.muted, 1.5); for (m = -1; m <= 1; m++) { var z = n[0] + m * n[1]; line(svg, Z(z), zy - 14, Z(z), zy + 14, m ? c.ink2 : GREEN, m ? 1.6 : 4); txt(svg, Z(z), zy + 30, String(Number(z.toPrecision(6))), { size: fs(10), fill: m ? c.ink2 : GREEN, weight: m ? 400 : 700 }); } shape(svg, [[Z(x), zy - 16], [Z(x) - 6, zy - 28], [Z(x) + 6, zy - 28]], { fill: c.ink }); line(svg, Z(x), zy, Z(n[0]), zy, RED, 5); txt(svg, L + 10, zy - 34, 'enlarged', { size: fs(9.5), fill: c.muted, anchor: 'start' });
      var er = Math.abs(n[0] - x); out.innerHTML = 'With ' + p + ' binary digit' + (p > 1 ? 's' : '') + ' the number ' + fmt(x, 2) + ' becomes <strong>' + Number(n[0].toPrecision(6)) + '</strong>. ' + (er < 1e-9 ? 'It fits <strong>exactly</strong>.' : 'The error is ' + p2(er) + ', or ' + p2(100 * er / x) + '%.') + ' The marks here lie ' + Number(n[1].toPrecision(5)) + ' apart. The relative error is never more than ' + p2(100 * Math.pow(2, -p)) + '%.' + NOTE + 'Only the powers from ¼ to 4 are shown. A real computer has 24 or 53 binary digits and far more powers. Each colour is one power of two, and each holds equally many numbers.</span>';
    }
    live(draw);
  }); };

  /* Figure: slope */
  FIG['fig-nu1-slope'] = function (figEl) { mk(figEl, function (q) {
    var k = -4, sg = 0, ce = 0, w = div('', q), ctr = div('fig-controls', q), s1 = buttons(ctr, ['Long numbers', 'Short numbers'], function (i) { sg = i; draw(); }), s2 = buttons(ctr, ['Point and next point', 'One on each side'], function (i) { ce = i; draw(); }); sld(ctr, 'nu1-h', 'Distance of the points', -14, 0, 0.1, k, '', function (v) { k = v; draw(); }); var out = readout(q), F = Math.fround;
    function est(h) { var x = 1; if (!sg) return ce ? (Math.sin(x + h) - Math.sin(x - h)) / ((x + h) - (x - h)) : (Math.sin(x + h) - Math.sin(x)) / ((x + h) - x); var a = F(x + F(h)), b = ce ? F(x - F(h)) : 1, d = F(a - b); return d ? F(F(F(Math.sin(a)) - F(Math.sin(b))) / d) : 0; }
    function draw() {
      s1(sg); s2(ce); var h = Math.pow(10, k), T = Math.cos(1), er = function (h) { return Math.max(1e-13, Math.abs(est(h) - T)); }, e = er(h), v = est(h), c = C(), S = newSVG(w, q, 300, 'Error of the slope against the distance of the two points'), svg = S.svg, fs = S.fs, o = wide({ L: 58, R: S.W - 14, T: 22, B: 252, x0: -14, x1: 0, y0: -13, y1: 0.6, xl: 'distance of the points', yl: 'error of the slope' }, S.W, 760, 58), ax = axes(svg, c, fs, ext(o, { xt: logT(-14, 0, S.W < 520 ? 4 : 2), yt: logT(-12, 0, 3) })), g = clipO(svg, o), i, P = [], bh = 0, be = 9; setVal(ctr, 'nu1-h', k > -3 ? p2(h) : fmt(Math.pow(10, k - Math.floor(k + 1e-9)), 1) + ' × 10' + sup(Math.floor(k + 1e-9)));
      for (i = -14; i <= 0.001; i += 0.05) { var y = er(Math.pow(10, i)); P.push([i, lg(y)]); } P.forEach(function (p) { dot(g, ax.X(p[0]), ax.Y(p[1]), 2.2, c.muted); });
      var u = sg ? 6e-8 : 1.1e-16, tr = ce ? Math.cos(1) / 6 : Math.sin(1) / 2, pw = ce ? 2 : 1; fplot(g, ax, o, function (x) { return lg(tr) + pw * x; }, { stroke: BLUE, 'stroke-width': 2, 'stroke-dasharray': '6 4' }); fplot(g, ax, o, function (x) { return lg(u) - x; }, { stroke: AMBER, 'stroke-width': 2, 'stroke-dasharray': '6 4' }); var bk = lg(u / tr) / (pw + 1); dot(svg, ax.X(k), ax.Y(Math.min(0.6, lg(e))), 6.5, RED, c.surface); vleg(svg, [[BLUE, 'step too coarse', '6 4'], [AMBER, 'digits lost', '6 4']], S.W < 520 ? o.L + 90 : (o.L + o.R) / 2 - 60, o.T + 6, fs, c.ink2);
      out.innerHTML = 'Slope of the sine curve at 1: the computer says <strong>' + num(v, sg ? 7 : 12) + '</strong>, true is ' + num(T, sg ? 7 : 12) + '. The error is ' + (e <= 1e-13 ? 'below 10⁻¹³' : sci(e, 2)) + '. ' + (k > bk + 1 ? 'The points are still <strong>too far apart</strong>. Move closer.' : k < bk - 1 ? 'The points are <strong>too close</strong>. Subtracting destroys the good digits.' : 'This is close to the <strong>best distance</strong>.') + NOTE + 'Really calculated with ' + (sg ? '24' : '53') + ' binary digits. Both scales go in powers of ten. ' + (ce ? 'With one point on each side the error of coarse steps falls with the square of the distance.' : '') + '</span>';
    }
    live(draw);
  }); };

  /* Figure: clock */
  FIG['fig-nu1-clock'] = function (figEl) { mk(figEl, function (q) {
    var b = 24, H = 100, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'nu1-b', 'Bits for one tenth', 20, 34, 1, b, '', function (v) { b = v; draw(); }); sld(ctr, 'nu1-t', 'Hours since the start', 0, 200, 1, H, 'h', function (v) { H = v; draw(); }); var out = readout(q);
    function draw() {
      // b bits, one of them before the point
      var s = Math.pow(2, b - 1), er = 0.1 - Math.floor(0.1 * s) / s, dt = er * 36000 * H, V = 1676, m = dt * V, c = C(), P = panes(q, 2, 250, [1.15, 0.85]), S = newSVG(w, q, P.H, 'Error of the clock and the place where the radar looks'), svg = S.svg, fs = S.fs, A = P.P[0], B = P.P[1], ym = Math.max(0.05, er * 36000 * 200 * 1.1), o = ext(A, { x0: 0, x1: 200, y0: 0, y1: ym, xl: 'hours since the start', yl: 'clock error (s)' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 200, 4), yt: niceTicks(0, ym, 4) })); fplot(svg, ax, o, function (x) { return er * 36000 * x; }, { stroke: BLUE, 'stroke-width': 2.4 }); dot(svg, ax.X(H), ax.Y(dt), 6, RED, c.surface);
      // the radar gate: 1 km across, seen along the path
      var x0 = B.L - 20, W = B.R - x0, y = B.T + 74, sc = W / 1500, xg = x0 + W - 250 * sc - 20, gate = 137; line(svg, x0, y, x0 + W, y, c.faint, 1.5, '3 4'); box(svg, xg - gate * sc, y - 34, 2 * gate * sc, 68, GREEN, 0.2, GREEN); txt(svg, xg, y - 42, 'radar looks here', { size: fs(10), fill: GREEN, weight: 600 }); var mx = Math.max(x0 + 14, xg - m * sc); shape(svg, [[mx + 14, y], [mx - 8, y - 6], [mx - 8, y + 6]], { fill: RED }); txt(svg, Math.max(x0 + 24, mx), y + 54, 'missile', { size: fs(10), fill: RED, weight: 600 }); if (m > 30) { arrow(svg, xg, y + 70, mx, y + 70, c.ink2, 1.5); txt(svg, (xg + mx) / 2, y + 86, p2(m) + ' m', { size: fs(11), fill: c.ink, weight: 700 }); }
      out.innerHTML = 'Each tick is wrong by ' + sci(er, 2) + ' s. After ' + H + ' hours, that is ' + (H * 36000).toLocaleString('en-GB') + ' ticks, the clock is off by <strong>' + (dt < 1e-3 ? sci(dt, 2) : p2(dt)) + ' s</strong>. The missile is ' + (m < 1 ? 'less than one metre' : p2(m) + ' m') + ' from the expected place. ' + (H === 0 ? 'Just restarted: no error.' : m > gate ? '<strong>It is outside the window. The radar does not find it.</strong>' : 'It is still inside the window.') + (b === 24 && H >= 95 && H <= 105 ? ' This was the case in Dhahran.' : '') + NOTE + 'Digits cut off as in the real system, with one bit before the point. Speed 1,676 m/s. The window of 137 m each way is a rounded choice, so that it fails after about 20 hours, as the report states.</span>';
    }
    live(draw);
  }); };

  /* Figure: sums */
  FIG['fig-nu1-sum'] = function (figEl) { mk(figEl, function (q) {
    var k = 6, on = [1, 1, 1], D = null, w = div('', q), ctr = div('fig-controls', q), NM = ['One after the other', 'In groups of 1,000', 'Keeping the crumbs'], CL = [RED, BLUE, GREEN]; toggles(ctr, NM, on, function () { draw(); }); sld(ctr, 'nu1-n', 'How many to add', 1, 6.4, 0.05, k, '', function (v) { k = v; draw(); }); var out = readout(q);
    function run() { var F = Math.fround, x = F(0.1), a = 0, g = 0, G = 0, s = 0, cc = 0, n = 0, nx = 10, N = 2600000; D = []; while (n < N) { n++; a = F(a + x); g = F(g + x); if (n % 1000 === 0) { G = F(G + g); g = 0; } var y = F(x - cc), t = F(s + y); cc = F(F(t - s) - y); s = t; if (n >= nx) { D.push([n, a, F(G + g), s]); nx = Math.ceil(n * 1.06); } } }
    function draw() {
      if (!D) run(); var N = Math.pow(10, k), r = D[0], c = C(), S = newSVG(w, q, 290, 'Relative error of three ways to add'), svg = S.svg, fs = S.fs, o = wide({ L: 62, R: S.W - 14, T: 20, B: 242, x0: 1, x1: 6.4, y0: -9.3, y1: -1, xl: 'how many numbers were added', yl: 'relative error' }, S.W, 760, 62), ax = axes(svg, c, fs, ext(o, { xt: logT(1, 6, 1), yt: logT(-9, -1, 2) })), g = clipO(svg, o); D.forEach(function (d) { if (d[0] <= N * 1.001) r = d; }); CL.forEach(function (cl, i) { if (!on[i]) return; poly(g, D.map(function (d) { return [lg(d[0]), lg(Math.max(6e-10, Math.abs(d[i + 1] / (d[0] / 10) - 1)))]; }), ax.X, ax.Y, { stroke: cl, 'stroke-width': 1.8 }); dot(svg, ax.X(lg(r[0])), ax.Y(lg(Math.max(6e-10, Math.abs(r[i + 1] / (r[0] / 10) - 1)))), 5, cl, c.surface); });
      setVal(ctr, 'nu1-n', r[0].toLocaleString('en-GB')); vleg(svg, NM.map(function (n, i) { return [CL[i], n.toLowerCase()]; }), o.L + 12, o.T + 8, fs, c.ink2); var f = function (v) { return Number(v.toFixed(r[0] > 1e5 ? 1 : 3)).toLocaleString('en-GB', { maximumFractionDigits: 3 }); };
      out.innerHTML = r[0].toLocaleString('en-GB') + ' times one tenth should be <strong>' + f(r[0] / 10) + '</strong>.<br>One after the other: ' + f(r[1]) + '. In groups: ' + f(r[2]) + '. Keeping the crumbs: ' + f(r[3]) + '. ' + (r[0] > 3e5 ? 'The simple sum is off by <strong>' + p2(100 * Math.abs(r[1] / (r[0] / 10) - 1)) + '%</strong>.' : 'Up to now all is well.') + NOTE + 'Really calculated with short numbers of 24 binary digits. Even the best curve ends near 10⁻⁸, because one tenth itself is rounded.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-nu1'] = function (figEl) { quiz(figEl, [
    ['Why can a computer not store 0.1 exactly?', 'In binary it has endlessly many digits', 'It is too small', 'It is not a number', 'The memory is always full', 'Just as 1/3 in decimals.'],
    ['What are floating-point numbers made of?', 'A fixed count of digits and a power', 'Only whole numbers', 'Letters', 'Fractions of whole numbers', 'So tiny and huge numbers fit into the same room.'],
    ['How do the gaps between storable numbers behave?', 'They grow with the size of the number', 'They are all equal', 'They shrink with the size', 'There are none', 'They double at each power of two.'],
    ['How many decimal digits has the usual long format?', 'About 16', 'About 3', 'About 100', 'Endlessly many', '53 binary digits.'],
    ['When are many good digits lost at one blow?', 'When subtracting nearly equal numbers', 'When multiplying by 2', 'When adding zero', 'When storing whole numbers', 'The equal digits cancel.'],
    ['What happens if one takes the two points for a slope ever closer?', 'The error first falls and then grows', 'It falls forever', 'It is always zero', 'It grows at once', 'There is a best distance.'],
    ['Why did the error of the Patriot’s clock become so large?', 'Each tick was wrong in the same direction', 'The clock was broken', 'The missile was too slow', 'It was night', 'And the system had been running for 100 hours.'],
    ['What would have helped at once?', 'Restarting the computer', 'A larger screen', 'A faster missile', 'Turning the radar round', 'Then the count begins at zero.'],
    ['Why may adding a small number to a large one have no effect?', 'Its digits fall off the edge', 'The computer is tired', 'Small numbers are forbidden', 'The sum is negative', 'The gap at the large number is wider.'],
    ['How should one compare two calculated numbers?', 'Ask whether they are close', 'Ask whether they are equal', 'By their colour', 'Not at all', 'The last digits are almost always different.']
  ]); };
})();
