/* ==========================================================================
   RNLearn — Plasmonics: Light at the Nanoscale | The Flat Lens, Part 10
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

  /* Plasmonics series helpers */
  // many small points as one path; P in pixels
  function specks(svg, P, s, col, op) { var d = P.map(function (p) { return 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'h' + s + 'v' + s + 'h-' + s + 'z'; }).join(''); return el('path', { d: d, fill: col, 'fill-opacity': op || 1 }, svg); }
  // a picture of nx × ny cells coloured by fn(i, j) → [r, g, b]; row 0 at the top
  function raster(svg, x, y, w, h, nx, ny, fn) {
    var cv = document.createElement('canvas'); cv.width = nx; cv.height = ny; var g = cv.getContext('2d'), im = g.createImageData(nx, ny), i, j, k = 0;
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var c = fn(i, j); im.data[k++] = c[0]; im.data[k++] = c[1]; im.data[k++] = c[2]; im.data[k++] = 255; }
    g.putImageData(im, 0, 0); return el('image', { x: x, y: y, width: w, height: h, href: cv.toDataURL(), preserveAspectRatio: 'none' }, svg);
  }
  // a CSS colour as [r, g, b]
  function rgbOf(s) { var cv = document.createElement('canvas'); cv.width = cv.height = 1; var g = cv.getContext('2d'); g.fillStyle = s; g.fillRect(0, 0, 1, 1); return [].slice.call(g.getImageData(0, 0, 1, 1).data, 0, 3); }
  // a filled rectangle; op is its opacity
  function box(svg, x, y, w, h, col, op, st) { return el('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), fill: col, 'fill-opacity': op === undefined ? 1 : op, stroke: st || 'none' }, svg); }
  function line(svg, x1, y1, x2, y2, col, w, da) { return el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': w || 1.5, 'stroke-dasharray': da || 'none' }, svg); }
  function shape(svg, P, attrs) { var a = { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') }; for (var k in attrs) a[k] = attrs[k]; return el('polygon', a, svg); }
  // a length in metres in everyday units
  function len(m) { var a = Math.abs(m); return a < 1e-6 ? p2(m * 1e9) + ' nm' : a < 1e-3 ? p2(m * 1e6) + ' µm' : a < 1e-2 ? p2(m * 1e3) + ' mm' : a < 1 ? p2(m * 100) + ' cm' : a < 1000 ? p2(m) + ' m' : p2(m / 1000) + ' km'; }
  // a value with an SI prefix: eng(0.0047, 'F') → 4.7 mF
  function eng(v, u) { if (!v) return '0 ' + u; var a = Math.abs(v), P = [[1e12, 'T'], [1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f']], i; for (i = 0; i < P.length - 1; i++) if (a >= P[i][0] * 0.9995) break; var x = v / P[i][0]; return (Math.abs(x) >= 100 ? String(Math.round(x)) : String(Number(x.toPrecision(3)))).replace('-', '−') + ' ' + P[i][1] + u; }
  // the eye's response to a wavelength in nm (fit by Wyman, Sloan and Shirley) and the screen colour of a spectrum
  function eye(l) { function g(m, a, b) { var t = (l - m) / (l < m ? a : b); return Math.exp(-t * t / 2); } return [1.056 * g(599.8, 37.9, 31) + 0.362 * g(442, 16, 26.7) - 0.065 * g(501.1, 20.4, 26.2), 0.821 * g(568.8, 46.9, 40.5) + 0.286 * g(530.9, 16.3, 31.1), 1.217 * g(437, 11.8, 36) + 0.681 * g(459, 26, 13.8)]; }
  function xyzOf(f) { var s = [0, 0, 0], l; for (l = 380; l <= 760; l += 2) { var e = eye(l), v = f(l); s[0] += e[0] * v; s[1] += e[1] * v; s[2] += e[2] * v; } return s; }
  // white: a brightness to divide by, or nothing to make the colour as bright as possible
  function hue(s, white) { var r = [3.2406 * s[0] - 1.5372 * s[1] - 0.4986 * s[2], -0.9689 * s[0] + 1.8758 * s[1] + 0.0415 * s[2], 0.0557 * s[0] - 0.204 * s[1] + 1.057 * s[2]], m = white || Math.max(r[0], r[1], r[2], 1e-9); return 'rgb(' + r.map(function (v) { v = Math.max(0, Math.min(1, v / m)); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)); }).join(',') + ')'; }
  function wave(l) { var e = eye(l); return hue([e[0], e[1], e[2]], 1); }
  var GOLD = '#ca8a04', SILVER = '#64748b';
  // complex numbers as [re, im]
  function csub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function cscl(a, s) { return [a[0] * s, a[1] * s]; }
  function cdiv(a, b) { var d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
  function csqrt(a) { var m = Math.hypot(a[0], a[1]), r = Math.sqrt(Math.max(0, (m + a[0]) / 2)), i = Math.sqrt(Math.max(0, (m - a[0]) / 2)); return a[1] < 0 ? [r, -i] : [r, i]; }
  function cexp(a) { var e = Math.exp(a[0]); return [e * Math.cos(a[1]), e * Math.sin(a[1])]; }
  function cabs(a) { return Math.hypot(a[0], a[1]); }
  // gold and silver: photon energy in eV, n and k measured by Johnson and Christy (1972)
  var JC = {
    Au: [[0.64, 0.92, 13.78], [0.77, 0.56, 11.21], [0.89, 0.43, 9.519], [1.02, 0.35, 8.145], [1.14, 0.27, 7.15], [1.26, 0.22, 6.35], [1.39, 0.17, 5.663], [1.51, 0.16, 5.083], [1.64, 0.14, 4.542], [1.76, 0.13, 4.103], [1.88, 0.14, 3.697], [2.01, 0.21, 3.272], [2.14, 0.29, 2.863], [2.26, 0.43, 2.455], [2.38, 0.62, 2.081], [2.5, 1.04, 1.833], [2.63, 1.31, 1.849], [2.75, 1.38, 1.914], [2.88, 1.45, 1.948], [3, 1.46, 1.958], [3.12, 1.47, 1.952], [3.25, 1.46, 1.933], [3.37, 1.48, 1.895], [3.5, 1.5, 1.866], [3.62, 1.48, 1.871], [3.74, 1.48, 1.883], [3.87, 1.54, 1.898], [3.99, 1.53, 1.893], [4.12, 1.53, 1.889]],
    Ag: [[0.64, 0.24, 14.08], [0.77, 0.15, 11.85], [0.89, 0.13, 10.1], [1.02, 0.09, 8.828], [1.14, 0.04, 7.795], [1.26, 0.04, 6.992], [1.39, 0.04, 6.312], [1.51, 0.04, 5.727], [1.64, 0.03, 5.242], [1.76, 0.04, 4.838], [1.88, 0.05, 4.483], [2.01, 0.06, 4.152], [2.14, 0.05, 3.858], [2.26, 0.06, 3.586], [2.38, 0.05, 3.324], [2.5, 0.05, 3.093], [2.63, 0.05, 2.869], [2.75, 0.04, 2.657], [2.88, 0.04, 2.462], [3, 0.05, 2.275], [3.12, 0.05, 2.07], [3.25, 0.05, 1.864], [3.37, 0.07, 1.657], [3.5, 0.1, 1.419], [3.62, 0.14, 1.142], [3.74, 0.17, 0.829], [3.87, 0.81, 0.392], [3.99, 1.13, 0.616], [4.12, 1.34, 0.964]]
  };
  // permittivity at a wavelength in nm; the field turns as exp(−iωt), so loss is a positive imaginary part
  function eps(m, l) { var T = JC[m], E = Math.max(T[0][0], Math.min(T[T.length - 1][0], 1239.84 / l)), i = 1; while (i < T.length - 1 && T[i][0] < E) i++; var a = T[i - 1], b = T[i], t = (E - a[0]) / (b[0] - a[0]), n = a[1] + t * (b[1] - a[1]), k = a[2] + t * (b[2] - a[2]); return [n * n - k * k, 2 * n * k]; }
  // Mie's solution for a sphere of diameter d nm in a medium of index nm: {ext, sca, abs} in units of its cross-section
  function mie(e, d, l, nm) {
    var x = Math.PI * d * nm / l, m = cscl(csqrt(e), 1 / nm), mx = cscl(m, x), N = Math.ceil(x + 4 * Math.pow(x, 1 / 3) + 2), M = Math.ceil(Math.max(N, cabs(mx)) + 15), D = new Array(M + 1), n, qe = 0, qs = 0;
    D[M] = [0, 0]; for (n = M; n > 0; n--) { var r = cdiv([n, 0], mx); D[n - 1] = csub(r, cdiv([1, 0], cadd(D[n], r))); }
    var p0 = Math.cos(x), p1 = Math.sin(x), c0 = -Math.sin(x), c1 = Math.cos(x);
    for (n = 1; n <= N; n++) {
      var p = (2 * n - 1) / x * p1 - p0, c = (2 * n - 1) / x * c1 - c0, xi = [p, -c], xo = [p1, -c1];
      var fa = cadd(cdiv(D[n], m), [n / x, 0]), fb = cadd(cmul(D[n], m), [n / x, 0]);
      var a = cdiv(csub(cscl(fa, p), [p1, 0]), csub(cmul(fa, xi), xo)), b = cdiv(csub(cscl(fb, p), [p1, 0]), csub(cmul(fb, xi), xo));
      qe += (2 * n + 1) * (a[0] + b[0]); qs += (2 * n + 1) * (cabs2(a) + cabs2(b)); p0 = p1; p1 = p; c0 = c1; c1 = c;
    }
    qe *= 2 / x / x; qs *= 2 / x / x; return { ext: qe, sca: qs, abs: Math.max(0, qe - qs) };
  }
  // a stack for light polarised in the plane of incidence: E = permittivities from first to last, d = thicknesses in nm of the inner layers,
  // s = index times sine of the angle; returns {r, t, R, T} (t for the magnetic field)
  function stack(E, d, l, s) {
    var k0 = 2 * Math.PI / l, q = E.map(function (e) { var z = csqrt(csub(e, [s * s, 0])); return z[1] < 0 ? cscl(z, -1) : z; }), y = q.map(function (z, i) { return cdiv(z, E[i]); }), i, A = [1, 0], B = [0, 0];
    for (i = E.length - 1; i > 0; i--) {
      if (i < E.length - 1) { var ph = cexp(cmul([0, 1], cscl(q[i], k0 * d[i - 1]))); A = cdiv(A, ph); B = cmul(B, ph); }
      var g = cdiv(y[i], y[i - 1]), sp = cscl(cadd([1, 0], g), 0.5), sm = cscl(csub([1, 0], g), 0.5), a = cadd(cmul(sp, A), cmul(sm, B)); B = cadd(cmul(sm, A), cmul(sp, B)); A = a;
    }
    var r = cdiv(B, A), t = cdiv([1, 0], A), n = E.length - 1; return { r: r, t: t, R: cabs2(r), T: cabs2(t) * y[n][0] / y[0][0] };
  }
  // white light after a filter f(wavelength), as a colour as bright as it would look
  var WHITE = null;
  function lit(f, gain) { WHITE = WHITE || xyzOf(function () { return 1; }); var s = xyzOf(f), w = 3.2406 * WHITE[0] - 1.5372 * WHITE[1] - 0.4986 * WHITE[2], v = 0.0557 * WHITE[0] - 0.204 * WHITE[1] + 1.057 * WHITE[2], g = -0.9689 * WHITE[0] + 1.8758 * WHITE[1] + 0.0415 * WHITE[2], a = [3.2406 * s[0] - 1.5372 * s[1] - 0.4986 * s[2], -0.9689 * s[0] + 1.8758 * s[1] + 0.0415 * s[2], 0.0557 * s[0] - 0.204 * s[1] + 1.057 * s[2]], c = [a[0] / w, a[1] / g, a[2] / v], m = gain === 'max' ? 1 / Math.max(c[0], c[1], c[2], 1e-9) : gain || 1; return 'rgb(' + c.map(function (u) { u = Math.max(0, Math.min(1, u * m)); return Math.round(255 * (u <= 0.0031308 ? 12.92 * u : 1.055 * Math.pow(u, 1 / 2.4) - 0.055)); }).join(',') + ')'; }
  // a strip of the visible spectrum under a plot whose horizontal axis is the wavelength
  function rainbow(svg, ax, o, h) { var l, a = Math.max(390, o.x0), b = Math.min(740, o.x1); for (l = a; l < b; l += 5) box(svg, ax.X(l), o.B - (h || 6), ax.X(Math.min(b, l + 5)) - ax.X(l) + 0.5, h || 6, wave(l)); }
  // the highest point of f between a and b: [x, f]
  function peak(f, a, b, st) { var x, m = -1e99, at = a; for (x = a; x <= b; x += st || 1) { var y = f(x); if (y > m) { m = y; at = x; } } return [at, m]; }
  // a colour scale from dark to light for strengths v between 0 and 1
  function fire(v) { v = Math.max(0, Math.min(1, v)); var S = [[12, 10, 40], [84, 20, 110], [187, 55, 84], [249, 142, 9], [252, 255, 164]], i = Math.min(3, Math.floor(v * 4)), t = v * 4 - i; return [0, 1, 2].map(function (k) { return Math.round(S[i][k] + (S[i + 1][k] - S[i][k]) * t); }); }
  // Two equal spheres (diameter d, gap g, permittivity e, in a medium em) in a field along their axis, much smaller than the wavelength.
  // Solved with N multipoles each; A[l] is the strength of multipole l (index 0 unused), D the distance of the centres.
  function pair(e, em, d, g, N) {
    N = N || Math.min(48, Math.max(8, Math.round(9 * Math.sqrt(d / g)))); var a = d / 2, D = d + g, q = a / D, n, l, j, M = [], b = [];
    for (n = 1; n <= N; n++) { var be = cdiv(cscl(csub(e, [em, 0]), n), cadd(cscl(e, n), [(n + 1) * em, 0])), row = new Float64Array(2 * N + 2), c = Math.pow(q, n + 1); for (l = 1; l <= N; l++) { c *= q * (n + l) / l; row[2 * l - 2] = -be[0] * c + (l === n ? 1 : 0); row[2 * l - 1] = -be[1] * c; } if (n === 1) { row[2 * N] = be[0]; row[2 * N + 1] = be[1]; } M.push(row); }
    for (n = 0; n < N; n++) { var pv = M[n], pr = pv[2 * n], pi = pv[2 * n + 1], den = pr * pr + pi * pi; for (j = n + 1; j < N; j++) { var R = M[j], xr = (R[2 * n] * pr + R[2 * n + 1] * pi) / den, xi = (R[2 * n + 1] * pr - R[2 * n] * pi) / den; for (l = n; l <= N; l++) { R[2 * l] -= xr * pv[2 * l] - xi * pv[2 * l + 1]; R[2 * l + 1] -= xr * pv[2 * l + 1] + xi * pv[2 * l]; } } }
    var A = new Array(N + 1); for (n = N - 1; n >= 0; n--) { var s = [M[n][2 * N], M[n][2 * N + 1]]; for (l = n + 1; l < N; l++) s = csub(s, cmul([M[n][2 * l], M[n][2 * l + 1]], A[l + 1])); A[n + 1] = cdiv(s, [M[n][2 * n], M[n][2 * n + 1]]); } A[0] = [0, 0];
    return { A: A, N: N, a: a, D: D };
  }
  // the field in the middle of the gap, compared with the light that comes in
  function gapField(S) { var E = [1, 0], q = S.a / (S.D / 2), l, c = q * q; for (l = 1; l <= S.N; l++) { c *= q; E = cadd(E, cscl(S.A[l], 2 * (l + 1) * c)); } return cabs(E); }
  // the field at a point outside, z along the axis from the middle of the gap and x across: its strength
  function pairField(S, z, x) {
    var ez = [1, 0], ex = [0, 0]; [-1, 1].forEach(function (sd) { var zz = z - sd * S.D / 2, r = Math.hypot(zz, x), u = zz / r, s = x / r, p0 = 1, p1 = u, l, c = S.a / r, cc = c; for (l = 1; l <= S.N; l++) { cc *= c; var dp = l * (p0 - u * p1), A = sd < 0 ? S.A[l] : cscl(S.A[l], l % 2 ? 1 : -1), er = (l + 1) * cc * c * p1, et = s > 1e-9 ? cc * c * dp / s : 0; ez = cadd(ez, cscl(A, er * u - et * s)); ex = cadd(ex, cscl(A, er * s + et * u)); var p = ((2 * l + 1) * u * p1 - l * p0) / (l + 1); p0 = p1; p1 = p; } }); return Math.sqrt(cabs2(ez) + cabs2(ex));
  }
  /* Series map */
  var SER_PART = 10;
  var SER_SLUGS = ['the-red-of-gold', 'a-sea-of-electrons', 'shape-is-colour', 'light-along-a-surface', 'the-narrowest-gap', 'a-molecules-whisper', 'weighing-with-light', 'catch-shine-or-burn', 'materials-that-do-not-exist', 'the-flat-lens'];
  var SER_PARTS = [
    ['The Red of Gold', 'Why tiny pieces of a yellow metal make red glass.'],
    ['A Sea of Electrons', 'Why metals shine, and when they turn transparent.'],
    ['Shape Is Colour', 'Rods, shells and how to tune a particle.'],
    ['Light Along a Surface', 'A wave that crawls where glass meets metal.'],
    ['The Narrowest Gap', 'Hot spots between two particles that almost touch.'],
    ['A Molecule’s Whisper', 'Raman scattering made loud enough to hear one molecule.'],
    ['Weighing with Light', 'Sensors that feel molecules settle, and the line on a test strip.'],
    ['Catch, Shine or Burn', 'Antennas for light, and the heat they leave behind.'],
    ['Materials That Do Not Exist', 'Light that bends the wrong way, superlenses and cloaks.'],
    ['The Flat Lens', 'A forest of pillars that replaces curved glass.']
  ];
  var SER_SHORT = ['Red gold', 'Metals', 'Shape', 'Surfaces', 'Gaps', 'Raman', 'Sensors', 'Antennas', 'Metamaterial', 'Flat optics'];
  var SER_GROUPS = [[0, '#b91c1c', 'Red: metal and light (Parts 1–3).'], [3, '#0d9488', 'Teal: light in tight places (4–5).'], [5, '#7c3aed', 'Purple: putting it to work (6–8).'], [8, '#d97706', 'Amber: designed matter (9–10).']];
  FIG['fig-pl-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Forerunners', color: '#64748b' }, { name: 'Metal', color: '#ca8a04' }, { name: 'Pillars', color: '#2563eb' }];
  var EVENTS = [
    { year: '1822', icon: '🗼', era: 0, sec: 1, title: 'A lens in rings', text: 'Augustin-Jean Fresnel builds flat ring lenses for lighthouses.' },
    { year: '1998', icon: '🏛️', era: 0, sec: 4, title: 'Pillars of titanium dioxide', text: 'Philippe Lalanne and colleagues steer light with pillars smaller than its wavelength.' },
    { year: '2001', icon: '🔄', era: 0, sec: 3, title: 'Phase by turning', text: 'Ze’ev Bomzon, Vladimir Kleiner and Erez Hasman set the phase by the angle of small gratings.' },
    { year: '2011', icon: '✌️', era: 1, sec: 1, title: 'A new law', text: 'Nanfang Yu, Federico Capasso and colleagues bend light with V-shaped gold strips.' },
    { year: '2012', icon: '🖨️', era: 1, sec: 6, title: '100,000 points per inch', text: 'Karthik Kumar, Joel Yang and colleagues print a picture with metal discs.' },
    { year: '2015', icon: '🖼️', era: 1, sec: 6, title: 'Bright holograms', text: 'Guoxing Zheng, Shuang Zhang and colleagues send 80% of the light into a picture.' },
    { year: '2016', icon: '🔎', era: 2, sec: 5, title: 'A lens for visible light', text: 'Mohammadreza Khorasaninejad and colleagues focus as sharply as a good objective.' },
    { year: '2022', icon: '📱', era: 2, sec: 7, title: 'In everyday devices', text: 'Flat optics goes into mass-produced sensors that measure distances.' }
  ];
  FIG['fig-pl10-timeline'] = function (figEl) {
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
  /* Figure: steering */
  FIG['fig-pl10-bend'] = function (figEl) { mk(figEl, function (q) {
    var G0 = 0.4, a = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'pl10-g', 'Growth of the delay', -1.2, 1.2, 0.05, G0, '', function (x) { G0 = x; draw(); }); sld(ctr, 'pl10-a', 'Angle of the light', -60, 60, 1, a, '°', function (x) { a = x; draw(); }); var out = readout(q);
    function draw() {
      setVal(ctr, 'pl10-g', num(G0, 2) + ' turns/λ'); var c = C(), S = newSVG(w, q, 330, 'A flat surface that turns light aside'), svg = S.svg, fs = S.fs, W = Math.min(S.W, 640), H = 300, x0 = (S.W - W) / 2, s = Math.sin(rad(a)), cs = Math.cos(rad(a)), so = s + G0, gone = Math.abs(so) >= 1, co = gone ? 0 : Math.sqrt(1 - so * so), L = 44, k = 2 * Math.PI / L, nx = 220, ny = Math.round(220 * H / W), px = W / nx;
      raster(svg, x0, 10, W, H, nx, ny, function (i, j) { var x = (i + 0.5) * px - W / 2, z = (j + 0.5) * px - H / 2, v, b = [248, 250, 252]; if (z < 0) v = Math.cos(k * (s * x + cs * z)) * 0.85; else v = gone ? Math.cos(k * so * x) * Math.exp(-z * k * Math.sqrt(so * so - 1)) : Math.cos(k * (so * x + co * z)) * 0.85; var h = v > 0 ? [37, 99, 235] : [255, 255, 255], t = Math.abs(v) * 0.75; return [0, 1, 2].map(function (g) { return Math.round(b[g] + (h[g] - b[g]) * t); }); });
      var cx = S.W / 2, cy = 10 + H / 2, i, n = Math.floor(W / 20); for (i = 0; i < n; i++) { var x = x0 + (i + 0.5) * W / n, ph = 2 * Math.PI * G0 * (x - cx) / L; dot(svg, x, cy, 7, '#fef3c7', '#92400e'); line(svg, x, cy, x + 6 * Math.sin(ph), cy - 6 * Math.cos(ph), '#92400e', 2); } arrow(svg, cx - 125 * s, cy - 125 * cs, cx - 14 * s, cy - 14 * cs, RED, 3); if (!gone) arrow(svg, cx + 14 * so, cy + 14 * co, cx + 125 * so, cy + 125 * co, RED, 3);
      out.innerHTML = gone ? 'The delay grows too fast. <strong>No free wave fits any more</strong>, and what is left clings to the surface.' : 'Light comes in at ' + a + '° and goes on at <strong>' + num(deg(Math.asin(so)), 1) + '°</strong>. ' + (G0 === 0 ? 'With the same delay everywhere the surface is just a window.' : 'One full turn of delay every ' + num(1 / Math.abs(G0), 1) + ' wavelengths. ') + (a !== 0 && so * s < 0 ? 'It has gone to the side it came from, like negative refraction.' : ''); out.innerHTML += NOTE + 'Air on both sides. The clocks show the delay at each place. Reflected light and other losses are left out.</span>';
    }
    live(draw);
  }); };

  /* Figure: pillar */
  FIG['fig-pl10-pillar'] = function (figEl) { mk(figEl, function (q) {
    var b = 160, h = 600, l = 532, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'pl10-w', 'Width of the pillar', 80, 300, 5, b, 'nm', function (x) { b = x; draw(); }); sld(ctr, 'pl10-h', 'Height', 200, 1200, 20, h, 'nm', function (x) { h = x; draw(); }); sld(ctr, 'pl10-l', 'Colour', 450, 700, 5, l, 'nm', function (x) { l = x; draw(); }); var out = readout(q), n1 = 2.4;
    // lowest mode of a slab of width b, index n in air; used twice for a square pillar
    function slab(n, b, l) { if (n <= 1.00001) return 1; var k = 2 * Math.PI / l, lo = 1, hi = n, i; for (i = 0; i < 50; i++) { var m = (lo + hi) / 2, kx = k * Math.sqrt(n * n - m * m), g = k * Math.sqrt(Math.max(0, m * m - 1)), t = kx * b / 2; if (t < Math.PI / 2 && Math.tan(t) * kx < g) hi = m; else lo = m; } return (lo + hi) / 2; }
    function ne(b, l) { return slab(slab(n1, b, l), b, l); } function ph(b) { return (ne(b, l) - 1) * h / l; }
    function draw() {
      setVal(ctr, 'pl10-l', l + ' nm'); var c = C(), pn = panes(q, 2, 300, [1, 1.4]), S = newSVG(w, q, pn.H, 'A pillar and its delay by width'), svg = S.svg, fs = S.fs, top = Math.max(1.2, ph(300) * 1.05), o = ext(pn.P[1], { x0: 80, x1: 300, y0: 0, y1: top, xl: 'width (nm)', yl: 'delay (full turns)' }), ax = plotAxes(svg, c, fs, o), rg = ph(300) - ph(80), n = ne(b, l), p = ph(b); fplot(svg, ax, o, ph, { stroke: BLUE, 'stroke-width': 3 }, 120); box(svg, o.L, ax.Y(Math.min(top, ph(80) + 1)), o.R - o.L, ax.Y(ph(80)) - ax.Y(Math.min(top, ph(80) + 1)), AMBER, 0.14); txt(svg, o.R - 8, ax.Y(ph(80)) - 7, 'one full turn', { size: fs(9.5), fill: c.ink2, anchor: 'end' }); dot(svg, ax.X(b), ax.Y(p), 6, BLUE, c.surface);
      var B = pn.P[0], cx = B.x + B.w / 2, sc = 0.175, yb = 256, hh = h * sc, k = 2 * Math.PI / l, y0 = 24, W = Math.min(B.w - 12, 190), nx = 90, ny = 110, g = k * Math.sqrt(n * n - 1), kx = k * Math.sqrt(Math.max(0, n1 * n1 - n * n)) * 0.7; raster(svg, cx - W / 2, y0, W, yb - y0, nx, ny, function (i, j) { var x = Math.abs(i + 0.5 - nx / 2) / nx * W / sc, z = (yb - y0) * (1 - (j + 0.5) / ny) / sc, e = z < h, f = e ? (x < b / 2 ? Math.max(0.45, Math.cos(kx * x)) : Math.max(0.12, Math.cos(kx * b / 2) * Math.exp(-g * (x - b / 2)))) : 0.6, v = f * Math.cos(e ? k * n * z : k * (n * h + z - h)), bb = e && x < b / 2 ? [219, 234, 254] : [248, 250, 252], q0 = v > 0 ? [37, 99, 235] : [255, 255, 255], t = Math.abs(v) * 0.85; return [0, 1, 2].map(function (m) { return Math.round(bb[m] + (q0[m] - bb[m]) * t); }); }); box(svg, cx - b / 2 * sc, yb - hh, b * sc, hh, 'none', 0, '#1e3a8a'); box(svg, cx - W / 2, yb, W, 16, '#cbd5e1'); txt(svg, cx, yb + 12, 'glass', { size: fs(9), fill: '#1e293b' });
      out.innerHTML = 'In the pillar the light feels an index of <strong>' + num(n, 2) + '</strong> and lags behind by <strong>' + num(p, 2) + ' turns</strong>. ' + (rg >= 1 ? 'From the narrowest to the widest pillar the delay changes by ' + num(rg, 2) + ' turns. <strong>Every phase can be made.</strong>' : 'From the narrowest to the widest it changes by only ' + num(rg, 2) + ' turns. Some phases are missing: the pillars are too short.') + NOTE + 'Simplified: a single square pillar of titanium dioxide (index 2.4) in air as a light guide, only its lowest wave and without neighbours or reflections.</span>';
    }
    live(draw);
  }); };

  /* Figure: metalens */
  FIG['fig-pl10-focus'] = function (figEl) { mk(figEl, function (q) {
    var l = 532, st = 0, f = 60, w = div('', q), ctr = div('fig-controls', q), LV = [0, 8, 4, 2], set = buttons(ctr, ['Any delay', '8 steps', '4 steps', '2 steps'], function (i) { st = i; draw(); }); sld(ctr, 'pl10-c', 'Colour of the light', 450, 680, 2, l, 'nm', function (x) { l = x; draw(); }); sld(ctr, 'pl10-f', 'Focus built in for 532 nm', 30, 90, 5, f, 'µm', function (x) { f = x; draw(); }); var out = readout(q), D = 40, N = 200;
    function field(x, z, P) { var k = 2 * Math.PI / (l / 1000), re = 0, im = 0, i; for (i = 0; i < N; i++) { var u = P[i][0] - x, r = Math.sqrt(u * u + z * z), a = k * r + P[i][1], m = z / r / Math.sqrt(r); re += m * Math.cos(a); im += m * Math.sin(a); } return re * re + im * im; }
    function draw() {
      set(st); setVal(ctr, 'pl10-c', l + ' nm'); var P = [], i; for (i = 0; i < N; i++) { var x = (i + 0.5) / N * D - D / 2, t = -(Math.sqrt(x * x + f * f) - f) / 0.532, s = LV[st]; t -= Math.floor(t); if (s) t = Math.round(t * s) / s; P.push([x, 2 * Math.PI * t]); }
      var c = C(), S = newSVG(w, q, 290, 'Light behind a flat lens'), svg = S.svg, fs = S.fs, o = { L: 40, R: S.W - 14, T: 14, B: 246, x0: 0, x1: 130, y0: -24, y1: 24, xl: 'distance behind the lens (µm)', yl: '' }, nx = 150, ny = 64, V = [], mx = 0, j, bz = [0, 0], tot = 0; for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var z = 2 + (i + 0.5) / nx * 128, v = field(24 - (j + 0.5) / ny * 48, z, P); V.push(v); if (v > mx) mx = v; } for (i = 10; i <= 130; i += 0.5) { var ax0 = field(0, i, P); if (ax0 > bz[1]) bz = [i, ax0]; }
      var col = rgbOf(wave(l)), cm = Math.max.apply(null, col); raster(svg, o.L, o.T, o.R - o.L, o.B - o.T, nx, ny, function (i, j) { var v = Math.pow(Math.min(1, V[j * nx + i] / bz[1]), 0.4); return [0, 1, 2].map(function (g) { return Math.round(255 * (v < 0.7 ? col[g] / cm * v / 0.7 : col[g] / cm + (1 - col[g] / cm) * (v - 0.7) / 0.3)); }); }); var ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 130, 6), yt: [] })), y; for (i = 0; i < 40; i++) { y = ax.Y(-20 + i + 0.5); box(svg, o.L - 14, y - 2, 4 + 10 * ((P[Math.floor(i * N / 40)][1] / 2 / Math.PI) % 1), 3.6, '#64748b'); } line(svg, ax.X(f), o.T, ax.X(f), o.B, '#fff', 1.2, '4 4');
      out.innerHTML = 'With <strong>' + l + ' nm</strong> the light is brightest <strong>' + num(bz[0], 1) + ' µm</strong> behind the lens' + (Math.abs(bz[0] - f) < 1.6 ? ', close to where it was meant to be.' : ', ' + num(Math.abs(bz[0] - f), 1) + ' µm ' + (bz[0] > f ? 'too far away.' : 'too close.')) + ' ' + (st === 0 ? '' : st === 3 ? 'With only two steps part of the light goes astray.' : 'With ' + LV[st] + ' steps the focus hardly suffers.') + NOTE + 'Flat lens of 40 µm in width, seen from the side and calculated from 200 small waves (one direction only, so a line focus). Dashed: the focus planned for 532 nm. Brightness brightened in the dark parts.</span>';
    }
    live(draw);
  }); };

  /* Figure: hologram */
  FIG['fig-pl10-holo'] = function (figEl) { mk(figEl, function (q) {
    var it = 12, st = 0, w = div('', q), ctr = div('fig-controls', q), LV = [0, 4, 2], set = buttons(ctr, ['Any delay', '4 steps', '2 steps'], function (i) { st = i; draw(); }); sld(ctr, 'pl10-i', 'Rounds', 0, 40, 1, it, '', function (x) { it = x; draw(); }); var out = readout(q), n = 64, T = new Float64Array(n * n), i, j, sum = 0, rn = warm(11), P0 = [];
    // the picture: a star beside the middle
    for (j = 0; j < n; j++) for (i = 0; i < n; i++) { var x = i - 45, y = j - 19, r = Math.hypot(x, y), th = Math.atan2(x, -y), u = ((th / (2 * Math.PI / 5)) % 1 + 1.5) % 1 - 0.5, R = 5.6 / (0.5 + 1.0 * (0.5 - Math.abs(Math.abs(u) - 0.5 + 0.5 - 0.0) + 0.0) + 0.0); R = 13.5 / (1 + 3.4 * Math.abs(u)); if (r < R) { T[j * n + i] = 1; sum++; } P0.push(2 * Math.PI * rn()); } var am = Math.sqrt(n * n / sum);
    function fft1(re, im, o, s, inv) { var i, j = 0, k, m, L; for (i = 1; i < n; i++) { k = n >> 1; while (j & k) { j ^= k; k >>= 1; } j |= k; if (i < j) { var a = re[o + i * s]; re[o + i * s] = re[o + j * s]; re[o + j * s] = a; a = im[o + i * s]; im[o + i * s] = im[o + j * s]; im[o + j * s] = a; } } for (L = 2; L <= n; L <<= 1) { var g = (inv ? 2 : -2) * Math.PI / L; for (m = 0; m < L / 2; m++) { var c = Math.cos(g * m), d = Math.sin(g * m); for (i = m; i < n; i += L) { var p = o + i * s, q0 = p + L / 2 * s, tr = re[q0] * c - im[q0] * d, ti = re[q0] * d + im[q0] * c; re[q0] = re[p] - tr; im[q0] = im[p] - ti; re[p] += tr; im[p] += ti; } } } }
    function fft(re, im, inv) { var i; for (i = 0; i < n; i++) fft1(re, im, i * n, 1, inv); for (i = 0; i < n; i++) fft1(re, im, i, n, inv); for (i = 0; i < n * n; i++) { re[i] /= n; im[i] /= n; } }
    function draw() {
      set(st); var re = new Float64Array(n * n), im = new Float64Array(n * n), ph = new Float64Array(n * n), i, k, s = LV[st]; for (i = 0; i < n * n; i++) { re[i] = am * T[i] * Math.cos(P0[i]); im[i] = am * T[i] * Math.sin(P0[i]); } fft(re, im, true); function flat() { for (i = 0; i < n * n; i++) { var t = Math.atan2(im[i], re[i]) / 2 / Math.PI; t -= Math.floor(t); if (s) t = (Math.round(t * s) % s) / s; ph[i] = t; re[i] = Math.cos(2 * Math.PI * t); im[i] = Math.sin(2 * Math.PI * t); } } flat();
      for (k = 0; k < it; k++) { fft(re, im, false); for (i = 0; i < n * n; i++) { var m = Math.hypot(re[i], im[i]) || 1; re[i] *= am * T[i] / m; im[i] *= am * T[i] / m; } fft(re, im, true); flat(); } fft(re, im, false);
      var I = new Float64Array(n * n), inn = 0, tot = 0, sd = 0; for (i = 0; i < n * n; i++) { I[i] = re[i] * re[i] + im[i] * im[i]; tot += I[i]; if (T[i]) inn += I[i]; } var av = inn / sum; for (i = 0; i < n * n; i++) if (T[i]) sd += Math.pow(I[i] / av - 1, 2); sd = Math.sqrt(sd / sum);
      var c = C(), pn = panes(q, 2, 260), S = newSVG(w, q, pn.H, 'Pattern of delays and the picture it makes'), svg = S.svg, fs = S.fs; pn.P.forEach(function (B, z) { var W = Math.min(B.w - 16, 224), x = B.x + (B.w - W) / 2, y = B.T || 16; raster(svg, x, y, W, W, n, n, function (i, j) { if (!z) { var t = ph[j * n + i] * 2 * Math.PI; return [0, 1, 2].map(function (g) { return Math.round(128 + 105 * Math.cos(t - g * 2.094)); }); } var v = Math.min(1, Math.pow(I[j * n + i] / av / 1.6, 0.7)); return [Math.round(255 * v), Math.round(70 * v * v), Math.round(40 * v * v)]; }); txt(svg, x + W / 2, y + W + 15, z ? 'picture far behind the surface' : 'delay at each place (one turn = all colours)', { size: fs(9.5), fill: c.ink2 }); });
      out.innerHTML = 'After <strong>' + it + ' rounds</strong> ' + Math.round(100 * inn / tot) + '% of the light lands in the star, with a graininess of ' + Math.round(100 * sd) + '%. ' + (st === 2 ? 'With two steps a <strong>second star</strong> appears, turned by half a turn. The surface cannot tell left from right.' : it === 0 ? 'The first guess is still very grainy.' : it < 6 ? 'It gets better with every round.' : 'More rounds hardly help any more.') + NOTE + 'Calculated with the method of Gerchberg and Saxton for 64 × 64 places in even laser light.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-pl10'] = function (figEl) { quiz(figEl, [
    ['What does a lens have to do with light?', 'Delay it by the right amount at each place', 'Make it brighter', 'Colour it', 'Heat it', 'So that all waves arrive in step.'],
    ['Why is a thin layer enough?', 'A wave repeats after every full turn', 'Light is weak', 'Glass is expensive', 'The layer is warm', 'One can throw the full turns away.'],
    ['When does a flat surface turn light aside?', 'When the delay grows along it', 'When it is wet', 'When it is thick', 'Never', 'The steeper, the larger the angle.'],
    ['How does a wide pillar differ from a narrow one?', 'It delays light more', 'It is taller', 'It is hotter', 'It lets no light through', 'More of the light runs inside the material.'],
    ['Why did one move from gold to titanium dioxide and silicon?', 'They swallow much less light', 'They are prettier', 'Gold does not exist any more', 'They are softer', 'Above all in visible and infrared light.'],
    ['What is the greatest weakness of simple flat lenses?', 'Each colour has another focus', 'They break', 'They are too heavy', 'They work only in the dark', 'Blue is focused farther away than red.'],
    ['Who cut lenses into rings for lighthouses?', 'Augustin-Jean Fresnel', 'Isaac Newton', 'Max Planck', 'Marie Curie', 'In 1822.'],
    ['How does one find the pattern for a hologram?', 'By calculating to and fro between surface and picture', 'By guessing once', 'By painting', 'With a ruler', 'Each round improves it.'],
    ['How small were the colour points printed in Singapore?', '250 nanometres', '1 millimetre', '10 centimetres', '1 nanometre', 'As fine as light can resolve.'],
    ['Where is plasmonics worthwhile?', 'Where light must be small and the way short', 'For cables across the ocean', 'For heating houses', 'Nowhere', 'Its losses forbid long distances.']
  ]); };
})();
