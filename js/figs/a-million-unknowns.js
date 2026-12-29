/* ==========================================================================
   RNLearn — Solving Physics on a Computer | A Million Unknowns, Part 6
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
  var SER_PART = 6;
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
  var ERAS = [{ name: 'By hand', color: '#7c3aed' }, { name: 'First computers', color: '#2563eb' }, { name: 'Many levels', color: '#0d9488' }];
  var EVENTS = [
    { year: '1823', icon: '😴', era: 0, sec: 1, title: 'Half asleep', text: 'Gauss recommends to Christian Ludwig Gerling to guess and improve.' },
    { year: '1845', icon: '🪐', era: 0, sec: 3, title: 'All at once', text: 'Carl Jacobi publishes the version in which all unknowns are improved at the same time.' },
    { year: '1950', icon: '📢', era: 1, sec: 3, title: 'Exaggerate', text: 'David Young shows in a doctoral thesis how much one should overdo each correction.' },
    { year: '1952', icon: '🥾', era: 1, sec: 4, title: 'Never spoil anything', text: 'Magnus Hestenes and Eduard Stiefel publish the method of conjugate gradients.' },
    { year: '1961', icon: '🪜', era: 2, sec: 6, title: 'A staircase in Moscow', text: 'Radii Fedorenko describes several grids that help each other.' },
    { year: '1977', icon: '🚀', era: 2, sec: 6, title: 'Many levels', text: 'Achi Brandt shows that the staircase solves large problems with the least possible work.' }
  ];
  FIG['fig-nu6-timeline'] = function (figEl) {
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
  /* Figure: plate */
  FIG['fig-nu6-plate'] = function (figEl) { mk(figEl, function (q) {
    var N = 42, m = 0, k = 1.3, NM = ['All at once', 'One after the other', 'Exaggerated', 'Conjugate gradients'], CL = [RED, AMBER, BLUE, GREEN], K = 1000, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, NM, function (i) { m = i; draw(); }); sld(ctr, 'nu6-k', 'Rounds', 0, 3, 0.03, k, '', function (v) { k = v; draw(); }); var out = readout(q), fx = new Uint8Array(N * N), g0 = new Float64Array(N * N), i, j;
    for (i = 0; i < N; i++) { fx[i] = fx[(N - 1) * N + i] = fx[i * N] = fx[i * N + N - 1] = 1; } for (i = 9; i < 16; i++) for (j = 8; j < 13; j++) { fx[j * N + i] = 1; g0[j * N + i] = 1; } for (i = 26; i < 29; i++) for (j = 18; j < 34; j++) { fx[j * N + i] = 1; g0[j * N + i] = 0.7; }
    function run(m, n, keep) { var u = g0.slice(), H = [], s, i, mean = function (u, i) { return (u[i - 1] + u[i + 1] + u[i - N] + u[i + N]) / 4; }; if (m < 3) { var om = m === 2 ? 1.83 : 1; for (s = 0; s <= n; s++) { if (keep) H.push(u.slice()); if (m === 0) { var v = u.slice(); for (i = 0; i < N * N; i++) if (!fx[i]) v[i] = mean(u, i); u = v; } else for (i = 0; i < N * N; i++) if (!fx[i]) u[i] += om * (mean(u, i) - u[i]); } } else { var A = function (x) { var y = new Float64Array(N * N), i; for (i = 0; i < N * N; i++) if (!fx[i]) y[i] = x[i] - mean(x, i); return y; }, dt = function (a, b) { var s = 0, i; for (i = 0; i < a.length; i++) s += a[i] * b[i]; return s; }, r = A(u).map(function (z) { return -z; }), p = r.slice(), rr = dt(r, r); for (s = 0; s <= n; s++) { if (keep) H.push(u.slice()); if (rr < 1e-28) continue; var Ap = A(p), a = rr / dt(p, Ap); for (i = 0; i < u.length; i++) { u[i] += a * p[i]; r[i] -= a * Ap[i]; } var n2 = dt(r, r), b = n2 / rr; rr = n2; for (i = 0; i < u.length; i++) p[i] = r[i] + b * p[i]; } } return keep ? H : u; }
    var D = null;
    function prep() { var T = run(2, 700); D = [0, 1, 2, 3].map(function (m) { var u = run(m, K, true); return { E: u.map(function (v) { var s = 0, i; for (i = 0; i < v.length; i++) s = Math.max(s, Math.abs(v[i] - T[i])); return Math.max(1e-7, s); }), U: u.filter(function (v, i) { return i < 130 || i % 10 === 0; }) }; }); }
    function draw() {
      if (!D) prep(); set(m); var n = Math.round(Math.pow(10, k)) - 1; if (n >= 130) n = Math.round(n / 10) * 10; n = Math.min(K, n); var u = D[m].U[n < 130 ? n : 130 + (n - 130) / 10], e = D[m].E[n], c = C(), P = panes(q, 2, 280, [0.85, 1.15]), S = newSVG(w, q, P.H, 'A warm plate and the error of four methods'), svg = S.svg, fs = S.fs, a = P.P[0], b = P.P[1], sz = Math.min(a.R - a.L + 34, 240), x0 = (a.L + a.R) / 2 - sz / 2 - 12; setVal(ctr, 'nu6-k', String(n)); raster(svg, x0, a.T, sz, sz, N, N, function (i, j) { return fire(u[j * N + i]); }, true); var o = ext(b, { x0: 0, x1: 3, y0: -6, y1: 0.2, xl: 'rounds', yl: 'largest error' }), ax = axes(svg, c, fs, ext(o, { xt: logT(0, 3, 1), yt: logT(-6, 0, 2) })), g = clipO(svg, o); D.forEach(function (d, i) { poly(g, d.E.map(function (v, s) { return [lg(s + 1), lg(v)]; }), ax.X, ax.Y, { stroke: CL[i], 'stroke-width': i === m ? 3 : 1.4, 'stroke-opacity': i === m ? 1 : 0.6 }); }); dot(svg, ax.X(lg(n + 1)), ax.Y(lg(Math.max(1e-6, e))), 6, CL[m], c.surface); vleg(svg, NM.map(function (n, i) { return [CL[i], n.toLowerCase()]; }), o.L + 10, o.B - 58, fs, c.ink2);
      var need = D.map(function (d) { var s = 0; while (s < d.E.length && d.E[s] > 0.001) s++; return s >= d.E.length ? 'more than 1,000' : String(s); }); out.innerHTML = 'After <strong>' + n + '</strong> rounds the largest error is <strong>' + (e < 1e-6 ? 'less than a millionth' : p2(100 * e) + '%') + '</strong> of the hottest place. For one part in a thousand they need: ' + NM.map(function (x, i) { return x.toLowerCase() + ' ' + need[i]; }).join(', ') + '.' + NOTE + 'Plate of ' + N + ' × ' + N + ' squares. The two bright shapes are heated, the edges are cold. The horizontal scale counts from 1, in powers of ten.</span>';
    }
    live(draw);
  }); };

  /* Figure: valley */
  FIG['fig-nu6-valley'] = function (figEl) { mk(figEl, function (q) {
    var K = 12, th = 25, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'nu6-c', 'How narrow the valley is', 1, 40, 1, K, '', function (v) { K = v; draw(); }); sld(ctr, 'nu6-a', 'Start', 0, 90, 1, th, '°', function (v) { th = v; draw(); }); var out = readout(q);
    function draw() {
      var l = 1, L = K, z = [2.6 * Math.cos(rad(th)), 2.6 * Math.sin(rad(th)) / Math.sqrt(K)], A = [z], x = z.slice(), i, E = function (x) { return (l * x[0] * x[0] + L * x[1] * x[1]) / 2; }, e0 = E(z), n = 0; while (E(x) > 1e-4 * e0 && n < 500) { var g = [l * x[0], L * x[1]], gg = g[0] * g[0] + g[1] * g[1], a = gg / (l * g[0] * g[0] + L * g[1] * g[1]); x = [x[0] - a * g[0], x[1] - a * g[1]]; A.push(x); n++; } var B = [z], y = z.slice(), r = [-l * y[0], -L * y[1]], p = r.slice(), rr = r[0] * r[0] + r[1] * r[1]; for (i = 0; i < 2; i++) { if (rr < 1e-20) break; var Ap = [l * p[0], L * p[1]], al = rr / (p[0] * Ap[0] + p[1] * Ap[1]); y = [y[0] + al * p[0], y[1] + al * p[1]]; B.push(y); r = [r[0] - al * Ap[0], r[1] - al * Ap[1]]; var r2 = r[0] * r[0] + r[1] * r[1]; p = [r[0] + r2 / rr * p[0], r[1] + r2 / rr * p[1]]; rr = r2; }
      var c = C(), S = newSVG(w, q, 300, 'Two ways down into a valley'), svg = S.svg, W = S.W, sc = Math.min(W / 6.4, 130), ro = rad(18), X = function (v, u) { return W / 2 + sc * (v * Math.cos(ro) - u * Math.sin(ro)); }, Y = function (v, u) { return 150 - sc * (v * Math.sin(ro) + u * Math.cos(ro)); }, cl = clipG(svg, 0, 0, W, 300); [3, 2.6, 2.1, 1.6, 1.1, 0.6, 0.25].forEach(function (s, k) { var Q = [], t; for (t = 0; t < 90; t++) { var a = t / 90 * 2 * Math.PI; Q.push([X(s * Math.cos(a), s * Math.sin(a) / Math.sqrt(K)), Y(s * Math.cos(a), s * Math.sin(a) / Math.sqrt(K))]); } shape(cl, Q, { fill: TEAL, 'fill-opacity': 0.1, stroke: TEAL, 'stroke-opacity': 0.5 }); }); var pl = function (P, col, wd) { P.slice(1).forEach(function (b, i) { if (i < 80) line(cl, X(P[i][0], P[i][1]), Y(P[i][0], P[i][1]), X(b[0], b[1]), Y(b[0], b[1]), col, wd); }); P.forEach(function (b, i) { if (i < 80) dot(cl, X(b[0], b[1]), Y(b[0], b[1]), 3, col); }); }; pl(A, RED, 1.8); pl(B, GREEN, 2.6); dot(cl, X(z[0], z[1]), Y(z[0], z[1]), 6, c.ink, c.surface); dot(cl, X(0, 0), Y(0, 0), 5, '#f59e0b', c.surface); vleg(svg, [[RED, 'steepest way'], [GREEN, 'conjugate']], 12, 16, S.fs, c.ink2);
      out.innerHTML = 'Always the steepest way: <strong>' + n + ' step' + (n === 1 ? '' : 's') + '</strong> until only a ten-thousandth of the height is left. Conjugate directions: <strong>' + (B.length - 1) + '</strong>, and it is exactly at the bottom. ' + (K === 1 ? 'In a round bowl the steepest way leads straight to the goal.' : th < 3 || th > 87 ? 'From here even the steepest way is lucky, since it starts exactly on an axis.' : n > 25 ? 'The red walker <strong>zigzags</strong> between the walls.' : '') + NOTE + 'View from above, lines of equal height. The number says how many times steeper the walls are than the valley floor. Up to 80 red steps are drawn.</span>';
    }
    live(draw);
  }); };

  /* Figure: wave */
  FIG['fig-nu6-wave'] = function (figEl) { mk(figEl, function (q) {
    var k = 3, n = 5, cs = 0, G = [64, 32, 16, 8], w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Fine grid', 'Every 2nd point', 'Every 4th', 'Every 8th'], function (i) { cs = i; draw(); }); sld(ctr, 'nu6-w', 'Humps in the error', 1, 40, 1, k, '', function (v) { k = v; draw(); }); sld(ctr, 'nu6-n', 'Rounds of polishing', 0, 30, 1, n, '', function (v) { n = v; draw(); }); var out = readout(q);
    function draw() {
      set(cs); var N = G[cs], ok = k < N, u = [], i, s, fac = Math.abs(1 - 2 / 3 * (1 - Math.cos(k * Math.PI / N))); for (i = 0; i <= N; i++) u.push(Math.sin(k * Math.PI * i / N)); for (s = 0; s < n; s++) { var v = u.slice(); for (i = 1; i < N; i++) v[i] = u[i] / 3 + (u[i - 1] + u[i + 1]) / 3; u = v; } var left = Math.pow(fac, n), c = C(), S = newSVG(w, q, 270, 'An error before and after polishing'), svg = S.svg, fs = S.fs, o = wide({ L: 44, R: S.W - 14, T: 16, B: 224, x0: 0, x1: 1, y0: -1.2, y1: 1.8, xl: 'place', yl: 'error' }, S.W, 820, 44), ax = axes(svg, c, fs, ext(o, { xt: [], yt: niceTicks(-1, 1, 2) })); fplot(svg, ax, o, function (x) { return Math.sin(k * Math.PI * x); }, { stroke: c.muted, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, 600); if (ok) { poly(svg, u.map(function (v, i) { return [i / N, v]; }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.2 }); u.forEach(function (v, i) { dot(svg, ax.X(i / N), ax.Y(v), 3, BLUE); }); } vleg(svg, [[c.muted, 'before', '5 4'], [BLUE, 'after polishing']], o.R - 124, o.T + 4, fs, c.ink2);
      out.innerHTML = ok ? 'Each round leaves <strong>' + p2(100 * fac) + '%</strong> of this error. After ' + n + ' rounds, ' + (left < 1e-4 ? 'less than 0.01' : p2(100 * left)) + '% is left. ' + (fac > 0.95 ? '<strong>A stubborn wave.</strong> From close up it looks flat. Try a coarser grid.' : fac < 0.6 ? 'This error is <strong>quickly polished away</strong>.' : 'It goes, but it takes some patience.') : 'This wave has more humps than this grid has points. It <strong>cannot be seen</strong> here and has to be polished on a finer grid.'; out.innerHTML += NOTE + 'Polishing: each value becomes the mean of itself and its two neighbours. ' + (N - 1) + ' points between the ends.</span>';
    }
    live(draw);
  }); };

  /* Figure: race */
  FIG['fig-nu6-race'] = function (figEl) { mk(figEl, function (q) {
    var L = 5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'nu6-l', 'Grid', 3, 7, 1, L, '', function (v) { L = v; draw(); }); var out = readout(q), NM = ['Means', 'Conjugate gradients', 'Staircase'], CL = [RED, BLUE, GREEN], MEM = {};
    function solve(L) {
      if (MEM[L]) return MEM[L]; var n = Math.pow(2, L), M = n + 1, f = new Float64Array(M * M), r = warm(5), i, j, cap = 500; for (j = 1; j < n; j++) for (i = 1; i < n; i++) f[j * M + i] = (gauss(r) * 0.3 + (i > n / 4 && i < n / 2 && j > n / 3 && j < n / 2 ? 1 : 0)) / n / n;
      function res(u, f, n) { var M = n + 1, z = new Float64Array(M * M), i, j; for (j = 1; j < n; j++) for (i = 1; i < n; i++) { var p = j * M + i; z[p] = f[p] - (4 * u[p] - u[p - 1] - u[p + 1] - u[p - M] - u[p + M]); } return z; }
      function nrm(a) { var s = 0, i; for (i = 0; i < a.length; i++) s += a[i] * a[i]; return Math.sqrt(s); }
      function gs(u, f, n) { var M = n + 1, i, j, c; for (c = 0; c < 2; c++) for (j = 1; j < n; j++) for (i = 1 + (j + c) % 2; i < n; i += 2) { var p = j * M + i; u[p] = (f[p] + u[p - 1] + u[p + 1] + u[p - M] + u[p + M]) / 4; } }
      function V(u, f, n) { if (n === 2) { u[4] = f[4] / 4; return; } gs(u, f, n); gs(u, f, n); var d = res(u, f, n), m = n / 2, M = n + 1, m1 = m + 1, F = new Float64Array(m1 * m1), e = new Float64Array(m1 * m1), i, j; for (j = 1; j < m; j++) for (i = 1; i < m; i++) { var p = 2 * j * M + 2 * i; F[j * m1 + i] = (4 * d[p] + 2 * (d[p - 1] + d[p + 1] + d[p - M] + d[p + M]) + d[p - M - 1] + d[p - M + 1] + d[p + M - 1] + d[p + M + 1]) / 4; } V(e, F, m); for (j = 1; j < n; j++) for (i = 1; i < n; i++) { var a = i >> 1, b = j >> 1, k = b * m1 + a; u[j * M + i] += i % 2 ? (j % 2 ? (e[k] + e[k + 1] + e[k + m1] + e[k + m1 + 1]) / 4 : (e[k] + e[k + 1]) / 2) : j % 2 ? (e[k] + e[k + m1]) / 2 : e[k]; } gs(u, f, n); }
      var f0 = nrm(f), A = [[0, 1]], B = [[0, 1]], Z = [[0, 1]], u = new Float64Array(M * M); for (i = 1; i <= cap; i++) { gs(u, f, n); if (i % 5 === 0) A.push([i, nrm(res(u, f, n)) / f0]); if (A[A.length - 1][1] < 1e-9) break; }
      u = new Float64Array(M * M); var rr = f.slice(), p = rr.slice(), s = f0 * f0; for (i = 1; i <= cap / 1.5 && s > 1e-20 * f0 * f0; i++) { var Ap = res(p, new Float64Array(M * M), n), pq = 0, k; for (k = 0; k < p.length; k++) pq -= p[k] * Ap[k]; var al = s / pq, t = 0; for (k = 0; k < p.length; k++) { rr[k] += al * Ap[k]; t += rr[k] * rr[k]; } for (k = 0; k < p.length; k++) p[k] = rr[k] + t / s * p[k]; s = t; B.push([i * 1.5, Math.sqrt(s) / f0]); }
      u = new Float64Array(M * M); for (i = 1; i <= 12; i++) { V(u, f, n); Z.push([i * 5.5, nrm(res(u, f, n)) / f0]); } return (MEM[L] = [A, B, Z]);
    }
    function draw() {
      var D = solve(L), n = Math.pow(2, L), c = C(), S = newSVG(w, q, 300, 'Remaining error against the work of three methods'), svg = S.svg, fs = S.fs, o = wide({ L: 58, R: S.W - 14, T: 16, B: 252, x0: 0, x1: 500, y0: -8, y1: 0.3, xl: 'work per point (rounds)', yl: 'violation of the equations' }, S.W, 780, 58), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 500, 5), yt: logT(-8, 0, 2) })), g = clipO(svg, o); setVal(ctr, 'nu6-l', n + ' × ' + n); D.forEach(function (d, i) { poly(g, d.map(function (p) { return [p[0], lg(Math.max(1e-12, p[1]))]; }), ax.X, ax.Y, { stroke: CL[i], 'stroke-width': 2.4 }); }); D[2].forEach(function (p) { if (p[1] > 1e-8) dot(g, ax.X(p[0]), ax.Y(lg(p[1])), 4, GREEN); }); hline(svg, ax, o, -6, c.muted); vleg(svg, NM.map(function (x, i) { return [CL[i], x]; }), o.R - 160, o.T + 8, fs, c.ink2);
      var need = D.map(function (d) { var i; for (i = 0; i < d.length; i++) if (d[i][1] < 1e-6) return String(Math.round(d[i][0])); return 'more than 500'; }); out.innerHTML = (n - 1) * (n - 1) + ' unknowns. Work for one part in a million: means <strong>' + need[0] + '</strong>, conjugate gradients <strong>' + need[1] + '</strong>, staircase <strong>' + need[2] + '</strong> rounds. ' + (L > 5 ? 'The finer the grid, the longer the red and blue lines become. <strong>The green one stays as it is.</strong>' : L < 5 ? 'On a small grid all of them get there.' : '') + NOTE + 'Really solved. A trip down and up the stairs is counted as 5.5 rounds, a step of conjugate gradients as 1.5.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-nu6'] = function (figEl) { quiz(figEl, [
    ['What did Gauss recommend in 1823?', 'To start with a guess and improve it', 'To give up', 'To use a computer', 'To remove one unknown after another', 'One can do it half asleep.'],
    ['Why not use the school method for a million unknowns?', 'It takes too long and fills the memory', 'It is forbidden', 'It gives the wrong result', 'It works only for whole numbers', 'Its work grows with the third power.'],
    ['What holds for each point of a plate once all has settled?', 'It has the mean of its neighbours', 'It is as hot as the hottest', 'It is cold', 'It has no temperature', 'So one replaces and repeats.'],
    ['Why is replacing by the mean so slow?', 'News travels only one square per round', 'Computers dislike means', 'The plate is heavy', 'The numbers are too small', 'And it must run to and fro many times.'],
    ['Where does the steepest way perform badly?', 'In a long narrow valley', 'In a round bowl', 'On a mountain top', 'At the bottom', 'It zigzags between the walls.'],
    ['What is the idea of conjugate gradients?', 'No step spoils what was already achieved', 'All steps are equally long', 'One goes uphill', 'One throws dice', 'In two dimensions two steps are enough.'],
    ['Which errors does polishing remove quickly?', 'Short waves', 'Long waves', 'All of them', 'None', 'The neighbours differ strongly, so the mean wipes them out.'],
    ['What happens to a long wave on a coarser grid?', 'It becomes short there', 'It becomes longer', 'It vanishes', 'It gets louder', 'So it can be polished away quickly.'],
    ['How does the work of the staircase grow?', 'In step with the number of unknowns', 'With its square', 'With its cube', 'Not at all', 'The number of trips stays the same.'],
    ['How exactly should one solve the equations?', 'About as exactly as the grid allows', 'To all sixteen digits', 'Not at all', 'To one digit', 'The grid itself has errors.']
  ]); };
})();
