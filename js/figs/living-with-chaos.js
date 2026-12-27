/* ==========================================================================
   RNLearn — Nonlinear Dynamics and Chaos | Living with Chaos, Part 10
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
  var SER_PART = 10;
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
  var ERAS = [{ name: 'Steering', color: '#2563eb' }, { name: 'In step', color: '#0d9488' }, { name: 'Forecasting and learning', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1985', icon: '☄️', era: 0, sec: 1, title: 'To a comet with little fuel', text: 'The probe ISEE-3, renamed ICE, passes the comet Giacobini–Zinner after a journey through chaotic regions of space.' },
    { year: '1990', icon: '👆', era: 0, sec: 3, title: 'Controlling chaos', text: 'Edward Ott, Celso Grebogi and James Yorke show how small nudges are enough.' },
    { year: '1990', icon: '💃', era: 1, sec: 4, title: 'Chaos in step', text: 'Louis Pecora and Thomas Carroll synchronise two chaotic systems.' },
    { year: '1992', icon: '🫀', era: 0, sec: 3, title: 'A heart rhythm', text: 'Alan Garfinkel and colleagues bring a piece of rabbit heart back to a regular beat.' },
    { year: '2005', icon: '📡', era: 1, sec: 4, title: 'Under the streets of Athens', text: 'Messages hidden in chaotic light travel 120 kilometres through glass fibre.' },
    { year: '2018', icon: '🧠', era: 2, sec: 6, title: 'Learning by watching', text: 'A network continues a chaotic system without ever having seen its equations.' },
    { year: '2021', icon: '✖️', era: 2, sec: 6, title: 'Only products', text: 'Daniel Gauthier and colleagues show that a very simple calculation is often enough.' }
  ];
  FIG['fig-cx10-timeline'] = function (figEl) {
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
  /* Figure: control */
  FIG['fig-cx10-steer'] = function (figEl) { mk(figEl, function (q) {
    var d = 0.05, per = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Rest', 'Cycle of two'], function (i) { per = i; draw(); }); sld(ctr, 'cx10-d', 'Largest turn of the knob', 0.005, 0.2, 0.005, d, '', function (v) { d = v; draw(); }); var out = readout(q), R = 3.9, ON = 60, N = 300;
    function run(x) { var X = [], U = [], i, hit = -1, tg = per ? [(R + 1 + Math.sqrt((R - 3) * (R + 1))) / (2 * R), (R + 1 - Math.sqrt((R - 3) * (R + 1))) / (2 * R)] : [1 - 1 / R]; for (i = 0; i < N * 6; i++) { var u = 0; if (i >= ON) { var b = 0, k; for (k = 1; k < tg.length; k++) if (Math.abs(x - tg[k]) < Math.abs(x - tg[b])) b = k; var nx = tg[(b + 1) % tg.length]; u = nx / (x * (1 - x)) - R; if (Math.abs(u) > d || Math.abs(x - tg[b]) > 0.1) u = 0; else if (hit < 0) hit = i; } if (i < N) { X.push([i, x]); U.push([i, u]); } x = (R + u) * x * (1 - x); if (i >= N && hit >= 0) break; } return { X: X, U: U, hit: hit, tg: tg }; }
    function draw() {
      set(per); var c = C(), S = newSVG(w, q, 326, 'A chaotic series that is being controlled, and the turns of the knob'), svg = S.svg, fs = S.fs, W = S.W, r = run(0.4), xt = niceTicks(0, N, W < 500 ? 3 : 6), o = { L: 54, R: W - 14, T: 12, B: 186, x0: 0, x1: N, y0: 0, y1: 1, xl: '', yl: 'number' }, ax = axes(svg, c, fs, ext(o, { xt: xt, yt: [[0, '0'], [0.5, '0.5'], [1, '1']] })), s = 0, i, g = warm(17); r.tg.forEach(function (v) { hline(svg, ax, o, v, AMBER); }); r.X.forEach(function (p) { dot(svg, ax.X(p[0]), ax.Y(p[1]), 2, r.hit >= 0 && p[0] >= r.hit ? GREEN : p[0] >= ON ? BLUE : c.muted); }); vline(svg, ax, o, ON, RED); txt(svg, ax.X(ON) + 5, 214, 'control on', { anchor: 'start', size: fs(10), fill: RED, weight: 600 }); var o2 = { L: 54, R: W - 14, T: 220, B: 282, x0: 0, x1: N, y0: -0.2, y1: 0.2, xl: 'step', yl: 'knob' }, a2 = axes(svg, c, fs, ext(o2, { xt: xt, yt: [[-0.2, '−0.2'], [0, '0'], [0.2, '0.2']] })); hline(svg, a2, o2, d, c.muted); hline(svg, a2, o2, -d, c.muted); poly(svg, r.U, a2.X, a2.Y, { stroke: RED, 'stroke-width': 1.8 }); for (i = 0; i < 300; i++) s += Math.min(N * 6, Math.max(0, (function () { var h = run(0.05 + 0.9 * g()).hit; return h < 0 ? N * 6 : h - ON; })()));
      out.innerHTML = 'The knob may be turned by at most <strong>' + num(d, 3) + '</strong>, that is ' + num(100 * d / R, 1) + ' %. ' + (r.hit >= 0 ? 'After <strong>' + (r.hit - ON) + '</strong> steps of waiting the system is caught and held (green).' : 'In this run it has not come close enough yet.') + ' On average over 300 starts one waits <strong>' + num(s / 300, 0) + '</strong> steps. ' + (d < 0.02 ? 'Small force, long patience.' : '') + NOTE + 'Rule 3.9x(1 − x). Amber: the target. Once caught, the knob hardly needs to move any more. Without disturbance from outside.</span>';
    }
    live(draw);
  }); };

  /* Figure: synchronisation */
  FIG['fig-cx10-twins'] = function (figEl) { mk(figEl, function (q) {
    var k = 0, m = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Send circulation', 'Send layering'], function (i) { k = i; draw(); }); sld(ctr, 'cx10-m', 'Difference between the systems', 0, 10, 0.5, m, ' %', function (v) { m = v; draw(); }); var out = readout(q);
    function draw() {
      set(k); var r2 = k ? 28 : 28 * (1 + m / 100), f = lorenz(28), y = [2, 3, 15], s = [-6, -9, 22], i, h = 0.005, T = 30, A = [], B = [], D = [], late = 0, nl = 0; for (i = 0; i < 3000; i++) y = rk4(f, y, 0, h); for (i = 0; i <= T / h; i++) { var t = i * h; if (i % 5 === 0) { var e = Math.hypot(y[0] - s[0], y[1] - s[1], y[2] - s[2]); A.push([t, y[1]]); B.push([t, s[1]]); D.push([t, Math.log10(Math.max(1e-9, e))]); if (t > 22) { late += e; nl++; } } var u = rk4(function (z) { var a = f(z), x = z[3], v = z[4], q3 = z[5]; if (t < 10) return a.concat([10 * (v - x), x * (r2 - q3) - v, x * v - 8 / 3 * q3]); if (k === 0) { return a.concat([a[0], z[0] * (r2 - q3) - v, z[0] * v - 8 / 3 * q3]); } return a.concat([10 * (v - x), x * (r2 - z[2]) - v, a[2]]); }, y.concat(s), 0, h); y = u.slice(0, 3); s = u.slice(3); if (t + h >= 10) { if (k === 0) s[0] = y[0]; else s[2] = y[2]; } }
      late /= nl; var c = C(), S = newSVG(w, q, 340, 'Two chaotic systems and their difference'), svg = S.svg, fs = S.fs, W = S.W, xt = niceTicks(0, T, 3), o = { L: 54, R: W - 14, T: 12, B: 142, x0: 0, x1: T, y0: -30, y1: 30, xl: '', yl: 'second number' }, ax = axes(svg, c, fs, ext(o, { xt: xt, yt: [[-20, '−20'], [0, '0'], [20, '20']] })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); poly(g, A, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 3 }); poly(g, B, ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.4 }); vline(svg, ax, o, 10, AMBER); var o2 = { L: 54, R: W - 14, T: 176, B: 296, x0: 0, x1: T, y0: -9, y1: 2.5, xl: 'time', yl: 'difference' }, a2 = axes(svg, c, fs, ext(o2, { xt: xt, yt: [[-8, '10⁻⁸'], [-4, '10⁻⁴'], [0, '1']] })); poly(clipG(svg, o2.L, o2.T, o2.R - o2.L, o2.B - o2.T), D, a2.X, a2.Y, { stroke: PURPLE, 'stroke-width': 2 }); vline(svg, a2, o2, 10, AMBER); txt(svg, a2.X(10) + 5, o2.B - 8, 'coupled', { anchor: 'start', size: fs(10), fill: AMBER, weight: 600 });
      out.innerHTML = k ? 'The layering is sent. That is the <strong>wrong</strong> number: the two follow the same rhythm but not the same path. The difference does not vanish (on average ' + p2(late) + '), although here the systems are taken to be exactly alike.' : m === 0 ? 'The circulation is sent. Within a few turns the difference <strong>melts away</strong>. Both now do exactly the same, and it is still chaos.' : 'The systems are not quite alike. They run in step <strong>approximately</strong>, with a remaining difference of ' + p2(late) + ' on average. The twins must be made alike with care.'; out.innerHTML += NOTE + 'Blue the sender, red the receiver. The difference is counted over all three numbers.</span>';
    }
    live(draw);
  }); };

  /* Figure: data assimilation */
  FIG['fig-cx10-assim'] = function (figEl) { mk(figEl, function (q) {
    var dt = 0.3, ns = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx10-dt', 'Time between measurements', 0.1, 3, 0.1, dt, '', function (v) { dt = v; draw(); }); sld(ctr, 'cx10-n', 'Error of the measurements', 0.1, 4, 0.1, ns, '', function (v) { ns = v; draw(); }); var out = readout(q);
    function draw() {
      var f = lorenz(28), h = 0.01, r = warm(23), y = [2, 3, 15], i, T = 30, A = [], B = [], O = [], D = [], es = 0, ne = 0, hold = -1; for (i = 0; i < 1500; i++) y = rk4(f, y, 0, h); var m = [-y[0], -y[1], y[2] + 3], st = Math.round(dt / h), g = Math.max(0.15, Math.min(0.9, 1 / (1 + 0.5 * ns * ns * 0.15 / dt))); for (i = 0; i <= T / h; i++) { var t = i * h; if (i % st === 0 && t <= 20) { var ob = y.map(function (v) { return v + ns * gauss(r); }); O.push([t, ob[0]]); m = m.map(function (v, j) { return v + g * (ob[j] - v); }); } var e = Math.hypot(y[0] - m[0], y[1] - m[1], y[2] - m[2]); if (t > 6 && t <= 20) { es += e; ne++; } if (t > 20 && hold < 0 && e > 8) hold = t - 20; if (i % 4 === 0) { A.push([t, y[0]]); B.push([t, m[0]]); D.push([t, Math.log10(Math.max(0.01, e))]); } y = rk4(f, y, 0, h); m = rk4(f, m, 0, h); } es /= ne;
      var c = C(), S = newSVG(w, q, 340, 'Reality, model and measurements, and the error of the model'), svg = S.svg, fs = S.fs, W = S.W, xt = niceTicks(0, T, 3), o = { L: 54, R: W - 14, T: 12, B: 166, x0: 0, x1: T, y0: -24, y1: 24, xl: '', yl: 'circulation' }, ax; el('rect', { x: o.L + (o.R - o.L) * 2 / 3, y: o.T, width: (o.R - o.L) / 3, height: o.B - o.T, fill: AMBER, 'fill-opacity': 0.09 }, svg); ax = axes(svg, c, fs, ext(o, { xt: xt, yt: [[-20, '−20'], [0, '0'], [20, '20']] })); poly(svg, A, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 3 }); poly(svg, B, ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.5 }); if (dt > 0.15 || W > 600) O.forEach(function (p) { dot(svg, ax.X(p[0]), ax.Y(p[1]), 2.2, c.ink); }); txt(svg, ax.X(25), o.T + 10, 'forecast', { size: fs(10), fill: AMBER, weight: 600 }); var o2 = { L: 54, R: W - 14, T: 200, B: 296, x0: 0, x1: T, y0: -2, y1: 1.8, xl: 'time', yl: 'error' }, a2 = axes(svg, c, fs, ext(o2, { xt: xt, yt: [[-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10']] })); poly(svg, D, a2.X, a2.Y, { stroke: PURPLE, 'stroke-width': 1.5 }); vline(svg, a2, o2, 20, AMBER); hline(svg, a2, o2, Math.log10(ns * Math.sqrt(3)), c.muted);
      out.innerHTML = 'With measurements every <strong>' + num(dt, 1) + '</strong> the model is wrong by <strong>' + num(es, 1) + '</strong> on average' + (es < ns * Math.sqrt(3) * 0.95 ? ', less than the measurements themselves (' + num(ns * Math.sqrt(3), 1) + ', dashed)' : '') + '. ' + (es > 6 ? 'It has <strong>lost touch</strong> with reality.' : es > 2.5 ? 'It loses touch now and then.' : 'It follows reality closely.') + ' From time 20 on it is on its own' + (hold > 0 ? ' and holds out for <strong>' + num(hold, 1) + '</strong> units of time.' : ' and holds out to the end.') + NOTE + 'Blue reality, red the model, dots the measurements. At each measurement the model is moved part of the way towards it.</span>';
    }
    live(draw);
  }); };

  /* Figure: learning */
  FIG['fig-cx10-learn'] = function (figEl) { mk(figEl, function (q) {
    var L = 10, st0 = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx10-L', 'Length of the lessons', 1, 40, 1, L, '', function (v) { L = v; draw(); }); sld(ctr, 'cx10-s', 'Which test', 1, 8, 1, st0, '', function (v) { st0 = v; draw(); }); var out = readout(q), F = lorenz(28), y = [2, 3, 15], D = [], i, j, DT = 0.025; for (i = 0; i < 1500; i++) y = rk4(F, y, 0, 0.0125); for (i = 0; i < 4200; i++) { D.push(y); y = rk4(F, rk4(F, y, 0, 0.0125), 0, 0.0125); }
    function feat(a, b) { var l = [a[0] / 10, a[1] / 10, (a[2] - 24) / 10, (a[0] - b[0]) / 2, (a[1] - b[1]) / 2, (a[2] - b[2]) / 2], o = [1].concat(l), i, j; for (i = 0; i < 6; i++) for (j = i; j < 6; j++) o.push(l[i] * l[j]); return o; }
    function train(e, n) { var N = 28, A = [], B = [], i, j, c, t, r; for (i = 0; i < N; i++) { A.push(new Float64Array(N)); B.push([0, 0, 0]); } for (t = e - n; t < e; t++) { var f = feat(D[t], D[t - 1]); for (i = 0; i < N; i++) { for (j = 0; j < N; j++) A[i][j] += f[i] * f[j]; for (c = 0; c < 3; c++) B[i][c] += f[i] * (D[t + 1][c] - D[t][c]); } } for (i = 0; i < N; i++) A[i][i] += 1e-8 * n; for (i = 0; i < N; i++) { var p = i; for (r = i + 1; r < N; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; var ta = A[i], tb = B[i]; A[i] = A[p]; A[p] = ta; B[i] = B[p]; B[p] = tb; for (r = 0; r < N; r++) if (r !== i) { var g = A[r][i] / A[i][i]; for (c = i; c < N; c++) A[r][c] -= g * A[i][c]; for (c = 0; c < 3; c++) B[r][c] -= g * B[i][c]; } } return B.map(function (b, i) { return b.map(function (v) { return v / A[i][i]; }); }); }
    function go(e, n, m) { var M = train(e, n), a = D[e - 1], b = D[e], P = [b], k, h = -1; for (k = 1; k <= m; k++) { var f = feat(b, a), z = b.slice(), i, c; for (i = 0; i < 28; i++) for (c = 0; c < 3; c++) z[c] += f[i] * M[i][c]; if (!(Math.abs(z[0]) < 60 && Math.abs(z[2]) < 120)) { if (h < 0) h = k * DT; break; } a = b; b = z; P.push(z); if (h < 0 && D[e + k] && Math.hypot(z[0] - D[e + k][0], z[1] - D[e + k][1], z[2] - D[e + k][2]) > 8) h = k * DT; } return { P: P, h: h }; }
    function draw() {
      var e = 1700 + (st0 - 1) * 260, n = Math.round(L / DT), R = go(e, n, 2000), c = C(), pn = panes(q, 2, 260, [1.7, 1]), S = newSVG(w, q, pn.H, 'Forecast of a learned model against reality, and the shape it draws'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0, x1: 15, y0: -24, y1: 24, xl: 'time after the end of the lessons', yl: 'circulation' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 15, 3), yt: [[-20, '−20'], [0, '0'], [20, '20']] })); if (R.h > 0) el('rect', { x: o.L, y: o.T, width: ax.X(Math.min(15, R.h)) - o.L, height: o.B - o.T, fill: GREEN, 'fill-opacity': 0.1 }, svg); var g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); poly(g, D.slice(e, e + 601).map(function (u, i) { return [i * DT, u[0]]; }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 3 }); poly(g, R.P.slice(0, 601).map(function (u, i) { return [i * DT, u[0]]; }), ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.6 }); var p = pn.P[1], k = Math.min((p.w - 20) / 44, 5.2), cx = p.x + p.w / 2, by = p.y + 244; polyline(clipG(svg, p.x, p.y, p.w, p.h), R.P.map(function (u) { return [cx + u[0] * k, by - u[2] * k * 0.95]; }), { stroke: RED, 'stroke-width': 0.8, 'stroke-opacity': 0.8 });
      var s = 0, sp = 0; for (i = 0; i < 8; i++) s += go(1700 + i * 260, n, 600).h / 8; R.P.slice(-600).forEach(function (u) { sp = Math.max(sp, Math.abs(u[0])); }); var ok = R.P.length > 1999 && sp > 12 && sp < 24; out.innerHTML = 'After <strong>' + L + '</strong> units of time (' + n + ' examples) the machine carries on by itself. In this test it stays right for <strong>' + num(R.h, 1) + '</strong>, that is ' + num(R.h * 0.906, 1) + ' Lyapunov times. On average over 8 tests: ' + num(s, 1) + '. ' + (ok ? 'After that the path is wrong, but the <strong>shape</strong> is still a butterfly.' : 'Beyond that it does not even get the <strong>shape</strong> right. The lessons were too short.') + NOTE + 'Blue reality, red the machine, on the right (or below) its whole path over 50 units of time. 28 inputs, no equations given.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-cx10'] = function (figEl) { quiz(figEl, [
    ['Why can chaos be steered with little force?', 'Because small causes have great effects', 'Because it is weak', 'Because it is slow', 'It cannot', 'Sensitivity works in both directions.'],
    ['What is the first step of the method by Ott, Grebogi and Yorke?', 'To wait until the system comes close by itself', 'To push hard', 'To switch it off', 'To cool it', 'Then a very small turn is enough.'],
    ['What lies hidden in every chaos?', 'Infinitely many unstable cycles', 'A single cycle', 'Nothing', 'A stable resting point', 'One of them can be caught and held.'],
    ['What must one send for two Lorenz systems to fall into step?', 'A suitable one of the three numbers', 'All past data', 'A photograph', 'Nothing', 'With the circulation it works, with the layering it does not.'],
    ['What do two synchronised chaotic systems do?', 'The same thing, and still chaotically', 'They come to rest', 'They become regular', 'They destroy each other', 'In step, but to an unknown tune.'],
    ['What is data assimilation?', 'The continual correction of a model by measurements', 'The deletion of data', 'A kind of thermometer', 'A weather satellite', 'Calculate, compare, correct.'],
    ['By how much has the weather forecast improved?', 'By about a day per decade', 'By a year per year', 'Not at all', 'By a minute per century', 'A quiet revolution.'],
    ['What does the learning machine in Figure 6 know at the beginning?', 'Only numbers, no equations', 'The Lorenz equations', 'The future', 'All butterflies', 'It finds the mixture that best yields the next step.'],
    ['What limits even learned forecasts?', 'The growth of small errors', 'The price of electricity', 'The size of the screen', 'Nothing', 'Nobody gets round the horizon.'],
    ['Which question is the right one?', 'What can be predicted, and for how long?', 'Is everything predictable?', 'Is nothing predictable?', 'Who is to blame?', 'Shape, averages and limits often last longer than the path.']
  ]); };
})();
