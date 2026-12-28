/* ==========================================================================
   RNLearn — Plasmonics: Light at the Nanoscale | Catch, Shine or Burn, Part 8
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
  var SER_PART = 8;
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
  var ERAS = [{ name: 'Antennas', color: '#7c3aed' }, { name: 'Heat', color: '#dc2626' }, { name: 'Gain and loss', color: '#0d9488' }];
  var EVENTS = [
    { year: '1946', icon: '📝', era: 0, sec: 3, title: 'Purcell’s note', text: 'Edward Purcell shows that the surroundings change how fast something radiates.' },
    { year: '2003', icon: '🎗️', era: 1, sec: 6, title: 'Heat against tumours', text: 'Leon Hirsch, Naomi Halas, Jennifer West and colleagues heat tumours in mice with gold shells and light.' },
    { year: '2003', icon: '💡', era: 2, sec: 7, title: 'The idea of the spaser', text: 'David Bergman and Mark Stockman propose a laser for plasmons.' },
    { year: '2005', icon: '📡', era: 0, sec: 1, title: 'A dipole for light', text: 'Peter Mühlschlegel and colleagues build gold antennas with a gap.' },
    { year: '2006', icon: '🎯', era: 0, sec: 4, title: 'The best distance', text: 'Pascal Anger, Palash Bharadwaj and Lukas Novotny measure how gold brightens and quenches one molecule.' },
    { year: '2009', icon: '💾', era: 1, sec: 6, title: 'Writing with heat', text: 'William Challener and colleagues write magnetic data with a plasmonic spot.' },
    { year: '2010', icon: '➡️', era: 0, sec: 5, title: 'Light with a direction', text: 'Alberto Curto, Niek van Hulst and colleagues steer the light of a quantum dot with five gold rods.' },
    { year: '2019', icon: '🏥', era: 1, sec: 6, title: 'First patients', text: 'Ardeshir Rastinehad and colleagues treat 16 men with gold shells and infrared light.' }
  ];
  FIG['fig-pl8-timeline'] = function (figEl) {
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
  /* Figure: emitter before a mirror */
  FIG['fig-pl8-mirror'] = function (figEl) { mk(figEl, function (q) {
    var k = 0, d = 150, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Silver', 'Gold', 'Perfect mirror'], function (i) { k = i; draw(); }); sld(ctr, 'pl8-d', 'Distance from the metal', 3, 700, 1, d, 'nm', function (x) { d = x; draw(); }); var out = readout(q), L = 612, Z = {}, k0 = 2 * Math.PI / L;
    // reflection of the plane and evanescent waves the emitter sends down: angles first, then u with sin θ = cosh u
    function tab(k) {
      if (Z[k]) return Z[k]; var e = k < 2 ? eps(['Ag', 'Au'][k], L) : null, A = [], B = [], i, u; function fr(s2, l1) { if (!e) return [[1, 0], [-1, 0]]; var l2 = csqrt(csub(e, [s2, 0])), a = cmul(e, l1), rs = cdiv(csub(l1, l2), cadd(l1, l2)); return [cdiv(csub(a, l2), cadd(a, l2)), rs]; }
      for (i = 0; i < 300; i++) { var t = (i + 0.5) / 300 * Math.PI / 2, s = Math.sin(t), l = Math.cos(t), f = fr(s * s, [l, 0]); A.push([s, l, f[0], f[1], Math.PI / 600]); } for (u = 0; u < 7;) { var h = u < 1 ? 0.002 : 0.02, m = u + h / 2, S = Math.cosh(m), g = Math.sinh(m), v = fr(S * S, [0, g]); B.push([S, g, v[0], v[1], h]); u += h; } return (Z[k] = [A, B]);
    }
    function rate(k, d) { var T = tab(k), p = 0, a = 0, rp = 0, ra = 0; T[0].forEach(function (z) { var ph = cexp([0, 2 * k0 * d * z[1]]), P = cmul(z[2], ph), Q = cmul(z[3], ph), s = z[0], l2 = z[1] * z[1]; p += 1.5 * s * s * s * P[0] * z[4]; a += 0.75 * s * (Q[0] - l2 * P[0]) * z[4]; rp += 0.75 * s * s * s * cabs2(cadd([1, 0], P)) * z[4]; ra += 0.375 * s * (cabs2(cadd([1, 0], Q)) + l2 * cabs2(csub([1, 0], P))) * z[4]; }); T[1].forEach(function (z) { var E = Math.exp(-2 * k0 * d * z[1]) * z[4], s = z[0]; p += 1.5 * s * s * s * z[2][1] * E; a += 0.75 * s * (z[3][1] + z[1] * z[1] * z[2][1]) * E; }); return [(1 + p + 2 * (1 + a)) / 3, (rp + 2 * ra) / 3]; }
    function draw() {
      set(k); var c = C(), pn = panes(q, 2, 300, [1, 1.5]), S = newSVG(w, q, pn.H, 'A molecule in front of a mirror and its lifetime by distance'), svg = S.svg, fs = S.fs, P = [], Q = [], x; for (x = 3; x <= 700; x += x < 40 ? 2 : 6) { var r = rate(k, x); P.push([x, 1 / r[0]]); Q.push([x, r[1] / r[0]]); } var o = ext(pn.P[1], { x0: 0, x1: 700, y0: 0, y1: 1.4, xl: 'distance (nm)', yl: 'compared with free space' }), ax = plotAxes(svg, c, fs, o); line(svg, o.L, ax.Y(1), o.R, ax.Y(1), c.muted, 1.2, '5 4'); poly(svg, Q, ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 2.2 }); poly(svg, P, ax.X, ax.Y, { stroke: RED, 'stroke-width': 3 }); var f = rate(k, d), t = 1 / f[0], y = f[1] / f[0]; dot(svg, ax.X(d), ax.Y(t), 6, RED, c.surface); dot(svg, ax.X(d), ax.Y(y), 5, AMBER, c.surface); vleg(svg, [[RED, 'lifetime'], [AMBER, 'share that gets out as light']], o.R - 172, o.B - 28, fs, c.ink2);
      var B = pn.P[0], x0 = B.x + 6, W = B.w - 12, yb = 250, sc = 200 / 700, ym = yb - d * sc, cl, i; box(svg, x0, 20, W, yb - 20, '#0b1020'); cl = clipG(svg, x0, 20, W, yb - 20); for (i = 1; i <= 6; i++) el('circle', { cx: x0 + W / 2, cy: ym, r: i * L / 2 * sc * 0.5, fill: 'none', stroke: '#fbbf24', 'stroke-width': 2, 'stroke-opacity': 0.75 * Math.min(1, y) / i }, cl); dot(svg, x0 + W / 2, ym, 6, '#fde047'); box(svg, x0, yb, W, 18, k === 0 ? '#94a3b8' : k === 1 ? '#eab308' : '#e2e8f0');
      out.innerHTML = 'At <strong>' + d + ' nm</strong> the molecule lives <strong>' + (t < 0.1 ? 'only ' + p2(100 * t) + '%' : num(t, 2) + ' times') + '</strong> ' + (t < 0.1 ? 'of its usual time' : 'as long as in free space') + ', and ' + Math.round(100 * y) + '% of its energy gets out as light. ' + (k < 2 && y < 0.1 ? 'The metal swallows nearly everything.' : k < 2 && d < 60 ? 'Part of it goes into surface plasmons.' : t > 1.05 ? 'The echo comes out of step and holds it back.' : t < 0.95 ? 'The echo comes in step and drives it on.' : 'The echo has hardly any effect.') + NOTE + 'Calculated for red light of 612 nm in air and a molecule pointing in all directions in turn, which by itself would turn all its energy into light.</span>';
    }
    live(draw);
  }); };

  /* Figure: best distance */
  FIG['fig-pl8-sweet'] = function (figEl) { mk(figEl, function (q) {
    var d = 60, g = 5, y0 = 10, l = 560, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'pl8-g', 'Distance from the ball', 1, 60, 0.5, g, 'nm', function (x) { g = x; draw(); }); sld(ctr, 'pl8-s', 'Diameter of the ball', 20, 80, 5, d, 'nm', function (x) { d = x; draw(); }); sld(ctr, 'pl8-y', 'Yield of the dye alone', 1, 100, 1, y0, '%', function (x) { y0 = x; draw(); }); sld(ctr, 'pl8-l', 'Laser', 480, 700, 5, l, 'nm', function (x) { l = x; draw(); }); var out = readout(q);
    function al(e, n, a) { return cscl(cdiv(cscl(csub(e, [1.777, 0]), n), cadd(cscl(e, n), [(n + 1) * 1.777, 0])), Math.pow(a, 2 * n + 1)); }
    function dress(A, k) { return cdiv(A, csub([1, 0], cmul([0, 2 / 3 * k * k * k], A))); }
    function F(g) { var a = d / 2, r = a + g, l2 = l + 25, k1 = 2 * Math.PI * 1.333 / l, k2 = 2 * Math.PI * 1.333 / l2, e1 = eps('Au', l), e2 = eps('Au', l2), ex = cabs2(cadd([1, 0], cscl(dress(al(e1, 1, a), k1), 2 / r / r / r))), rd = cabs2(cadd([1, 0], cscl(dress(al(e2, 1, a), k2), 2 / r / r / r))), nr = 0, n; for (n = 1; n < 80; n++) nr += (n + 1) * (n + 1) * al(e2, n, a)[1] / Math.pow(r, 2 * n + 4); nr *= 1.5 / (k2 * k2 * k2); var y = y0 / 100, Y = rd / (rd + nr + (1 - y) / y); return [ex, Y, ex * Y / y]; }
    function draw() {
      setVal(ctr, 'pl8-l', l + ' nm'); var c = C(), pn = panes(q, 2, 300, [1, 1.4]), S = newSVG(w, q, pn.H, 'A molecule beside a gold ball and its brightness by distance'), svg = S.svg, fs = S.fs, P = [], Q = [], R = [], x, bt = [0, 0]; for (x = 1; x <= 60; x += 0.5) { var f = F(x); P.push([x, f[2]]); Q.push([x, f[0]]); R.push([x, 100 * f[1]]); if (f[2] > bt[1]) bt = [x, f[2]]; } var mx = Math.max.apply(null, P.concat(Q).map(function (z) { return z[1]; })) * 1.08, H = pn.P[1], o = ext(H, { x0: 0, x1: 60, y0: 0, y1: Math.max(1.5, mx), xl: 'distance (nm)', yl: 'times as much as alone' }), ax = plotAxes(svg, c, fs, o), f2 = F(g); hline(svg, ax, o, 1, c.faint); poly(svg, Q, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2, 'stroke-dasharray': '6 4' }); poly(svg, P, ax.X, ax.Y, { stroke: RED, 'stroke-width': 3 }); dot(svg, ax.X(g), ax.Y(f2[2]), 6, RED, c.surface); vleg(svg, [[BLUE, 'how often excited', '6 4'], [RED, 'brightness']], o.R - 124, o.T + 10, fs, c.ink2);
      var B = pn.P[0], sc = Math.min(1.6, (B.w - 20) / 145), cx = B.x + 10 + 42 * sc, cy = 135, mx2 = cx + (d / 2 + g) * sc, b = Math.min(1, Math.pow(f2[2] / Math.max(bt[1], 1.5), 0.7)); box(svg, B.x + 4, 20, B.w - 8, 230, '#0b1020'); [22, 14, 8].forEach(function (r) { dot(svg, mx2, cy, r, '#fde047').setAttribute('fill-opacity', 0.3 * b); }); dot(svg, cx, cy, d / 2 * sc, GOLD); dot(svg, mx2, cy, 3.5, b > 0.3 ? '#fef9c3' : '#a16207');
      out.innerHTML = 'At <strong>' + num(g, 1) + ' nm</strong> the molecule is excited ' + num(f2[0], 1) + ' times as often, and ' + p2(100 * f2[1]) + '% of that becomes light (alone: ' + y0 + '%). All in all it is <strong>' + p2(f2[2]) + ' times</strong> as bright. ' + (bt[1] < 1.1 ? 'With these settings the ball only harms.' : 'The best distance would be ' + num(bt[0], 1) + ' nm with ' + num(bt[1], 1) + ' times. ' + (g < bt[0] * 0.6 ? 'Too close: the metal swallows it.' : '')) + NOTE + 'Simplified calculation for a ball smaller than the wavelength, in water, with the molecule pointing at the ball and light swinging in the same direction. Its light is 25 nm redder than the laser.</span>';
    }
    live(draw);
  }); };

  /* Figure: Yagi–Uda */
  FIG['fig-pl8-yagi'] = function (figEl) { mk(figEl, function (q) {
    var n = 3, s = 0.25, rf = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['With reflector', 'Without'], function (i) { rf = 1 - i; draw(); }); sld(ctr, 'pl8-n', 'Directors in front', 0, 6, 1, n, '', function (x) { n = x; draw(); }); sld(ctr, 'pl8-a', 'Spacing', 0.12, 0.6, 0.01, s, 'wavelengths', function (x) { s = x; draw(); }); var out = readout(q), k = 2 * Math.PI;
    function solve() { var X = [], D = [], i, j, m; if (rf) { X.push(-s); D.push(-0.9); } X.push(0); D.push(0); for (i = 1; i <= n; i++) { X.push(i * s); D.push(1.6); } var N = X.length, M = []; for (i = 0; i < N; i++) { var a = cdiv([6 * Math.PI, 0], [D[i], -1.15]), R = []; for (j = 0; j < N; j++) { if (i === j) { R.push([1, 0]); continue; } var r = k * Math.abs(X[i] - X[j]), g = cscl(cmul(cexp([0, r]), [1 - 1 / r / r, 1 / r]), 1 / (4 * Math.PI * r)); R.push(cscl(cmul(a, g), -1)); } R.push(X[i] === 0 ? a : [0, 0]); M.push(R); }
      for (i = 0; i < N; i++) for (j = 0; j < N; j++) if (j !== i) { var t = cdiv(M[j][i], M[i][i]); for (m = i; m <= N; m++) M[j][m] = csub(M[j][m], cmul(t, M[i][m])); } return [X, M.map(function (R, i) { return cdiv(R[N], R[i]); })]; }
    function draw() {
      set(1 - rf); setVal(ctr, 'pl8-a', num(s, 2) + ' λ'); var A = solve(), X = A[0], p = A[1], c = C(), pn = panes(q, 2, 300, [1.1, 1]), S = newSVG(w, q, pn.H, 'A row of rods and the directions of its light'), svg = S.svg, fs = S.fs; function I(u) { var z = [0, 0]; X.forEach(function (x, i) { z = cadd(z, cmul(p[i], cexp([0, -k * x * u]))); }); return cabs2(z); }
      var tot = 0, i, j; for (i = 0; i < 90; i++) { var u = -1 + (i + 0.5) / 45; tot += I(u) * (1 + u * u) / 2; } tot /= 90; var fw = I(1) / tot, bw = I(-1) / tot, mx = 0; for (i = 0; i <= 180; i++) mx = Math.max(mx, I(Math.cos(rad(i))));
      var B = pn.P[0], W = B.w - 12, H = 220, x0 = B.x + 6, sc = 3.4, cx0 = (X[0] + X[X.length - 1]) / 2; raster(svg, x0, 26, W, H, 140, Math.round(140 * H / W), function (i, j) { var x = ((i + 0.5) / 140 - 0.5) * sc + cx0 + 0.25, y = ((j + 0.5) / 140 - 0.5 * H / W) * sc, z = [0, 0]; X.forEach(function (xx, m) { var r = Math.max(0.08, Math.hypot(x - xx, y)); z = cadd(z, cscl(cmul(p[m], cexp([0, k * r])), 1 / Math.sqrt(r))); }); var v = z[0] / Math.sqrt(mx) * 0.8, t = Math.min(1, Math.abs(v)), b = [12, 16, 32], h = v > 0 ? [96, 165, 250] : [248, 113, 113]; return [0, 1, 2].map(function (m) { return Math.round(b[m] + (h[m] - b[m]) * t); }); }); X.forEach(function (x) { var xx = x0 + W * ((x - cx0 - 0.25) / sc + 0.5); dot(svg, xx, 26 + H / 2, 4, x === 0 ? '#fde047' : x < 0 ? '#fff' : GOLD, '#0b1020'); });
      var Q = pn.P[1], cx = Q.x + Q.w / 2, cy = (Q.T + Q.B) / 2, R = Math.min(105, Q.w / 2 - 34), P = []; [0.5, 1].forEach(function (f) { el('circle', { cx: cx, cy: cy, r: R * f, fill: 'none', stroke: c.line || c.faint, 'stroke-opacity': 0.6 }, svg); }); for (i = 0; i < 360; i += 2) { var v = I(Math.cos(rad(i))) / mx; P.push([cx + R * v * Math.cos(rad(i)), cy - R * v * Math.sin(rad(i))]); } shape(svg, P, { fill: RED, 'fill-opacity': 0.18, stroke: RED, 'stroke-width': 2.5 }); txt(svg, cx + R + 4, cy + 4, 'front', { size: fs(9.5), fill: c.ink2, anchor: 'start' }); txt(svg, cx - R - 4, cy + 4, 'back', { size: fs(9.5), fill: c.ink2, anchor: 'end' });
      var fb = fw / bw; out.innerHTML = 'Forward goes <strong>' + num(fw, 1) + ' times</strong> as much light as from a source that shines evenly to all sides, backward ' + num(bw, 1) + ' times. ' + (fb > 6 ? '<strong>The antenna has a clear direction.</strong>' : fb > 1.6 ? 'There is a preference for the front.' : fb < 0.6 ? 'It now shines mainly backward!' : 'Front and back are almost equal.') + NOTE + 'Each rod is treated as a small dipole pointing out of the picture. Yellow: the rod with the emitter, white: the reflector, gold: the directors. Typical detuning, not the values of the experiment.</span>';
    }
    live(draw);
  }); };

  /* Figure: heat */
  FIG['fig-pl8-heat'] = function (figEl) { mk(figEl, function (q) {
    var k = 0, d = 40, lp = 0, ln = 10.5, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['One ball', 'A drop full'], function (i) { k = i; setR(ctr, 'pl8-p', i ? -5 : 0); lp = i ? -5 : 0; draw(); }); sld(ctr, 'pl8-p', 'Light', -7, 1, 0.1, lp, '', function (x) { lp = x; draw(); }); sld(ctr, 'pl8-r', 'Diameter of the balls', 10, 100, 5, d, 'nm', function (x) { d = x; draw(); }); sld(ctr, 'pl8-c', 'Balls per millilitre', 8, 12, 0.1, ln, '', function (x) { ln = x; draw(); }); var out = readout(q), KW = 0.6;
    function draw() {
      set(k); var I = Math.pow(10, lp) * 1e9, sg = mie(eps('Au', 532), d, 532, 1.333).abs * Math.PI * d * d / 4 * 1e-18, a = d / 2 * 1e-9, P1 = sg * I, T1 = P1 / (4 * Math.PI * KW * a), n = Math.pow(10, ln) * 1e6, R = 1.5e-3, tau = 4 / 3 * n * sg * R, PT = Math.PI * R * R * I * (1 - Math.exp(-tau)), T2 = 3 * PT / (8 * Math.PI * KW * R), c = C(); setVal(ctr, 'pl8-p', lp < -3 ? p2(I / 1e4) + ' W/cm²' : p2(I / 1e9) + ' mW/µm²'); setVal(ctr, 'pl8-c', sci(n / 1e6, 2));
      function T(r) { return k ? (r < R ? PT / (8 * Math.PI * KW * R) * (3 - r * r / R / R) : PT / (4 * Math.PI * KW * r)) : r < a ? T1 : T1 * a / r; } var u = k ? 1e-3 : 1e-9, xm = k ? 6 : 300, top = k ? T2 : T1, pn = panes(q, 2, 290, [1, 1.3]), S = newSVG(w, q, pn.H, 'Temperature around heated gold'), svg = S.svg, fs = S.fs, o = ext(pn.P[1], { x0: 0, x1: xm, y0: 0, y1: Math.max(1e-6, top) * 1.12, xl: k ? 'distance from the middle (mm)' : 'distance from the middle (nm)', yl: 'warmer by (K)' }), ax = plotAxes(svg, c, fs, o); fplot(svg, ax, o, function (x) { return T(x * u); }, { stroke: RED, 'stroke-width': 3 }, 400); vline(svg, ax, o, k ? 1.5 : d / 2, c.faint);
      var B = pn.P[0], W = Math.min(B.w - 12, 230), x0 = B.x + (B.w - W) / 2, sp = k ? 8 : 300; raster(svg, x0, 26, W, W, 90, 90, function (i, j) { var r = Math.hypot(i + 0.5 - 45, j + 0.5 - 45) / 90 * sp; return fire(0.05 + 0.9 * T(r * u) / Math.max(top, 25)); }); if (k) el('circle', { cx: x0 + W / 2, cy: 26 + W / 2, r: 1.5 / sp * W, fill: 'none', stroke: '#fff', 'stroke-dasharray': '4 3' }, svg); else dot(svg, x0 + W / 2, 26 + W / 2, d / 2 / sp * W, GOLD); line(svg, x0 + 10, 14 + W, x0 + 10 + W * (k ? 1 / 8 : 1 / 3), 14 + W, '#fff', 3); txt(svg, x0 + 10, 6 + W, k ? '1 mm' : '100 nm', { size: fs(9.5), fill: '#fff', anchor: 'start' });
      out.innerHTML = k ? 'In the middle the drop gets <strong>' + p2(T2) + ' degrees</strong> warmer. Each single ball sticks out by only ' + sci(T1, 1) + ' degrees. All warm the water <strong>together</strong>. ' + (T2 > 63 ? 'It would boil.' : T2 > 12 ? 'In a body this would kill cells.' : 'A pleasant warmth at most.') : 'The surface of the ball is <strong>' + p2(T1) + ' degrees</strong> warmer than the water, 100 nm from the middle it is still ' + p2(T(1e-7)) + ' degrees. ' + (T1 > 200 ? 'So close to the gold the water would turn into vapour.' : T1 < 1 ? 'Hardly a noticeable effect.' : 'Heat for a place no larger than a virus.'); out.innerHTML += NOTE + 'Steady state in water with green light of 532 nm. ' + (k ? 'Drop of 3 mm within water at rest (dashed). It takes minutes to get there.' : 'It takes only some nanoseconds to get there.') + '</span>';
      ctr.querySelector('#pl8-c').disabled = !k;
    }
    live(draw);
  }); };

  FIG['fig-quiz-pl8'] = function (figEl) { quiz(figEl, [
    ['What does an optical antenna do?', 'It gathers light into a small place or sends it out from there', 'It makes electricity for the house', 'It produces light from nothing', 'It cools the metal', 'Like a radio antenna, only much smaller.'],
    ['Why is it shorter than the radio formula says?', 'The electrons in metal follow light sluggishly', 'Gold is heavy', 'Light is slower than radio', 'It is cut off', 'Novotny gave a rule for it.'],
    ['What does a mirror do to a glowing molecule?', 'It changes how long it lives', 'Nothing', 'It paints it', 'It makes it heavier', 'Its own echo speeds it up or holds it back.'],
    ['What happens a few nanometres from metal?', 'The metal swallows the energy and the light goes out', 'The molecule becomes ever brighter', 'The molecule melts', 'Time stands still', 'This is called quenching.'],
    ['Which dye gains most from an antenna?', 'A poor one', 'A perfect one', 'All the same', 'None', 'A perfect one can only become faster, not better.'],
    ['How do several rods steer light?', 'Their waves add up in front and cancel out behind', 'They reflect like walls', 'They absorb the rest', 'They turn', 'It depends on phase.'],
    ['How does the temperature around a small ball fall?', 'As one over the distance', 'Not at all', 'By half with each metre', 'It rises', 'At ten radii a tenth is left.'],
    ['Why do many balls heat so well?', 'Their small contributions add up over long distances', 'Each one gets very hot', 'They rub against each other', 'They burn', 'Each on its own hardly sticks out.'],
    ['What does heat do in a modern hard drive?', 'It makes a stubborn magnet easy to write for a moment', 'It deletes everything', 'It dries the disk', 'It drives the motor', 'The spot is a few tens of nanometres wide.'],
    ['What limits plasmons on chips?', 'They lose their energy after some micrometres', 'They are too slow', 'They are too large', 'They are forbidden', 'Half the energy sits in moving electrons.']
  ]); };
})();
