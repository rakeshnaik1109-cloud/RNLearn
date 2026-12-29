/* ==========================================================================
   RNLearn — Solving Physics on a Computer | When to Believe It, Part 10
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
  var SER_PART = 10;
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
  var ERAS = [{ name: 'Surprises', color: '#7c3aed' }, { name: 'Chaos', color: '#d97706' }, { name: 'Rules', color: '#0d9488' }];
  var EVENTS = [
    { year: '1911', icon: '📐', era: 2, sec: 3, title: 'Where is it heading?', text: 'Lewis Fry Richardson shows how to estimate the exact answer from two inexact ones.' },
    { year: '1955', icon: '🎻', era: 0, sec: 1, title: 'The string', text: 'Fermi, Pasta, Ulam and Tsingou find that energy returns to where it began.' },
    { year: '1963', icon: '🦋', era: 1, sec: 4, title: 'Sensitive weather', text: 'Edward Lorenz shows how tiny differences grow in a simple model of the air.' },
    { year: '1965', icon: '🌊', era: 0, sec: 1, title: 'Solitons', text: 'Norman Zabusky and Martin Kruskal explain the string with waves that pass through each other.' },
    { year: '1992', icon: '🍝', era: 1, sec: 4, title: 'Many futures', text: 'Weather centres in Europe and America start daily ensemble forecasts.' },
    { year: '1994', icon: '🧐', era: 2, sec: 6, title: 'No proof', text: 'Naomi Oreskes and colleagues remind modellers that models can never be proved.' },
    { year: '1997', icon: '📏', era: 2, sec: 3, title: 'Error bars for grids', text: 'Patrick Roache sums up how to state the uncertainty of a calculation.' }
  ];
  FIG['fig-nu10-timeline'] = function (figEl) {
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
  /* Figure: conv */
  FIG['fig-nu10-conv'] = function (figEl) { mk(figEl, function (q) {
    var m = 0, k = 3, sh = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Program A', 'Program B', 'Program C'], function (i) { m = i; draw(); }); sld(ctr, 'nu10-n', 'Pieces', 1, 9, 1, k, '', function (v) { k = v; draw(); }); var out = readout(q), CL = [BLUE, AMBER, PURPLE], A = [Math.E, Math.E, 2.7];
    function sol(m, n) { var h = 1 / n, f = function (x) { return Math.pow(A[m], x); }, g = m === 1 ? 0 : h * f(1) / 2, G = [], i, u = 0, U = [[0, 0]]; G[n] = g; for (i = n - 1; i > 0; i--) G[i] = G[i + 1] + h * f(i * h); for (i = 1; i <= n; i++) { u += h * G[i]; U.push([i * h, u]); } return U; }
    function v(m, n) { var U = sol(m, n); return U[n][1]; }
    function draw() {
      set(m); var n = Math.pow(2, k), c = C(), P = panes(q, 2, 280, [0.95, 1.05]), S = newSVG(w, q, P.H, 'A solution and its error for ever finer steps'), svg = S.svg, fs = S.fs, a = P.P[0], b = P.P[1], o = ext(a, { x0: 0, x1: 1, y0: 0, y1: 1.2, xl: 'place', yl: 'result' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 1, 2), yt: niceTicks(0, 1, 4) })), U = sol(m, n); fplot(svg, ax, o, function (x) { return Math.E * x - Math.exp(x) + 1; }, { stroke: c.muted, 'stroke-width': 6, 'stroke-opacity': 0.35 }); poly(svg, U, ax.X, ax.Y, { stroke: CL[m], 'stroke-width': 2 }); if (n <= 64) U.forEach(function (p) { dot(svg, ax.X(p[0]), ax.Y(p[1]), n > 16 ? 2 : 3.5, CL[m]); }); vleg(svg, [[c.muted, 'known answer'], [CL[m], 'program ' + 'ABC'[m]]], o.L + 10, o.T + 8, fs, c.ink2);
      var o2 = ext(b, { x0: 0, x1: 3, y0: -7, y1: 0, xl: 'number of pieces', yl: 'error at the end' }), x2 = axes(svg, c, fs, ext(o2, { xt: logT(0, 3, 1), yt: logT(-7, 0, 1) })), g = clipO(svg, o2); fplot(g, x2, o2, function (x) { return -0.35 - 2 * x; }, { stroke: GREEN, 'stroke-dasharray': '5 4', 'stroke-width': 1.5 }); [0, 1, 2].forEach(function (j) { var Q = []; for (var i = 1; i <= 9; i++) Q.push([i * lg(2), lg(Math.abs(v(j, Math.pow(2, i)) - 1))]); if (j !== m) { poly(g, Q, x2.X, x2.Y, { stroke: CL[j], 'stroke-width': 1, 'stroke-opacity': 0.4 }); return; } poly(g, Q, x2.X, x2.Y, { stroke: CL[j], 'stroke-width': 2.2 }); Q.forEach(function (p, i) { dot(g, x2.X(p[0]), x2.Y(p[1]), i + 1 === k ? 6 : 3, i + 1 === k ? RED : CL[j], c.surface); }); }); vleg(svg, [[GREEN, 'as it should be', '5 4']], o2.L + 10, o2.B - 12, fs, c.ink2); setVal(ctr, 'nu10-n', String(n));
      var e = Math.abs(v(m, n) - 1), e0 = k > 1 ? Math.abs(v(m, n / 2) - 1) : 0, a3 = k > 2 ? (v(m, n / 2) - v(m, n / 4)) / (v(m, n) - v(m, n / 2)) : 0; out.innerHTML = 'Result ' + num(v(m, n), 6) + ', known answer 1. ' + (k > 1 ? 'Doubling the pieces divided the error by <strong>' + num(e0 / e, 1) + '</strong>. ' : '') + (k < 4 ? 'Refine further.' : m === 0 ? 'By four, as it should be. <strong>This program is right.</strong>' : m === 1 ? 'Only by two! There is a <strong>mistake at the right-hand edge</strong>. It does get to the goal, but far too slowly.' : 'It no longer improves. The program heads firmly for a <strong>wrong</strong> answer. Someone typed 2.7 in place of 2.718.') + (k > 2 ? ' Without the known answer, three grids estimate ' + num(v(m, n) + (v(m, n) - v(m, n / 2)) / Math.max(0.5, a3 - 1), 6) + '.' : '') + NOTE + 'A wire is held at the left and loaded more and more towards the right. All three programs really calculate. The last sentence uses Richardson’s idea.</span>';
    }
    live(draw);
  }); };

  /* Figure: ensemble */
  var lz_ = function (t, s) { return [10 * (s[1] - s[0]), s[0] * (28 - s[2]) - s[1], s[0] * s[1] - 8 / 3 * s[2]]; };
  FIG['fig-nu10-ensemble'] = function (figEl) { mk(figEl, function (q) {
    var b0 = 12, sg = -1.5, t = 6, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'nu10-b', 'Beginning', 0, 60, 1, b0, '', function (v) { b0 = v; draw(); }); sld(ctr, 'nu10-s', 'Uncertainty of the measurement', -4, 0, 0.25, sg, '', function (v) { sg = v; draw(); }); sld(ctr, 'nu10-t', 'Look at time', 0, 12, 0.1, t, '', function (v) { t = v; draw(); }); var out = readout(q);
    function draw() {
      var s = [1, 1, 20], i, k, h = 0.01, M = 40, r = warm(b0 + 2), E = [], H = [], e = Math.pow(10, sg); for (i = 0; i < 1000 + b0 * 13; i++) s = rk4(lz_, 0, s, h); for (k = 0; k <= M; k++) { var z = k ? [s[0] + e * gauss(r), s[1] + e * gauss(r), s[2] + e * gauss(r)] : s.slice(), L = [[0, z[0]]]; for (i = 1; i <= 1200; i++) { z = rk4(lz_, 0, z, h); if (i % 4 === 0) L.push([i * h, z[0]]); } E.push(L); } var ti = Math.round(t / 0.04), up = 0, sd = [], hz = -1; for (i = 0; i <= 300; i++) { var a = 0, b = 0; for (k = 1; k <= M; k++) { a += E[k][i][1] / M; b += E[k][i][1] * E[k][i][1] / M; } sd.push(Math.sqrt(Math.max(0, b - a * a))); if (hz < 0 && sd[i] > 4) hz = i * 0.04; } for (k = 1; k <= M; k++) if (E[k][ti][1] > 0) up++;
      var c = C(), S = newSVG(w, q, 300, 'Forty calculations with slightly different beginnings'), svg = S.svg, fs = S.fs, o = wide({ L: 44, R: S.W - 14, T: 16, B: 252, x0: 0, x1: 12, y0: -22, y1: 31, xl: 'time' }, S.W, 880, 44), _r = (o.R -= 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 12, 6), yt: [[10, 'warm'], [-10, 'cold']] })), g = clipO(svg, o); line(svg, o.L, ax.Y(0), o.R, ax.Y(0), c.muted, 1, '3 4'); E.slice(1).forEach(function (L) { poly(g, L, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 0.8, 'stroke-opacity': 0.45 }); }); poly(g, E[0], ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.8 }); vline(svg, ax, o, t, c.ink2); for (k = 1; k <= M; k++) dot(svg, ax.X(t), ax.Y(E[k][ti][1]), 2.4, BLUE); var x1 = o.R + 14, hh = o.B - o.T; box(svg, x1, o.T, 22, hh * up / M, AMBER, 0.8); box(svg, x1, o.T + hh * up / M, 22, hh * (1 - up / M), TEAL, 0.7); txt(svg, x1 + 11, o.B + 16, 'chance', { size: fs(9.5), fill: c.ink2 }); vleg(svg, [[BLUE, '40 futures'], [RED, 'what really happens']], o.L + 10, o.T + 6, fs, c.ink2); setVal(ctr, 'nu10-s', p2(e));
      out.innerHTML = 'At time ' + num(t, 1) + ' <strong>' + up + ' of 40</strong> futures are warm: chance ' + Math.round(100 * up / M) + '%. ' + (up === M || up === 0 ? 'They <strong>agree</strong>.' : up > 32 || up < 8 ? 'Fairly certain, with some outliers.' : '<strong>Open.</strong> Only the chance can be stated.') + ' ' + (hz < 0 ? 'From this beginning they stay together to the end.' : 'From this beginning they fan out at about time <strong>' + num(hz, 1) + '</strong>.') + NOTE + 'The equations of Edward Lorenz, really calculated. The names warm and cold are only labels for the two wings of the butterfly. A ten times better measurement gains only about 2.5 units of time.</span>';
    }
    live(draw);
  }); };

  /* Figure: spread */
  FIG['fig-nu10-spread'] = function (figEl) { mk(figEl, function (q) {
    var s = [3, 2, 15, 2], NM = ['speed', 'angle', 'drag', 'wind'], CL = [BLUE, GREEN, PURPLE, AMBER], w = div('', q), ctr = div('fig-controls', q); [['Speed ±', 0, 10, 0.5, '%'], ['Angle ±', 0, 10, 0.5, '°'], ['Drag ±', 0, 50, 1, '%'], ['Wind ±', 0, 8, 0.5, 'm/s']].forEach(function (z, i) { sld(ctr, 'nu10-u' + i, z[0], z[1], z[2], z[3], s[i], z[4], function (v) { s[i] = v; draw(); }); }); var out = readout(q);
    function range(a, b, d, wd) { var v = 28 * (1 + a / 100), th = rad(40 + b), k = 0.0055 * Math.max(0, 1 + d / 100), x = 0, y = 1.5, u = v * Math.cos(th), z = v * Math.sin(th), h = 0.04, i; for (i = 0; i < 400; i++) { var p = u - wd, sp = Math.sqrt(p * p + z * z), um = u - h / 2 * k * sp * p, zm = z - h / 2 * (9.81 + k * sp * z), pm = um - wd, sm = Math.sqrt(pm * pm + zm * zm), y1 = y + h * zm; if (y1 < 0) return x + h * um * y / (y - y1); x += h * um; y = y1; u -= h * k * sm * pm; z -= h * (9.81 + k * sm * zm); } return x; }
    function draw() {
      var r = warm(3), n = 2500, R = [], i, j, m = 0, v = 0, r0 = range(0, 0, 0, 0), V = []; for (i = 0; i < n; i++) { var x = range(s[0] * gauss(r), s[1] * gauss(r), s[2] * gauss(r), s[3] * gauss(r)); R.push(x); m += x / n; } R.forEach(function (x) { v += (x - m) * (x - m) / n; }); for (j = 0; j < 4; j++) { var a = 0, b = 0; for (i = 0; i < 400; i++) { var g = [0, 0, 0, 0]; g[j] = s[j] * gauss(r); var z = range(g[0], g[1], g[2], g[3]); a += z / 400; b += z * z / 400; } V.push(Math.sqrt(Math.max(0, b - a * a))); } var sd = Math.sqrt(v), tot = V.reduce(function (a, b) { return a + b * b; }, 0), c = C(), P = panes(q, 2, 270, [1.25, 0.75]), S = newSVG(w, q, P.H, 'Scatter of the range and how much each unknown contributes'), svg = S.svg, fs = S.fs, o = ext(P.P[0], { x0: 30, x1: 90, y0: 0, xl: 'range (m)', yl: 'how often' }), H = [], nb = 60, mx = 0; for (i = 0; i < nb; i++) H.push(0); R.forEach(function (x) { var k = Math.floor(x - 30); if (k >= 0 && k < nb) H[k]++; }); mx = Math.max.apply(null, H); o.y1 = mx * 1.1; var ax = axes(svg, c, fs, ext(o, { xt: niceTicks(30, 90, 6), yt: [] })); H.forEach(function (h, i) { if (h) box(svg, ax.X(30 + i) + 0.5, ax.Y(h), ax.X(31) - ax.X(30) - 1, o.B - ax.Y(h), BLUE, 0.6); }); vline(svg, ax, o, r0, RED); vleg(svg, [[RED, 'best single value']], o.L + 10, o.T + 6, fs, c.ink2);
      var b1 = P.P[1], bw = b1.R - b1.L - 20, bm = Math.max(1, Math.max.apply(null, V)); txt(svg, b1.L - 20, b1.T + 6, 'scatter by one unknown alone', { size: fs(10), fill: c.ink2, anchor: 'start' }); V.forEach(function (z, j) { var y = b1.T + 28 + j * 46; txt(svg, b1.L - 20, y, NM[j], { size: fs(11), fill: CL[j], anchor: 'start', weight: 600 }); box(svg, b1.L - 20, y + 6, Math.max(1, bw * z / bm), 13, CL[j], 0.75); txt(svg, b1.L - 14 + bw * z / bm, y + 16, num(z, 1) + ' m', { size: fs(10), fill: c.ink2, anchor: 'start' }); }); var k = V.indexOf(Math.max.apply(null, V));
      out.innerHTML = 'The best single value is ' + num(r0, 1) + ' m. Honest answer: <strong>' + num(m, 0) + ' ± ' + num(sd, 1) + ' m</strong>. ' + (tot > 0.01 ? 'The ' + NM[k] + ' causes <strong>' + Math.round(100 * V[k] * V[k] / tot) + '%</strong> of it' + (V[k] * V[k] / tot > 0.6 ? '. <strong>Measure that better first.</strong>' : ', so no single culprit stands out.') : 'Without any doubts the cloud shrinks to a point.') + NOTE + 'A ball is thrown at about 28 m/s and 40°. 2,500 flights, really calculated. Shares are taken from the squares of the scatters.</span>';
    }
    live(draw);
  }); };

  /* Figure: judge */
  FIG['fig-nu10-judge'] = function (figEl) { mk(figEl, function (q) {
    var ca = 0, on = [0, 0, 0], ans = -1, AN = ['Steps too coarse', 'Rounding', 'Wrong model', 'Chaos', 'All is well'], TS = ['Halve the steps', 'More digits', 'Compare with a measurement'], TC = [RED, PURPLE, GREEN], solved = {}, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Case 1', 'Case 2', 'Case 3', 'Case 4', 'Case 5'], function (i) { ca = i; on[0] = on[1] = on[2] = 0; ans = -1; draw(); }), bx = div('', ctr), _s = (bx.style.cssText = ROW_CSS), tb = TS.map(function (n, i) { var b = btn(n, bx); b.addEventListener('click', function () { on[i] = on[i] ? 0 : 1; draw(); }); return b; }), row = div('fig-controls', q), setA = buttons(row, AN, function (i) { ans = i; draw(); }), out = readout(q);
    function lin(f, n, T) { var P = [], i; for (i = 0; i <= n; i++) P.push([i / n * T, f(i / n * T)]); return P; }
    function noisy(f, T, s, n) { var r = warm(21), P = []; for (var i = 0; i <= n; i++) P.push([i / n * T, f(i / n * T) + s * gauss(r)]); return P; }
    function lor(h, d) { var s = [3.1 + d, 4, 21], P = [[0, s[0] / 20]], i, n = Math.round(16 / h); for (i = 1; i <= n; i++) { s = rk4(lz_, 0, s, h); if (i % Math.round(0.04 / h) === 0) P.push([i * h, s[0] / 20]); } return P; }
    function eul(h) { var x = 1, v = 0, P = [[0, 1]], i; for (i = 1; i * h <= 25.01; i++) { var a = x + h * v; v -= h * x; x = a; P.push([i * h, x]); } return P; }
    function dd(h, ex) { return lin(function (x) { return ex ? Math.sin(x) : -(Math.sin(x + h) - 2 * Math.sin(x) + Math.sin(x - h)) / h / h; }, 220, 9); }
    var cos = Math.cos, dmp = function (t) { return Math.exp(-0.09 * t) * cos(t); }, L0 = null, CS = [
      { s: 'A weight on a spring, without friction.', a: 0, w: 'Halving the steps changes a lot, and the swing grows less. That is Euler’s method from Part 2 with steps that are too long.', T: 25, f: function (k) { return k === 0 ? eul(0.08) : k === 1 ? eul(0.04) : k === 2 ? eul(0.08) : noisy(cos, 25, 0.03, 45); } },
      { s: 'A pendulum in air, calculated from its length and the force of gravity.', a: 2, w: 'Finer steps and more digits change nothing, so the calculation is sound. But the measured pendulum comes to rest: the friction was left out.', T: 25, f: function (k) { return k < 3 ? lin(cos, 300, 25) : noisy(dmp, 25, 0.02, 45); } },
      { s: 'The curvature of a line, from three neighbouring points.', a: 1, w: 'With a finer distance it gets worse, with more digits it becomes smooth. Differences of nearly equal numbers have eaten up the digits, as in Part 1.', T: 9, f: function (k) { return k === 0 ? dd(3e-8) : k === 1 ? dd(1.5e-8) : k === 2 ? dd(0, 1) : noisy(Math.sin, 9, 0.02, 40); } },
      { s: 'The rolling motion of a heated layer of air.', a: 3, w: 'At the beginning all agree. Then each tiny change leads to a different course, even one in the ninth digit. The details cannot be known, only the chances.', T: 16, f: function (k) { if (!L0) L0 = [lor(0.02, 0), lor(0.01, 0), lor(0.02, 1e-6), lor(0.01, 0.02).filter(function (p, i) { return i % 9 === 0; })]; return L0[k]; } },
      { s: 'A weight on a spring in oil.', a: 4, w: 'Nothing changes with finer steps or more digits, and the measurement fits. More one cannot ask for.', T: 25, f: function (k) { return k < 3 ? lin(dmp, 300, 25) : noisy(dmp, 25, 0.02, 45); } }];
    function draw() {
      set(ca); setA(ans); var K = CS[ca]; tb.forEach(function (b, i) { b.classList.toggle('active', !!on[i]); b.setAttribute('aria-pressed', on[i] ? 'true' : 'false'); }); var c = C(), S = newSVG(w, q, 280, 'A calculated curve and up to three tests'), svg = S.svg, fs = S.fs, ym = ca === 0 ? 3 : 1.5, o = wide({ L: 44, R: S.W - 14, T: 16, B: 236, x0: 0, x1: K.T, y0: -ym, y1: ym, xl: ca === 2 ? 'place' : 'time', yl: 'result' }, S.W, 820, 44), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, K.T, 5), yt: niceTicks(-Math.floor(ym), Math.floor(ym), 2) })), g = clipO(svg, o); poly(g, K.f(0), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 3.4, 'stroke-opacity': 0.55 }); [0, 1].forEach(function (i) { if (on[i]) poly(g, K.f(i + 1), ax.X, ax.Y, { stroke: TC[i], 'stroke-width': 1.5, 'stroke-dasharray': i ? '6 4' : 'none' }); }); if (on[2]) K.f(3).forEach(function (p) { dot(g, ax.X(p[0]), ax.Y(p[1]), 3.4, GREEN, c.surface); }); vleg(svg, [[BLUE, 'result']].concat(TS.map(function (n, i) { return [TC[i], ['half the step', 'more digits', 'measured'][i], i === 1 ? '6 4' : null]; }).filter(function (z, i) { return on[i]; })), o.L + 10, o.T + 6, fs, c.ink2);
      var used = on[0] + on[1] + on[2]; if (ans === K.a) solved[ca] = 1; var sc = Object.keys(solved).length; out.innerHTML = '<strong>Case ' + (ca + 1) + '.</strong> ' + K.s + ' ' + (ans < 0 ? (used ? 'Who is the culprit?' : 'Make some tests, then choose your verdict.') : ans === K.a ? '<strong>Right!</strong> ' + K.w : '<strong>Not quite.</strong> ' + (used < 3 ? 'Make the remaining tests.' : 'Look again at which test changes the curve.')) + (sc ? ' Solved: ' + sc + ' of 5.' : '') + NOTE + 'The measured points are made up. The calculations are real.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-nu10'] = function (figEl) { quiz(figEl, [
    ['What did the string of 1955 do?', 'Its energy returned to the first vibration', 'It snapped', 'It became silent', 'It vibrated ever faster', 'Everyone had expected an even distribution.'],
    ['What does verification mean?', 'Testing whether the equations are solved correctly', 'Comparing with nature', 'Asking the boss', 'Making the picture colourful', 'It is about mathematics only.'],
    ['What does validation mean?', 'Testing against measurements whether they are the right equations', 'Counting the steps', 'Buying a faster computer', 'Saving the file', 'Only nature can tell.'],
    ['How should the error of a second-order method behave when the steps are halved?', 'It becomes four times smaller', 'It stays the same', 'It doubles', 'It becomes exactly zero', 'If it does not, there is a mistake.'],
    ['What is an ensemble?', 'Many forecasts with slightly different beginnings', 'A very fine grid', 'A group of computers', 'A single exact forecast', 'The spread shows the certainty.'],
    ['40 of 50 members bring rain. What does one say?', 'The chance of rain is 80 per cent', 'It will rain', 'It will not rain', 'The program is broken', 'On such days it should rain in eight cases out of ten.'],
    ['Why throw dice for uncertain inputs?', 'To see how uncertain the result is', 'To save time', 'To get more decimals', 'To confuse others', 'The answer is then a cloud, not a number.'],
    ['Finer steps and more digits change nothing, but the measurement does not fit. Who is to blame?', 'The model', 'Rounding', 'The steps', 'Chance', 'Something is missing in it.'],
    ['Finer steps make the result worse. Who is the likely culprit?', 'Rounding', 'The model', 'Chaos', 'The measurement', 'Differences of nearly equal numbers eat up the digits.'],
    ['Can one prove that a model of nature is true?', 'No, one can only fail to refute it', 'Yes, with a large computer', 'Yes, with many decimals', 'Yes, by a vote', 'This holds for all of science.']
  ]); };
})();
