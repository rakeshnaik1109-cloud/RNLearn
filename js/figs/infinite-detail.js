/* ==========================================================================
   RNLearn — Nonlinear Dynamics and Chaos | Infinite Detail, Part 8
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

  /* Chaos series helpers */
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
  function lorenz(r) { return function (y) { return [10 * (y[1] - y[0]), y[0] * (r - y[2]) - y[1], y[0] * y[1] - 8 / 3 * y[2]]; }; }
  // a CSS colour as [r, g, b]
  function rgbOf(s) { var cv = document.createElement('canvas'); cv.width = cv.height = 1; var g = cv.getContext('2d'); g.fillStyle = s; g.fillRect(0, 0, 1, 1); return [].slice.call(g.getImageData(0, 0, 1, 1).data, 0, 3); }
  // a picture of how often cells are hit: N is an nx × ny array (row 0 at the bottom), lim the count drawn at full strength
  function density(svg, x, y, w, h, nx, ny, N, col, lim) { var a = rgbOf(C().surface), b = rgbOf(col); return raster(svg, x, y, w, h, nx, ny, function (i, j) { var v = N[(ny - 1 - j) * nx + i], t = v ? Math.min(1, 0.25 + 0.75 * Math.sqrt(v / lim)) : 0; return [0, 1, 2].map(function (k) { return a[k] + (b[k] - a[k]) * t; }); }); }
  /* Series map */
  var SER_PART = 8;
  var SER_SLUGS = ['the-clockwork-cracks', 'where-things-settle', 'when-everything-changes-at-once', 'rhythms-that-keep-themselves', 'the-road-to-chaos', 'the-butterfly', 'the-undecided-pendulum', 'infinite-detail', 'chaos-in-the-heavens', 'living-with-chaos'];
  var SER_PARTS = [
    ['The Clockwork Cracks', 'Exact laws, and still no forecast.'],
    ['Where Things Settle', 'Rest points, hills and valleys.'],
    ['When Everything Changes at Once', 'Small steps with sudden results.'],
    ['Rhythms That Keep Themselves', 'Hearts, foxes and humming valves.'],
    ['The Road to Chaos', 'One simple rule and all it can do.'],
    ['The Butterfly', 'Lorenz, his weather and its wings.'],
    ['The Undecided Pendulum', 'Chaos you can hold in your hand.'],
    ['Infinite Detail', 'Shapes between line and surface.'],
    ['Chaos in the Heavens', 'Three bodies, tumbling moons and our planets.'],
    ['Living with Chaos', 'Steering, matching and forecasting it.']
  ];
  var SER_SHORT = ['Clockwork', 'Rest', 'Tipping', 'Rhythm', 'Doubling', 'Butterfly', 'Pendulum', 'Fractals', 'Heavens', 'Use'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: the tools (Parts 1–4).'], [4, '#0d9488', 'Teal: chaos itself (5–8).'], [8, '#7c3aed', 'Purple: chaos in the world (9–10).']];
  FIG['fig-cx-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Monsters', color: '#7c3aed' }, { name: 'Coasts and clouds', color: '#2563eb' }, { name: 'Pictures of chaos', color: '#0d9488' }];
  var EVENTS = [
    { year: '1883', icon: '✂️', era: 0, sec: 4, title: 'Dust', text: 'Georg Cantor describes a set that remains when one keeps removing the middle third.' },
    { year: '1904', icon: '❄️', era: 0, sec: 4, title: 'A curve full of corners', text: 'Helge von Koch builds a curve that has a direction nowhere.' },
    { year: '1918', icon: '🐇', era: 0, sec: 6, title: 'Repeating a formula', text: 'Gaston Julia and Pierre Fatou study what happens when a rule is applied again and again in the plane.' },
    { year: '1961', icon: '🗺️', era: 1, sec: 1, title: 'Borders without length', text: 'Richardson’s study of coasts and borders appears eight years after his death.' },
    { year: '1967', icon: '🏖️', era: 1, sec: 3, title: 'How long is the coast?', text: 'Benoît Mandelbrot connects Richardson’s numbers with the dimension.' },
    { year: '1976', icon: '🪃', era: 2, sec: 5, title: 'Two lines', text: 'Michel Hénon shows the fine layers of a strange attractor.' },
    { year: '1982', icon: '📗', era: 1, sec: 4, title: 'A geometry of nature', text: 'Mandelbrot’s richly illustrated book makes fractals known all over the world.' }
  ];
  FIG['fig-cx8-timeline'] = function (figEl) {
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
  /* Figure: coast and ruler */
  FIG['fig-cx8-coast'] = function (figEl) { mk(figEl, function (q) {
    var k = 2, D = 1.25, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx8-k', 'Ruler: how often halved', 0, 7, 1, k, '', function (v) { k = v; draw(); }); sld(ctr, 'cx8-D', 'Roughness of the coast', 1, 1.45, 0.05, D, '', function (v) { D = v; draw(); }); var out = readout(q);
    function coast() { var r = warm(13), P = [[0, 0], [1, 0]], n, i, a = Math.sqrt(Math.max(0, Math.pow(4, -1 / D) - 0.25)); for (n = 0; n < 12; n++) { var Q = [P[0]]; for (i = 1; i < P.length; i++) { var p = P[i - 1], s = P[i], dx = s[0] - p[0], dy = s[1] - p[1], u = (r() < 0.5 ? -1 : 1) * a; Q.push([(p[0] + s[0]) / 2 - dy * u, (p[1] + s[1]) / 2 + dx * u], s); } P = Q; } return P; }
    function walk(P, L) { var A = [P[0]], c = P[0], i, n = 0; for (i = 1; i < P.length; i++) { if (Math.hypot(P[i][0] - c[0], P[i][1] - c[1]) >= L) { var a = P[i - 1], b = P[i], lo = 0, hi = 1, m; for (var j = 0; j < 14; j++) { m = (lo + hi) / 2; if (Math.hypot(a[0] + m * (b[0] - a[0]) - c[0], a[1] + m * (b[1] - a[1]) - c[1]) >= L) hi = m; else lo = m; } c = [a[0] + hi * (b[0] - a[0]), a[1] + hi * (b[1] - a[1])]; A.push(c); n++; i--; if (n > 20000) break; } } var e = P[P.length - 1]; return { A: A.concat([e]), n: n + Math.hypot(e[0] - c[0], e[1] - c[1]) / L }; }
    function draw() {
      var P = coast(), M = [], i, L0 = 0.4, c = C(), pn = panes(q, 2, 250, [1.6, 1]), S = newSVG(w, q, pn.H, 'A coast measured with a ruler, and length against ruler'), svg = S.svg, fs = S.fs, p = pn.P[0], xs = P.map(function (u) { return u[0]; }), ys = P.map(function (u) { return u[1]; }), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys), s = Math.min((p.w - 40) / (x1 - x0), 210 / Math.max(0.01, y1 - y0)), X = function (u) { return [p.x + p.w / 2 + (u[0] - (x0 + x1) / 2) * s, p.y + 122 - (u[1] - (y0 + y1) / 2) * s]; }; for (i = 0; i < 8; i++) M.push(walk(P, L0 / Math.pow(2, i))); polyline(svg, P.filter(function (u, i) { return i % 2 === 0; }).map(X), { stroke: BLUE, 'stroke-width': 1.3 }); polyline(svg, M[k].A.map(X), { stroke: RED, 'stroke-width': k > 4 ? 1.2 : 2.2 }); if (k < 5) M[k].A.forEach(function (u) { var z = X(u); dot(svg, z[0], z[1], k < 3 ? 4 : 2.4, RED); });
      var o = ext(pn.P[1], { x0: -0.3, x1: 7.3, y0: 0, y1: Math.max(2, M[7].n * L0 / 128 * 1.1), xl: 'how often halved', yl: 'measured length' }), ax = axes(svg, c, fs, ext(o, { xt: [0, 2, 4, 6].map(function (v) { return [v, String(v)]; }), yt: niceTicks(0, o.y1, 4) })); poly(svg, M.map(function (m, i) { return [i, m.n * L0 / Math.pow(2, i)]; }), ax.X, ax.Y, { stroke: PURPLE, 'stroke-width': 2 }); M.forEach(function (m, i) { dot(svg, ax.X(i), ax.Y(m.n * L0 / Math.pow(2, i)), i === k ? 7 : 4, i === k ? RED : PURPLE, c.surface); });
      var De = Math.log(M[7].n / M[1].n) / Math.log(64); out.innerHTML = 'Ruler halved ' + k + ' times: <strong>' + num(M[k].n, 1) + '</strong> steps, length <strong>' + num(M[k].n * L0 / Math.pow(2, k), 2) + '</strong>. ' + (D < 1.01 ? 'A straight coast has the same length with every ruler.' : 'The length does not settle. From the growth in the number of steps follows a dimension of about <strong>' + num(De, 2) + '</strong>.') + NOTE + 'An invented coast. Its ends are a distance of 1 apart, and the longest ruler is 0.4.</span>';
    }
    live(draw);
  }); };

  /* Figure: kit */
  FIG['fig-cx8-kit'] = function (figEl) { mk(figEl, function (q) {
    var h3 = Math.sqrt(3) / 6, Q = [{ n: 'Koch', g: [[0, 0], [1 / 3, 0], [0.5, h3], [2 / 3, 0], [1, 0]], N: 4, s: 3, m: 6 }, { n: 'Cantor', N: 2, s: 3, m: 7 }, { n: 'Square bumps', g: [[0, 0], [1 / 3, 0], [1 / 3, 1 / 3], [2 / 3, 1 / 3], [2 / 3, 0], [1, 0]], N: 5, s: 3, m: 5 }, { n: 'Triangle', N: 3, s: 2, m: 7 }], k = 0, n = 3, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a.n; }), function (i) { k = i; draw(); }); sld(ctr, 'cx8-n', 'Steps', 0, 7, 1, n, '', function (v) { n = v; draw(); }); var out = readout(q);
    function draw() {
      set(k); var z = Q[k], m = Math.min(n, z.m), c = C(), S = newSVG(w, q, 260, 'Construction of a fractal'), svg = S.svg, W = S.W, i, j, sz = Math.min(W - 40, z.n === 'Triangle' ? 270 : 640), x0 = (W - sz) / 2; if (z.g) { var P = [[0, 0], [1, 0]]; for (i = 0; i < m; i++) { var R = [P[0]]; for (j = 1; j < P.length; j++) { var a = P[j - 1], dx = P[j][0] - a[0], dy = P[j][1] - a[1]; z.g.slice(1).forEach(function (u) { R.push([a[0] + u[0] * dx - u[1] * dy, a[1] + u[0] * dy + u[1] * dx]); }); } P = R; } var hh = Math.min(1, 200 / (sz * (k ? 0.5 : 0.29))); polyline(svg, P.map(function (u) { return [W / 2 + (u[0] - 0.5) * sz * hh, 232 - u[1] * sz * hh]; }), { stroke: k ? PURPLE : BLUE, 'stroke-width': m > 4 ? 1.1 : 2 }); } else if (z.n === 'Cantor') { var I = [[0, 1]]; for (i = 0; i <= m; i++) { I.forEach(function (u) { el('rect', { x: x0 + u[0] * sz, y: 20 + i * 28, width: Math.max(0.6, (u[1] - u[0]) * sz), height: 15, fill: i === m ? RED : c.muted, 'fill-opacity': i === m ? 1 : 0.4 }, svg); }); I = [].concat.apply([], I.map(function (u) { var d = (u[1] - u[0]) / 3; return [[u[0], u[0] + d], [u[1] - d, u[1]]]; })); } } else { var T = [[0, 0]], s = 1, d = ''; for (i = 0; i < m; i++) { s /= 2; T = [].concat.apply([], T.map(function (u) { return [[u[0], u[1]], [u[0] + s, u[1]], [u[0] + s / 2, u[1] + s]]; })); } T.forEach(function (u) { var X = function (a, b) { return (x0 + a * sz).toFixed(1) + ' ' + (248 - b * 234).toFixed(1); }; d += 'M' + X(u[0], u[1]) + 'L' + X(u[0] + s, u[1]) + 'L' + X(u[0] + s / 2, u[1] + s) + 'z'; }); el('path', { d: d, fill: TEAL }, svg); }
      var D = Math.log(z.N) / Math.log(z.s); out.innerHTML = 'Step <strong>' + m + '</strong>' + (n > m ? ' (finer steps would no longer be visible)' : '') + ': ' + String(Math.pow(z.N, m)).replace(/\B(?=(\d{3})+$)/g, ',') + ' pieces, each ' + (m ? '1/' + String(Math.pow(z.s, m)).replace(/\B(?=(\d{3})+$)/g, ',') : 'full') + ' in size. ' + (z.n === 'Triangle' ? 'Area left: ' + num(100 * Math.pow(0.75, m), 0) + ' %. ' : 'Total length: ' + p3(Math.pow(z.N / z.s, m)) + '. ') + 'In the end ' + z.N + ' copies of 1/' + z.s + ' the size make up the whole: dimension ln ' + z.N + '/ln ' + z.s + ' = <strong>' + num(D, 2) + '</strong>.' + NOTE + 'A line has the dimension 1, a surface 2.</span>';
    }
    live(draw);
  }); };

  /* Figure: Hénon attractor */
  FIG['fig-cx8-henon'] = function (figEl) { mk(figEl, function (q) {
    var X0 = 0.6313544771, Y0 = 0.1894063431, Z = [[0, 0, 1.5, 0.45], [X0, Y0, 0.12, 0.024], [X0, Y0, 0.012, 0.0024], [X0, Y0, 0.0018, 0.00036]], k = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Whole', 'Closer', 'Closer still', 'Very close'], function (i) { k = i; draw(); }), out = readout(q), memo = {};
    function calc(nx, ny) { var key = k + '/' + nx; if (memo[key]) return memo[key]; var z = Z[k], N = new Float64Array(nx * ny), n = [6e4, 3e5, 1.5e6, 4e6][k], x = 0.1, y = 0.1, i, t, a, b, sx = nx / (2 * z[2]), sy = ny / (2 * z[3]), ox = z[0] - z[2], oy = z[1] - z[3], hit = 0; for (i = 0; i < n; i++) { t = 1 - 1.4 * x * x + y; y = 0.3 * x; x = t; a = (x - ox) * sx; b = (y - oy) * sy; if (a >= 0 && a < nx && b >= 0 && b < ny && i > 50) { N[(b | 0) * nx + (a | 0)]++; hit++; } } return memo[key] = { N: N, hit: hit }; }
    function draw() {
      set(k); var c = C(), S = newSVG(w, q, 320, 'The Hénon attractor, enlarged'), svg = S.svg, fs = S.fs, W = S.W, z = Z[k], o = wide({ L: 58, R: W - 14, T: 12, B: 276, x0: z[0] - z[2], x1: z[0] + z[2], y0: z[1] - z[3], y1: z[1] + z[3], xl: 'x', yl: k ? '' : 'y' }, W, 700), nx = Math.round((o.R - o.L) / 1.4), ny = 188, R = calc(nx, ny); density(svg, o.L, o.T, o.R - o.L, o.B - o.T, nx, ny, R.N, PURPLE, 3); var dg = [1, 2, 3, 4][k], ax = axes(svg, c, fs, ext(o, { xt: [-0.6, 0, 0.6].map(function (u) { var v = z[0] + u * z[2]; return [v, num(v, dg)]; }), yt: [-0.7, 0, 0.7].map(function (u) { var v = z[1] + u * z[3]; return [v, num(v, dg + (k ? 1 : 0))]; }) })); if (k < 3) { var b = Z[k + 1], bw = Math.max(12, ax.X(b[0] + b[2]) - ax.X(b[0] - b[2])), bh = Math.max(10, ax.Y(b[1] - b[3]) - ax.Y(b[1] + b[3])); el('rect', { x: ax.X(b[0]) - bw / 2, y: ax.Y(b[1]) - bh / 2, width: bw, height: bh, fill: 'none', stroke: RED, 'stroke-width': 2 }, svg); }
      out.innerHTML = ['The whole attractor. It looks like a few curved strokes.', 'Enlarged about <strong>12 times</strong>. One stroke is now a whole bundle.', 'Enlarged <strong>125 times</strong>. Each stroke of the bundle is a bundle again.', 'Enlarged <strong>830 times</strong>. And so it would go on.'][k] + ' ' + String(R.hit).replace(/\B(?=(\d{3})+$)/g, ',') + ' points lie in this section.' + NOTE + 'Rule: new x = 1 − 1.4x² + y, new y = 0.3x. The red frame shows the next section. The enlargement differs a little in height at the first step.</span>';
    }
    live(draw);
  }); };

  /* Figure: Mandelbrot and Julia */
  FIG['fig-cx8-mandel'] = function (figEl) { mk(figEl, function (q) {
    var a = -0.12, b = 0.74, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx8-a', 'c: left to right', -2, 0.5, 0.005, a, '', function (v) { a = v; draw(); }); sld(ctr, 'cx8-b', 'c: up and down', -1.2, 1.2, 0.005, b, '', function (v) { b = v; draw(); }); var out = readout(q), memo = null, n = 220, MX = 90;
    function esc(x, y, p, r, m) { var i, t; for (i = 0; i < m; i++) { t = x * x - y * y + p; y = 2 * x * y + r; x = t; if (x * x + y * y > 16) return Math.max(0, i + 1 - Math.log2(Math.log2(x * x + y * y) / 2)); } return -1; }
    function col(v) { if (v < 0) return [17, 24, 39]; var t = Math.min(1, Math.sqrt(Math.max(0, v) / 45)); return [Math.round(235 - 195 * t), Math.round(243 - 60 * t - 100 * t * t), Math.round(250 - 40 * t)]; }
    function draw() {
      var pn = panes(q, 2, 290), c = C(), S = newSVG(w, q, pn.H, 'The Mandelbrot set and a Julia set'), svg = S.svg, fs = S.fs, sd = Math.min(256, pn.P[0].w - 20), i, j, p = pn.P[0], x0 = p.x + (p.w - sd) / 2, y0 = p.y + 8; if (!memo) { memo = new Float64Array(n * n); for (j = 0; j < n; j++) for (i = 0; i < n; i++) memo[j * n + i] = esc(0, 0, -2.1 + 2.7 * (i + 0.5) / n, 1.35 - 2.7 * (j + 0.5) / n, 200); } raster(svg, x0, y0, sd, sd, n, n, function (i, j) { return col(memo[j * n + i]); }); var X = x0 + (a + 2.1) / 2.7 * sd, Y = y0 + (1.35 - b) / 2.7 * sd; dot(svg, X, Y, 6, RED, '#ffffff'); txt(svg, x0 + sd / 2, y0 + sd + 16, 'Mandelbrot set', { size: fs(10), fill: c.ink2 });
      p = pn.P[1]; x0 = p.x + (p.w - sd) / 2; y0 = p.y + 8; raster(svg, x0, y0, sd, sd, n, n, function (i, j) { return col(esc(-1.65 + 3.3 * (i + 0.5) / n, 1.65 - 3.3 * (j + 0.5) / n, a, b, MX)); }); txt(svg, x0 + sd / 2, y0 + sd + 16, 'Julia set for this c', { size: fs(10), fill: c.ink2 }); var v = esc(0, 0, a, b, 600), z = [0, 0], per = 0, L = [], t; if (v < 0) { for (i = 0; i < 8000; i++) { t = z[0] * z[0] - z[1] * z[1] + a; z = [t, 2 * z[0] * z[1] + b]; if (i > 7900) L.push(z); } for (i = 1; i < 40 && !per; i++) if (Math.hypot(L[i][0] - L[0][0], L[i][1] - L[0][1]) < 1e-5) per = i; }
      out.innerHTML = 'c = ' + num(a, 3) + (b < 0 ? ' − ' : ' + ') + num(Math.abs(b), 3) + 'i. ' + (v < 0 ? 'Zero never runs away: c lies <strong>in</strong> the set, and the Julia set is <strong>connected</strong>. ' + (per === 1 ? 'Zero comes to rest at one point.' : per ? 'Zero ends in a cycle of <strong>' + per + '</strong>.' : 'Zero finds no short rhythm.') : 'Zero runs away: c lies <strong>outside</strong>, and the Julia set crumbles into <strong>dust</strong>.') + NOTE + 'Dark: stays. The darker the blue, the longer a start hesitates before it runs away.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-cx8'] = function (figEl) { quiz(figEl, [
    ['Why did two sources give different lengths for the same border?', 'They measured with different rulers', 'One of them lied', 'The border had moved', 'They used different maps of the sky', 'The finer the ruler, the longer the line.'],
    ['What does the fractal dimension of a coast tell you?', 'How rough it is', 'How deep the sea is', 'How long it is', 'How old it is', 'It does not depend on the ruler.'],
    ['What is the dimension of the Koch curve?', 'About 1.26', 'Exactly 1', 'Exactly 3', 'About 0.5', 'Four copies, each a third the size.'],
    ['What does self-similarity mean?', 'Parts look like the whole', 'Everything is the same size', 'The shape is round', 'The shape is its own mirror image', 'As in Koch’s curve.'],
    ['Who coined the word fractal?', 'Benoît Mandelbrot', 'Isaac Newton', 'Helge von Koch', 'Edward Lorenz', 'In 1975, from the Latin for broken.'],
    ['Why are strange attractors fractal?', 'Stretching and folding makes ever finer layers', 'Computers round numbers', 'They are very large', 'They are made of dust', 'As with puff pastry.'],
    ['What do you see if you enlarge the Hénon attractor?', 'Each stroke is again a bundle of strokes', 'A smooth line', 'Nothing', 'A circle', 'Across the strokes it is like Cantor’s dust.'],
    ['What does the Mandelbrot set show?', 'For which c the Julia set is connected', 'The coast of Britain', 'The positions of the stars', 'The weather', 'It is an atlas of all Julia sets.'],
    ['What do you find on the axis of the Mandelbrot set?', 'The road to chaos from Part 5', 'The equator', 'Nothing', 'The coast', 'The same rule in other words.'],
    ['Are natural things fractal on all scales?', 'No, only over a limited range', 'Yes, always', 'Only on the Moon', 'Only plants', 'Often over little more than one power of ten.']
  ]); };
})();
