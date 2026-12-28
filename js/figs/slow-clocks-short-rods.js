/* ==========================================================================
   RNLearn — Relativity from Scratch | Slow Clocks, Short Rods, Part 3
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

  /* Relativity series helpers */
  // one Runge–Kutta step for y' = f(y, t)
  function rk4(f, y, t, h) {
    var n = y.length, a = f(y, t), i, u = new Array(n), b, c, d;
    for (i = 0; i < n; i++) u[i] = y[i] + h / 2 * a[i]; b = f(u, t + h / 2); u = new Array(n);
    for (i = 0; i < n; i++) u[i] = y[i] + h / 2 * b[i]; c = f(u, t + h / 2); u = new Array(n);
    for (i = 0; i < n; i++) u[i] = y[i] + h * c[i]; d = f(u, t + h); u = new Array(n);
    for (i = 0; i < n; i++) u[i] = y[i] + h / 6 * (a[i] + 2 * b[i] + 2 * c[i] + d[i]);
    return u;
  }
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
  function speed(v) { return v < 1e-3 ? p2(v * 1e6) + ' µm/s' : v < 0.01 ? p2(v * 1e3) + ' mm/s' : v < 1 ? p2(v * 100) + ' cm/s' : p2(v) + ' m/s'; }
  // the factor by which moving clocks run slow; b is the speed as a share of the speed of light
  function gam(b) { return 1 / Math.sqrt(1 - b * b); }
  // a round clock with one hand; t in turns
  function clock(svg, x, y, r, t, col, c) { dot(svg, x, y, r, c.surface, col); for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; line(svg, x + r * 0.82 * Math.sin(a), y - r * 0.82 * Math.cos(a), x + r * 0.93 * Math.sin(a), y - r * 0.93 * Math.cos(a), c.muted, 1); } line(svg, x, y, x + r * 0.72 * Math.sin(2 * Math.PI * t), y - r * 0.72 * Math.cos(2 * Math.PI * t), col, 2.4); dot(svg, x, y, 2, col); }
  /* Series map */
  var SER_PART = 3;
  var SER_SLUGS = ['nothing-stands-still', 'whose-now', 'slow-clocks-short-rods', 'the-map-of-spacetime', 'faster-than-light', 'the-most-famous-equation', 'the-happiest-thought', 'curved-spacetime', 'black-holes', 'ripples-in-spacetime'];
  var SER_PARTS = [
    ['Nothing Stands Still', 'Ships, ether and a light that never gets slower.'],
    ['Whose Now?', 'Why “at the same moment” depends on who asks.'],
    ['Slow Clocks, Short Rods', 'What motion does to time and length.'],
    ['The Map of Spacetime', 'One picture, two twins and all of history.'],
    ['Faster Than Light?', 'Adding speeds, coloured skies and messages to the past.'],
    ['The Most Famous Equation', 'What E = mc² says, and what it does not.'],
    ['The Happiest Thought', 'Falling, clocks in towers and bent starlight.'],
    ['Curved Spacetime', 'Gravity as the straightest possible path.'],
    ['Black Holes', 'Where space runs faster than light can.'],
    ['Ripples in Spacetime', 'Listening to collisions a billion years old.']
  ];
  var SER_SHORT = ['Motion', 'Now', 'Clocks', 'Spacetime', 'Light speed', 'Energy', 'Falling', 'Curvature', 'Black holes', 'Waves'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: space and time (Parts 1–4).'], [4, '#0d9488', 'Teal: speed and energy (5–6).'], [6, '#7c3aed', 'Purple: gravity (7–10).']];
  FIG['fig-rl-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Guesses', color: '#d97706' }, { name: 'Theory', color: '#7c3aed' }, { name: 'Tests', color: '#0d9488' }];
  var EVENTS = [
    { year: '1889', icon: '📏', era: 0, sec: 6, title: 'A daring guess', text: 'George FitzGerald proposes that motion through the ether shortens things.' },
    { year: '1905', icon: '⏱️', era: 1, sec: 3, title: 'Time itself', text: 'Albert Einstein derives slow clocks and short rods from his two principles.' },
    { year: '1941', icon: '🏔️', era: 2, sec: 5, title: 'Muons in the mountains', text: 'Bruno Rossi and David Hall find that fast particles live longer.' },
    { year: '1961', icon: '🚪', era: 1, sec: 7, title: 'The paradox of the rod', text: 'Wolfgang Rindler publishes a puzzle about a rod that is too long and too short at once.' },
    { year: '1971', icon: '✈️', era: 2, sec: 4, title: 'Clocks with a ticket', text: 'Joseph Hafele and Richard Keating take atomic clocks round the world.' },
    { year: '1977', icon: '💫', era: 2, sec: 5, title: 'Muons in a ring', text: 'At CERN, circling muons live 29 times longer than muons at rest.' },
    { year: '2010', icon: '🚲', era: 2, sec: 4, title: 'At the pace of a bicycle', text: 'Two clocks of one atom each show the effect at less than 40 km/h.' }
  ];
  FIG['fig-rl3-timeline'] = function (figEl) {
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
  /* Figure: light clock */
  FIG['fig-rl3-lightclock'] = function (figEl) { mk(figEl, function (q) {
    var b = 0.6, t = 3.2, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl3-b', 'Speed of the moving clock (share of c)', 0, 0.98, 0.02, b, '', function (x) { b = x; draw(); }); sld(ctr, 'rl3-t', 'Time on your clock', 0, 6, 0.05, t, ' ticks', function (x) { t = x; draw(); }); var out = readout(q);
    function tri(u) { var f = u % 1; return f < 0.5 ? 2 * f : 2 - 2 * f; }
    function draw() {
      var c = C(), S = newSVG(w, q, 300, 'A light clock at rest and one flying past'), svg = S.svg, fs = S.fs, W = S.W, g = gam(b), h = Math.min(92, Math.max(62, (W - 90) / 12.4)), top = 30, yb = top + h, y2 = 168, y2b = y2 + h, x0 = 46, i, P = [], n = 300, tm = t / g; box(svg, 20, top - 5, 52, 5, c.ink2); box(svg, 20, yb, 52, 5, c.ink2); line(svg, x0, yb, x0, top, c.border, 2); dot(svg, x0, yb - tri(t) * h, 7, BLUE, c.surface); txt(svg, 90, top + h / 2 + 5, Math.floor(t + 1e-9) + (Math.floor(t + 1e-9) === 1 ? ' tick' : ' ticks'), { anchor: 'start', size: fs(15), fill: BLUE, weight: 700 }); line(svg, 10, y2b + 5, W - 10, y2b + 5, c.border, 1); var X = function (u) { return x0 + 2 * h * b * (u - Math.max(0, t - (W - 110) / (2 * h * Math.max(b, 0.01)))); }; for (i = 0; i <= n; i++) { var u = t * i / n; P.push([X(u), y2b - tri(u / g) * h]); } polyline(clipG(svg, 0, 0, W, 300), P, { stroke: RED, 'stroke-width': 2, 'stroke-opacity': 0.75 }); box(svg, X(t) - 26, y2 - 5, 52, 5, c.ink2); box(svg, X(t) - 26, y2b, 52, 5, c.ink2); dot(svg, X(t), y2b - tri(tm) * h, 7, RED, c.surface); txt(svg, 20, y2 - 14, Math.floor(tm + 1e-9) + (Math.floor(tm + 1e-9) === 1 ? ' tick' : ' ticks'), { anchor: 'start', size: fs(15), fill: RED, weight: 700 }); if (b) arrow(svg, X(t) + 32, y2 + h / 2, X(t) + 34 + 22 * b, y2 + h / 2, c.ink2, 2);
      out.innerHTML = 'Your clock (blue) shows <strong>' + num(t, 2) + '</strong>, the moving one (red) only <strong>' + num(tm, 2) + '</strong>. For you its light runs on a slant and needs <strong>' + num(g, 2) + ' times</strong> as long for each tick. ' + (b > 0.9 ? 'The light has hardly any speed left for going up.' : b === 0 ? 'At rest both run alike.' : '') + NOTE + 'Both flashes have the same speed along their paths. Whoever flies along sees red run straight up and down, and blue on a slant.</span>';
    }
    live(draw);
  }); };

  /* Figure: Lorentz factor */
  FIG['fig-rl3-factor'] = function (figEl) { mk(figEl, function (q) {
    var Q = [['Motorway', 33 / 2.998e8], ['Airliner', 250 / 2.998e8], ['Space station', 7660 / 2.998e8], ['Solar probe', 1.9e5 / 2.998e8], ['Tube electron', 0.3], ['Muon', 0.9992], ['Proton at CERN', 1 - 1.06e-8]], k = 4, b = 0.3, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a[0]; }), function (i) { k = i; b = Q[i][1]; draw(); }); sld(ctr, 'rl3-f', 'Speed (share of c)', 0, 0.99, 0.01, b, '', function (x) { b = x; k = -1; draw(); }); var out = readout(q);
    function gm1(b) { return b < 1e-3 ? b * b / 2 : gam(b) - 1; }
    function draw() {
      set(k); var c = C(), pn = panes(q, 2, 270, [1, 1]), S = newSVG(w, q, pn.H, 'Lorentz factor against speed, in two scales'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0, x1: 1, y0: 1, y1: 8, xl: 'speed (share of c)', yl: 'factor γ' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 1, 5), yt: niceTicks(1, 8, 7) })); vline(svg, ax, o, 1, c.muted); fplot(svg, ax, o, function (x) { return x < 0.9921 ? gam(x) : NaN; }, { stroke: PURPLE, 'stroke-width': 3 }, 500); dot(svg, ax.X(b), ax.Y(Math.min(8, 1 + gm1(b))), 6, RED, c.surface); var p = ext(pn.P[1], { x0: -8, x1: 0, y0: -16, y1: 4.2, xl: 'speed (share of c)', yl: '' }), a2 = axes(svg, c, fs, ext(p, { xt: [[-8, '10⁻⁸'], [-6, '10⁻⁶'], [-4, '10⁻⁴'], [-2, '1 %'], [0, '1']], yt: [[-15, '10⁻¹⁵'], [-10, '10⁻¹⁰'], [-5, '10⁻⁵'], [0, '1'], [3, '1,000']] })); fplot(svg, a2, p, function (x) { return x > -1e-6 ? NaN : Math.log10(gm1(Math.pow(10, x))); }, { stroke: PURPLE, 'stroke-width': 3 }, 400); line(svg, a2.X(0), a2.Y(1), a2.X(0), a2.Y(4.2), PURPLE, 3); txt(svg, p.L + 8, p.T + 12, 'γ − 1', { anchor: 'start', size: fs(11), fill: PURPLE, weight: 700 }); Q.forEach(function (e) { dot(svg, a2.X(Math.log10(e[1])), a2.Y(Math.log10(gm1(e[1]))), 3.5, c.ink2); }); if (b > 1e-8) dot(svg, a2.X(Math.log10(b)), a2.Y(Math.log10(gm1(b))), 6, RED, c.surface); var g1 = gm1(b), yr = g1 / (1 + g1) * 3.156e7;
      out.innerHTML = (k >= 0 ? '<strong>' + Q[k][0] + '</strong>: ' : '') + (b < 0.01 ? speed(b * 2.998e8).replace(' m/s', '') + ' m/s' : b > 0.9999 ? '99.999999 % of the speed of light' : num(100 * b, b > 0.99 ? 2 : 0) + ' % of the speed of light') + '. The factor is <strong>' + (g1 < 1e-3 ? '1 + ' + sci(g1, 1) : g1 > 100 ? sig2(1 + g1) : num(1 + g1, g1 < 0.1 ? 3 : 2)) + '</strong>. In one of our years the moving clock loses <strong>' + duration(yr) + '</strong>.' + NOTE + 'First picture: ordinary scale. Second picture: how far γ lies above 1, in steps of powers of ten. Only motion, without the effect of gravity.</span>';
    }
    live(draw);
  }); };

  /* Figure: muons */
  FIG['fig-rl3-muons'] = function (figEl) { mk(figEl, function (q) {
    var g = 20, r = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Without relativity', 'With relativity'], function (i) { r = i; draw(); }); sld(ctr, 'rl3-g', 'Factor γ of the muons', 2, 60, 1, g, '', function (x) { g = x; draw(); }); var out = readout(q);
    function draw() {
      set(r); var b = Math.sqrt(1 - 1 / g / g), l0 = b * 0.6595, l = r ? l0 * g : l0, c = C(), pn = panes(q, 2, 290, [1, 1.1]), S = newSVG(w, q, pn.H, 'Muons falling through the atmosphere, and how many are left'), svg = S.svg, fs = S.fs, p = pn.P[0], R = warm(12), N = 100, U = function (i) { return ((i * 37) % 100 + 0.5) / 100; }, T = p.y + 22, B = p.y + 250, i, hit = 0; box(svg, p.x + 6, T, p.w - 14, B - T, BLUE, 0.09); box(svg, p.x + 6, B, p.w - 14, 8, GREEN, 0.7); for (i = 0; i < N; i++) { var x = p.x + 14 + (p.w - 30) * (i + 0.5) / N, d = -Math.log(1 - U(i)) * l, e = Math.min(15, d), dx = (R() - 0.5) * 14; line(svg, x, T, x + dx * e / 15, T + (B - T) * e / 15, d > 15 ? RED : c.faint, 1.2); if (d > 15) { hit++; dot(svg, x + dx, B, 2.6, RED); } else dot(svg, x + dx * e / 15, T + (B - T) * e / 15, 1.8, c.muted); } txt(svg, p.x + 10, T - 7, '15 km up', { anchor: 'start', size: fs(10), fill: c.muted });
      var o = ext(pn.P[1], { x0: 0, x1: 15, y0: 0, y1: 1, xl: 'kilometres travelled', yl: 'still alive' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 15, 5), yt: [[0, '0'], [0.5, '50 %'], [1, '100 %']] })); [0, 1].forEach(function (m) { fplot(svg, ax, o, function (x) { return Math.exp(-x / (m ? l0 * g : l0)); }, { stroke: m ? RED : c.muted, 'stroke-width': m === r ? 3 : 1.4 }); }); var f = Math.exp(-15 / l);
      out.innerHTML = 'Muons at ' + num(100 * b, b > 0.999 ? 3 : 1) + ' % of the speed of light. ' + (r ? 'For us they live <strong>' + g + ' times</strong> longer and get ' + num(l, 1) + ' km on average. For them the 15 km are only <strong>' + Math.round(15000 / g) + ' m</strong>.' : 'Without slow clocks they would get only <strong>' + Math.round(l * 1000) + ' m</strong> on average.') + ' Arriving at the ground: <strong>' + (f > 0.001 ? num(100 * f, 1) + ' %' : sci(f, 1)) + '</strong>, here ' + hit + ' of 100.' + NOTE + 'Simplified: all with the same energy, straight down, without the energy they lose in the air. Real muons come with very different energies.</span>';
    }
    live(draw);
  }); };

  /* Figure: pole and barn */
  FIG['fig-rl3-barn'] = function (figEl) { mk(figEl, function (q) {
    var k = 0, t = 50, b = 0.8, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['The farmer’s view', 'The runner’s view'], function (i) { k = i; draw(); }); sld(ctr, 'rl3-p', 'Time', 0, 100, 1, t, ' %', function (x) { t = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); var g = gam(b), c = C(), S = newSVG(w, q, 260, 'A pole passing through a barn with two doors'), svg = S.svg, fs = S.fs, W = S.W, z = (W - 30) / 30, X = function (x) { return W / 2 + x * z; }, y = 140, bl = k ? 8 / g : 8, pl = k ? 10 : 10 / g, T = k ? 16 : 12, s = -T + 2 * T * t / 100, bx = k ? -b * s : 0, px = k ? 0 : b * s, tIn = k ? g * b * 4 : 0, tOut = -tIn, eps = 0.8, inS = Math.abs(s - tIn) < eps, outS = Math.abs(s - tOut) < eps, G = clipG(svg, 0, 0, W, 260); shape(G, [[X(bx - bl / 2) - 8, y - 44], [X(bx), y - 92], [X(bx + bl / 2) + 8, y - 44]], { fill: RED, 'fill-opacity': 0.4 }); box(G, X(bx - bl / 2), y - 44, bl * z, 88, AMBER, 0.2, AMBER); [[bx - bl / 2, inS], [bx + bl / 2, outS]].forEach(function (d) { if (d[1]) box(G, X(d[0]) - 4, y - 44, 8, 88, c.ink); else { box(G, X(d[0]) - 4, y - 44, 8, 14, c.ink2); box(G, X(d[0]) - 4, y + 30, 8, 14, c.ink2); } }); box(G, X(px - pl / 2), y - 4, pl * z, 8, BLUE, 0.95); dot(G, X(px + pl / 2 - pl * 0.5), y + 14, 6, BLUE); line(svg, 0, y + 45, W, y + 45, c.muted, 1.5); line(svg, X(-2.5), 226, X(2.5), 226, c.ink2, 2.5); txt(svg, X(2.5) + 6, 230, '5 m', { anchor: 'start', size: fs(10), fill: c.ink2 }); if (k) arrow(svg, X(0) + 28, 206, X(0) - 28, 206, AMBER, 2.4); else arrow(svg, X(0) - 28, 206, X(0) + 28, 206, BLUE, 2.4);
      out.innerHTML = 'Barn <strong>' + num(bl, 1) + ' m</strong>, pole <strong>' + num(pl, 1) + ' m</strong>. ' + (inS && outS ? 'Both doors are <strong>closed at the same moment</strong>, and the pole is inside.' : outS ? 'The <strong>exit door</strong> closes for a moment, just in front of the tip. The entrance is open.' : inS ? 'Now the <strong>entrance door</strong> closes, behind the end of the pole. The exit has long been open again.' : k ? 'The barn is too short for the pole. The doors close <strong>one after the other</strong>.' : 'The pole fits in. Stop it in the middle.') + NOTE + 'At rest: pole 10 m, barn 8 m. Speed 80 % of c. For the runner the doors close ' + num(2 * g * b * 4 / 0.2998, 0) + ' billionths of a second apart.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-rl3'] = function (figEl) { quiz(figEl, [
    ['Why does a moving light clock tick more slowly for us?', 'Its light has a longer path at the same speed', 'The mirrors get dirty', 'The light tires', 'The air slows it', 'The path runs on a slant.'],
    ['How large is the factor at 60 % of the speed of light?', '1.25', '1.6', '0.6', '60', '1/√(1 − 0.36).'],
    ['Does a mechanical watch also run slow when it moves?', 'Yes, by the same factor', 'No, only light clocks', 'It runs faster', 'Only if it is old', 'Otherwise one could detect absolute motion.'],
    ['Why do muons reach the ground?', 'Because fast ones live longer for us', 'Because they are heavy', 'Because they are born at the ground', 'Because of the wind', 'By rights they would get only some 660 metres.'],
    ['How does the muon itself see it?', 'The atmosphere is flattened', 'It lives longer', 'It stands in the air', 'The Earth runs away', 'Slow clocks and short rods belong together.'],
    ['In which direction is a moving object shorter?', 'In the direction of motion', 'Across it', 'In all directions', 'In none', 'By the Lorentz factor.'],
    ['What squeezes the moving rod?', 'Nothing at all', 'The air', 'The ether', 'Its own weight', 'It is about what “at the same moment” means.'],
    ['What did Hafele and Keating do?', 'They flew atomic clocks round the world', 'They built a barn', 'They measured muons', 'They weighed light', 'In 1971, on scheduled flights.'],
    ['Why does the pole never strike a door for the runner?', 'For them the doors do not close at the same moment', 'The pole bends', 'The barn is large enough', 'They stop in time', 'The exit first, the entrance later.'],
    ['What is proper time?', 'What a clock shows that is carried along', 'The time at Greenwich', 'The time of the Sun', 'The most accurate time', 'Everyone agrees on it.']
  ]); };
})();
