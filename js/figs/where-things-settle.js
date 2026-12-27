/* ==========================================================================
   RNLearn — Nonlinear Dynamics and Chaos | Where Things Settle, Part 2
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
  var SER_PART = 2;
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
  var ERAS = [{ name: 'Balance', color: '#2563eb' }, { name: 'Living things', color: '#16a34a' }, { name: 'The shape of flows', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1788', icon: '⚖️', era: 0, sec: 4, title: 'The lowest point', text: 'Joseph-Louis Lagrange’s mechanics links stable balance with a minimum of the potential energy.' },
    { year: '1838', icon: '🐇', era: 1, sec: 3, title: 'Growth with a limit', text: 'Pierre-François Verhulst describes how a population levels off.' },
    { year: '1881', icon: '🗺️', era: 2, sec: 1, title: 'Looking instead of solving', text: 'Henri Poincaré begins to study the shape of the paths that an equation prescribes.' },
    { year: '1892', icon: '🔍', era: 2, sec: 5, title: 'The magnifying glass', text: 'Aleksandr Lyapunov founds the general theory of stability.' },
    { year: '1901', icon: '⭕', era: 2, sec: 7, title: 'No chaos in the plane', text: 'Ivar Bendixson proves what paths in the plane can do, and what they cannot.' },
    { year: '1931', icon: '🐺', era: 1, sec: 3, title: 'Strength in numbers', text: 'Warder Clyde Allee collects examples of animals that do better in company.' },
    { year: '1994', icon: '📖', era: 2, sec: 5, title: 'A textbook', text: 'Steven Strogatz teaches nonlinear dynamics with pictures and examples from life.' }
  ];
  FIG['fig-cx2-timeline'] = function (figEl) {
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
  /* Figure: arrows on a line */
  FIG['fig-cx2-line'] = function (figEl) { mk(figEl, function (q) {
    var Q = [{ n: 'Coffee', f: function (x) { return -0.05 * (x - 20); }, x1: 100, m: 5, T: 80, u: 'temperature (°C)', tu: 'minutes', fp: [[20, 1]], t: 'Whatever the start, it ends at room temperature.' }, { n: 'Rabbits', f: function (x) { return 0.6 * x * (1 - x / 70); }, x1: 100, m: 26, T: 16, u: 'rabbits', tu: 'years', fp: [[0, 0], [70, 1]], t: 'As long as there is one pair, it ends at the number the island can feed.' }, { n: 'Animals that need company', f: function (x) { return 0.00045 * x * (x - 25) * (80 - x); }, x1: 100, m: 22, T: 16, u: 'animals', tu: 'years', fp: [[0, 1], [25, 0], [80, 1]], t: '' }], k = 2, s = 30, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a.n; }), function (i) { k = i; draw(); }); sld(ctr, 'cx2-s', 'Start', 1, 100, 1, s, '', function (v) { s = v; draw(); }); var out = readout(q);
    function draw() {
      set(k); var z = Q[k], c = C(), pn = panes(q, 2, 250), S = newSVG(w, q, pn.H, 'Rate of change against state, and the path over time'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0, x1: z.x1, y0: -z.m, y1: z.m, xl: z.u, yl: 'rate of change' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, z.x1, 5), yt: [[0, '0']] })), i, x; fplot(svg, ax, o, z.f, { stroke: PURPLE, 'stroke-width': 2.6 }, 200); el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.ink2, 'stroke-width': 1.5 }, svg); for (i = 0; i < 11; i++) { x = 4.5 + i * 9.1; var v = z.f(x); if (Math.abs(v) > z.m * 0.012) { var l = 5 + 9 * Math.min(1, Math.abs(v) / z.m * 2.5), d = v > 0 ? 1 : -1; arrow(svg, ax.X(x) - d * l, ax.Y(0), ax.X(x) + d * l, ax.Y(0), v > 0 ? GREEN : RED, 2.2, 8); } } z.fp.forEach(function (p) { el('circle', { cx: ax.X(p[0]), cy: ax.Y(0), r: 6, fill: p[1] ? c.ink : c.surface, stroke: c.ink, 'stroke-width': 2 }, svg); });
      var P = [[0, s]], y = [s], h = z.T / 800; for (i = 1; i <= 800; i++) { y = rk4(function (u) { return [z.f(u[0])]; }, y, 0, h); if (i % 8 === 0) P.push([i * h, y[0]]); } var o2 = ext(pn.P[1], { x0: 0, x1: z.T, y0: 0, y1: 100, xl: 'time (' + z.tu + ')', yl: z.u }), a2 = axes(svg, c, fs, ext(o2, { xt: niceTicks(0, z.T, 4), yt: niceTicks(0, 100, 5) })); z.fp.forEach(function (p) { el('line', { x1: o2.L, x2: o2.R, y1: a2.Y(p[0]), y2: a2.Y(p[0]), stroke: c.muted, 'stroke-dasharray': p[1] ? 'none' : '4 4' }, svg); }); poly(svg, P, a2.X, a2.Y, { stroke: BLUE, 'stroke-width': 3 }); dot(svg, a2.X(0), a2.Y(s), 5, BLUE, c.surface); dot(svg, ax.X(s), ax.Y(z.f(s)), 5, BLUE, c.surface);
      out.innerHTML = 'Start at <strong>' + s + '</strong>. ' + (z.t || (s === 25 ? 'Exactly on the <strong>threshold</strong>. On paper the number stays. In nature nobody stays here for long.' : s < 25 ? 'Below the threshold of 25: the animals <strong>die out</strong>.' : 'Above the threshold of 25: the number settles at <strong>80</strong>.')) + ' Green arrows mean growth, red ones decline.' + NOTE + 'Full dots attract, open ones repel. Sample numbers.</span>';
    }
    live(draw);
  }); };

  /* Figure: landscape */
  FIG['fig-cx2-land'] = function (figEl) { mk(figEl, function (q) {
    var s = 0.15, p = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx2-b', 'Where the ball starts', -1.8, 1.9, 0.05, s, '', function (v) { s = v; draw(); }); sld(ctr, 'cx2-p', 'Push after coming to rest', -2.5, 2.5, 0.05, p, '', function (v) { p = v; draw(); }); var out = readout(q), V = function (x) { return x * x * x * x / 4 - x * x / 2 - 0.12 * x; }, F = function (x) { return -(x * x * x - x - 0.12); };
    function roll(x) { for (var i = 0; i < 4000; i++) x += 0.01 * F(x); return x; }
    function draw() {
      var e1 = roll(s), st = Math.max(-1.95, Math.min(1.95, e1 + p)), e2 = roll(st), c = C(), S = newSVG(w, q, 252, 'A ball in a landscape with two hollows'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 30, R: W - 14, T: 24, B: 214, x0: -2, x1: 2, y0: -0.6, y1: 1.6, xl: 'state', yl: '' }, W, 640), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(-2, 2, 4), yt: [] })), P = [], i; el('rect', { x: o.L, y: o.T, width: ax.X(-0.121) - o.L, height: o.B - o.T, fill: BLUE, 'fill-opacity': 0.08 }, svg); el('rect', { x: ax.X(-0.121), y: o.T, width: o.R - ax.X(-0.121), height: o.B - o.T, fill: GREEN, 'fill-opacity': 0.08 }, svg); for (i = 0; i <= 200; i++) P.push([-2 + i / 50, V(-2 + i / 50)]); poly(clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), P, ax.X, ax.Y, { stroke: c.ink2, 'stroke-width': 3 });
      var B = function (x, col, op) { el('circle', { cx: ax.X(x), cy: ax.Y(V(x)) - 11, r: 9, fill: col, 'fill-opacity': op }, svg); }; B(s, AMBER, 0.45); txt(svg, ax.X(s), ax.Y(V(s)) - 26, 'start', { size: fs(9.5), fill: AMBER }); if (Math.abs(p) > 0.02) { B(st, PURPLE, 0.45); txt(svg, ax.X(st), ax.Y(V(st)) - 26, 'after the push', { size: fs(9.5), fill: PURPLE }); } B(e2, RED, 1); txt(svg, ax.X(-1.05), o.B - 8, 'left basin', { size: fs(10), fill: BLUE }); txt(svg, ax.X(1.05), o.B - 8, 'right basin', { size: fs(10), fill: GREEN });
      out.innerHTML = 'The ball first rolls into the <strong>' + (e1 < 0 ? 'left' : 'right') + '</strong> hollow. ' + (Math.abs(p) < 0.02 ? 'Now give it a push.' : e1 * e2 > 0 ? 'The push is <strong>forgotten</strong>: it rolls back to the same place.' : 'The push carries it over the hilltop. It stays in the <strong>other</strong> hollow, although the push is long over.') + NOTE + 'The red ball shows the final place. It moves sluggishly, without swinging past.</span>';
    }
    live(draw);
  }); };

  /* Figure: slope decides */
  FIG['fig-cx2-slope'] = function (figEl) { mk(figEl, function (q) {
    var m = -0.8, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx2-m', 'Slope at the fixed point', -2, 1, 0.1, m, '', function (v) { m = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 236), S = newSVG(w, q, pn.H, 'A curve near its zero, and small disturbances over time'), svg = S.svg, fs = S.fs, f = function (x) { return m * x - 0.25 * x * x * x; }, o = ext(pn.P[0], { x0: -2, x1: 2, y0: -3, y1: 3, xl: 'distance from the fixed point', yl: 'rate of change' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(-2, 2, 4), yt: [[0, '0']] })), i, g; hline(svg, ax, o, 0, c.muted); fplot(svg, ax, o, f, { stroke: PURPLE, 'stroke-width': 2.8 }, 100); fplot(svg, ax, o, function (x) { return m * x; }, { stroke: AMBER, 'stroke-width': 1.8, 'stroke-dasharray': '6 4' }, 10); el('circle', { cx: ax.X(0), cy: ax.Y(0), r: 22, fill: 'none', stroke: c.ink2, 'stroke-width': 2 }, svg); el('line', { x1: ax.X(0) + 16, y1: ax.Y(0) + 16, x2: ax.X(0) + 32, y2: ax.Y(0) + 32, stroke: c.ink2, 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
      var o2 = ext(pn.P[1], { x0: 0, x1: 5, y0: -1.1, y1: 1.1, xl: 'time', yl: 'disturbance' }), a2 = axes(svg, c, fs, ext(o2, { xt: niceTicks(0, 5, 5), yt: [[-1, '−1'], [0, '0'], [1, '1']] })); g = clipG(svg, o2.L, o2.T, o2.R - o2.L, o2.B - o2.T); hline(svg, a2, o2, 0, c.muted); [0.9, 0.5, 0.15, -0.3, -0.7].forEach(function (x0) { var P = [[0, x0]], y = [x0]; for (i = 1; i <= 200; i++) { y = rk4(function (u) { return [f(u[0])]; }, y, 0, 0.025); P.push([i * 0.025, y[0]]); } poly(g, P, a2.X, a2.Y, { stroke: BLUE, 'stroke-width': 2 }); });
      out.innerHTML = m < -0.05 ? 'The curve <strong>falls</strong> through zero. Every small disturbance fades. Recovery time: <strong>' + p2(-1 / m) + '</strong>.' : m > 0.05 ? 'The curve <strong>rises</strong> through zero. The smallest disturbance grows by the factor 2.7 in a time of <strong>' + p2(1 / m) + '</strong>. The point repels.' : 'The slope is <strong>zero</strong>. The magnifying glass shows nothing, and recovery takes painfully long. The system is on the verge of tipping.'; out.innerHTML += NOTE + 'Solid the real curve, dashed the straight line under the magnifying glass.</span>';
    }
    live(draw);
  }); };

  /* Figure: flows in the plane */
  FIG['fig-cx2-plane'] = function (figEl) { mk(figEl, function (q) {
    var tr = -0.6, de = 1.4, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx2-t', 'Growing or shrinking', -3, 3, 0.1, tr, '', function (v) { tr = v; draw(); }); sld(ctr, 'cx2-d', 'Turning', -2, 3, 0.1, de, '', function (v) { de = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 268), S = newSVG(w, q, pn.H, 'Paths around a fixed point and a map of the kinds'), svg = S.svg, fs = S.fs, p = pn.P[0], z = Math.min(p.R - p.L, p.h - 24) / 2, cx = (p.L + p.R) / 2, cy = p.y + 8 + z, g = clipG(svg, cx - z, cy - z, 2 * z, 2 * z), i, j, dis = tr * tr / 4 - de, F = function (y) { return [tr / 2 * y[0] + y[1], dis * y[0] + tr / 2 * y[1]]; }; if (dis < 0) { var om = Math.sqrt(-dis); F = function (y) { return [tr / 2 * y[0] + om * y[1], -om * y[0] + tr / 2 * y[1]]; }; } else { var rt = Math.sqrt(dis); F = function (y) { return [tr / 2 * y[0] + rt * y[1], rt * y[0] + tr / 2 * y[1]]; }; } el('rect', { x: cx - z, y: cy - z, width: 2 * z, height: 2 * z, fill: 'none', stroke: c.border }, svg);
      var nm = de < -0.04 ? 'saddle' : Math.abs(tr) < 0.05 && de > 0.05 ? 'centre' : (tr < 0 ? 'stable ' : 'unstable ') + (dis < 0 ? 'spiral' : 'node'), col = nm === 'saddle' ? AMBER : nm === 'centre' ? PURPLE : tr < 0 ? BLUE : RED; for (i = 0; i < 16; i++) { var an = (i + 0.5) / 16 * 2 * Math.PI, R0 = nm === 'centre' ? 0.2 + 0.1 * (i % 8) : nm === 'saddle' ? 1 : tr > 0 ? 0.06 : 1, y0 = [R0 * Math.cos(an), R0 * Math.sin(an)]; if (nm === 'centre' && i > 7) continue; var P = [y0], y = y0, sp = nm === 'saddle' || tr < 0 || nm === 'centre' ? 1 : 1, N = 420; for (j = 0; j < N; j++) { y = rk4(F, y, 0, 0.02 * sp); if (Math.hypot(y[0], y[1]) > 1.6 || Math.hypot(y[0], y[1]) < 0.004) break; P.push(y); } polyline(g, P.map(function (u) { return [cx + u[0] * z, cy - u[1] * z]; }), { stroke: col, 'stroke-width': 1.7 }); var m = Math.min(P.length - 1, nm === 'centre' ? 25 : Math.max(2, Math.round(P.length * 0.22))); if (m > 1) { var a = P[m - 1], b = P[m], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; arrow(g, cx + a[0] * z, cy - a[1] * z, cx + a[0] * z + (b[0] - a[0]) / L * 7, cy - a[1] * z - (b[1] - a[1]) / L * 7, col, 1.6, 7); } } dot(svg, cx, cy, 5, c.ink, c.surface);
      var o = ext(pn.P[1], { x0: -3, x1: 3, y0: -2, y1: 3, xl: 'growing or shrinking', yl: 'turning' }), ax = axes(svg, c, fs, ext(o, { xt: [[-3, '−3'], [0, '0'], [3, '3']], yt: [[-2, '−2'], [0, '0'], [3, '3']] })); el('rect', { x: o.L, y: ax.Y(0), width: o.R - o.L, height: o.B - ax.Y(0), fill: AMBER, 'fill-opacity': 0.16 }, svg); el('rect', { x: o.L, y: o.T, width: ax.X(0) - o.L, height: ax.Y(0) - o.T, fill: BLUE, 'fill-opacity': 0.12 }, svg); el('rect', { x: ax.X(0), y: o.T, width: o.R - ax.X(0), height: ax.Y(0) - o.T, fill: RED, 'fill-opacity': 0.12 }, svg); fplot(svg, ax, o, function (x) { return x * x / 4; }, { stroke: c.ink2, 'stroke-width': 1.5 }, 60); el('line', { x1: ax.X(0), x2: ax.X(0), y1: o.T, y2: ax.Y(0), stroke: PURPLE, 'stroke-width': 2.5 }, svg); [[-1.1, 2.2, 'spirals'], [1.1, 2.2, 'spirals'], [-2.3, 0.4, 'nodes'], [2.3, 0.4, 'nodes'], [0, -1.1, 'saddles']].forEach(function (t) { txt(svg, ax.X(t[0]), ax.Y(t[1]), t[2], { size: fs(9.5), fill: c.ink2 }); }); dot(svg, ax.X(tr), ax.Y(de), 6.5, col, c.surface);
      out.innerHTML = 'This is a <strong>' + nm + '</strong>. ' + ({ saddle: 'Paths come in from two sides and are pushed out in two others. Here watersheds run.', centre: 'Paths go round for ever, each on its own loop. The slightest friction would destroy that.' }[nm] || (tr < 0 ? 'All paths end in the middle' : 'All paths run away from the middle') + (dis < 0 ? ', turning as they go.' : ', without going round.')) + NOTE + 'Left the paths, right a map of all possibilities. The curve separates turning from not turning.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-cx2'] = function (figEl) { quiz(figEl, [
    ['What is a fixed point?', 'A state in which nothing changes', 'The fastest state', 'The start of every path', 'A point on a clock', 'There the rate of change is zero.'],
    ['What is phase space?', 'The space of all possible states', 'Outer space', 'The space between two phases of the Moon', 'A laboratory', 'Each point stands for one state.'],
    ['When is a fixed point on a line stable?', 'If the rate falls through zero there', 'If the rate rises through zero', 'Always', 'Never', 'Then the arrows on both sides point towards it.'],
    ['What does an unstable fixed point do?', 'It separates the basins', 'It attracts everything', 'It does nothing', 'It moves', 'It acts as a watershed.'],
    ['What happens to a population below its threshold?', 'It dies out', 'It doubles', 'It stays', 'It swings', 'Some animals need company.'],
    ['Why can a system on a line not swing?', 'Each point has only one arrow', 'Lines are too short', 'It is too heavy', 'It can', 'To return, it would have to pass the same place in the other direction.'],
    ['What kind of fixed point is a mountain pass?', 'A saddle', 'A node', 'A spiral', 'A centre', 'Paths come in from two sides and leave to two others.'],
    ['What does the slope at a fixed point give you?', 'The time to recover', 'The age of the system', 'Its colour', 'Its mass', 'The time is one divided by the slope.'],
    ['Where is chaos impossible with smooth motion?', 'In the plane', 'In three dimensions', 'In the atmosphere', 'Everywhere', 'Paths may not cross, and in the plane they get in each other’s way.'],
    ['What was Poincaré’s new idea?', 'To ask about the shape of the paths', 'To calculate faster', 'To give up', 'To build computers', 'Often the picture is enough.']
  ]); };
})();
