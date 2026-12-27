/* ==========================================================================
   RNLearn — Nonlinear Dynamics and Chaos | Rhythms That Keep Themselves, Part 4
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
  var SER_PART = 4;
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
  var ERAS = [{ name: 'Sound and circuits', color: '#2563eb' }, { name: 'Living things', color: '#16a34a' }, { name: 'Mathematics', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1883', icon: '🎻', era: 0, sec: 1, title: 'Vibrations that feed themselves', text: 'Lord Rayleigh studies oscillations that are kept up by a steady supply, as in a bowed string.' },
    { year: '1920', icon: '🧪', era: 1, sec: 5, title: 'Lotka’s rhythms', text: 'Alfred Lotka shows that two species, or two substances, can take turns for ever.' },
    { year: '1926', icon: '📻', era: 0, sec: 3, title: 'The valve', text: 'Balthasar van der Pol describes the oscillation of a radio circuit that keeps its own size.' },
    { year: '1926', icon: '🦈', era: 1, sec: 5, title: 'Sharks and the war', text: 'Vito Volterra explains why the predators increased when fishing stopped.' },
    { year: '1927', icon: '📞', era: 0, sec: 7, title: 'An irregular noise', text: 'Van der Pol and van der Mark hear chaos in the telephone receiver and take no further notice.' },
    { year: '1942', icon: '⭕', era: 2, sec: 4, title: 'The birth of rhythm', text: 'Eberhard Hopf proves how an oscillation arises from rest.' },
    { year: '1980', icon: '⏰', era: 1, sec: 6, title: 'The geometry of time', text: 'Arthur Winfree sums up how living clocks can be shifted and stopped.' }
  ];
  FIG['fig-cx4-timeline'] = function (figEl) {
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
  /* Figure: limit cycle */
  FIG['fig-cx4-cycle'] = function (figEl) { mk(figEl, function (q) {
    var k = 1, A = 0.4, mu = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Swing', 'Self-kept rhythm'], function (i) { k = i; draw(); }); sld(ctr, 'cx4-A', 'Size at the start', 0.1, 4, 0.1, A, '', function (v) { A = v; draw(); }); sld(ctr, 'cx4-m', 'Strength of the nonlinearity', 0.1, 6, 0.1, mu, '', function (v) { mu = v; draw(); }); var out = readout(q);
    function draw() {
      set(k); var f = k ? function (y) { return [y[1], mu * (1 - y[0] * y[0]) * y[1] - y[0]]; } : function (y) { return [y[1], -y[0]]; }, y = [A, 0], h = 0.01, P = [], X = [], i, T = 40, last = 0, per = 0, mx = 0, vm = 4.4; for (i = 0; i <= T / h; i++) { if (i % 3 === 0) { P.push([y[0], y[1]]); X.push([i * h, y[0]]); } var z = rk4(f, y, 0, h); if (y[0] < 0 && z[0] >= 0) { per = i * h - last; last = i * h; } if (i * h > T - 14) mx = Math.max(mx, Math.abs(z[0])); vm = Math.max(vm, Math.abs(z[1]) * 1.05); y = z; } var c = C(), pn = panes(q, 2, 250, [1, 1.6]), S = newSVG(w, q, pn.H, 'Path in the phase plane and motion over time'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: -4.4, x1: 4.4, y0: -vm, y1: vm, xl: 'position', yl: 'speed' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(-4, 4, 4), yt: niceTicks(-vm, vm, 4) })); poly(svg, P, ax.X, ax.Y, { stroke: k ? PURPLE : BLUE, 'stroke-width': 1.6 }); if (k) poly(svg, P.slice(Math.round(P.length * 0.6)), ax.X, ax.Y, { stroke: RED, 'stroke-width': 3 }); dot(svg, ax.X(A), ax.Y(0), 5.5, GREEN, c.surface);
      var o2 = ext(pn.P[1], { x0: 0, x1: T, y0: -4.4, y1: 4.4, xl: 'time', yl: 'position' }), a2 = axes(svg, c, fs, ext(o2, { xt: niceTicks(0, T, 4), yt: niceTicks(-4, 4, 4) })); hline(svg, a2, o2, 0, c.muted); poly(svg, X, a2.X, a2.Y, { stroke: k ? PURPLE : BLUE, 'stroke-width': 2 });
      out.innerHTML = k ? 'Whatever the start (green), the motion ends on the <strong>same loop</strong> (red), with a size of about ' + num(mx, 1) + ' and a period of ' + num(per, 1) + '. ' + (mu > 3 ? 'With so strong a nonlinearity it creeps and leaps.' : mu < 0.4 ? 'With so weak a nonlinearity it is almost round and takes a long time to find its size.' : '') : 'The swing keeps the size it was given: <strong>' + num(A, 1) + '</strong>. It has no size of its own. (Its nonlinearity is zero, so the third slider has no effect.)'; out.innerHTML += NOTE + 'Swing without friction, and van der Pol’s equation.</span>';
    }
    live(draw);
  }); };

  /* Figure: Hopf bifurcation */
  FIG['fig-cx4-hopf'] = function (figEl) { mk(figEl, function (q) {
    var m = 0.3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx4-k', 'The knob', -0.5, 1, 0.01, m, '', function (v) { m = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 236, [1, 1.5]), S = newSVG(w, q, pn.H, 'Size of the oscillation against the knob, and its course over time'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: -0.5, x1: 1, y0: 0, y1: 1.1, xl: 'the knob', yl: 'size' }), ax = axes(svg, c, fs, ext(o, { xt: [[-0.5, '−0.5'], [0, '0'], [0.5, '0.5'], [1, '1']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] })), P = [], i; el('line', { x1: ax.X(-0.5), y1: ax.Y(0), x2: ax.X(0), y2: ax.Y(0), stroke: BLUE, 'stroke-width': 4 }, svg); el('line', { x1: ax.X(0), y1: ax.Y(0), x2: ax.X(1), y2: ax.Y(0), stroke: AMBER, 'stroke-width': 3, 'stroke-dasharray': '6 5' }, svg); for (i = 0; i <= 60; i++) P.push([i * i / 3600, i / 60]); poly(svg, P, ax.X, ax.Y, { stroke: RED, 'stroke-width': 3 }); dot(svg, ax.X(m), ax.Y(m > 0 ? Math.sqrt(m) : 0), 6.5, m > 0 ? RED : BLUE, c.surface);
      var o2 = ext(pn.P[1], { x0: 0, x1: 60, y0: -1.15, y1: 1.15, xl: 'time', yl: 'motion' }), a2 = axes(svg, c, fs, ext(o2, { xt: niceTicks(0, 60, 6), yt: [[-1, '−1'], [0, '0'], [1, '1']] })), A0 = m > 0 ? 0.05 : 0.8, a = function (t) { if (Math.abs(m) < 1e-6) return A0 / Math.sqrt(1 + 2 * A0 * A0 * t); var e = Math.exp(-2 * m * t); return Math.sqrt(m / (1 + (m / (A0 * A0) - 1) * e)); }; hline(svg, a2, o2, 0, c.muted); fplot(svg, a2, o2, function (t) { return a(t) * Math.cos(2 * t); }, { stroke: m > 0 ? RED : BLUE, 'stroke-width': 1.9 }, 700);
      out.innerHTML = m < -0.005 ? 'Below the threshold every push fades. The state of rest is <strong>stable</strong>. ' + (m > -0.12 ? 'But it takes longer and longer.' : '') : m < 0.005 ? 'Exactly at the threshold: the oscillation hardly fades any more.' : 'The state of rest is unstable. The smallest breath grows to an oscillation with a size of √' + num(m, 2) + ' = <strong>' + num(Math.sqrt(m), 2) + '</strong> and stays there.'; out.innerHTML += NOTE + 'The soft version. Below the threshold the motion starts large, above it very small.</span>';
    }
    live(draw);
  }); };

  /* Figure: predators and prey */
  FIG['fig-cx4-prey'] = function (figEl) { mk(figEl, function (q) {
    var k = 1, K = 3.5, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Volterra’s model', 'Full stomachs, finite meadow'], function (i) { k = i; draw(); }); sld(ctr, 'cx4-K', 'Food for the prey', 1, 7, 0.1, K, '', function (v) { K = v; draw(); }); var out = readout(q);
    function draw() {
      set(k); var f = k ? function (u) { return [u[0] * (1 - u[0] / K) - u[0] * u[1] / (1 + u[0]), 0.8 * u[1] * (u[0] / (1 + u[0]) - 0.4)]; } : function (u) { return [u[0] * (K / 3.5 - u[1]), 0.5 * u[1] * (u[0] - 1)]; }, y = k ? [1.2, 0.8] : [2.4, 1], h = 0.02, P = [], A = [], B = [], i, T = 110, mn = 9, m = 0, md = 0; for (i = 0; i <= T / h; i++) { if (i % 10 === 0) { P.push([y[0], y[1]]); A.push([i * h, y[0]]); B.push([i * h, y[1]]); m = Math.max(m, y[0], y[1]); } if (i * h > T - 45) { mn = Math.min(mn, y[0]); md = Math.max(md, y[0]); } y = rk4(f, y, 0, h); } m *= 1.08; var c = C(), pn = panes(q, 2, 244, [1.6, 1]), S = newSVG(w, q, pn.H, 'Prey and predators over time and against each other'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0, x1: T, y0: 0, y1: m, xl: 'time', yl: 'number' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, T, 5), yt: niceTicks(0, m, 4) })), o2 = ext(pn.P[1], { x0: 0, x1: m, y0: 0, y1: m, xl: 'prey', yl: 'predators' }), a2; poly(svg, A, ax.X, ax.Y, { stroke: GREEN, 'stroke-width': 2.4 }); poly(svg, B, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.4 }); legend(svg, [[GREEN, 'prey'], [RED, 'predators']], o.L + 8, o.T - 4, fs, c); a2 = axes(svg, c, fs, ext(o2, { xt: niceTicks(0, m, 3), yt: niceTicks(0, m, 4) })); poly(svg, P, a2.X, a2.Y, { stroke: PURPLE, 'stroke-width': 1.7 });
      var sw = md - mn > 0.08; out.innerHTML = !k ? 'The two <strong>take turns</strong> on a closed loop. But a different start would give a different loop. The model has no size of its own.' : sw ? 'The numbers settle on a <strong>limit cycle</strong>. In the troughs only <strong>' + num(mn, mn < 0.1 ? 3 : 2) + '</strong> prey are left' + (mn < 0.05 ? ', close to dying out. All this because they had it <strong>too</strong> good.' : '.') : 'With this much food the numbers come to <strong>rest</strong>.' + (K < 1.4 ? '' : ' Give the prey more.'); out.innerHTML += NOTE + 'Sample numbers. In the second model calm turns into swings at a food supply of 2.3.</span>';
    }
    live(draw);
  }); };

  /* Figure: phase resetting */
  FIG['fig-cx4-reset'] = function (figEl) { mk(figEl, function (q) {
    var ph = 120, A = 0.7, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx4-p', 'Moment of the push', 0, 355, 5, ph, '°', function (v) { ph = v; draw(); }); sld(ctr, 'cx4-s', 'Strength of the push', 0, 2, 0.05, A, '', function (v) { A = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 262), S = newSVG(w, q, pn.H, 'A push on a circular clock and the new phase against the old'), svg = S.svg, fs = S.fs, p = pn.P[0], cx = p.x + p.w / 2 - 14, cy = p.y + 118, R = Math.min(66, p.w / 5), a = ph * Math.PI / 180, x = Math.cos(a) + A, y = Math.sin(a), rr = Math.hypot(x, y), nn = ((Math.atan2(y, x) * 180 / Math.PI) + 360) % 360, lost = rr < 0.04; el('circle', { cx: cx, cy: cy, r: R, fill: 'none', stroke: PURPLE, 'stroke-width': 3 }, svg); dot(svg, cx, cy, 3.5, c.ink); arrow(svg, cx + R * Math.cos(-2.3), cy + R * Math.sin(-2.3), cx + R * Math.cos(-2.4), cy + R * Math.sin(-2.4), PURPLE, 2, 11); if (A > 0.02) arrow(svg, cx + R * Math.cos(a), cy - R * Math.sin(a), cx + R * x, cy - R * y, AMBER, 2.6, 10); if (!lost) { el('line', { x1: cx, y1: cy, x2: cx + R * Math.max(1, rr) * x / rr, y2: cy - R * Math.max(1, rr) * y / rr, stroke: c.muted, 'stroke-dasharray': '4 3' }, svg); dot(svg, cx + R * x / rr, cy - R * y / rr, 7, RED, c.surface); } dot(svg, cx + R * Math.cos(a), cy - R * Math.sin(a), 6, BLUE, c.surface); txt(svg, cx, p.y + 232, 'blue: before, red: after', { size: fs(10), fill: c.ink2 });
      var o = ext(pn.P[1], { x0: 0, x1: 360, y0: 0, y1: 360, xl: 'old phase', yl: 'new phase' }), ax = axes(svg, c, fs, ext(o, { xt: [[0, '0°'], [90, '90°'], [180, '180°'], [270, '270°'], [360, '360°']], yt: [[0, '0°'], [90, '90°'], [180, '180°'], [270, '270°'], [360, '360°']] })), seg = [], cur = [], i, pr = null; for (i = 0; i <= 720; i++) { var b = i / 2 * Math.PI / 180, z = ((Math.atan2(Math.sin(b), Math.cos(b) + A) * 180 / Math.PI) + 360) % 360; if (i === 720 && z < 1) z = 360; if (pr !== null && Math.abs(z - pr) > 90) { seg.push(cur); cur = []; } cur.push([i / 2, z]); pr = z; } seg.push(cur); el('line', { x1: ax.X(0), y1: ax.Y(0), x2: ax.X(360), y2: ax.Y(360), stroke: c.muted, 'stroke-dasharray': '4 4' }, svg); seg.forEach(function (s) { if (s.length > 1) poly(svg, s, ax.X, ax.Y, { stroke: PURPLE, 'stroke-width': 2.6 }); }); if (!lost) dot(svg, ax.X(ph), ax.Y(nn), 6.5, RED, c.surface);
      var sh = ((nn - ph + 540) % 360) - 180; out.innerHTML = lost ? 'The push leads exactly into the <strong>centre</strong>. There all times are equally near. The clock no longer knows what time it is, and stops until chance pushes it off.' : 'The push shifts the clock by <strong>' + num(Math.abs(sh), 0) + '°</strong> ' + (Math.abs(sh) < 0.5 ? '' : sh > 0 ? 'forwards. ' : 'back. ') + (A < 1 ? 'A weak push: every new phase can still occur.' : A > 1 ? 'A strong push: the clock always starts again near 0°, whatever time it was.' : 'Exactly between weak and strong. At 180° something special happens.'); out.innerHTML += NOTE + 'After the push the clock returns to the circle along the dashed line. Simplest possible model of a clock.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-cx4'] = function (figEl) { quiz(figEl, [
    ['What is a limit cycle?', 'A loop to which neighbouring paths return', 'The end of a cycle path', 'Any oscillation', 'A resting point', 'It has a size of its own.'],
    ['What does a frictionless swing lack?', 'A size of its own', 'A period', 'Energy', 'Speed', 'It keeps whatever size it was given.'],
    ['What did the valve in van der Pol’s circuit do?', 'It fed small swings and damped large ones', 'It damped everything', 'It fed everything', 'Nothing', 'So both met in the middle.'],
    ['What is a relaxation oscillation?', 'A long creep and a sudden leap, in turns', 'A nap', 'A round sine wave', 'A fading tone', 'Like a gutter that fills and tips over.'],
    ['How does the size grow after a soft Hopf bifurcation?', 'As the square root of the distance', 'At once to full size', 'It shrinks', 'As the square', 'Four times the distance gives twice the size.'],
    ['Why were there more sharks in the war?', 'There was less fishing', 'They came from the Atlantic', 'The water was warmer', 'They ate ships', 'Volterra’s model explains it.'],
    ['What can richer food do to the prey?', 'Turn calm into dangerous swings', 'Nothing', 'Make them immortal', 'Drive out the predators for good', 'This is the paradox of enrichment.'],
    ['What does a push do to a self-kept rhythm in the long run?', 'It shifts the phase', 'It changes the size for ever', 'It doubles the pace', 'It has no effect at all', 'Size and pace return.'],
    ['What can a push at just the right moment do?', 'Rob the clock of its beat', 'Make time run backwards', 'Double the energy', 'Create a second clock', 'It leads to the centre, where all times are equal.'],
    ['What did van der Pol and van der Mark hear in 1927?', 'Chaos, without recognising it', 'Music', 'A radio station', 'Nothing', 'They mentioned the irregular noise in passing.']
  ]); };
})();
