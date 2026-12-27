/* ==========================================================================
   RNLearn — Nonlinear Dynamics and Chaos | The Road to Chaos, Part 5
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
  var SER_PART = 5;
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
  var ERAS = [{ name: 'Populations', color: '#16a34a' }, { name: 'Mathematics', color: '#7c3aed' }, { name: 'Experiments', color: '#d97706' }];
  var EVENTS = [
    { year: '1838', icon: '📈', era: 0, sec: 1, title: 'Growth with a limit', text: 'Pierre-François Verhulst writes down the smooth forerunner of the rule.' },
    { year: '1964', icon: '🔢', era: 1, sec: 5, title: 'A new order of numbers', text: 'Oleksandr Sharkovsky finds out which periods imply which others.' },
    { year: '1975', icon: '3️⃣', era: 1, sec: 5, title: 'Period three', text: 'Tien-Yien Li and James Yorke show that a cycle of three brings chaos with it.' },
    { year: '1975', icon: '🧮', era: 1, sec: 6, title: '4.669', text: 'Mitchell Feigenbaum finds a universal number with a pocket calculator. It is published in 1978.' },
    { year: '1976', icon: '🐟', era: 0, sec: 1, title: 'A call to teachers', text: 'Robert May explains in Nature how wild simple rules can be.' },
    { year: '1982', icon: '🌡️', era: 2, sec: 7, title: 'Doublings in mercury', text: 'Albert Libchaber and colleagues measure the cascade in a tiny cell of heated liquid.' },
    { year: '1997', icon: '🪲', era: 2, sec: 8, title: 'Chaotic beetles', text: 'Robert Costantino and colleagues drive a laboratory population of flour beetles into chaos.' }
  ];
  FIG['fig-cx5-timeline'] = function (figEl) {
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
  function fm(r, x) { return r * x * (1 - x); }
  function cyc(f, x) { var a = [], i, p; for (i = 0; i < 6000; i++) x = f(x); for (i = 0; i < 130; i++) { a.push(x); x = f(x); } for (p = 1; p <= 64; p++) { for (i = 0; i < 64 && Math.abs(a[i + p] - a[i]) < 1e-6; i++); if (i === 64) return a.slice(0, p); } return null; }

  /* Figure: cobweb */
  FIG['fig-cx5-web'] = function (figEl) { mk(figEl, function (q) {
    var r = 3.2, s = 0.12, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx5-r', 'Fertility r', 0.5, 4, 0.01, r, '', function (v) { r = v; draw(); }); sld(ctr, 'cx5-s', 'Start', 0.02, 0.98, 0.01, s, '', function (v) { s = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 256, [1, 1.5]), S = newSVG(w, q, pn.H, 'Cobweb of the rule, and the numbers year by year'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0, x1: 1, y0: 0, y1: 1, xl: 'this year', yl: 'next year' }), t = [[0, '0'], [0.5, '0.5'], [1, '1']], ax = axes(svg, c, fs, ext(o, { xt: t, yt: t })), i, x = s, P = [[s, 0]], A = [[0, s]], y, L; poly(svg, [[0, 0], [1, 1]], ax.X, ax.Y, { stroke: c.muted, 'stroke-width': 1.5 }); fplot(svg, ax, o, function (u) { return fm(r, u); }, { stroke: PURPLE, 'stroke-width': 3 }, 100); for (i = 1; i <= 160; i++) { y = fm(r, x); P.push([x, y], [y, y]); if (i <= 60) A.push([i, y]); x = y; } poly(svg, P.slice(0, 60), ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 1, 'stroke-opacity': 0.8 }); poly(svg, P.slice(200), ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.7 }); dot(svg, ax.X(s), ax.Y(0), 5, GREEN, c.surface);
      var o2 = ext(pn.P[1], { x0: 0, x1: 60, y0: 0, y1: 1, xl: 'year', yl: 'number' }), a2 = axes(svg, c, fs, ext(o2, { xt: niceTicks(0, 60, 6), yt: t })); poly(svg, A, a2.X, a2.Y, { stroke: c.muted, 'stroke-width': 1.2 }); A.forEach(function (p) { dot(svg, a2.X(p[0]), a2.Y(p[1]), 2.8, RED); }); L = cyc(function (u) { return fm(r, u); }, s);
      out.innerHTML = r < 1 ? 'The animals <strong>die out</strong>. Everyone has too few young.' : Math.abs(r - 3) < 0.006 ? 'Exactly at the first <strong>doubling</strong>. The numbers settle painfully slowly.' : L && L.length === 1 ? 'The number settles at <strong>' + num(L[0], 3) + '</strong>.' + (r < 2 ? '' : ' The web winds inwards, by turns too much and too little.') : L ? 'The numbers repeat every <strong>' + L.length + '</strong> years' + (L.length <= 4 ? ': ' + L.map(function (v) { return num(v, 3); }).join(', ') : '') + '.' : 'No repetition: <strong>chaos</strong>. The web never closes.'; out.innerHTML += NOTE + 'Amber the beginning, red the long run.</span>';
    }
    live(draw);
  }); };

  /* Figure: bifurcation diagram with Lyapunov exponent */
  FIG['fig-cx5-tree'] = function (figEl) { mk(figEl, function (q) {
    var Z = [['All of it', 2.6, 4, 0, 1], ['The cascade', 3.4, 3.6, 0.3, 0.92], ['Window of three', 3.82, 3.87, 0.1, 1], ['Copy in the window', 3.843, 3.857, 0.44, 0.56]], k = 0, u = 0.55, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Z.map(function (a) { return a[0]; }), function (i) { k = i; draw(); }); sld(ctr, 'cx5-u', 'Move the line', 0, 1, 0.002, u, '', function (v) { u = v; draw(); }); var out = readout(q), memo = {};
    function calc(nx, ny) { var key = k + '/' + nx; if (memo[key]) return memo[key]; var z = Z[k], N = new Float64Array(nx * ny), L = [], i, j, x, r, s, n = k > 1 ? 900 : 400; for (i = 0; i < nx; i++) { r = z[1] + (i + 0.5) / nx * (z[2] - z[1]); x = 0.37; for (j = 0; j < 500; j++) x = r * x * (1 - x); s = 0; for (j = 0; j < n; j++) { x = r * x * (1 - x); s += Math.log(Math.max(1e-9, Math.abs(r * (1 - 2 * x)))); var b = Math.floor((x - z[3]) / (z[4] - z[3]) * ny); if (b >= 0 && b < ny) N[b * nx + i]++; } L.push([r, s / n]); } return memo[key] = { N: N, L: L, lim: n / 25 }; }
    function draw() {
      set(k); var c = C(), z = Z[k], S = newSVG(w, q, 376, 'Bifurcation diagram and growth rate of errors'), svg = S.svg, fs = S.fs, W = S.W, o = { L: 54, R: W - 14, T: 12, B: 244, x0: z[1], x1: z[2], y0: z[3], y1: z[4], xl: '', yl: 'number' }, nx = Math.min(700, Math.round(o.R - o.L)), D = calc(nx, 232), r = z[1] + u * (z[2] - z[1]); density(svg, o.L, o.T, o.R - o.L, o.B - o.T, nx, 232, D.N, BLUE, D.lim); var dg = Math.max(1, Math.ceil(-Math.log10((z[2] - z[1]) / 4))), tk = niceTicks(z[1], z[2], W < 500 ? 3 : 5), ax = axes(svg, c, fs, ext(o, { xt: tk, yt: niceTicks(z[3], z[4], 4) })); void dg; vline(svg, ax, o, r, RED);
      var o2 = { L: o.L, R: o.R, T: 272, B: 332, x0: z[1], x1: z[2], y0: -1.5, y1: 0.8, xl: 'fertility r', yl: 'growth' }, a2 = axes(svg, c, fs, ext(o2, { xt: tk, yt: [[0, '0']] })), g = clipG(svg, o2.L, o2.T, o2.R - o2.L, o2.B - o2.T); el('rect', { x: o2.L, y: o2.T, width: o2.R - o2.L, height: a2.Y(0) - o2.T, fill: RED, 'fill-opacity': 0.08 }, svg); poly(g, D.L, a2.X, a2.Y, { stroke: PURPLE, 'stroke-width': 1.3 }); hline(svg, a2, o2, 0, c.muted); vline(svg, a2, o2, r, RED);
      var L = cyc(function (x) { return fm(r, x); }, 0.37), x = 0.37, s = 0, i; for (i = 0; i < 500; i++) x = fm(r, x); for (i = 0; i < 4000; i++) { x = fm(r, x); s += Math.log(Math.max(1e-12, Math.abs(r * (1 - 2 * x)))) / 4000; }
      out.innerHTML = 'At r = <strong>' + num(r, k ? 4 : 3) + '</strong>: ' + (L ? 'a cycle of <strong>' + L.length + '</strong>. Errors shrink.' : s > 0.003 ? '<strong>chaos</strong>. Errors grow on average by the factor ' + num(Math.exp(s), 2) + ' per step.' : 'on the verge. The numbers hardly settle, or have a very long period.') + NOTE + 'Dark: numbers that occur often. Lower curve: positive (pink) means that errors grow.</span>';
    }
    live(draw);
  }); };

  /* Figure: self-similarity at the threshold */
  FIG['fig-cx5-delta'] = function (figEl) { mk(figEl, function (q) {
    var k = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx5-k', 'Enlargement steps', 0, 5, 1, k, '', function (v) { k = v; draw(); }); var out = readout(q), RI = 3.5699456719, DE = 4.66920161, AL = 2.50290788, R = [3, 3.4494897428, 3.5440903596, 3.5644072661, 3.5687594196, 3.5696916098, 3.5698912594, 3.5699340187], memo = {};
    function calc(nx, ny) { var key = k + '/' + nx; if (memo[key]) return memo[key]; var N = new Float64Array(nx * ny), z = Math.pow(DE, k), h = Math.pow(AL, k), sg = k % 2 ? -1 : 1, i, j, x, r, n = 260 * Math.pow(2, k); for (i = 0; i < nx; i++) { r = RI + (-0.62 + (i + 0.5) / nx * 1.02) / z; x = 0.5; for (j = 0; j < 200 * Math.pow(2, k); j++) x = r * x * (1 - x); for (j = 0; j < n; j++) { x = r * x * (1 - x); var b = Math.floor((0.5 + sg * (x - 0.5) * h) * ny); if (b >= 0 && b < ny) N[b * nx + i]++; } } return memo[key] = N; }
    function draw() {
      var c = C(), pn = panes(q, 2, 256, [1.6, 1]), S = newSVG(w, q, pn.H, 'Enlarged tree and distances between doublings'), svg = S.svg, fs = S.fs, z = Math.pow(DE, k), o = ext(pn.P[0], { x0: -0.62, x1: 0.4, y0: 0, y1: 1, xl: 'r around 3.5699', yl: 'number' }), nx = Math.min(420, Math.round(o.R - o.L)); density(svg, o.L, o.T, o.R - o.L, o.B - o.T, nx, 190, calc(nx, 190), BLUE, 12); var ax = axes(svg, c, fs, ext(o, { xt: [[0, 'chaos begins']], yt: [] })); vline(svg, ax, o, 0, RED); R.forEach(function (r, i) { var u = (r - RI) * z; if (u > -0.62 && u < -0.02) { vline(svg, ax, o, u, c.muted); txt(svg, ax.X(u) + 3, o.B - 6, String(Math.pow(2, i + 1)), { anchor: 'start', size: fs(9.5), fill: c.ink2, weight: 600 }); } });
      var o2 = ext(pn.P[1], { x0: 0.5, x1: 7.5, y0: -5, y1: 0, xl: 'which distance', yl: 'its length' }), a2 = axes(svg, c, fs, ext(o2, { xt: [1, 2, 3, 4, 5, 6, 7].map(function (v) { return [v, String(v)]; }), yt: [[0, '1'], [-2, '0.01'], [-4, '10⁻⁴']] })); poly(svg, [[1, Math.log10(R[1] - R[0])], [7.4, Math.log10(R[1] - R[0]) - 6.4 * Math.log10(DE)]], a2.X, a2.Y, { stroke: AMBER, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }); for (var i = 1; i < 8; i++) dot(svg, a2.X(i), a2.Y(Math.log10(R[i] - R[i - 1])), i === k + 1 ? 7 : 4.5, i === k + 1 ? RED : PURPLE, c.surface);
      out.innerHTML = 'Step <strong>' + k + '</strong>: enlarged ' + p3(z) + ' times in width and ' + p3(Math.pow(AL, k)) + ' times in height' + (k % 2 ? ', and flipped' : '') + '. ' + (k ? 'Distance ' + k + ' divided by distance ' + (k + 1) + ' is <strong>' + num((R[k] - R[k - 1]) / (R[k + 1] - R[k]), 3) + '</strong>. ' : '') + (k > 1 ? 'The picture hardly changes any more.' : 'Go one step further.') + NOTE + 'The numbers at the dashed lines say how long the cycle is to the right of them.</span>';
    }
    live(draw);
  }); };

  /* Figure: three rules */
  FIG['fig-cx5-three'] = function (figEl) { mk(figEl, function (q) {
    var Q = [{ n: 'Parabola', f: function (r, x) { return r * x * (1 - x); }, a: 2.6, b: 4, s: 0.4, m: 1, t: 'r·x(1 − x)', R: [2, 3.23606798, 3.49856170, 3.55464086, 3.56666738, 3.56924353, 3.56979529] }, { n: 'Sine', f: function (r, x) { return r * Math.sin(Math.PI * x); }, a: 0.65, b: 1, s: 0.4, m: 1, t: 'r·sin(πx)', R: [0.5, 0.77773377, 0.84638217, 0.86145035, 0.86469418, 0.86538967, 0.86553866] }, { n: 'Fish stock', f: function (r, x) { return x * Math.exp(r * (1 - x)); }, a: 1.7, b: 3.2, s: 0.7, m: 3, t: 'x·exp(r(1 − x))', R: [1, 2.25643121, 2.59351893, 2.67100426, 2.68778264, 2.69138619, 2.69215838] }], k = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a.n; }), function (i) { k = i; draw(); }), out = readout(q);
    function draw() {
      set(k); var z = Q[k], c = C(), pn = panes(q, 3, 228, [1, 1.5, 1.1]), S = newSVG(w, q, pn.H, 'Curve, tree and ratios of a rule'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0, x1: z.m, y0: 0, y1: z.m === 1 ? 1 : 2.8, xl: 'this year', yl: 'next year' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, z.m, 2), yt: niceTicks(0, z.m, 2).filter(function (t) { return t[0] <= o.y1; }) })), rm = z.a + 0.75 * (z.b - z.a), i, j; fplot(svg, ax, o, function (x) { return z.f(rm, x); }, { stroke: PURPLE, 'stroke-width': 3 }, 100);
      var o2 = ext(pn.P[1], { x0: z.a, x1: z.b, y0: 0, y1: z.m === 1 ? 1 : 4, xl: 'r', yl: 'long run' }), nx = Math.min(420, Math.round(o2.R - o2.L)), ny = 160, N = new Float64Array(nx * ny); for (i = 0; i < nx; i++) { var r = z.a + (i + 0.5) / nx * (z.b - z.a), x = z.s; for (j = 0; j < 300; j++) x = z.f(r, x); for (j = 0; j < 220; j++) { x = z.f(r, x); var b = Math.floor(x / o2.y1 * ny); if (b >= 0 && b < ny) N[b * nx + i]++; } } density(svg, o2.L, o2.T, o2.R - o2.L, o2.B - o2.T, nx, ny, N, BLUE, 10); axes(svg, c, fs, ext(o2, { xt: niceTicks(z.a, z.b, 3), yt: niceTicks(0, o2.y1, 2) }));
      var o3 = ext(pn.P[2], { x0: 0.5, x1: 5.5, y0: 3.5, y1: 5, xl: 'which ratio', yl: 'ratio' }), a3 = axes(svg, c, fs, ext(o3, { xt: [1, 2, 3, 4, 5].map(function (v) { return [v, String(v)]; }), yt: [[3.5, '3.5'], [4, '4'], [4.5, '4.5'], [5, '5']] })), T = []; hline(svg, a3, o3, 4.6692, AMBER); for (i = 1; i < 6; i++) { T.push((z.R[i] - z.R[i - 1]) / (z.R[i + 1] - z.R[i])); dot(svg, a3.X(i), a3.Y(T[i - 1]), 5, RED, c.surface); }
      out.innerHTML = 'The rule <strong>' + z.t + '</strong>. The ratios of successive distances: ' + T.map(function (v) { return num(v, 3); }).join(', ') + ' … They tend to <strong>4.669</strong>' + (k === 2 ? ', although this curve is lopsided and never comes back to zero.' : '.') + NOTE + 'Measured between the values of r at which the cycles of 1, 2, 4, 8 … are most stable. The tree is drawn for each rule in its own units.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-cx5'] = function (figEl) { quiz(figEl, [
    ['What does the logistic map describe?', 'A number from year to year with a limit to growth', 'Goods traffic', 'The orbit of the Moon', 'The speed of light', 'Many parents, many young, but limited food.'],
    ['What is a cobweb diagram?', 'A way to follow a rule by drawing', 'A spider’s home', 'A tree of species', 'A weather map', 'One goes to and fro between the curve and the diagonal.'],
    ['What happens at r = 3?', 'The numbers begin to alternate', 'The animals die out', 'Chaos begins', 'Nothing', 'It is the first period doubling.'],
    ['In which order do the cycles appear?', '1, 2, 4, 8, 16 …', '1, 2, 3, 4, 5 …', '3, 2, 1', 'At random', 'Each step doubles the period.'],
    ['Where does chaos begin in the logistic map?', 'At about 3.57', 'At 1', 'At 10', 'It never does', 'There infinitely many doublings are done.'],
    ['What lies in the midst of chaos?', 'Windows of order', 'Only more chaos', 'Nothing', 'The start', 'The widest has a period of three.'],
    ['What is special about 4.669?', 'It is the same for very many rules', 'It is a whole number', 'It is the number of beetles', 'It is the speed of sound', 'A rounded hump is all that matters.'],
    ['Why did Feigenbaum notice his constant?', 'He guessed the next value to save time', 'He dreamt of it', 'He had a supercomputer', 'He read it in Newton', 'His calculator was slow.'],
    ['Where was the number measured?', 'In heated mercury', 'In the Sun', 'On the Moon', 'Nowhere', 'The first value was about 4.4.'],
    ['What did Robert May want?', 'That this equation be taught in schools', 'That it be kept secret', 'That fish be banned', 'That calculators be abolished', 'It would teach us that simple rules can behave wildly.']
  ]); };
})();
