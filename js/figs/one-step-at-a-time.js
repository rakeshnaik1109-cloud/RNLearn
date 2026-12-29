/* ==========================================================================
   RNLearn — Solving Physics on a Computer | One Step at a Time, Part 2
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
  var SER_PART = 2;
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
  var ERAS = [{ name: 'By hand', color: '#7c3aed' }, { name: 'Better recipes', color: '#0d9488' }, { name: 'Machines', color: '#2563eb' }];
  var EVENTS = [
    { year: '1758', icon: '☄️', era: 0, sec: 1, title: 'The comet is expected', text: 'Clairaut, Lalande and Lepaute work out the return of Halley’s comet in small steps.' },
    { year: '1768', icon: '👣', era: 0, sec: 3, title: 'Euler’s recipe', text: 'Leonhard Euler describes the simplest way to follow a differential equation.' },
    { year: '1895', icon: '👀', era: 1, sec: 4, title: 'A look ahead', text: 'Carl Runge uses the arrow from the middle of the step.' },
    { year: '1901', icon: '4️⃣', era: 1, sec: 4, title: 'Four looks', text: 'Wilhelm Kutta publishes the recipe that is still the best known.' },
    { year: '1945', icon: '🖥️', era: 2, sec: 6, title: 'ENIAC', text: 'The computer in Philadelphia, meant for firing tables, starts work.' },
    { year: '1969', icon: '🌙', era: 2, sec: 5, title: 'An error for free', text: 'Erwin Fehlberg at NASA publishes pairs of methods that check each other.' },
    { year: '1980', icon: '📦', era: 1, sec: 5, title: 'The standard', text: 'John Dormand and Peter Prince find the pair that most programs use today.' }
  ];
  FIG['fig-nu2-timeline'] = function (figEl) {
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
  /* Figure: arrows */
  FIG['fig-nu2-arrows'] = function (figEl) { mk(figEl, function (q) {
    var n = 10, y0 = 1, m = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Euler', 'Look at the middle first'], function (i) { m = i; draw(); }); sld(ctr, 'nu2-n', 'Number of steps', 3, 80, 1, n, '', function (v) { n = v; draw(); }); sld(ctr, 'nu2-y', 'Start', 0.3, 1.6, 0.05, y0, '', function (v) { y0 = v; draw(); }); var out = readout(q), f = function (t, y) { return y * Math.cos(t); }, T = 9;
    function draw() {
      set(m); var h = T / n, P = [[0, y0]], t = 0, y = y0, i, j; for (i = 0; i < n; i++) { var k = f(t, y); if (m) k = f(t + h / 2, y + h / 2 * k); y += h * k; t += h; P.push([t, y]); } var ex = function (t) { return y0 * Math.exp(Math.sin(t)); }, c = C(), S = newSVG(w, q, 320, 'Direction field with the true path and the calculated one'), svg = S.svg, fs = S.fs, o = wide({ L: 44, R: S.W - 14, T: 16, B: 272, x0: 0, x1: T, y0: 0, y1: Math.max(4.2, 1.1 * Math.max.apply(null, P.map(function (p) { return Math.min(8, p[1]); }))), xl: 'time', yl: 'y' }, S.W, 800, 44), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, T, 5), yt: niceTicks(0, o.y1, 4) })), g = clipO(svg, o), nx = S.W < 520 ? 14 : 24, ny = 11, sx = (o.R - o.L) / T, sy = (o.B - o.T) / o.y1;
      for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) { var tx = (i + 0.5) / nx * T, yy = (j + 0.5) / ny * o.y1, a = Math.atan2(-f(tx, yy) * sy, sx), X = ax.X(tx), Y = ax.Y(yy); arrow(g, X - 7 * Math.cos(a), Y - 7 * Math.sin(a), X + 7 * Math.cos(a), Y + 7 * Math.sin(a), c.faint, 1.2, 4); }
      fplot(g, ax, o, ex, { stroke: GREEN, 'stroke-width': 3 }, 300); poly(g, P, ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.8 }); P.forEach(function (p) { dot(g, ax.X(p[0]), ax.Y(p[1]), n > 40 ? 2 : 3.5, RED); }); vleg(svg, [[GREEN, 'true path'], [RED, 'calculated']], o.R - 100, o.T + 8, fs, c.ink2); var e = y - ex(T);
      out.innerHTML = n + ' steps of ' + p2(h) + '. At the end the walk is at ' + num(y, 3) + ', the true path at ' + num(ex(T), 3) + '. <strong>Error: ' + p2(100 * Math.abs(e) / ex(T)) + '%.</strong> ' + (m ? 'Each step takes two looks, but it is worth it.' : n < 8 ? 'With such large steps the walk hardly has anything to do with the path.' : 'Double the number of steps and compare.') + NOTE + 'The arrows show the rule y′ = y · cos t. Its true solution is known here, so that one can compare.</span>';
    }
    live(draw);
  }); };

  /* Figure: race */
  FIG['fig-nu2-race'] = function (figEl) { mk(figEl, function (q) {
    var k = 2, on = [1, 1, 1], sh = 0, NM = ['Euler (1 look)', 'Middle (2 looks)', 'Four looks'], CL = [RED, BLUE, GREEN], w = div('', q), ctr = div('fig-controls', q); toggles(ctr, NM, on, function () { draw(); }); var set = buttons(ctr, ['Long numbers', 'Short numbers'], function (i) { sh = i; D = null; draw(); }); sld(ctr, 'nu2-k', 'Looks in all', 1, 5.2, 0.05, k, '', function (v) { k = v; draw(); }); var out = readout(q), D = null, T = 9, ex = Math.exp(Math.sin(T));
    function err(m, looks) { var st = [1, 2, 4][m], n = Math.max(1, Math.round(looks / st)), h = T / n, y = 1, i, R = sh ? Math.fround : function (v) { return v; }; for (i = 0; i < n; i++) { var t = i * h, a = y * Math.cos(t); if (m === 0) y = R(y + R(h * a)); else if (m === 1) { y = R(y + R(h * (y + h / 2 * a) * Math.cos(t + h / 2))); } else { var cm = Math.cos(t + h / 2), b = (y + h / 2 * a) * cm, c = (y + h / 2 * b) * cm, d = (y + h * c) * Math.cos(t + h); y = R(y + R(h / 6 * (a + 2 * b + 2 * c + d))); } } return Math.max(1e-15, Math.abs(y - ex) / ex); }
    function draw() {
      set(sh); if (!D) D = [0, 1, 2].map(function (m) { var P = [], x; for (x = 1; x <= 5.21; x += 0.1) P.push([x, lg(err(m, Math.pow(10, x)))]); return P; }); var N = Math.pow(10, k), E = [0, 1, 2].map(function (m) { return err(m, N); }), c = C(), S = newSVG(w, q, 300, 'Error of three methods against the work'), svg = S.svg, fs = S.fs, o = wide({ L: 60, R: S.W - 14, T: 18, B: 252, x0: 1, x1: 5.2, y0: -15, y1: 1, xl: 'looks in all (work)', yl: 'error at the end' }, S.W, 760, 60), ax = axes(svg, c, fs, ext(o, { xt: logT(1, 5, 1), yt: logT(-15, 0, 3) })), g = clipO(svg, o); setVal(ctr, 'nu2-k', big(Math.round(N))); vline(svg, ax, o, k, c.muted); CL.forEach(function (cl, m) { if (!on[m]) return; poly(g, D[m], ax.X, ax.Y, { stroke: cl, 'stroke-width': 2.4 }); dot(g, ax.X(k), ax.Y(lg(E[m])), 5.5, cl, c.surface); }); vleg(svg, NM.map(function (n, i) { return [CL[i], n]; }), o.L + 12, o.B - 46, fs, c.ink2); var dg = function (e) { return e > 0.3 ? 'none' : String(Math.max(1, Math.round(-lg(e)))); };
      out.innerHTML = 'With ' + big(Math.round(N)) + ' looks, correct digits: Euler <strong>' + dg(E[0]) + '</strong>, middle <strong>' + dg(E[1]) + '</strong>, four looks <strong>' + dg(E[2]) + '</strong>. ' + (k < 1.4 ? 'With so few looks no method is good.' : E[2] < (sh ? 1e-6 : 1e-13) ? 'The best curve has hit the <strong>floor</strong>: now rounding decides, as in Part 1.' : 'The steeper the line, the higher the order.') + NOTE + 'Really calculated for the rule y′ = y · cos t up to time 9. Both scales go in powers of ten.</span>';
    }
    live(draw);
  }); };

  /* Figure: comet */
  FIG['fig-nu2-comet'] = function (figEl) { mk(figEl, function (q) {
    var e = 0.93, N = 120, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'nu2-e', 'How stretched the orbit is', 0, 0.97, 0.01, e, '', function (v) { e = v; draw(); }); sld(ctr, 'nu2-s', 'Number of steps', 30, 600, 10, N, '', function (v) { N = v; draw(); }); var out = readout(q), f = function (t, y) { var r = Math.pow(y[0] * y[0] + y[1] * y[1], -1.5); return [y[2], y[3], -y[0] * r, -y[1] * r]; }, TT = 2 * Math.PI;
    function start() { return [-(1 + e), 0, 0, -Math.sqrt((1 - e) / (1 + e))]; }
    function fixed() { var y = start(), P = [y], h = TT / N, i; for (i = 0; i < N; i++) { y = rk4(f, 0, y, h); if (!(Math.abs(y[0]) < 50)) break; P.push(y); } return P; }
    // step doubling: one step against two half steps
    function adapt(tol) { var y = start(), P = [y], t = 0, h = 0.1, c = 0; while (t < TT - 1e-9 && c < 4000) { h = Math.min(h, TT - t); var a = rk4(f, 0, y, h), b = rk4(f, 0, rk4(f, 0, y, h / 2), h / 2), er = Math.hypot(a[0] - b[0], a[1] - b[1]) / 15 + 1e-16; c += 1; if (er <= tol) { t += h; y = b; P.push(y); } h *= Math.max(0.2, Math.min(3, 0.9 * Math.pow(tol / er, 0.2))); } P.tries = c; return P; }
    function match() { var lo = -12, hi = -0.5, i, P, best = null; for (i = 0; i < 16; i++) { var m = (lo + hi) / 2; P = adapt(Math.pow(10, m)); if (P.tries * 2.75 > N) lo = m; else { hi = m; best = P; } } return best || P; }
    function draw() {
      var A = fixed(), B = match(), c = C(), S = newSVG(w, q, S0() < 560 ? 420 : 270, 'Orbits of a comet with equal and with adapted steps'), svg = S.svg, fs = S.fs, st = S.W < 560, b = Math.sqrt(1 - e * e), pw = st ? S.W - 24 : S.W / 2 - 24, ph = 180, sc = Math.min(pw / 2.5, ph / (2 * b + 0.3)), dist = function (P) { var z = P[P.length - 1], s = start(); return Math.hypot(z[0] - s[0], z[1] - s[1]); };
      [[A, RED, 'equal steps'], [B, BLUE, 'steps that fit']].forEach(function (z, i) { var ox = st ? 12 : 12 + i * S.W / 2, oy = st ? i * 210 : 0, cx = ox + pw / 2 + e * sc, cy = oy + 34 + ph / 2 + 6, X = function (x) { return cx + x * sc; }, Y = function (y) { return cy - y * sc; }, g = clipG(svg, ox, oy + 24, pw, ph + 16), p = [], j; txt(svg, ox + 4, oy + 16, z[2], { size: fs(12), fill: z[1], anchor: 'start', weight: 700 }); for (j = 0; j <= 200; j++) { var u = j / 200 * TT; p.push([X(Math.cos(u) - e), Y(b * Math.sin(u))]); } shape(g, p, { fill: 'none', stroke: c.faint, 'stroke-width': 5 }); poly(g, z[0], X, Y, { stroke: z[1], 'stroke-width': 1.3 }); z[0].forEach(function (v) { dot(g, X(v[0]), Y(v[1]), 2.2, z[1]); }); dot(g, X(0), Y(0), 6, '#f59e0b', c.surface); var s = start(), l = z[0][z[0].length - 1]; dot(g, X(s[0]), Y(s[1]), 5, GREEN, c.surface); dot(g, X(l[0]), Y(l[1]), 5, z[1], c.ink); });
      var da = dist(A), db = dist(B), wd = function (d) { return d < 0.0005 ? 'less than 0.05%' : d > 1 ? 'more than 100%' : p2(100 * d) + '%'; }; out.innerHTML = 'After one orbit both should be back at the green point. With equal steps the comet misses it by <strong>' + wd(da) + '</strong> of its mean distance from the Sun, with fitted steps by <strong>' + wd(db) + '</strong>. ' + (e < 0.3 ? 'On a nearly round orbit it makes little difference.' : da > 0.3 ? 'The equal steps <strong>fail at the Sun</strong>, where the comet is fastest.' : 'Look at how the blue points crowd together near the Sun.') + NOTE + 'Both use the method with four looks and about the same number of looks in all. The blue one draws fewer points, because it spends part of its looks on checking itself. Halley’s comet has a value of 0.97.</span>';
    }
    function S0() { return w.clientWidth || q.clientWidth || 700; }
    live(draw);
  }); };

  /* Figure: cannon */
  FIG['fig-nu2-cannon'] = function (figEl) { mk(figEl, function (q) {
    var a = 30, air = 1, X0 = 7.5, H = [], w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['No air', 'With air'], function (i) { air = i; H = []; draw(); }); sld(ctr, 'nu2-a', 'Angle', 5, 80, 0.1, a, '°', function (v) { a = v; draw(); }); sld(ctr, 'nu2-d', 'Distance of the target', 3, 9, 0.1, X0, 'km', function (v) { X0 = v; H = []; draw(); }); var row = div('', ctr); row.style.cssText = ROW_CSS; var b1 = btn('Fire', row), b2 = btn('Let the computer aim', row), out = readout(q), msg = '';
    // shell with muzzle speed 450 m/s; drag k v² with k per metre
    function path(a) { var y = [0, 0, 450 * Math.cos(rad(a)), 450 * Math.sin(rad(a))], k = air ? 5.5e-5 : 0, f = function (t, y) { var v = Math.hypot(y[2], y[3]); return [y[2], y[3], -k * v * y[2], -9.81 - k * v * y[3]]; }, P = [y], h = 0.25, i; for (i = 0; i < 800; i++) { var z = rk4(f, 0, y, h); P.push(z); if (z[1] < 0) { var s = y[1] / (y[1] - z[1]); P[P.length - 1] = [y[0] + s * (z[0] - y[0]), 0, 0, 0]; P.time = (i + s) * h; break; } y = z; } return P; }
    function rng_(a) { var P = path(a); return P[P.length - 1][0] / 1000; }
    b1.addEventListener('click', function () { H.push(a); if (H.length > 12) H.shift(); draw(); });
    b2.addEventListener('click', function () { H = []; var lo = 5, hi = air ? 41 : 45, i; if (rng_(hi) < X0) { msg = 'The target is <strong>out of reach</strong>. '; H = [hi]; a = hi; } else for (i = 0; i < 12; i++) { var m = (lo + hi) / 2, r = rng_(m); H.push(m); a = m; if (Math.abs(r - X0) < 0.01) break; if (r < X0) lo = m; else hi = m; } setR(ctr, 'nu2-a', a); draw(); });
    function draw() {
      set(air); setVal(ctr, 'nu2-a', fmt(a, 1) + '°'); var P = path(a), r = P[P.length - 1][0] / 1000, top = Math.max.apply(null, P.map(function (p) { return p[1]; })) / 1000, xm = air ? 13 : 22, c = C(), S = newSVG(w, q, 280, 'Paths of shells and a target'), svg = S.svg, fs = S.fs, o = wide({ L: 46, R: S.W - 14, T: 14, B: 232, x0: 0, x1: xm, y0: 0, y1: Math.max(xm * 0.3, 1.1 * top), xl: 'distance (km)', yl: 'height (km)' }, S.W, 820, 46), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, xm, 5), yt: niceTicks(0, o.y1, 4) })), g = clipO(svg, o); H.forEach(function (h) { poly(g, path(h).map(function (p) { return [p[0] / 1000, p[1] / 1000]; }), ax.X, ax.Y, { stroke: c.faint, 'stroke-width': 1.6 }); }); poly(g, P.map(function (p) { return [p[0] / 1000, p[1] / 1000]; }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.6 }); box(svg, ax.X(X0) - 7, o.B - 10, 14, 10, RED); var d = (r - X0) * 1000, hit = Math.abs(d) < 25; dot(svg, ax.X(Math.min(xm, r)), o.B, 5, hit ? GREEN : BLUE, c.surface);
      out.innerHTML = msg + 'At ' + fmt(a, 1) + '° the shell flies <strong>' + num(r, 2) + ' km</strong> far and ' + num(top, 1) + ' km high, for ' + Math.round(P.time) + ' seconds. ' + (hit ? '<strong>Hit!</strong>' : 'It lands ' + p2(Math.abs(d)) + ' m ' + (d < 0 ? 'short of the target.' : 'behind the target.')) + (H.length ? ' Tries so far: ' + H.length + '.' : '') + (air ? '' : ' Without air there would be a simple formula, and the shell would fly much farther.') + NOTE + 'Invented shell with a starting speed of 450 m/s and drag that grows with the square of the speed. A hit counts within 25 m.</span>'; msg = '';
    }
    live(draw);
  }); };

  FIG['fig-quiz-nu2'] = function (figEl) { quiz(figEl, [
    ['What does a differential equation tell?', 'How something changes at each moment', 'Where it will be in a year', 'How heavy it is', 'Nothing about physics', 'The path has to be found step by step.'],
    ['How does Euler’s method work?', 'Go straight along the arrow under your feet, then look again', 'Guess the end', 'Go backwards', 'Take the mean of all arrows', 'The simplest recipe there is.'],
    ['What happens to Euler’s error if the step is halved?', 'It is about halved', 'It stays the same', 'It becomes a sixteenth', 'It doubles', 'It is a method of order one.'],
    ['What did Runge do differently?', 'Try the step first and use the arrow from the middle', 'Take larger steps', 'Leave out every second step', 'Throw dice', 'So the error falls with the square.'],
    ['A method has order four. What does half the step give?', 'A sixteenth of the error', 'Half the error', 'A quarter of the error', 'The same error', '2⁴ = 16.'],
    ['How does a program know its error?', 'It calculates each step in two ways and compares', 'It asks the user', 'It looks it up', 'It never knows', 'The difference shows how far to trust it.'],
    ['Where does a comet need the shortest steps?', 'Close to the Sun', 'Far from the Sun', 'Everywhere the same', 'Before it starts', 'There it is fastest and the path bends most.'],
    ['What was ENIAC built for?', 'Firing tables', 'Weather', 'Games', 'Banking', 'The army paid for it.'],
    ['What is the shooting method?', 'Trying starts until the end is right', 'A way to destroy errors', 'A step of zero length', 'A kind of cannon', 'Also used for cables and electrons.'],
    ['Who worked with Clairaut on Halley’s comet?', 'Nicole-Reine Lepaute and Jérôme Lalande', 'Runge and Kutta', 'Euler and Newton', 'Nobody', 'For months, step by step.']
  ]); };
})();
