/* ==========================================================================
   RNLearn — Solving Physics on a Computer | Pieces That Fit, Part 7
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
  var SER_PART = 7;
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
  var ERAS = [{ name: 'Ideas', color: '#7c3aed' }, { name: 'Engineers', color: '#2563eb' }, { name: 'Warnings', color: '#dc2626' }];
  var EVENTS = [
    { year: '1898', icon: '🕳️', era: 0, sec: 5, title: 'Three times as much', text: 'Ernst Gustav Kirsch calculates the stress at the edge of a round hole.' },
    { year: '1943', icon: '🔺', era: 0, sec: 3, title: 'Triangles', text: 'Richard Courant proposes to solve problems of equilibrium with small triangles.' },
    { year: '1954', icon: '✈️', era: 2, sec: 5, title: 'The Comet', text: 'Two of the first jet airliners break up in the air. Cracks had started where the stress was concentrated.' },
    { year: '1956', icon: '🛩️', era: 1, sec: 4, title: 'Wings of springs', text: 'Turner, Clough, Martin and Topp publish the method for aircraft wings.' },
    { year: '1960', icon: '🏷️', era: 1, sec: 4, title: 'A name', text: 'Ray Clough speaks of finite elements for the first time.' },
    { year: '1967', icon: '📗', era: 1, sec: 7, title: 'A textbook', text: 'Olgierd Zienkiewicz makes the method known all over the world.' },
    { year: '1991', icon: '🌊', era: 2, sec: 1, title: 'Sleipner A', text: 'The base of an oil platform sinks because the mesh was too coarse.' }
  ];
  FIG['fig-nu7-timeline'] = function (figEl) {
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
  // K: rows of a symmetric band matrix, K[i][j - i] for j = i … i + b; solves K x = f in place; null if singular
  function band(K, f, b) { var n = f.length, i, j, k; for (i = 0; i < n; i++) { var p = K[i][0]; if (!(p > 1e-9)) return null; for (j = 1; j <= b && i + j < n; j++) { var c = K[i][j] / p; if (!c) continue; for (k = j; k <= b; k++) K[i + j][k - j] -= c * K[i][k]; f[i + j] -= c * f[i]; } } for (i = n - 1; i >= 0; i--) { var s = f[i]; for (j = 1; j <= b && i + j < n; j++) s -= K[i][j] * f[i + j]; f[i] = s / K[i][0]; } return f; }
  // plane stress, E = 1; X: nodes [x, y]; T: triangles with 3 or 6 nodes; fix: {dof: 1}; F: loads; returns {u, S: stresses at the centres}
  function plate(X, T, fix, F) {
    var nu = 0.3, d = 1 / (1 - nu * nu), g = d * (1 - nu) / 2, b = 0, n = 2 * X.length, K, i; T.forEach(function (t) { t.forEach(function (p) { t.forEach(function (r) { b = Math.max(b, 2 * Math.abs(p - r) + 1); }); }); }); K = []; for (i = 0; i < n; i++) K.push(new Float64Array(b + 1));
    function grad(t, l) { var a = X[t[0]], e = X[t[1]], c = X[t[2]], D = (e[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (e[1] - a[1]), gx = [(e[1] - c[1]) / D, (c[1] - a[1]) / D, (a[1] - e[1]) / D], gy = [(c[0] - e[0]) / D, (a[0] - c[0]) / D, (e[0] - a[0]) / D], G = [], i; if (t.length === 3) for (i = 0; i < 3; i++) G.push([gx[i], gy[i]]); else { for (i = 0; i < 3; i++) G.push([(4 * l[i] - 1) * gx[i], (4 * l[i] - 1) * gy[i]]); for (i = 0; i < 3; i++) { var j = (i + 1) % 3; G.push([4 * (l[i] * gx[j] + l[j] * gx[i]), 4 * (l[i] * gy[j] + l[j] * gy[i])]); } } G.A = D / 2; return G; }
    var Q3 = [[2 / 3, 1 / 6, 1 / 6], [1 / 6, 2 / 3, 1 / 6], [1 / 6, 1 / 6, 2 / 3]], mid = [1 / 3, 1 / 3, 1 / 3];
    T.forEach(function (t) { (t.length === 3 ? [mid] : Q3).forEach(function (l, qi, qs) { var G = grad(t, l), w = G.A / qs.length, i, j; for (i = 0; i < t.length; i++) for (j = 0; j < t.length; j++) { var a = G[i], c = G[j], k = [[d * a[0] * c[0] + g * a[1] * c[1], d * nu * a[0] * c[1] + g * a[1] * c[0]], [d * nu * a[1] * c[0] + g * a[0] * c[1], d * a[1] * c[1] + g * a[0] * c[0]]], r, s; for (r = 0; r < 2; r++) for (s = 0; s < 2; s++) { var I = 2 * t[i] + r, J = 2 * t[j] + s; if (J >= I) K[I][J - I] += w * k[r][s]; } } }); });
    for (i in fix) K[i][0] += 1e6; var u = band(K, Float64Array.from(F), b); return { u: u, S: T.map(function (t) { var G = grad(t, mid), ex = 0, ey = 0, gm = 0, i; for (i = 0; i < t.length; i++) { ex += G[i][0] * u[2 * t[i]]; ey += G[i][1] * u[2 * t[i] + 1]; gm += G[i][1] * u[2 * t[i]] + G[i][0] * u[2 * t[i] + 1]; } return [d * (ex + nu * ey), d * (ey + nu * ex), g * gm]; }) };
  }
  /* Figure: tents */
  FIG['fig-nu7-tents'] = function (figEl) { mk(figEl, function (q) {
    var n = 6, m = 0, s = 0.06, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Equal pieces', 'Fitted pieces'], function (i) { m = i; draw(); }); sld(ctr, 'nu7-n', 'Number of pieces', 2, 40, 1, n, '', function (v) { n = v; draw(); }); sld(ctr, 'nu7-s', 'Width of the load', 0.01, 0.2, 0.005, s, '', function (v) { s = v; draw(); }); var out = readout(q), M = 2000;
    function draw() {
      set(m); var f = function (x) { return 0.8 + 0.35 / s * gl(x, 0.68, s); }, i, U = new Float64Array(M + 1), A = 0, B = 0, h = 1 / M, C1 = [0], C2 = [0]; for (i = 1; i <= M; i++) { var x = (i - 0.5) * h; A += f(x) * h; B += f(x) * x * h; C1.push(A); C2.push(B); } for (i = 0; i <= M; i++) { var xx = i * h; U[i] = (1 - xx) * C2[i] + xx * ((A - C1[i]) - (B - C2[i])); }
      var N = [0]; if (!m) for (i = 1; i <= n; i++) N.push(i / n); else { var W = [0], t = 0; for (i = 1; i <= M; i++) { t += Math.cbrt(Math.pow(f((i - 0.5) * h), 2)) * h; W.push(t); } var k = 0; for (i = 1; i < n; i++) { while (W[k] < t * i / n) k++; N.push(k * h); } N.push(1); } var V = N.map(function (x) { return U[Math.round(x * M)]; }), e = 0, ym = Math.max.apply(null, U), P = [], j = 0; for (i = 0; i <= M; i++) { var z = i * h; while (j < n - 1 && z > N[j + 1]) j++; e = Math.max(e, Math.abs(U[i] - V[j] - (V[j + 1] - V[j]) * (z - N[j]) / (N[j + 1] - N[j]))); if (i % 5 === 0) P.push([z, -U[i]]); }
      var c = C(), S = newSVG(w, q, 320, 'A loaded line, its approximation by straight pieces and the tents'), svg = S.svg, fs = S.fs, o = wide({ L: 30, R: S.W - 20, T: 58, B: 232, x0: 0, x1: 1, y0: -1.1 * ym, y1: 0 }, S.W, 800, 30), X = function (x) { return o.L + x * (o.R - o.L); }, Y = function (y) { return o.T - y / (1.1 * ym) * (o.B - o.T); }; line(svg, o.L - 10, o.T, o.R + 10, o.T, c.faint, 1, '3 4'); for (i = 1; i < 34; i++) { var x0 = i / 34, l = 5 + 30 * Math.min(1, f(x0) / (0.8 + 0.35 / 0.06)); arrow(svg, X(x0), 50 - l, X(x0), 50, AMBER, 1.3, 4); } poly(svg, P, X, Y, { stroke: c.muted, 'stroke-width': 6, 'stroke-opacity': 0.4 }); poly(svg, N.map(function (x, i) { return [x, -V[i]]; }), X, Y, { stroke: BLUE, 'stroke-width': 2.2 }); N.forEach(function (x, i) { dot(svg, X(x), Y(-V[i]), n > 20 ? 2.6 : 4, BLUE, c.surface); }); for (i = 1; i < n; i++) shape(svg, [[X(N[i - 1]), 296], [X(N[i]), 252], [X(N[i + 1]), 296]], { fill: TEAL, 'fill-opacity': 0.13, stroke: TEAL }); txt(svg, o.L, 314, 'one tent for each point', { size: fs(9.5), fill: TEAL, anchor: 'start' });
      out.innerHTML = n + ' pieces: largest error <strong>' + p2(100 * e / ym) + '%</strong> of the sag. ' + (m ? 'The points crowd where the load is concentrated.' : e / ym > 0.03 ? 'At the concentrated load the pieces are <strong>too long</strong>. Try fitted ones.' : 'Good, but many pieces are wasted where the line is almost straight.') + NOTE + 'Orange: the load. Grey: true shape. For a line under tension the points themselves lie exactly on the true shape. All the error is between them.</span>';
    }
    live(draw);
  }); };

  /* Figure: truss */
  FIG['fig-nu7-truss'] = function (figEl) { mk(figEl, function (q) {
    var x = 0.5, cr = 0, cut = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Simple truss', 'Crossed bars'], function (i) { cr = i; cut = Math.min(cut, i ? 25 : 21); setR(ctr, 'nu7-c', cut); draw(); }); sld(ctr, 'nu7-x', 'Place of the train', 0, 100, 1, 50, '%', function (v) { x = v / 100; draw(); }); sld(ctr, 'nu7-c', 'Take out bar number', 0, 25, 1, cut, '', function (v) { cut = v; draw(); }); var out = readout(q);
    function draw() {
      set(cr); var N = [], B = [], i, j; for (i = 0; i <= 6; i++) N.push([i, 0]); for (i = 1; i <= 5; i++) N.push([i, 1]); for (i = 0; i < 6; i++) B.push([i, i + 1]); for (i = 0; i < 4; i++) B.push([7 + i, 8 + i]); B.push([0, 7], [6, 11]); for (i = 1; i <= 5; i++) B.push([i, 6 + i]); B.push([7, 2], [8, 3], [10, 3], [11, 4]); if (cr) B.push([1, 8], [2, 9], [9, 4], [10, 5]); var nb = B.length, ct = cut > nb ? 0 : cut; setVal(ctr, 'nu7-c', ct ? String(ct) : 'none'); var K = [], F = new Float64Array(24), b = 23; for (i = 0; i < 24; i++) K.push(new Float64Array(24)); var pos = x * 6, a = Math.min(5, Math.floor(pos)), t = pos - a; F[2 * a + 1] -= 1 - t; F[2 * a + 3] -= t;
      B.forEach(function (m, k) { if (k + 1 === ct) return; var d = [N[m[1]][0] - N[m[0]][0], N[m[1]][1] - N[m[0]][1]], l = Math.hypot(d[0], d[1]), v = [-d[0] / l, -d[1] / l, d[0] / l, d[1] / l], I = [2 * m[0], 2 * m[0] + 1, 2 * m[1], 2 * m[1] + 1], r, s; for (r = 0; r < 4; r++) for (s = 0; s < 4; s++) if (I[s] >= I[r]) K[I[r]][I[s] - I[r]] += v[r] * v[s] / l; }); K[0][0] += 1e6; K[1][0] += 1e6; K[13][0] += 1e6; var u = band(K, F, b), bad = !u || Math.max.apply(null, Array.from(u).map(Math.abs)) > 1e4;
      var c = C(), S = newSVG(w, q, 290, 'Bridge truss with forces in the bars'), svg = S.svg, fs = S.fs, sc = Math.min((S.W - 60) / 6, 120), ox = S.W / 2 - 3 * sc, oy = 178, FO = [], big_ = 0, ks = bad ? 0 : 0.012; var P = N.map(function (n, i) { return bad ? [ox + n[0] * sc, oy - n[1] * sc + 34 * Math.sin(Math.PI * n[0] / 6) * (1 + 0.2 * (i % 3))] : [ox + (n[0] + ks * u[2 * i]) * sc, oy - (n[1] + ks * u[2 * i + 1]) * sc]; }); B.forEach(function (m, k) { if (bad || k + 1 === ct) { FO.push(0); return; } var d = [N[m[1]][0] - N[m[0]][0], N[m[1]][1] - N[m[0]][1]], l = Math.hypot(d[0], d[1]), f = ((u[2 * m[1]] - u[2 * m[0]]) * d[0] + (u[2 * m[1] + 1] - u[2 * m[0] + 1]) * d[1]) / l / l; FO.push(f); big_ = Math.max(big_, Math.abs(f)); }); B.forEach(function (m, k) { var p = P[m[0]], r = P[m[1]], f = FO[k]; if (k + 1 === ct) { line(svg, p[0], p[1], r[0], r[1], c.faint, 1.5, '4 5'); } else line(svg, p[0], p[1], r[0], r[1], bad ? c.muted : Math.abs(f) < 0.005 ? c.muted : f > 0 ? RED : BLUE, bad ? 4 : 2 + 5 * Math.abs(f) / 1.6); var h = k > 20 ? 0.3 : 0.5, mx = p[0] + (r[0] - p[0]) * h, my = p[1] + (r[1] - p[1]) * h; el('circle', { cx: mx, cy: my, r: 8, fill: c.surface, stroke: c.faint }, svg); txt(svg, mx, my + 3.5, String(k + 1), { size: 9, fill: c.ink2 }); }); P.forEach(function (p) { dot(svg, p[0], p[1], 4, c.ink, c.surface); }); shape(svg, [[ox, oy + 5], [ox - 9, oy + 20], [ox + 9, oy + 20]], { fill: c.ink2 }); shape(svg, [[ox + 6 * sc, oy + 5], [ox + 6 * sc - 9, oy + 20], [ox + 6 * sc + 9, oy + 20]], { fill: c.ink2 }); var tx = P[a][0] + (P[a + 1][0] - P[a][0]) * t, ty = P[a][1] + (P[a + 1][1] - P[a][1]) * t; arrow(svg, tx, ty + 60, tx, ty + 78, AMBER, 3); el('circle', { cx: tx, cy: ty + 48, r: 12, fill: AMBER }, svg); txt(svg, tx, ty + 52, '1', { size: 11, fill: '#fff', weight: 700 }); line(svg, tx, ty + 8, tx, ty + 36, AMBER, 1.5); vleg(svg, [[RED, 'pulled'], [BLUE, 'pushed']], 12, 14, fs, c.ink2);
      var kM = 0; FO.forEach(function (f, k) { if (Math.abs(f) > Math.abs(FO[kM])) kM = k; }); out.innerHTML = bad ? '<strong>It collapses.</strong> Without bar ' + ct + ' the joints can no longer be held in balance. In a simple truss every bar is needed' + (cr ? ', and here too one at the ends cannot be replaced.' : '.') : 'The largest force is in bar ' + (kM + 1) + ': <strong>' + p2(Math.abs(FO[kM])) + ' times</strong> the weight of the train. ' + (ct ? 'Without bar ' + ct + ' the forces have found <strong>another way</strong>.' : cr ? 'With crossed bars many forces are shared.' : FO.filter(function (f) { return Math.abs(f) < 0.005; }).length + ' bars carry nothing at the moment.'); out.innerHTML += NOTE + 'All bars have equal stiffness for their cross-section and hinged joints. The displacements are strongly exaggerated. The bridge’s own weight is left out.</span>';
    }
    live(draw);
  }); };

  /* Figure: hole */
  FIG['fig-nu7-hole'] = function (figEl) { mk(figEl, function (q) {
    var NS_ = [1, 2, 3, 4, 6, 8, 12, 16, 24], k = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'nu7-m', 'Fineness of the mesh', 0, 8, 1, k, '', function (v) { k = v; draw(); }); var out = readout(q), MEM = {}, H = 5;
    function run(n) { if (MEM[n]) return MEM[n]; var X = [], T = [], i, j, nt = 2 * n, nr = Math.round(1.25 * n) + 1; for (i = 0; i <= nt; i++) { var a = i / nt * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), R = H / Math.max(c, s); for (j = 0; j <= nr; j++) { var g = 2, t = (Math.pow(g, j / nr) - 1) / (g - 1), r = 1 + (R - 1) * t; X.push([r * c, r * s]); } } var id = function (i, j) { return i * (nr + 1) + j; }; for (i = 0; i < nt; i++) for (j = 0; j < nr; j++) { T.push([id(i, j), id(i, j + 1), id(i + 1, j + 1)]); T.push([id(i, j), id(i + 1, j + 1), id(i + 1, j)]); } var fix = {}, F = new Float64Array(2 * X.length); for (j = 0; j <= nr; j++) { fix[2 * id(0, j) + 1] = 1; fix[2 * id(nt, j)] = 1; } for (i = 0; i < nt; i++) { var p = X[id(i, nr)], z = X[id(i + 1, nr)]; if (Math.abs(p[0] - H) < 1e-9 && Math.abs(z[0] - H) < 1e-9) { var l = (z[1] - p[1]) / 2; F[2 * id(i, nr)] += l; F[2 * id(i + 1, nr)] += l; } } var S = plate(X, T, fix, F).S; return (MEM[n] = { X: X, T: T, S: S, mx: Math.max.apply(null, S.map(function (s) { return s[0]; })) }); }
    function draw() {
      var R = run(NS_[k]), c = C(), P = panes(q, 2, 290, [1, 1]), S = newSVG(w, q, P.H, 'Stress in a plate with a hole and its peak for finer meshes'), svg = S.svg, fs = S.fs, a = P.P[0], b = P.P[1], sz = Math.min(a.R - a.L + 30, 240), x0 = (a.L + a.R) / 2 - sz / 2 - 14, y0 = a.T + sz, vw = 3.4, cl = clipG(svg, x0, a.T, sz, sz), sc = sz / vw; R.T.forEach(function (t, i) { var v = fire(0.12 + 0.88 * Math.max(0, Math.min(1, R.S[i][0] / 3.1))), Q = t.map(function (p) { return [x0 + R.X[p][0] * sc, y0 - R.X[p][1] * sc]; }); if (Math.min(Q[0][0], Q[1][0], Q[2][0]) > x0 + sz || Math.max(Q[0][1], Q[1][1], Q[2][1]) < a.T) return; shape(cl, Q, { fill: 'rgb(' + v.join(',') + ')', stroke: '#fff', 'stroke-width': 0.5, 'stroke-opacity': 0.55 }); }); txt(svg, x0 + sc * 0.36, y0 - sc * 0.3, 'hole', { size: fs(10), fill: c.ink2 }); arrow(svg, x0 + sz + 4, a.T + sz * 0.3, x0 + sz + 26, a.T + sz * 0.3, AMBER, 2.5); arrow(svg, x0 + sz + 4, a.T + sz * 0.7, x0 + sz + 26, a.T + sz * 0.7, AMBER, 2.5); txt(svg, x0 + sz / 2, y0 + 16, 'a quarter of the plate', { size: fs(9.5), fill: c.muted });
      var o = ext(b, { x0: 0.7, x1: 3.7, y0: 0, y1: 4, xl: 'number of triangles', yl: 'highest stress' }), ax = axes(svg, c, fs, ext(o, { xt: logT(1, 3, 1), yt: niceTicks(0, 3, 3) })); hline(svg, ax, o, 3.38, GREEN); txt(svg, o.L + 8, ax.Y(3.38) - 6, 'true peak', { size: fs(10), fill: GREEN, anchor: 'start', weight: 600 }); var Z = NS_.map(function (n) { var r = run(n); return [lg(r.T.length), r.mx]; }); poly(svg, Z, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2 }); Z.forEach(function (z, i) { dot(svg, ax.X(z[0]), ax.Y(z[1]), i === k ? 6.5 : 3.5, i === k ? RED : BLUE, c.surface); }); setVal(ctr, 'nu7-m', R.T.length + ' triangles');
      out.innerHTML = R.T.length + ' triangles report a peak of <strong>' + num(R.mx, 2) + ' times</strong> the stress far away. The true peak is 3.38, so <strong>' + (R.mx > 3.35 ? 'less than 1' : p2(100 * (1 - R.mx / 3.38))) + '%</strong> is missing. ' + (R.mx < 2.6 ? 'The picture looks convincing, and yet it is <strong>dangerously wrong</strong>.' : R.mx < 3.3 ? 'Better, but the curve is still climbing.' : 'Now a further refinement changes little.') + NOTE + 'Really calculated with the simplest triangles. The factor of three holds for a very large plate. This one is square and only five times as wide as the hole, so the peak is higher. Bright: high stress.</span>';
    }
    live(draw);
  }); };

  /* Figure: beam */
  FIG['fig-nu7-beam'] = function (figEl) { mk(figEl, function (q) {
    var ny = 1, kd = 0, sl = 10, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Simple triangles', 'Triangles with curved sides'], function (i) { kd = i; draw(); }); sld(ctr, 'nu7-r', 'Rows of pieces', 1, 6, 1, ny, '', function (v) { ny = v; draw(); }); sld(ctr, 'nu7-l', 'Length of the beam', 4, 20, 1, sl, '× its height', function (v) { sl = v; draw(); }); var out = readout(q);
    function run() { var nx = Math.max(2, Math.round(sl * ny / 2)), X = [], T = [], i, j, k = kd ? 2 : 1, a = nx * k, b = ny * k, id = function (i, j) { return i * (b + 1) + j; }; for (i = 0; i <= a; i++) for (j = 0; j <= b; j++) X.push([sl * i / a, j / b]); for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) { var A = [k * i, k * j], B = [k * i + k, k * j], D = [k * i + k, k * j + k], E = [k * i, k * j + k]; ((i + j) % 2 ? [[A, B, E], [B, D, E]] : [[A, B, D], [A, D, E]]).forEach(function (t) { var v = t.map(function (p) { return id(p[0], p[1]); }); if (kd) [[0, 1], [1, 2], [2, 0]].forEach(function (e) { v.push(id((t[e[0]][0] + t[e[1]][0]) / 2, (t[e[0]][1] + t[e[1]][1]) / 2)); }); T.push(v); }); } var fix = {}, F = new Float64Array(2 * X.length); for (j = 0; j <= b; j++) { fix[2 * id(0, j)] = 1; fix[2 * id(0, j) + 1] = 1; } for (j = 0; j <= b; j++) F[2 * id(a, j) + 1] = -(kd ? (j % 2 ? 4 : j === 0 || j === b ? 1 : 2) / (6 * ny) : (j === 0 || j === b ? 0.5 : 1) / ny); var r = plate(X, T, fix, F); return { X: X, T: T, u: r.u, tip: -r.u[2 * id(a, Math.round(b / 2)) + 1], b: b, a: a, id: id }; }
    function draw() {
      set(kd); var R = run(), ex = 4 * Math.pow(sl, 3) + 3.1 * sl, f = R.tip / ex, c = C(), S = newSVG(w, q, 270, 'A beam fixed on the left, bent by a load at its end'), svg = S.svg, fs = S.fs, sc = Math.min(S.W - 60, 760) / (sl + 0.4), x0 = (S.W - sc * sl) / 2, y0 = 50 + sc / 2, g = 130 / sc / ex, lim = Math.min(1, 1), X = function (p, i) { return x0 + sc * p[0]; }; box(svg, x0 - 12, y0 - sc / 2 - 16, 12, sc + 32, c.muted); var hs = Math.min(sc, 60); function pt(p, u, v) { return [x0 + sc * p[0] + sc * g * u, y0 - hs * (p[1] - 0.5) - sc * g * v]; } var top = [], bot = [], i; for (i = 0; i <= 40; i++) { var x = i / 40 * sl, v = -ex * (3 * Math.pow(x / sl, 2) - Math.pow(x / sl, 3)) / 2, th = -ex * (6 * x / sl - 3 * Math.pow(x / sl, 2)) / 2 / sl; top.push(pt([x, 1], 0, v)); bot.unshift(pt([x, 0], 0, v)); } shape(svg, top.concat(bot), { fill: GREEN, 'fill-opacity': 0.18, stroke: GREEN, 'stroke-dasharray': '5 4' }); R.T.forEach(function (t) { var Q = t.length === 3 ? t : [t[0], t[3], t[1], t[4], t[2], t[5]]; shape(svg, Q.map(function (p) { return pt(R.X[p], 0, R.u[2 * p + 1]); }), { fill: BLUE, 'fill-opacity': 0.25, stroke: BLUE, 'stroke-width': 1 }); }); var e = pt([sl, 0.5], 0, -R.tip); arrow(svg, e[0], e[1] + hs / 2 + 2, e[0], e[1] + hs / 2 + 26, AMBER, 3); vleg(svg, [[GREEN, 'formula', '5 4'], [BLUE, 'calculated']], x0 + 6, 206, fs, c.ink2);
      out.innerHTML = R.T.length + (kd ? ' curved' : ' simple') + ' triangles give <strong>' + p2(100 * f) + '%</strong> of the true sag. ' + (f < 0.5 ? 'The beam is <strong>far too stiff</strong>. These triangles cannot bend.' : f < 0.9 ? 'Better, but still too stiff.' : 'That is close to the truth.') + (kd ? ' A point in the middle of each side makes all the difference.' : '') + NOTE + 'Sag exaggerated and height limited for the drawing. Formula for slender beams with a small correction for shear.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-nu7'] = function (figEl) { quiz(figEl, [
    ['Why did the platform Sleipner A sink?', 'The pieces in the calculation were too coarse at a decisive place', 'A ship hit it', 'A storm', 'The concrete was still wet', 'The shear force came out almost half too small.'],
    ['What does the method of finite elements do?', 'It cuts a body into simple pieces', 'It melts it', 'It weighs it', 'It paints it', 'And finds the displacements of the joints.'],
    ['Which shape does a loaded cable take?', 'The one with the lowest energy', 'The shortest', 'A circle', 'The one with most corners', 'The pieces look for it too.'],
    ['What is the advantage over a square grid?', 'Pieces can be fitted in size and shape', 'It needs no numbers', 'It is always exact', 'It needs no computer', 'Small pieces where they are needed.'],
    ['What happens if one takes a bar out of a simple truss?', 'It collapses', 'Nothing', 'It gets stiffer', 'It becomes lighter and better', 'No bar is superfluous.'],
    ['How high is the stress at the edge of a small round hole?', 'Three times as high as elsewhere', 'Zero', 'Half as high', 'A hundred times as high', 'However small the hole.'],
    ['What does a coarse mesh do to such a peak?', 'It makes it look too low', 'It makes it look too high', 'It removes the hole', 'Nothing', 'It averages over it, which is dangerous.'],
    ['Why is a beam of simple triangles too stiff?', 'They can only stretch evenly, not bend', 'They are of steel', 'They are too heavy', 'They are blue', 'One says that they lock.'],
    ['How can one help?', 'With a point in the middle of each side', 'With a larger load', 'With paint', 'With fewer triangles', 'Then the sides can curve.'],
    ['How do you check whether a mesh is fine enough?', 'Refine it and see whether the answer changes', 'Look at the colours', 'Ask the computer', 'Count the triangles', 'If it still changes, you are not there yet.']
  ]); };
})();
