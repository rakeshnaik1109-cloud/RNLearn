/* ==========================================================================
   RNLearn — Nonlinear Dynamics and Chaos | Chaos in the Heavens, Part 9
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
  var SER_PART = 9;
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
  var ERAS = [{ name: 'Clockwork', color: '#2563eb' }, { name: 'Islands', color: '#0d9488' }, { name: 'Planets on computers', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1704', icon: '🔧', era: 0, sec: 1, title: 'In need of repair?', text: 'Isaac Newton’s Opticks appears. Later editions wonder whether the planets might need putting in order one day.' },
    { year: '1772', icon: '🔺', era: 0, sec: 3, title: 'The triangle', text: 'Joseph-Louis Lagrange finds three bodies that circle together at the corners of a triangle.' },
    { year: '1890', icon: '🪢', era: 0, sec: 1, title: 'The tangle', text: 'Henri Poincaré shows how intricate three bodies can be.' },
    { year: '1954', icon: '🏝️', era: 1, sec: 4, title: 'Most of it survives', text: 'Andrey Kolmogorov announces that order does not break at the first disturbance.' },
    { year: '1984', icon: '🥔', era: 2, sec: 5, title: 'The tumbling moon', text: 'Three astronomers predict that Saturn’s moon Hyperion rotates chaotically.' },
    { year: '1989', icon: '🪐', era: 2, sec: 7, title: 'The planets too', text: 'Jacques Laskar finds that the inner solar system is chaotic.' },
    { year: '2009', icon: '💥', era: 2, sec: 7, title: '2,501 futures', text: 'In about one in a hundred of them Mercury gets into serious trouble.' }
  ];
  FIG['fig-cx9-timeline'] = function (figEl) {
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
  /* Figure: three bodies */
  FIG['fig-cx9-three'] = function (figEl) { mk(figEl, function (q) {
    var tri = [0, 1, 2].map(function (i) { return Math.PI / 2 + 2 * Math.PI * i / 3; }), s3 = Math.pow(3, -0.25), Q = [{ n: 'Figure eight', y: [0.97000436, -0.24308753, -0.97000436, 0.24308753, 0, 0, 0.466203685, 0.43236573, 0.466203685, 0.43236573, -0.93240737, -0.86473146] }, { n: 'Triangle', y: [].concat.apply([], tri.map(function (a) { return [Math.cos(a), Math.sin(a)]; })).concat([].concat.apply([], tri.map(function (a) { return [-s3 * Math.sin(a), s3 * Math.cos(a)]; }))) }, { n: 'Any start', y: [1, 0.15, -0.75, 0.5, -0.25, -0.65, 0.1, 0.55, -0.35, -0.45, 0.25, -0.1] }], k = 0, t = 5, TM = 40, DT = 0.05, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a.n; }), function (i) { k = i; draw(); }); sld(ctr, 'cx9-t', 'Time', 0, TM, 0.1, t, '', function (v) { t = v; draw(); }); var out = readout(q), memo = {}, COL = [RED, BLUE, GREEN];
    function f(y) { var o = [y[6], y[7], y[8], y[9], y[10], y[11], 0, 0, 0, 0, 0, 0], i, j; for (i = 0; i < 2; i++) for (j = i + 1; j < 3; j++) { var dx = y[2 * j] - y[2 * i], dy = y[2 * j + 1] - y[2 * i + 1], d = dx * dx + dy * dy, c = 1 / (d * Math.sqrt(d)); o[6 + 2 * i] += c * dx; o[7 + 2 * i] += c * dy; o[6 + 2 * j] -= c * dx; o[7 + 2 * j] -= c * dy; } return o; }
    function sim(y) { var P = [y], n, tt, h, r; for (n = 1; n <= TM / DT; n++) { tt = 0; while (tt < DT - 1e-9) { r = Math.min(Math.hypot(y[0] - y[2], y[1] - y[3]), Math.hypot(y[0] - y[4], y[1] - y[5]), Math.hypot(y[2] - y[4], y[3] - y[5])); h = Math.min(DT - tt, 0.02, Math.max(2e-5, 0.02 * Math.pow(r, 1.5))); y = rk4(f, y, 0, h); tt += h; } P.push(y); } return P; }
    function run() { if (memo[k]) return memo[k]; var b = Q[k].y.slice(); b[0] += 1e-4; return memo[k] = { A: sim(Q[k].y), B: sim(b) }; }
    function draw() {
      set(k); var c = C(), R = run(), n = Math.round(t / DT), pn = panes(q, 2, 290, [1.3, 1]), S = newSVG(w, q, pn.H, 'Paths of three bodies and the distance between two runs'), svg = S.svg, fs = S.fs, p = pn.P[0], cx = p.x + p.w / 2, cy = p.y + 142, m = 1.35, i, j; for (i = Math.max(0, n - 160); i <= n; i++) for (j = 0; j < 6; j++) m = Math.max(m, Math.min(6, Math.abs(R.A[i][j]) * 1.08)); var z = Math.min(p.w / 2 - 10, 132) / m, g = clipG(svg, p.x + 4, p.y + 4, p.w - 8, 280); for (j = 0; j < 3; j++) { polyline(g, R.A.slice(Math.max(0, n - 160), n + 1).map(function (y) { return [cx + y[2 * j] * z, cy - y[2 * j + 1] * z]; }), { stroke: COL[j], 'stroke-width': 1.5, 'stroke-opacity': 0.55 }); dot(g, cx + R.B[n][2 * j] * z, cy - R.B[n][2 * j + 1] * z, 9, rgbmix(rgbOf(COL[j]), [200, 200, 200], 0.6)); dot(g, cx + R.A[n][2 * j] * z, cy - R.A[n][2 * j + 1] * z, 6.5, COL[j], c.surface); }
      var D = R.A.map(function (y, i) { var s = 0; for (var j = 0; j < 6; j++) s += Math.pow(y[j] - R.B[i][j], 2); return [i * DT, Math.log10(Math.max(1e-5, Math.sqrt(s)))]; }), o = ext(pn.P[1], { x0: 0, x1: TM, y0: -5, y1: 1.5, xl: 'time', yl: 'distance of the copies' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, TM, 4), yt: [[-4, '10⁻⁴'], [-2, '0.01'], [0, '1']] })); poly(clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), D, ax.X, ax.Y, { stroke: PURPLE, 'stroke-width': 1.8 }); vline(svg, ax, o, t, AMBER); dot(svg, ax.X(t), ax.Y(Math.min(1.5, D[n][1])), 5.5, AMBER, c.surface); var br = D.filter(function (d) { return d[1] > -0.3; })[0], far = 0; for (j = 0; j < 3; j++) far = Math.max(far, Math.hypot(R.A[n][2 * j], R.A[n][2 * j + 1]));
      out.innerHTML = 'Time <strong>' + num(t, 1) + '</strong>. ' + (k === 0 ? 'One after another the three run along the same eight, once round in 6.3. The disturbed copy <strong>stays close</strong>.' : k === 1 ? (t < 12 ? 'The three circle like the corners of a rigid triangle. ' : '') + 'The copy falls apart from time <strong>' + (br ? num(br[0], 0) : '–') + '</strong> on: this triangle is unstable.' : 'A wild dance without repetition. From time <strong>' + (br ? num(br[0], 1) : '–') + '</strong> on the copy goes its own way.') + (far > 6 ? ' One body has left the picture.' : '') + NOTE + 'Three equal masses. After close encounters the calculation too is only one of many possible courses.</span>';
    }
    live(draw);
  }); };

  /* Figure: standard map */
  FIG['fig-cx9-islands'] = function (figEl) { mk(figEl, function (q) {
    var K = 0.8, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx9-K', 'Strength of the kicks', 0, 4, 0.01, K, '', function (v) { K = v; draw(); }); var out = readout(q), T = 2 * Math.PI;
    function md(x) { return x - T * Math.floor(x / T); }
    function draw() {
      var c = C(), S = newSVG(w, q, 360, 'Standard map: speed against angle'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 54, R: W - 14, T: 10, B: 318, x0: 0, x1: T, y0: 0, y1: T, xl: 'angle', yl: 'speed' }, W, 560), ax = axes(svg, c, fs, ext(o, { xt: [[0, '0°'], [Math.PI, '180°'], [T, '360°']], yt: [] })), PAL = [BLUE, RED, GREEN, AMBER, PURPLE, TEAL], g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), i, n, x, p, P, r = warm(3); for (i = 0; i < 44; i++) { x = i % 2 ? Math.PI : r() * T; p = (i + 0.5) / 44 * T; P = []; for (n = 0; n < 420; n++) { p = md(p + K * Math.sin(x)); x = md(x + p); P.push([ax.X(x), ax.Y(p)]); } specks(g, P, 1.4, PAL[i % 6], 0.85); }
      var lo = 9, hi = -9, y = 0, a = 1e-4, b = 1e-4; for (n = 0; n < 60000; n++) { b += K * Math.sin(a); a = md(a + b); y = b; lo = Math.min(lo, y); hi = Math.max(hi, y); } out.innerHTML = 'Kicks of <strong>' + num(K, 2) + '</strong>: ' + (K < 0.02 ? 'without kicks every rotor keeps its speed. Only straight lines.' : K < 0.6 ? 'nearly all lines survive, only a little bent. Islands lie at the simple ratios.' : K < 0.9716 ? 'chaos spreads around the islands. But lines from edge to edge still <strong>shut off</strong> the regions from one another.' : K < 2.5 ? 'the last line is broken. A single path can now reach <strong>any speed</strong>.' + (K < 1.15 ? ' It still takes very long to do so.' : '') : 'the sea has swallowed almost everything. A few islands hold out.') + NOTE + '44 starts, 420 kicks each. Upper and lower edges belong together, as do left and right. The last line breaks at 0.9716.</span>';
    }
    live(draw);
  }); };

  /* Figure: spin–orbit section */
  FIG['fig-cx9-tumble'] = function (figEl) { mk(figEl, function (q) {
    var a = 0.89, e = 0.1, NN = 60, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx9-w', 'How elongated the moon is', 0, 1, 0.01, a, '', function (v) { a = v; draw(); }); sld(ctr, 'cx9-e', 'How elongated the orbit is', 0, 0.2, 0.01, e, '', function (v) { e = v; draw(); }); var out = readout(q);
    function draw() {
      var h = 2 * Math.PI / NN, F = [], G = [], i, j, n, E, M, r, c = C(); for (i = 0; i <= 2 * NN; i++) { M = Math.PI * i / NN; E = M; for (j = 0; j < 8; j++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); r = 1 - e * Math.cos(E); F.push(2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2))); G.push(-a * a / 2 / (r * r * r)); } var S = newSVG(w, q, 340, 'Rotation of a moon at the closest point of its orbit'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 54, R: W - 14, T: 10, B: 298, x0: 0, x1: 180, y0: 0, y1: 2.6, xl: 'direction of the long axis', yl: 'turns per orbit' }, W, 640), ax = axes(svg, c, fs, ext(o, { xt: [[0, '0°'], [90, '90°'], [180, '180°']], yt: [[0, '0'], [0.5, '0.5'], [1, '1'], [1.5, '1.5'], [2, '2'], [2.5, '2.5']] })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), PAL = [BLUE, GREEN, AMBER, PURPLE, TEAL], wide1 = 0, ch = null; for (n = 0; n < 17; n++) { var x = n === 0 ? Math.PI / 2 : n % 2 ? 0 : Math.PI / 2, v = n === 0 ? 1 : 0.15 + (n - 1) * 0.15, P = [], lo = 9, hi = -9, m = n === 0 ? 1600 : 220; for (j = 0; j < m; j++) { for (i = 0; i < NN; i++) { var a1 = G[2 * i] * Math.sin(2 * (x - F[2 * i])), v2 = v + h / 2 * a1, a2 = G[2 * i + 1] * Math.sin(2 * (x + h / 2 * v - F[2 * i + 1])), v3 = v + h / 2 * a2, a3 = G[2 * i + 1] * Math.sin(2 * (x + h / 2 * v2 - F[2 * i + 1])), v4 = v + h * a3, a4 = G[2 * i + 2] * Math.sin(2 * (x + h * v3 - F[2 * i + 2])); x += h / 6 * (v + 2 * v2 + 2 * v3 + v4); v += h / 6 * (a1 + 2 * a2 + 2 * a3 + a4); } lo = Math.min(lo, v); hi = Math.max(hi, v); P.push([ax.X((x / Math.PI - Math.floor(x / Math.PI)) * 180), ax.Y(v)]); } if (n === 0) { wide1 = hi - lo; ch = P; } else specks(g, P, 1.6, PAL[n % 5], 0.9); } specks(g, ch, 1.5, RED, 0.9);
      out.innerHTML = 'The red path starts with one turn per orbit, but with its long axis across. ' + (a < 0.03 ? 'A round moon simply goes on turning at the same rate.' : wide1 > 1.2 ? 'It wanders over a <strong>wide chaotic sea</strong>, over a range of ' + num(wide1, 1) + ' turns per orbit. This moon <strong>tumbles</strong>.' : wide1 > 0.05 ? 'It stays in a band. Beyond it the moon can still turn steadily in other ways.' : 'It stays where it is.') + (Math.abs(a - 0.89) < 0.02 && Math.abs(e - 0.1) < 0.011 ? ' These are about the values of <strong>Hyperion</strong>.' : '') + NOTE + 'Calculated for an axis that stays upright. In reality Hyperion can tip over in all directions as well.</span>';
    }
    live(draw);
  }); };

  /* Figure: growth of error in the solar system */
  FIG['fig-cx9-clock'] = function (figEl) { mk(figEl, function (q) {
    var d = 1, t = 66, w = div('', q), ctr = div('fig-controls', q), LB = { '-3': '1 mm', '-2': '1 cm', '-1': '10 cm', 0: '1 m', 1: '10 m', 2: '100 m', 3: '1 km', 4: '10 km', 5: '100 km', 6: '1,000 km' }; sld(ctr, 'cx9-d', 'First error: 10 to the … metres', -3, 6, 1, d, '', function (v) { d = v; draw(); }); sld(ctr, 'cx9-T', 'Time (million years)', 0, 160, 1, t, '', function (v) { t = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 280, 'Error in the Earth’s position over millions of years'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 66, R: W - 14, T: 14, B: 236, x0: 0, x1: 160, y0: -3, y1: 12, xl: 'million years, forwards or backwards', yl: '' }, W, 700, 62), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 160, 4), yt: [[-3, '1 mm'], [0, '1 m'], [3, '1 km'], [6, '1,000 km'], [9, '10⁶ km']] })), hz = (11.176 - d) * 10; hline(svg, ax, o, 11.176, AMBER); txt(svg, o.L + 8, ax.Y(11.176) + 14, 'distance from the Sun', { anchor: 'start', size: fs(9.5), fill: AMBER }); poly(svg, [[0, d], [Math.min(160, hz), Math.min(11.176, d + 16)], [160, 11.176]].filter(function (p, i) { return !(i === 2 && hz > 160); }), ax.X, ax.Y, { stroke: RED, 'stroke-width': 3 }); vline(svg, ax, o, t, c.muted); var v = Math.min(11.176, d + t / 10); dot(svg, ax.X(t), ax.Y(v), 6.5, RED, c.surface); var km = Math.pow(10, v - 3), s = v < 0 ? p2(Math.pow(10, v + 2)) + ' cm' : v < 3 ? p2(Math.pow(10, v)) + ' m' : km < 1e6 ? String(Number(km.toPrecision(2))).replace(/\B(?=(\d{3})+$)/g, ',') + ' km' : p2(km / 1e6) + ' million km';
      out.innerHTML = 'An error of <strong>' + LB[d] + '</strong> today is an error of <strong>' + s + '</strong> after ' + t + ' million years. ' + (v >= 11.17 ? 'Where the Earth stands on its orbit is completely <strong>open</strong>.' : v > 9.8 ? 'That is already a good part of the orbit.' : v > 5.5 ? 'The Earth covers that distance in ' + (km / 29.8 < 5400 ? p2(km / 29.8 / 60) + ' minutes' : km / 29.8 < 1.5e5 ? p2(km / 29.8 / 3600) + ' hours' : p2(km / 29.8 / 86400) + ' days') + '.' : 'That is still next to nothing.') + ' All is lost after about <strong>' + num(hz, 0) + ' million years</strong>.' + NOTE + 'Rule of thumb after Laskar: tenfold in 10 million years. The shape of the orbit changes far less than the position on it.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-cx9'] = function (figEl) { quiz(figEl, [
    ['How do two bodies move that attract each other?', 'On regular paths such as ellipses', 'Chaotically', 'Not at all', 'In a figure eight', 'Newton solved this case completely.'],
    ['How do three bodies usually move?', 'Chaotically', 'Always in circles', 'Always in a triangle', 'They stand still', 'But there are special regular solutions.'],
    ['Which path did Cristopher Moore find in 1993?', 'A figure eight', 'A square', 'A spiral', 'A straight line', 'Three equal bodies chase one another along it.'],
    ['Where does order break first when a system is disturbed?', 'At simple ratios of rhythms', 'At the golden mean', 'Everywhere at once', 'Nowhere', 'There the pushes add up.'],
    ['What do you see in the standard map with medium kicks?', 'Islands in a chaotic sea', 'Only straight lines', 'A butterfly', 'Nothing', 'Order and chaos live side by side.'],
    ['Why does Hyperion tumble?', 'It is long, and its orbit is elongated', 'It was hit yesterday', 'It is hollow', 'It is made of ice cream', 'Its regular rotations overlap.'],
    ['Where do the gaps in the asteroid belt lie?', 'At simple ratios to Jupiter’s orbit', 'At random', 'Next to the Sun', 'Behind Neptune', 'For example at 3 to 1.'],
    ['How long is the Lyapunov time of the inner solar system?', 'About 5 million years', 'About 5 days', 'About 5 billion years', 'There is none', 'Beyond some ten times that, positions are lost.'],
    ['What does the Moon do for the Earth’s axis?', 'It keeps the tilt steady', 'It makes it tumble', 'Nothing', 'It stops the rotation', 'Without it the tilt could sway far more.'],
    ['In how many of the calculated futures does Mercury become unstable?', 'About one in a hundred', 'In all', 'In none', 'In every second', 'Within 5 billion years.']
  ]); };
})();
