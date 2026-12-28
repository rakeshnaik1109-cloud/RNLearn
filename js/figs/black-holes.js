/* ==========================================================================
   RNLearn — Relativity from Scratch | Black Holes, Part 9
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
  var SER_PART = 9;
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
  var ERAS = [{ name: 'Ideas', color: '#d97706' }, { name: 'Theory', color: '#7c3aed' }, { name: 'Observations', color: '#0d9488' }];
  var EVENTS = [
    { year: '1784', icon: '⛪', era: 0, sec: 3, title: 'Dark stars', text: 'John Michell asks how large a star must be to hold back its own light.' },
    { year: '1916', icon: '✉️', era: 1, sec: 1, title: 'A solution from the front', text: 'Karl Schwarzschild’s solution of the field equations is published.' },
    { year: '1939', icon: '⬇️', era: 1, sec: 3, title: 'Collapse without end', text: 'J. Robert Oppenheimer and Hartland Snyder calculate how a star falls in on itself.' },
    { year: '1965', icon: '📐', era: 1, sec: 3, title: 'No way round it', text: 'Roger Penrose proves that a collapse leads to a singularity.' },
    { year: '1974', icon: '🌡️', era: 1, sec: 8, title: 'They glow', text: 'Stephen Hawking finds that black holes have a temperature.' },
    { year: '2019', icon: '📷', era: 2, sec: 7, title: 'The first picture', text: 'The Event Horizon Telescope shows the shadow of the black hole in M87.' },
    { year: '2022', icon: '🍩', era: 2, sec: 7, title: 'Our own', text: 'The picture of Sagittarius A* at the centre of the Milky Way follows.' }
  ];
  FIG['fig-rl9-timeline'] = function (figEl) {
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
  // how a ray of light aimed past a black hole runs; b in horizon radii; returns the points and the angle by which it is turned (NaN: swallowed)
  function rayPast(b, x0, keep) {
    var u, du, f, h = 0.02, n = 0, P = [], r0 = x0 ? Math.sqrt(x0 * x0 + b * b) : 1e9, f0 = x0 ? Math.atan2(b, x0) : 0; u = 1 / r0; du = Math.sqrt(Math.max(0, 1 / b / b - u * u + u * u * u)); f = f0; if (keep) P.push([r0, f]);
    while (n++ < 4000) { var a1 = du, c1 = -u + 1.5 * u * u, u2 = u + h / 2 * a1, a2 = du + h / 2 * c1, c2 = -u2 + 1.5 * u2 * u2, u3 = u + h / 2 * a2, a3 = du + h / 2 * c2, c3 = -u3 + 1.5 * u3 * u3, u4 = u + h * a3, a4 = du + h * c3, c4 = -u4 + 1.5 * u4 * u4, un = u + h / 6 * (a1 + 2 * a2 + 2 * a3 + a4), dn = du + h / 6 * (c1 + 2 * c2 + 2 * c3 + c4); if (un >= 1) { if (keep) P.push([1, f + h * (1 - u) / (un - u)]); return { P: P, a: NaN, turn: f - f0 }; } if (un <= 0) { var fe = f + h * u / (u - un); return { P: P, a: fe - Math.PI, turn: fe - f0, end: fe }; } u = un; du = dn; f += h; if (keep) P.push([1 / u, f]); }
    return { P: P, a: NaN, turn: f - f0 };
  }

  /* Figure: sizes */
  FIG['fig-rl9-size'] = function (figEl) { mk(figEl, function (q) {
    var Q = [['Earth', Math.log10(3.003e-6)], ['Sun', 0], ['Cygnus X-1', Math.log10(21.2)], ['Our galactic centre', Math.log10(4.3e6)], ['M87', Math.log10(6.5e9)]], k = 1, l = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a[0]; }), function (i) { k = i; l = Q[i][1]; setR(ctr, 'rl9-m', l); draw(); }); sld(ctr, 'rl9-m', 'Mass: 10 to the … Suns', -7, 10.5, 0.1, l, '', function (x) { l = x; k = -1; draw(); }); var out = readout(q), CM = [[-3, 'pinhead'], [-1.7, 'cherry'], [0, 'child'], [3.5, 'small town'], [6.8, 'Earth'], [8.84, 'Sun'], [10.8, 'orbit of Mercury'], [12.65, 'orbit of Neptune']];
    function draw() {
      set(k); setVal(ctr, 'rl9-m', num(l, 1)); var M = Math.pow(10, l), rs = 2953 * M, lr = Math.log10(rs), c = C(), S = newSVG(w, q, 300, 'Size of the event horizon against mass'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 74, R: W - 16, T: 14, B: 256, x0: -7, x1: 10.5, y0: -4, y1: 14.5, xl: 'mass (Suns); upwards: radius of the horizon', yl: '' }, W, 700, 70), ax = axes(svg, c, fs, ext(o, { xt: [[-6, '10⁻⁶'], [-3, '0.001'], [0, '1'], [3, '1,000'], [6, '10⁶'], [9, '10⁹']], yt: [[-3, '1 mm'], [0, '1 m'], [3, '1 km'], [6, '1,000 km'], [9, '10⁶ km'], [12, '10⁹ km']] })); CM.forEach(function (m) { line(svg, o.L, ax.Y(m[0]), o.R, ax.Y(m[0]), c.border, 1); txt(svg, o.R - 4, ax.Y(m[0]) - 3, m[1], { anchor: 'end', size: fs(9.5), fill: c.muted }); }); fplot(svg, ax, o, function (x) { return x + 3.47; }, { stroke: PURPLE, 'stroke-width': 3 }); Q.forEach(function (e, i) { dot(svg, ax.X(e[1]), ax.Y(e[1] + 3.47), 4, i === k ? RED : c.ink2, c.surface); }); dot(svg, ax.X(l), ax.Y(lr), 8, RED, c.surface); var rho = 1.846e19 / M / M, tide = 8.98755e16 * 2 / rs / rs / 9.81, T = 6.17e-8 / M;
      out.innerHTML = (k >= 0 ? '<strong>' + Q[k][0] + '</strong>: ' : '') + (rs < 1e6 ? len(rs) : rs < 1e10 ? sig2(rs / 1000) + ' km' : sig2(rs / 1e9) + ' million km') + ' radius. Average density inside: <strong>' + (rho > 1e4 ? sci(rho, 2) : sig2(rho)) + ' kg/m³</strong>' + (rho < 1.2 ? ', thinner than air' : rho < 1000 ? ', thinner than water' : '') + '. At the horizon your feet would be pulled harder than your head by <strong>' + (tide > 1e4 ? sci(tide, 2) : tide < 0.001 ? 'less than a thousandth' : sig2(tide)) + (tide < 0.001 ? ' of' : ' times') + '</strong> your weight' + (tide > 10 ? ', which is deadly.' : ', which is hardly noticeable.').replace(', which is hardly', tide > 1 ? ', which is very' : ', which is hardly') + ' Temperature according to Hawking: ' + sci(T, 2) + ' K.' + NOTE + 'For a hole that does not rotate. Head to feet: 2 metres.</span>';
    }
    live(draw);
  }); };

  /* Figure: two clocks */
  FIG['fig-rl9-fall'] = function (figEl) { mk(figEl, function (q) {
    var MM = [['10 Suns', 10], ['Our galactic centre', 4.3e6], ['M87', 6.5e9]], k = 1, r = 1.6, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, MM.map(function (a) { return a[0]; }), function (i) { k = i; draw(); }); sld(ctr, 'rl9-r', 'Distance from the centre (horizon radii)', 0, 5, 0.02, r, '', function (x) { r = x; draw(); }); var out = readout(q);
    function tau(x) { return 2 / 3 * (Math.pow(5, 1.5) - Math.pow(x, 1.5)); } function co(x) { var s = Math.sqrt(x); return -(2 / 3 * x * s + 2 * s + Math.log((s - 1) / (s + 1))); } function tt(x) { return x <= 1 ? Infinity : co(x) - co(5); }
    function draw() {
      set(k); var u = 9.85e-6 * MM[k][1], c = C(), S = newSVG(w, q, 300, 'Distance during a fall against two times'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 52, R: W - 16, T: 14, B: 256, x0: 0, x1: 20, y0: 0, y1: 5, xl: (w.clientWidth || 700) < 560 ? 'time (light time per horizon radius)' : 'time since the start (light time for one horizon radius)', yl: 'distance (horizon radii)' }, W, 680, 48), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 20, 5), yt: niceTicks(0, 5, 5) })), A = [], B = [], i; box(svg, o.L, ax.Y(1), o.R - o.L, o.B - ax.Y(1), c.ink, 0.14); txt(svg, o.R - 6, ax.Y(1) + 15, 'inside the horizon', { anchor: 'end', size: fs(10), fill: c.ink2 }); for (i = 0; i <= 300; i++) { var x = 5 * (1 - i / 300); A.push([tau(x), x]); } for (i = 0; i <= 400; i++) { var y = 1 + 4 * Math.pow(1 - i / 400, 4) + 1e-9, t = tt(y); if (t <= 20) B.push([t, y]); } B.push([20, 1]); poly(svg, B, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 3 }); poly(svg, A, ax.X, ax.Y, { stroke: RED, 'stroke-width': 3 }); dot(svg, ax.X(tau(r)), ax.Y(r), 7, RED, c.surface); if (r > 1.0001 && tt(r) < 20) dot(svg, ax.X(tt(r)), ax.Y(r), 7, BLUE, c.surface); legend(svg, [[RED, 'own watch'], [BLUE, 'reckoned from outside']], ax.X(W < 560 ? 4.2 : 9), ax.Y(4.5), fs, c); var left = 2 / 3 * u;
      out.innerHTML = 'At <strong>' + num(r, 2) + '</strong> horizon radii their own watch shows <strong>' + duration(tau(r) * u) + '</strong> since the start. ' + (r > 1 ? 'Reckoned from outside, ' + duration(tt(r) * u) + ' have passed.' + (r < 1.1 ? ' The two drift apart without limit.' : '') : r === 1 ? 'They are just crossing the horizon and notice nothing. Reckoned from outside this moment <strong>never</strong> comes.' : r > 0 ? 'They are <strong>inside</strong>. For this there is no time outside any more.' : 'The end.') + ' From the horizon to the centre it takes <strong>' + duration(left) + '</strong>.' + NOTE + 'Free fall from very far away; the clocks start at 5 horizon radii. The light by which one sees the fall needs additional time.</span>';
    }
    live(draw);
  }); };

  /* Figure: light rays */
  FIG['fig-rl9-rays'] = function (figEl) { mk(figEl, function (q) {
    var b = 2.7, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl9-b', 'Aimed past the centre at (horizon radii)', 0.1, 6, 0.01, b, '', function (x) { b = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 340, 'Rays of light passing a black hole'), svg = S.svg, fs = S.fs, W = S.W, z = Math.min(26, W / 17), cx = W / 2, cy = 170, X0 = cx / z + 1, G = clipG(svg, 0, 0, W, 340), i; function pt(p, s) { return [cx + z * p[0] * Math.cos(p[1]), cy - s * z * p[0] * Math.sin(p[1])]; } function drw(bb, col, wd, s) { var R = rayPast(bb, X0, true), P = R.P.map(function (p) { return pt(p, s); }); if (!isNaN(R.a)) { var L = P[P.length - 1]; P.push([L[0] + 900 * Math.cos(R.end), L[1] - s * 900 * Math.sin(R.end)]); } polyline(G, P, { stroke: col, 'stroke-width': wd }); return R; } for (i = 1; i <= 12; i++) { drw(i * 0.5, c.faint, 1.1, 1); drw(i * 0.5, c.faint, 1.1, -1); } el('circle', { cx: cx, cy: cy, r: 1.5 * z, fill: 'none', stroke: AMBER, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, svg); var R = drw(b, RED, 3, 1); dot(svg, cx, cy, z, '#000', c.muted); arrow(svg, W - 12, cy - b * z - 0, W - 40, cy - b * z, RED, 2.4);
      var turns = R.turn / 2 / Math.PI; out.innerHTML = isNaN(R.a) ? 'Aimed at <strong>' + num(b, 2) + '</strong>: the ray <strong>falls in</strong>' + (b > 2.45 ? ', after it has gone round for a while.' : '.') + ' Everything below 2.60 is lost. This is the size of the shadow.' : 'Aimed at <strong>' + num(b, 2) + '</strong>: the ray escapes and is turned by <strong>' + num(deg(R.a), 0) + ' degrees</strong>.' + (R.a > 2 * Math.PI ? ' It went right round the hole and more.' : R.a > Math.PI * 0.95 ? ' It goes back to where it came from, or further.' : b > 5 ? ' The simple formula for weak gravity would give ' + num(deg(2 / b), 0) + '.' : '');
      out.innerHTML += NOTE + 'Light comes from the right. Black: inside the horizon. Amber: at 1.5 horizon radii light can run in a circle.</span>';
    }
    live(draw);
  }); };

  /* Figure: the sky behind */
  FIG['fig-rl9-look'] = function (figEl) { mk(figEl, function (q) {
    var k = 1, D = 30, TB = [], i, N = 500; for (i = 0; i <= N; i++) { var e = Math.pow(10, -4 + 5.2 * i / N), R = rayPast(2.5981 + e, 0, false); TB.push(R.a); }
    function defl(b) { if (b <= 2.5982) return NaN; var y = (Math.log10(b - 2.5981) + 4) / 5.2 * N; if (y >= N) return 2 / b; if (y < 0) y = 0; var j = Math.floor(y); return TB[j] + (TB[j + 1] - TB[j]) * (y - j); }
    var w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Without the hole', 'With the hole'], function (i) { k = i; draw(); }); sld(ctr, 'rl9-D', 'Your distance (horizon radii)', 15, 100, 1, D, '', function (x) { D = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); var c = C(), wd = w.clientWidth || 700, sz = Math.min(360, wd - 6), S = newSVG(w, q, sz + 8, 'A coloured sky seen past a black hole'), svg = S.svg, W = S.W, x0 = (W - sz) / 2, P = 260, F = 0.42; raster(svg, x0, 4, sz, sz, P, P, function (a, b) { var x = (a + 0.5) / P * 2 * F - F, y = F - (b + 0.5) / P * 2 * F, th = Math.sqrt(x * x + y * y), be = th; if (k) { var al = defl(D * Math.sin(th)); if (isNaN(al)) return [0, 0, 0]; be = th - al; } var u = x / th * be, v = y / th * be, wr = Math.cos(be) ; if (Math.abs(be) > Math.PI / 2) { u = x / th * Math.sin(be); v = y / th * Math.sin(be); } var gx = be < -0.75 ? 1 : Math.abs(u / 0.12 - Math.floor(u / 0.12) - 0.5), gy = be < -0.75 ? 1 : Math.abs(v / 0.12 - Math.floor(v / 0.12) - 0.5), col = u * v > 0 ? (u > 0 ? [190, 70, 60] : [50, 110, 190]) : (u > 0 ? [200, 150, 50] : [60, 150, 90]), g = 0.55 + 0.25 * Math.cos(6 * u) * Math.cos(6 * v); if (wr < 0) g *= 0.6; if (gx < 0.05 || gy < 0.05) return [240, 240, 240]; if (Math.sqrt(u * u + v * v) < 0.035 && wr > 0) return [255, 255, 255]; return [col[0] * g + 20, col[1] * g + 20, col[2] * g + 20]; });
      var sh = 2 * deg(Math.asin(2.598 / D)), ring = 2 * Math.sqrt(2 / D); out.innerHTML = k ? 'From <strong>' + D + '</strong> horizon radii away the shadow is <strong>' + num(sh, 1) + ' degrees</strong> across, as wide as ' + num(sh / 0.52, 0) + ' full Moons. The white spot lies exactly behind the hole. One sees it all the same, drawn out into a <strong>ring</strong>.' + (D < 40 ? '' : ' Move closer.') : 'The sky without the hole: four coloured fields, a grid and a white spot in the middle.'; out.innerHTML += NOTE + 'An invented sky, infinitely far away, for a hole that does not rotate and has no glowing gas. The picture is 48 degrees wide. Close to the shadow the grid is left out, because there the sky repeats too finely. Approximation for an observer not too close.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-rl9'] = function (figEl) { quiz(figEl, [
    ['How small would one have to make the Sun for it to become a black hole?', 'Three kilometres in radius', 'As small as an atom', 'As large as the Earth', 'Nine millimetres', 'For the Earth it would be nine millimetres.'],
    ['Who first thought of dark stars?', 'John Michell in 1784', 'Albert Einstein in 1915', 'Stephen Hawking in 1974', 'Isaac Newton in 1687', 'With Newton’s theory.'],
    ['What is the event horizon?', 'The boundary from which nothing returns', 'A wall of fire', 'The surface of a star', 'The edge of the universe', 'There is no wall there and no sign.'],
    ['What does someone notice who crosses the horizon of a giant hole?', 'Nothing special', 'A heavy blow', 'Great heat', 'Time stands still', 'But from there on every path leads inwards.'],
    ['What do we see from outside when someone falls in?', 'They become slower, redder and fainter', 'They vanish with a flash', 'They turn round', 'They grow', 'They never quite seem to arrive.'],
    ['Which is thinner than air on average?', 'The giant hole in M87', 'A hole the mass of the Sun', 'A hole the mass of the Earth', 'None', 'The larger, the less dense.'],
    ['Where can light run in a circle?', 'At 1.5 horizon radii', 'At the horizon', 'In the centre', 'Nowhere', 'There one could see the back of one’s head.'],
    ['What revealed the hole at the centre of our galaxy?', 'The orbits of stars', 'A loud bang', 'Its colour', 'A space probe', 'Followed for decades by two teams.'],
    ['What does the picture of 2019 show?', 'Glowing gas and the shadow of the hole', 'The inside of the hole', 'A star', 'Our galactic centre', 'In the galaxy M87.'],
    ['What did Hawking find in 1974?', 'Black holes should glow faintly', 'There are no black holes', 'Black holes are cold as ice and stay so', 'Black holes are hollow', 'The smaller, the hotter.']
  ]); };
})();
