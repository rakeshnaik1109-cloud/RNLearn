/* ==========================================================================
   RNLearn — Solving Physics on a Computer | Orbits That Last, Part 3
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
  var SER_PART = 3;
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
  var ERAS = [{ name: 'Ideas', color: '#7c3aed' }, { name: 'Methods', color: '#0d9488' }, { name: 'The planets', color: '#2563eb' }];
  var EVENTS = [
    { year: '1687', icon: '🍎', era: 0, sec: 5, title: 'Newton’s kicks', text: 'In the Principia a planet runs straight on between short kicks towards the Sun. It is the leapfrog.' },
    { year: '1838', icon: '📐', era: 0, sec: 4, title: 'An area that stays', text: 'Joseph Liouville’s theorem: a swarm of starting points keeps its size.' },
    { year: '1907', icon: '🌌', era: 1, sec: 5, title: 'Northern lights', text: 'Carl Størmer begins to calculate the paths of particles from the Sun by hand, for years.' },
    { year: '1967', icon: '🐸', era: 1, sec: 5, title: 'The leapfrog for atoms', text: 'Loup Verlet follows 864 atoms with it.' },
    { year: '1988', icon: '🪐', era: 2, sec: 6, title: 'Pluto is chaotic', text: 'Gerald Sussman and Jack Wisdom follow the outer planets for 845 million years on a computer they built themselves.' },
    { year: '1991', icon: '🥾', era: 1, sec: 6, title: 'Ellipses and kicks', text: 'Jack Wisdom and Matthew Holman make the calculation about ten times faster.' },
    { year: '2009', icon: '💫', era: 2, sec: 1, title: '2,501 futures', text: 'Jacques Laskar and Mickaël Gastineau find that Mercury’s orbit goes wrong in about one future of a hundred.' }
  ];
  FIG['fig-nu3-timeline'] = function (figEl) {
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
  /* Figure: drift */
  FIG['fig-nu3-drift'] = function (figEl) { mk(figEl, function (q) {
    var k = 2, st = 50, on = [0, 1, 1], NM = ['Euler', 'Four looks', 'Leapfrog'], CL = [RED, BLUE, GREEN], w = div('', q), ctr = div('fig-controls', q); toggles(ctr, NM, on, function () { draw(); }); sld(ctr, 'nu3-n', 'Orbits', 0, 3, 0.05, k, '', function (v) { k = v; draw(); }); sld(ctr, 'nu3-s', 'Steps per orbit', 24, 120, 2, st, '', function (v) { st = v; draw(); }); var out = readout(q), e = 0.3, E0 = -0.5;
    function run(m, N) {
      var h = 2 * Math.PI / st, x = 1 - e, y = 0, u = 0, v = Math.sqrt((1 + e) / (1 - e)), n = Math.round(N * st), i, D = [], O = [], ev = Math.max(1, Math.round(n / 500)), a = function (x, y) { var r = Math.pow(x * x + y * y, -1.5); return [-x * r, -y * r]; }, A = a(x, y), mx = 0;
      for (i = 1; i <= n; i++) {
        if (m === 0) { A = a(x, y); x += h * u; y += h * v; u += h * A[0]; v += h * A[1]; }
        else if (m === 2) { u += h / 2 * A[0]; v += h / 2 * A[1]; x += h * u; y += h * v; A = a(x, y); u += h / 2 * A[0]; v += h / 2 * A[1]; }
        else { var a1 = a(x, y), u2 = u + h / 2 * a1[0], v2 = v + h / 2 * a1[1], a2 = a(x + h / 2 * u, y + h / 2 * v), u3 = u + h / 2 * a2[0], v3 = v + h / 2 * a2[1], a3 = a(x + h / 2 * u2, y + h / 2 * v2), u4 = u + h * a3[0], v4 = v + h * a3[1], a4 = a(x + h * u3, y + h * v3); x += h / 6 * (u + 2 * u2 + 2 * u3 + u4); y += h / 6 * (v + 2 * v2 + 2 * v3 + v4); u += h / 6 * (a1[0] + 2 * a2[0] + 2 * a3[0] + a4[0]); v += h / 6 * (a1[1] + 2 * a2[1] + 2 * a3[1] + a4[1]); }
        var er = Math.abs(((u * u + v * v) / 2 - 1 / Math.hypot(x, y)) / E0 - 1); mx = Math.max(mx, er); if (i % ev === 0) { D.push([i / st, mx]); mx = 0; } if (i > n - 2 * st) O.push([x, y]);
      } return { D: D, O: O };
    }
    function draw() {
      var N = Math.pow(10, k), R = [0, 1, 2].map(function (m) { return on[m] ? run(m, N) : null; }), c = C(), P = panes(q, 2, 270, [0.85, 1.15]), S = newSVG(w, q, P.H, 'Orbits and the error of the energy'), svg = S.svg, fs = S.fs, A = P.P[0], B = P.P[1], cx = (A.L + A.R) / 2 - 10, cy = (A.T + A.B) / 2 + 8, sc = Math.min(A.R - A.L + 40, A.B - A.T + 30) / 3.6, X = function (x) { return cx + sc * (x + 0.3); }, Y = function (y) { return cy - sc * y; }, g = clipG(svg, A.L - 34, A.T - 14, A.R - A.L + 40, A.B - A.T + 44), p = [], j; setVal(ctr, 'nu3-n', big(Math.round(N)));
      for (j = 0; j <= 120; j++) { var t = j / 120 * 2 * Math.PI; p.push([X(Math.cos(t) - e), Y(Math.sqrt(1 - e * e) * Math.sin(t))]); } shape(g, p, { fill: 'none', stroke: c.faint, 'stroke-width': 6 }); R.forEach(function (r, m) { if (r) { poly(g, r.O, X, Y, { stroke: CL[m], 'stroke-width': 1.6 }); var l = r.O[r.O.length - 1]; dot(g, X(l[0]), Y(l[1]), 5, CL[m], c.surface); } }); dot(g, X(0), Y(0), 8, '#f59e0b');
      var o = ext(B, { x0: 0, x1: N, y0: -10, y1: 1, xl: 'orbits', yl: 'error of the energy' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, N, 4), yt: logT(-10, 0, 2) })), cl = clipO(svg, o); R.forEach(function (r, m) { if (r) poly(cl, r.D.map(function (d) { return [d[0], lg(Math.max(1e-11, d[1]))]; }), ax.X, ax.Y, { stroke: CL[m], 'stroke-width': 2 }); }); vleg(svg, NM.map(function (n, i) { return [CL[i], n]; }), o.R - 96, o.B - 44, fs, c.ink2);
      var L = R.map(function (r) { return r ? r.D[r.D.length - 1][1] : 0; }), T = function (v) { return v >= 0.01 ? p2(100 * v) + '%' : sci(v, 2); }; out.innerHTML = 'After ' + big(Math.round(N)) + ' orbit' + (N < 1.5 ? '' : 's') + ' the energy is wrong by: ' + NM.map(function (n, m) { return R[m] ? n.toLowerCase() + ' <strong>' + T(L[m]) + '</strong>' : ''; }).filter(Boolean).join(', ') + '. ' + (on[1] && on[2] ? (L[1] < L[2] ? 'The method with four looks is still ahead, but its error <strong>keeps growing</strong>.' : 'The leapfrog has <strong>overtaken</strong> the more exact method.') : '') + NOTE + 'Thick grey: the true orbit. Coloured: the last two orbits. The right-hand scale goes in powers of ten. The leapfrog keeps size and shape, but its ellipse slowly turns. The method with four looks has four times the work.</span>';
    }
    live(draw);
  }); };

  /* Figure: area */
  FIG['fig-nu3-area'] = function (figEl) { mk(figEl, function (q) {
    var m = 2, h = 0.2, n = 20, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Euler', 'Looking ahead', 'Leapfrog'], function (i) { m = i; draw(); }); sld(ctr, 'nu3-t', 'Steps', 0, 60, 1, n, '', function (v) { n = v; draw(); }); sld(ctr, 'nu3-h', 'Length of a step', 0.05, 0.6, 0.01, h, '', function (v) { h = v; draw(); }); var out = readout(q);
    function step(p) { var x = p[0], v = p[1], i; if (m === 0) return [x + h * v, v - h * Math.sin(x)]; if (m === 2) { v -= h / 2 * Math.sin(x); x += h * v; return [x, v - h / 2 * Math.sin(x)]; } var y = x + h * v; for (i = 0; i < 12; i++) { var f = y - x - h * (v - h * Math.sin(y)); y -= f / (1 + h * h * Math.cos(y)); } return [y, v - h * Math.sin(y)]; }
    function area(P) { var a = 0, i; for (i = 0; i < P.length; i++) { var b = P[(i + 1) % P.length]; a += P[i][0] * b[1] - b[0] * P[i][1]; } return Math.abs(a / 2); }
    function draw() {
      set(m); var P = [], i, k; for (i = 0; i < 700; i++) { var t = i / 700 * 2 * Math.PI, r = 0.45; if (t > 1.1 && t < 2.04) r += 0.2 * (0.47 - Math.abs(Math.abs(t - 1.57) - 0.235) * 2); P.push([1.3 + r * Math.cos(t), r * Math.sin(t)]); } var a0 = area(P), Z = [P]; for (k = 0; k < n; k++) { P = P.map(step); Z.push(P); } var a = area(P) / a0, c = C(), S = newSVG(w, q, 310, 'A patch of pendulums in the plane of angle and speed'), svg = S.svg, fs = S.fs, o = wide({ L: 46, R: S.W - 14, T: 14, B: 262, x0: -3.6, x1: 3.6, y0: -2.6, y1: 2.6, xl: 'angle', yl: 'speed' }, S.W, 700, 46), ax = axes(svg, c, fs, ext(o, { xt: [[-3.1416, '−180°'], [-1.5708, '−90°'], [0, '0'], [1.5708, '90°'], [3.1416, '180°']], yt: niceTicks(-2, 2, 4) })), g = clipO(svg, o);
      [0.3, 1, 1.7, 2.6].forEach(function (E) { [1, -1].forEach(function (s) { var L = [], x, i, m = E < 2 ? Math.acos(1 - E) : 3.6; for (i = 0; i <= 120; i++) { x = E < 2 ? -m * Math.cos(i / 120 * Math.PI) : -m + 2 * m * i / 120; L.push([x, s * Math.sqrt(Math.max(0, 2 * (E - 1 + Math.cos(x))))]); } poly(g, L, ax.X, ax.Y, { stroke: c.faint, 'stroke-width': 1 }); }); }); var sh = Math.max(1, Math.round(n / 5)); for (k = 0; k <= n; k += sh) shape(g, Z[k].map(function (p) { return [ax.X(Math.max(-9, Math.min(9, p[0]))), ax.Y(Math.max(-9, Math.min(9, p[1])))]; }), { fill: PURPLE, 'fill-opacity': 0.12, stroke: PURPLE, 'stroke-opacity': 0.35 }); shape(g, P.map(function (p) { return [ax.X(Math.max(-9, Math.min(9, p[0]))), ax.Y(Math.max(-9, Math.min(9, p[1])))]; }), { fill: [RED, AMBER, GREEN][m], 'fill-opacity': 0.55, stroke: [RED, AMBER, GREEN][m] });
      out.innerHTML = 'After ' + n + ' steps the patch has <strong>' + p3(100 * a) + '%</strong> of its area. ' + (Math.abs(a - 1) < 0.004 ? (m === 2 ? 'It has been turned and bent but <strong>neither grown nor shrunk</strong>.' : 'Still almost as at the start.') : a > 1 ? 'It <strong>grows</strong>: the pendulums swing higher and higher, without anyone pushing.' : 'It <strong>shrinks</strong>: the pendulums come to rest, although there is no friction.') + NOTE + 'Each point of the patch is a pendulum without friction. Pale: earlier moments. Grey lines: true paths.</span>';
    }
    live(draw);
  }); };

  /* Figure: back */
  FIG['fig-nu3-back'] = function (figEl) { mk(figEl, function (q) {
    var m = 1, n = 600, bk = 100, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Four looks', 'Leapfrog'], function (i) { m = i; draw(); }); sld(ctr, 'nu3-m', 'Steps forwards', 100, 6000, 50, n, '', function (v) { n = v; draw(); }); sld(ctr, 'nu3-b', 'Way back', 0, 100, 1, bk, '%', function (v) { bk = v; draw(); }); var out = readout(q), h = 0.02, U = [[-1, 0], [1, 0]];
    function acc(x, y) { var a = 0, b = 0; U.forEach(function (u) { var dx = x - u[0], dy = y - u[1], r = Math.pow(dx * dx + dy * dy + 0.02, -1.5); a -= dx * r; b -= dy * r; }); return [a, b]; }
    var f = function (t, y) { var a = acc(y[0], y[1]); return [y[2], y[3], a[0], a[1]]; };
    function step(y) { if (!m) return rk4(f, 0, y, h); var a = acc(y[0], y[1]), u = y[2] + h / 2 * a[0], v = y[3] + h / 2 * a[1], X = y[0] + h * u, Y = y[1] + h * v; a = acc(X, Y); return [X, Y, u + h / 2 * a[0], v + h / 2 * a[1]]; }
    function draw() {
      set(m); var y = [0.2, 1.5, 0.75, 0], s = y, A = [y], B, i; for (i = 0; i < n; i++) { y = step(y); A.push(y); } y = [y[0], y[1], -y[2], -y[3]]; B = [y]; for (i = 0; i < Math.round(n * bk / 100); i++) { y = step(y); B.push(y); } var d = Math.hypot(y[0] - s[0], y[1] - s[1]), c = C(), S = newSVG(w, q, 300, 'Path round two suns, forwards and back'), svg = S.svg, W = S.W, sc = Math.min(W / 6.4, 300 / 4.7), X = function (x) { return W / 2 + x * sc; }, Y = function (y) { return 150 - y * sc; }, tail = A.length > 2400 ? A.slice(0, 2400) : A; poly(svg, tail, X, Y, { stroke: BLUE, 'stroke-width': 1.2, 'stroke-opacity': 0.55 }); poly(svg, B.length > 2400 ? B.slice(-2400) : B, X, Y, { stroke: RED, 'stroke-width': 1.2, 'stroke-dasharray': '5 4' }); U.forEach(function (u) { dot(svg, X(u[0]), Y(u[1]), 8, '#f59e0b', c.surface); }); el('circle', { cx: X(s[0]), cy: Y(s[1]), r: 9, fill: 'none', stroke: GREEN, 'stroke-width': 3 }, svg); dot(svg, X(y[0]), Y(y[1]), 5, RED, c.surface); vleg(svg, [[BLUE, 'forwards'], [RED, 'back', '5 4'], [GREEN, 'start']], 12, 18, S.fs, c.ink2);
      out.innerHTML = n.toLocaleString('en-GB') + ' steps forwards' + (bk < 100 ? ', ' + bk + '% of the way back. Move the slider to the end.' : ' and as many back. The comet misses its start by <strong>' + (d < 1e-3 ? sci(d, 1) : p2(d)) + '</strong>. ' + (d < 1e-6 ? 'It has <strong>found its way home</strong>.' : d < 0.02 ? 'Close, but not the same.' : m ? 'Here chaos has blown up the <strong>rounding errors</strong> of Part 1.' : 'The film <strong>cannot be run backwards</strong>.')) + NOTE + 'Comet round two suns that stand still, one unit from the middle. This motion is chaotic. For long runs only the first part of each path, near the start, is drawn.</span>';
    }
    live(draw);
  }); };

  /* Figure: pair */
  FIG['fig-nu3-pair'] = function (figEl) { mk(figEl, function (q) {
    var D = 0.45, lm = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'nu3-d', 'Gap between the orbits', 0.12, 0.8, 0.01, D, '', function (v) { D = v; draw(); }); sld(ctr, 'nu3-j', 'Mass of each planet', -1.5, 0.7, 0.05, lm, '', function (v) { lm = v; draw(); }); var out = readout(q);
    function run(mu, a2, T) {
      var h = 2 * Math.PI / 50, n = Math.round(T * 50), M = [1, mu, mu], x = [[0, 0], [1, 0], [-a2 * 0.6, a2 * 0.8]], v = [[0, 0], [0, 1], [-0.8 / Math.sqrt(a2), -0.6 / Math.sqrt(a2)]], A = [[0, 0], [0, 0], [0, 0]], i, j, k, R = [[], []], O = [[], []], px = 0, py = 0; for (j = 1; j < 3; j++) { px += mu * v[j][0]; py += mu * v[j][1]; } v[0] = [-px, -py];
      function acc() { A = [[0, 0], [0, 0], [0, 0]]; for (j = 0; j < 3; j++) for (k = j + 1; k < 3; k++) { var dx = x[k][0] - x[j][0], dy = x[k][1] - x[j][1], r = Math.pow(dx * dx + dy * dy + 1e-5, -1.5); A[j][0] += M[k] * dx * r; A[j][1] += M[k] * dy * r; A[k][0] -= M[j] * dx * r; A[k][1] -= M[j] * dy * r; } } acc();
      for (i = 1; i <= n; i++) { for (j = 0; j < 3; j++) { v[j][0] += h / 2 * A[j][0]; v[j][1] += h / 2 * A[j][1]; x[j][0] += h * v[j][0]; x[j][1] += h * v[j][1]; } acc(); for (j = 0; j < 3; j++) { v[j][0] += h / 2 * A[j][0]; v[j][1] += h / 2 * A[j][1]; } for (j = 1; j < 3; j++) { var rx = x[j][0] - x[0][0], ry = x[j][1] - x[0][1], d = Math.hypot(rx, ry); if (i % 7 === 0) R[j - 1].push([i / 50, d]); if (i > n - 700 && i % 2 === 0) O[j - 1].push([rx, ry]); } } return { R: R, O: O };
    }
    function draw() {
      var mu = Math.pow(10, lm) * 9.55e-4, a2 = 1 + D, T = 300, r = run(mu, a2, T), c = C(), P = panes(q, 2, 260, [0.8, 1.2]), S = newSVG(w, q, P.H, 'Orbits of two planets and their distances from the star'), svg = S.svg, fs = S.fs, a = P.P[0], b = P.P[1], cx = (a.L + a.R) / 2 - 14, cy = (a.T + a.B) / 2 + 10, sc = Math.min(a.R - a.L + 30, a.B - a.T + 24) / 4.4, g = clipG(svg, a.L - 34, a.T - 12, a.R - a.L + 40, a.B - a.T + 40), far = [0, 0], ch = 0; setVal(ctr, 'nu3-j', p2(Math.pow(10, lm)) + ' × Jupiter'); r.O.forEach(function (o, i) { poly(g, o, function (x) { return cx + sc * x; }, function (y) { return cy - sc * y; }, { stroke: [BLUE, RED][i], 'stroke-width': 1 }); }); dot(g, cx, cy, 7, '#f59e0b');
      r.R.forEach(function (R, i) { R.forEach(function (d) { far[i] = Math.max(far[i], d[1]); ch = Math.max(ch, Math.abs(d[1] / (i ? a2 : 1) - 1)); }); }); var ym = Math.min(6, Math.max(2, 1.1 * Math.max(far[0], far[1]))), o = ext(b, { x0: 0, x1: T, y0: 0, y1: ym, xl: 'years of the inner planet', yl: 'distance from the star' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, T, 3), yt: niceTicks(0, ym, 4) })), cl = clipO(svg, o); r.R.forEach(function (R, i) { specks(cl, R.map(function (d) { return [ax.X(d[0]), ax.Y(Math.min(7, d[1]))]; }), 1.6, [BLUE, RED][i], 0.8); }); var lim = 2 * Math.sqrt(3) * Math.pow(2 * mu / 3, 1 / 3), l0 = r.R[0][r.R[0].length - 1][1], l1 = r.R[1][r.R[1].length - 1][1], gone = Math.max(l0, l1) > 6;
      out.innerHTML = (gone ? '<strong>One planet has been thrown out.</strong> ' : ch > 0.45 ? 'The orbits are <strong>in turmoil</strong>. The planets have come too close to each other.' : ch > 0.12 ? 'The orbits tremble clearly, but each planet keeps to its place.' : 'All is <strong>quiet</strong>. Each planet keeps to its orbit.') + ' For these masses the theory says that a gap of more than <strong>' + num(lim, 2) + '</strong> is safe for circular orbits. You have chosen ' + num(D, 2) + '.' + NOTE + 'Leapfrog with 50 steps per year, 300 years. Star of one solar mass. Distances in units of the inner orbit. Close encounters are rounded off a little.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-nu3'] = function (figEl) { quiz(figEl, [
    ['What happens to a planet with Euler’s method?', 'It spirals outwards', 'It stays forever', 'It stands still', 'It falls straight into the Sun', 'It gains energy at each step.'],
    ['What does the method with four looks do over very long times?', 'Its energy drifts slowly', 'It remains exact forever', 'It fails at once', 'It runs backwards', 'Tiny errors, but always the same way.'],
    ['What is special about the leapfrog?', 'Its energy trembles but does not drift', 'It makes no errors', 'It needs no steps', 'It works only for frogs', 'So the orbit stays for a very long time.'],
    ['What must a swarm of pendulums without friction keep?', 'Its area', 'Its shape', 'Its colour', 'Its height', 'Liouville’s theorem.'],
    ['What are methods called that keep this area?', 'Symplectic', 'Synthetic', 'Symmetric', 'Sympathetic', 'They solve a slightly changed problem almost perfectly.'],
    ['Why can the leapfrog run backwards?', 'Its recipe is the same from the front and from behind', 'It is slow', 'It has no speed', 'It uses dice', 'Half a push, a move, half a push.'],
    ['When does even the leapfrog not find its way back?', 'When chaos magnifies rounding errors', 'On Sundays', 'Always', 'When the planet is round', 'The last digits get lost.'],
    ['What happens to two planets that are too close?', 'Sooner or later their orbits go wrong', 'They become quicker clocks', 'Nothing ever', 'They melt', 'Often one is thrown out.'],
    ['Why did Laskar let the Solar System run 2,501 times?', 'Because it is chaotic and one run says little', 'To test the electricity', 'By mistake', 'Because there are 2,501 planets', 'So one gets probabilities.'],
    ['What should one ask before choosing a method?', 'What does nature conserve here?', 'Which is newest?', 'Which has the nicest name?', 'Which has the most steps?', 'And then choose one that conserves it too.']
  ]); };
})();
