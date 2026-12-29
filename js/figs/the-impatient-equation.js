/* ==========================================================================
   RNLearn — Solving Physics on a Computer | The Impatient Equation, Part 4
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
  var SER_PART = 4;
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
  var ERAS = [{ name: 'Discovery', color: '#7c3aed' }, { name: 'Theory', color: '#2563eb' }, { name: 'Programs', color: '#0d9488' }];
  var EVENTS = [
    { year: '1952', icon: '🔥', era: 0, sec: 1, title: 'Stiff equations', text: 'Charles Curtiss and Joseph Hirschfelder name the problem and look ahead.' },
    { year: '1956', icon: '📏', era: 1, sec: 4, title: 'Which methods can work?', text: 'Germund Dahlquist shows when a method settles down at all.' },
    { year: '1963', icon: '🟩', era: 1, sec: 4, title: 'The green half', text: 'Dahlquist shows: none of the linear multistep methods that are always calm has an order above two.' },
    { year: '1966', icon: '⚗️', era: 0, sec: 6, title: 'The touchstone', text: 'H. H. Robertson publishes three reactions that become a test for every solver.' },
    { year: '1971', icon: '💾', era: 2, sec: 6, title: 'A program for all', text: 'C. William Gear’s program chooses step and order by itself.' },
    { year: '1973', icon: '🔌', era: 2, sec: 6, title: 'SPICE', text: 'At Berkeley a program for circuits appears. It uses implicit steps, and its descendants test nearly every chip.' }
  ];
  FIG['fig-nu4-timeline'] = function (figEl) {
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
  /* Figure: dog */
  FIG['fig-nu4-dog'] = function (figEl) { mk(figEl, function (q) {
    var L = 25, h = 0.1, on = [1, 1], w = div('', q), ctr = div('fig-controls', q); toggles(ctr, ['Euler', 'Looking ahead'], on, function () { draw(); }); sld(ctr, 'nu4-l', 'Strength of the band', 1, 100, 1, L, '', function (v) { L = v; draw(); }); sld(ctr, 'nu4-h', 'Length of a step', 0.01, 0.5, 0.005, h, '', function (v) { h = v; draw(); }); var out = readout(q);
    function draw() {
      var T = 6, n = Math.floor(T / h), a = 1.8, b = 1.8, A = [[0, a]], B = [[0, b]], i, mx = 0; for (i = 1; i <= n; i++) { a += h * L * (Math.cos((i - 1) * h) - a); b = (b + h * L * Math.cos(i * h)) / (1 + h * L); if (Math.abs(a) < 1e6) A.push([i * h, a]); B.push([i * h, b]); mx = Math.max(mx, Math.abs(a)); } var c = C(), S = newSVG(w, q, 300, 'A dog on a rubber band: true path and two calculations'), svg = S.svg, fs = S.fs, o = wide({ L: 44, R: S.W - 14, T: 14, B: 252, x0: 0, x1: T, y0: -2.4, y1: 2.4, xl: 'time', yl: 'place' }, S.W, 820, 44), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, T, 6), yt: niceTicks(-2, 2, 4) })), g = clipO(svg, o); fplot(g, ax, o, function (t) { return Math.cos(t); }, { stroke: c.muted, 'stroke-width': 6, 'stroke-opacity': 0.35 });
      if (on[0]) { poly(g, A, ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.6 }); A.forEach(function (p) { if (Math.abs(p[1]) < 3) dot(g, ax.X(p[0]), ax.Y(p[1]), n > 200 ? 1.5 : 3, RED); }); } if (on[1]) { poly(g, B, ax.X, ax.Y, { stroke: GREEN, 'stroke-width': 1.8 }); B.forEach(function (p) { dot(g, ax.X(p[0]), ax.Y(p[1]), n > 200 ? 1.5 : 3, GREEN); }); } vleg(svg, [[c.muted, 'owner'], [RED, 'Euler'], [GREEN, 'looking ahead']], o.R - 110, o.T + 8, fs, c.ink2); var z = L * h;
      out.innerHTML = 'Strength × step = <strong>' + p3(z) + '</strong>. ' + (z > 2.001 ? 'Above 2 Euler’s dog <strong>flies away</strong>. Each step is ' + p2(z - 1) + ' times as wrong as the one before.' : Math.abs(z - 2) < 0.002 ? 'Exactly at the limit: the dog jumps to and fro for ever.' : z > 1 ? 'Between 1 and 2 Euler’s dog <strong>overshoots</strong> at each step but settles down.' : 'Below 1 Euler’s dog runs calmly to its owner.') + ' Looking ahead is calm in every case.' + NOTE + 'Rule: y′ = −strength × (y − owner). The dog starts at 1.8, the owner at 1.</span>';
    }
    live(draw);
  }); };

  /* Figure: map */
  FIG['fig-nu4-safe'] = function (figEl) { mk(figEl, function (q) {
    var m = 0, x = -1.2, y = 1.2, NM = ['Euler', 'Four looks', 'Looking ahead', 'Mean of both'], w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, NM, function (i) { m = i; draw(); }); sld(ctr, 'nu4-x', 'Dying away per step', -4.5, 1, 0.05, x, '', function (v) { x = v; draw(); }); sld(ctr, 'nu4-y', 'Swinging per step', 0, 3.5, 0.05, y, '', function (v) { y = v; draw(); }); var out = readout(q);
    function cdv(a, b) { var d = cabs2(b); return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
    function R(z) { if (m === 0) return [1 + z[0], z[1]]; if (m === 2) return cdv([1, 0], [1 - z[0], -z[1] || 1e-12]); if (m === 3) return cdv([1 + z[0] / 2, z[1] / 2], [1 - z[0] / 2, -z[1] / 2]); var z2 = cmul(z, z), z3 = cmul(z2, z), z4 = cmul(z3, z); return [1 + z[0] + z2[0] / 2 + z3[0] / 6 + z4[0] / 24, z[1] + z2[1] / 2 + z3[1] / 6 + z4[1] / 24]; }
    function draw() {
      set(m); var c = C(), P = panes(q, 2, 270), S = newSVG(w, q, P.H, 'Map of stability and the course of the calculation'), svg = S.svg, fs = S.fs, a = P.P[0], b = P.P[1], n = 130, o = ext(a, { x0: -5, x1: 3, y0: -3.8, y1: 3.8, xl: 'dying away  ←   → growing', yl: 'swinging' }); raster(svg, a.L, a.T, a.R - a.L, a.B - a.T, n, n, function (i, j) { var r = Math.sqrt(cabs2(R([-5 + 8 * (i + 0.5) / n, 3.8 - 7.6 * (j + 0.5) / n]))); return r <= 1 ? [134, 210, 160] : [244, 190, 185]; }); var ax = axes(svg, c, fs, ext(o, { xt: niceTicks(-4, 2, 3), yt: niceTicks(-3, 3, 3) })); line(svg, ax.X(0), a.T, ax.X(0), a.B, '#334155', 1.5, '5 4'); dot(svg, ax.X(x), ax.Y(y), 7, PURPLE, '#fff'); if (y) dot(svg, ax.X(x), ax.Y(-y), 4, PURPLE, '#fff');
      var z = [x, y], r = R(z), g = Math.sqrt(cabs2(r)), p = [1, 0], Q = [], i, N = 20; for (i = 0; i <= N; i++) { Q.push([i, Math.max(-60, Math.min(60, p[0]))]); p = cmul(p, r); } var o2 = ext(b, { x0: 0, x1: N, y0: -2, y1: 2, xl: 'step', yl: 'value' }), a2 = axes(svg, c, fs, ext(o2, { xt: niceTicks(0, N, 4), yt: niceTicks(-2, 2, 4) })), cl = clipO(svg, o2); fplot(cl, a2, o2, function (t) { return Math.exp(x * t) * Math.cos(y * t); }, { stroke: c.muted, 'stroke-width': 5, 'stroke-opacity': 0.35 }, 400); poly(cl, Q, a2.X, a2.Y, { stroke: PURPLE, 'stroke-width': 1.8 }); Q.forEach(function (v) { dot(cl, a2.X(v[0]), a2.Y(v[1]), 3.2, PURPLE); }); vleg(svg, [[c.muted, 'true'], [PURPLE, 'calculated']], b.R - 100, b.T + 8, fs, c.ink2); var T = Math.exp(x);
      out.innerHTML = 'Each step multiplies the size by <strong>' + p3(g) + '</strong>, in nature by ' + p3(T) + '. ' + (x > 0.001 ? (g > 1 ? 'Nature grows here, and the calculation too.' : 'Nature grows here, but the calculation <strong>wrongly dies away</strong>.') : g > 1.0005 ? '<strong>The calculation blows up</strong> although in nature ' + (x < -0.001 ? 'all dies away.' : 'the swing stays the same.') : 'The calculation is <strong>calm</strong>' + (Math.abs(g - T) > 0.25 ? ', but far from exact.' : '.')) + ' ' + ['The green area is a small disc.', 'The green area is larger, but it ends at −2.8.', 'Everything is green to the left, and much to the right as well.', 'Exactly the left half is green: calm where nature is calm.'][m] + NOTE + 'Green: the calculation does not grow. The numbers are the strength of the rule times the length of the step.</span>';
    }
    live(draw);
  }); };

  /* Figure: spark */
  FIG['fig-nu4-spark'] = function (figEl) { mk(figEl, function (q) {
    var k = -3, on = [1, 1], w = div('', q), ctr = div('fig-controls', q); toggles(ctr, ['Ordinary steps', 'Looking ahead'], on, function () { draw(); }); sld(ctr, 'nu4-d', 'Size of the spark', -4, -1, 0.1, k, '', function (v) { k = v; draw(); }); var out = readout(q), f = function (y) { return y * y - y * y * y; };
    function expl(d, T) { var y = d, t = 0, h = 0.02 / d, P = [[0, y]], n = 0, tl = 3e-3; while (t < T && n < 60000) { h = Math.min(h, T - t); var a = f(y), z = y + h * a, y2 = y + h / 2 * (a + f(z)), e = Math.abs(y2 - z) / y + 1e-14; n++; if (e < tl) { t += h; y = y2; P.push([t, y]); } h *= Math.max(0.3, Math.min(4, 0.9 * Math.sqrt(tl / e))); } P.n = n; return P; }
    function be(y, h) { var z = y, i; for (i = 0; i < 25; i++) { var F = z - y - h * f(z), D = 1 - h * (2 * z - 3 * z * z), s = F / D; z -= s; if (Math.abs(s) < 1e-13) break; } return z; }
    function impl(d, T) { var y = d, t = 0, h = 0.02 / d, P = [[0, y]], n = 0, tl = 1e-3; while (t < T && n < 20000) { h = Math.min(h, T - t); var ok = h * (2 * y - 3 * y * y) < 0.5, a = ok ? be(y, h) : 0, b = ok ? be(be(y, h / 2), h / 2) : 9, e = Math.abs(a - b) / y + 1e-14; n++; if (ok && e < tl) { t += h; y = 2 * b - a; P.push([t, y]); } h *= ok ? Math.max(0.3, Math.min(4, 0.9 * Math.sqrt(tl / e))) : 0.5; } P.n = n; return P; }
    function draw() {
      var d = Math.pow(10, k), T = 2 / d, A = expl(d, T), B = impl(d, T), c = C(), S = newSVG(w, q, 330, 'Radius of a ball of flame and the places of the steps'), svg = S.svg, fs = S.fs, o = wide({ L: 44, R: S.W - 14, T: 14, B: 222, x0: 0, x1: T, y0: 0, y1: 1.15, xl: 'time', yl: 'radius of the flame' }, S.W, 820, 44), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, T, 4), yt: niceTicks(0, 1, 2) })); setVal(ctr, 'nu4-d', p2(d)); if (on[0]) poly(svg, A.length > 3000 ? A.filter(function (p, i) { return i % 4 === 0; }) : A, ax.X, ax.Y, { stroke: RED, 'stroke-width': 4, 'stroke-opacity': 0.6 }); if (on[1]) { poly(svg, B, ax.X, ax.Y, { stroke: GREEN, 'stroke-width': 1.8 }); B.forEach(function (p) { dot(svg, ax.X(p[0]), ax.Y(p[1]), 3, GREEN); }); }
      [[A, RED], [B, GREEN]].forEach(function (z, i) { if (!on[i]) return; var y = 284 + i * 24, last = -9, s = ''; z[0].forEach(function (p) { var X = ax.X(p[0]); if (X - last < 0.8) return; last = X; s += 'M' + X.toFixed(1) + ' ' + (y - 7) + 'v14'; }); el('path', { d: s, stroke: z[1], 'stroke-width': 1 }, svg); }); txt(svg, o.L, 272, 'each mark is one step', { size: fs(9.5), fill: c.muted, anchor: 'start' });
      out.innerHTML = 'Ordinary self-steering steps: <strong>' + A.n.toLocaleString('en-GB') + '</strong>. Looking ahead: <strong>' + B.n.toLocaleString('en-GB') + '</strong>. ' + (k > -1.6 ? 'With a large spark there is hardly a difference. ' : 'Of the ordinary steps, <strong>' + Math.round(100 * A.filter(function (p) { return p[0] > 1.05 / d + 12; }).length / A.length) + '%</strong> lie on the horizontal line after the flash, where nothing happens. ') + NOTE + 'Rule r′ = r² − r³: the flame gains through its surface and uses through its volume. Both methods choose their steps for similar accuracy. A step ahead costs several times as much as an ordinary one.</span>';
    }
    live(draw);
  }); };

  /* Figure: Robertson */
  FIG['fig-nu4-robert'] = function (figEl) { mk(figEl, function (q) {
    var k = 3, pd = 8, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'nu4-t', 'Look at time', -5, 6, 0.1, k, '', function (v) { k = v; draw(); }); sld(ctr, 'nu4-p', 'Steps per power of ten', 1, 40, 1, pd, '', function (v) { pd = v; draw(); }); var out = readout(q);
    function run(pd) { var a = 1, b = 0, t = 0, P = [[-6, 1, 0, 0]], i, n = 12 * pd; for (i = 0; i <= n; i++) { var T = Math.pow(10, -6 + 12 * i / n), h = T - t, x = a, y = b, j; for (j = 0; j < 30; j++) { var z = 1 - x - y, F = x - a - h * (-0.04 * x + 1e4 * y * z), G = y - b - h * (0.04 * x - 1e4 * y * z - 3e7 * y * y), Fx = 1 - h * (-0.04 - 1e4 * y), Fy = -h * (1e4 * z - 1e4 * y), Gx = -h * (0.04 + 1e4 * y), Gy = 1 - h * (-1e4 * z + 1e4 * y - 6e7 * y), D = Fx * Gy - Fy * Gx, dx = (F * Gy - Fy * G) / D, dy = (Fx * G - Gx * F) / D; x -= dx; y = Math.max(0, y - dy); if (Math.abs(dx) < 1e-13 && Math.abs(dy) < 1e-17) break; } a = x; b = y; t = T; P.push([-6 + 12 * i / n, a, b, 1 - a - b]); } return P; }
    var fine = run(200);
    function draw() {
      var P = run(pd), c = C(), S = newSVG(w, q, 300, 'Shares of three substances over twelve powers of ten in time'), svg = S.svg, fs = S.fs, o = wide({ L: 46, R: S.W - 14, T: 16, B: 252, x0: -6, x1: 6, y0: 0, y1: 1.5, xl: 'time (s), in powers of ten', yl: 'share' }, S.W, 820, 46), ax = axes(svg, c, fs, ext(o, { xt: logT(-6, 6, S.W < 520 ? 3 : 2), yt: niceTicks(0, 1, 4) })), CL = [BLUE, RED, GREEN], F = [1, 25000, 1], NM = ['first', 'second × 25,000', 'third'], at = P[0], now = fine[0], t = Math.pow(10, k), sm = 0, i; [0, 1, 2].forEach(function (j) { poly(svg, fine.map(function (p) { return [p[0], p[j + 1] * F[j]]; }), ax.X, ax.Y, { stroke: CL[j], 'stroke-width': 5, 'stroke-opacity': 0.25 }); poly(svg, P.map(function (p) { return [p[0], p[j + 1] * F[j]]; }), ax.X, ax.Y, { stroke: CL[j], 'stroke-width': 1.6 }); P.forEach(function (p) { dot(svg, ax.X(p[0]), ax.Y(p[j + 1] * F[j]), 2.4, CL[j]); }); }); vline(svg, ax, o, k, c.ink2); vleg(svg, NM.map(function (n, i) { return [CL[i], n]; }), o.L + 12, o.T + 6, fs, c.ink2);
      for (i = 1; i < fine.length; i++) { if (fine[i][0] > k + 1e-9) break; now = fine[i]; var lam = 0.04 + 1e4 * now[3] + 6e7 * now[2]; sm += (Math.pow(10, now[0]) - Math.pow(10, fine[i - 1][0])) * lam / 2; } var im = Math.max(1, Math.round((k + 6) * pd)), tx = t < 1e-3 ? p2(t * 1e6) + ' µs' : t < 1 ? p2(t * 1e3) + ' ms' : t < 120 ? p2(t) + ' s' : t < 7200 ? p2(t / 60) + ' min' : t < 172800 ? p2(t / 3600) + ' h' : p2(t / 86400) + ' days'; setVal(ctr, 'nu4-t', tx);
      out.innerHTML = 'After ' + tx + ': first ' + p2(100 * now[1]) + '%, third ' + p2(100 * now[3]) + '%, second only <strong>' + (now[2] * 1e6).toFixed(1) + ' millionths</strong>. Steps up to here: looking ahead <strong>' + im + '</strong>, Euler at least <strong>' + (sm < 1 ? 'one' : big(sm)) + '</strong>. ' + (pd < 4 ? 'With so few steps the thin lines leave the true curves, but nothing explodes.' : '') + NOTE + 'Robertson’s example with the speeds 0.04, 10⁴ and 3 × 10⁷. Pale: very fine calculation. Euler’s number follows from its limit of stability.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-nu4'] = function (figEl) { quiz(figEl, [
    ['When is an equation stiff?', 'When something very fast is linked with something slow', 'When it is long', 'When it has no solution', 'When it is about steel', 'Then the fast part dictates the step.'],
    ['Why does Euler’s dog fly away?', 'Its steps are too long for the strong band', 'The band breaks', 'The owner runs away', 'It is hungry', 'It overshoots more and more.'],
    ['Where is the limit for Euler’s method?', 'Strength times step must stay below 2', 'There is none', 'Strength times step must be above 100', 'At a step of one second', 'Otherwise each step makes the error larger.'],
    ['What does an implicit method do?', 'It looks for an end whose arrow fits the step', 'It takes no steps', 'It throws dice', 'It leaves out the difficult part', 'For this an equation has to be solved.'],
    ['What does the green area on Dahlquist’s map show?', 'Where the calculation does not blow up', 'Where trees grow', 'Where the result is exact', 'Where the computer is fast', 'For implicit methods it covers the whole left half.'],
    ['Where is the flame hard to calculate?', 'After the flash, when nothing changes', 'At the start', 'In the flash', 'Nowhere', 'There the equation becomes stiff.'],
    ['What do you do if a solver hardly gets on where all is calm?', 'Try an implicit method', 'Buy a new computer', 'Take larger numbers', 'Wait a year', 'The equation is probably stiff.'],
    ['What is Robertson’s example famous for?', 'Its speeds differ by almost a thousand million', 'It has no solution', 'It describes gold', 'It is the longest equation', 'It is a test for solvers.'],
    ['What is the price of implicit methods?', 'Each step costs more', 'They are always wrong', 'They need a flame', 'They work only backwards', 'With a million unknowns a million equations have to be solved.'],
    ['Does a calm calculation prove that the result is right?', 'No, it can be calm and wrong', 'Yes, always', 'Yes, if it is long', 'Only for dogs', 'Stability is not accuracy.']
  ]); };
})();
