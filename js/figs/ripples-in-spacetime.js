/* ==========================================================================
   RNLearn — Relativity from Scratch | Ripples in Spacetime, Part 10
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
  var SER_PART = 10;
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
  var ERAS = [{ name: 'Theory and doubt', color: '#7c3aed' }, { name: 'The long search', color: '#d97706' }, { name: 'Listening', color: '#0d9488' }];
  var EVENTS = [
    { year: '1916', icon: '〰️', era: 0, sec: 1, title: 'Waves in the equations', text: 'Albert Einstein predicts gravitational waves and later doubts them.' },
    { year: '1957', icon: '📿', era: 0, sec: 1, title: 'Beads on a stick', text: 'An argument about beads and friction convinces physicists that the waves carry energy.' },
    { year: '1974', icon: '📡', era: 1, sec: 4, title: 'A clock in orbit', text: 'Russell Hulse and Joseph Taylor discover a pulsar that circles another dead star.' },
    { year: '2015', icon: '🎵', era: 2, sec: 6, title: 'The first chirp', text: 'Both LIGO detectors hear two black holes merge.' },
    { year: '2017', icon: '💍', era: 2, sec: 7, title: 'Neutron stars collide', text: 'Wave, gamma flash and visible light arrive from the same event.' },
    { year: '2020', icon: '🇯🇵', era: 2, sec: 8, title: 'KAGRA joins in', text: 'The Japanese detector under a mountain starts observing.' },
    { year: '2023', icon: '🎻', era: 2, sec: 8, title: 'The deep hum', text: 'Several teams report slow waves in the ticks of dozens of pulsars.' }
  ];
  FIG['fig-rl10-timeline'] = function (figEl) {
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
  /* Figure: ring of beads */
  FIG['fig-rl10-ring'] = function (figEl) { mk(figEl, function (q) {
    var k = 0, h = 0.3, p = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Upright', 'Turned by 45°'], function (i) { k = i; draw(); }); sld(ctr, 'rl10-h', 'Strain', 0.05, 0.6, 0.05, h, '', function (x) { h = x; draw(); }); sld(ctr, 'rl10-p', 'Moment in the wave', 0, 360, 5, 90, '°', function (x) { p = x; draw(); }); p = 90; var out = readout(q);
    function draw() {
      set(k); var c = C(), pn = panes(q, 2, 270, [1, 1]), S = newSVG(w, q, pn.H, 'A ring of beads in a gravitational wave'), svg = S.svg, fs = S.fs, P = pn.P[0], R = 82, cx = P.x + P.w / 2, cy = P.y + 134, s = Math.sin(rad(p)), a = h / 2 * s, i; function mv(x, y) { return k ? [x + a * y, y + a * x] : [x * (1 + a), y * (1 - a)]; } el('circle', { cx: cx, cy: cy, r: R, fill: 'none', stroke: c.muted, 'stroke-dasharray': '4 4' }, svg); for (i = -2; i <= 2; i++) { var g = R * i / 2, A = [], B = [], j; for (j = -1; j <= 1; j++) { var m = mv(g, R * j), n = mv(R * j, g); A.push([cx + m[0], cy - m[1]]); B.push([cx + n[0], cy - n[1]]); } polyline(svg, A, { stroke: c.border, 'stroke-width': 1 }); polyline(svg, B, { stroke: c.border, 'stroke-width': 1 }); } for (i = 0; i < 24; i++) { var t = i * Math.PI / 12, z = mv(R * Math.cos(t), R * Math.sin(t)); dot(svg, cx + z[0], cy - z[1], 5, BLUE, c.surface); } var o = ext(pn.P[1], { x0: 0, x1: 360, y0: -0.35, y1: 0.35, xl: 'moment in the wave (degrees)', yl: 'change in length' }), ax = axes(svg, c, fs, ext(o, { xt: [[0, '0'], [90, '90'], [180, '180'], [270, '270'], [360, '360']], yt: [[-0.3, '−30 %'], [-0.15, '−15 %'], [0, '0'], [0.15, '15 %'], [0.3, '30 %']] })); fplot(svg, ax, o, function (x) { return h / 2 * Math.sin(rad(x)); }, { stroke: BLUE, 'stroke-width': 2.6 }); fplot(svg, ax, o, function (x) { return -h / 2 * Math.sin(rad(x)); }, { stroke: RED, 'stroke-width': 2.6 }); vline(svg, ax, o, p, c.muted); dot(svg, ax.X(p), ax.Y(a), 6, BLUE, c.surface); dot(svg, ax.X(p), ax.Y(-a), 6, RED, c.surface); legend(svg, k ? [[BLUE, 'one diagonal'], [RED, 'the other']] : [[BLUE, 'width'], [RED, 'height']], o.L + 10, o.T + 14, fs, c);
      out.innerHTML = (Math.abs(a) < 0.002 ? 'At this moment the ring is <strong>round</strong>.' : 'Stretched by <strong>' + num(100 * Math.abs(a), 1) + ' %</strong> ' + (k ? 'along one diagonal and squeezed along the other.' : a > 0 ? 'in width and squeezed in height.' : 'in height and squeezed in width.')) + ' The strongest waves that reach us have a strain of 10⁻²¹. Here they would change the ring by far less than the size of an <strong>atomic nucleus</strong>.' + NOTE + 'The beads float freely and feel nothing. Only the distances between them change.</span>';
    }
    live(draw);
  }); };

  /* Figure: Hulse–Taylor pulsar */
  FIG['fig-rl10-pulsar'] = function (figEl) { mk(figEl, function (q) {
    var k = 0, y = 30, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['The real orbit', 'If it were a circle'], function (i) { k = i; draw(); }); sld(ctr, 'rl10-y', 'Years since the discovery', 0, 50, 1, y, '', function (x) { y = x; draw(); }); var out = readout(q), Pb = 27907, F = 11.86, PD = 2.4025e-12, YR = 3.15576e7;
    function draw() {
      set(k); var pd = k ? PD / F : PD, sh = function (t) { return pd * Math.pow(t * YR, 2) / 2 / Pb; }, c = C(), pn = panes(q, 2, 270, [1, 1.3]), S = newSVG(w, q, pn.H, 'Orbit of the double pulsar and its accumulated advance'), svg = S.svg, fs = S.fs, P = pn.P[0], e = k ? 0 : 0.617, cx = P.x + P.w / 2, cy = P.y + 134, A = Math.min(110, P.w / 2 - 14) / 2 / 1.08, i, j; [[BLUE, 1], [RED, -1]].forEach(function (b) { var pts = []; for (j = 0; j <= 120; j++) { var u = 2 * Math.PI * j / 120, r = A * 1.3 * (1 - e * e) / (1 + e * Math.cos(u)); pts.push([cx + b[1] * r * Math.cos(u), cy - b[1] * r * Math.sin(u)]); } polyline(svg, pts, { stroke: b[0], 'stroke-width': 2 }); var u0 = 2.2, r0 = A * 1.3 * (1 - e * e) / (1 + e * Math.cos(u0)); dot(svg, cx + b[1] * r0 * Math.cos(u0), cy - b[1] * r0 * Math.sin(u0), 7, b[0], c.surface); }); dot(svg, cx, cy, 2.5, c.ink2); txt(svg, cx, P.y + 262, 'pulsar and companion', { size: fs(10), fill: c.muted });
      var o = ext(pn.P[1], { x0: 0, x1: 50, y0: -110, y1: 0, xl: 'years since 1974', yl: 'ahead by (seconds)' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 50, 5), yt: [[0, '0'], [-20, '20'], [-40, '40'], [-60, '60'], [-80, '80'], [-100, '100']] })); hline(svg, ax, o, 0, c.muted); [0, 1].forEach(function (m) { fplot(svg, ax, o, function (x) { return -(m ? PD / F : PD) * Math.pow(x * YR, 2) / 2 / Pb; }, { stroke: m ? AMBER : PURPLE, 'stroke-width': m === k ? 3.2 : 1.4 }); }); dot(svg, ax.X(y), ax.Y(-sh(y)), 7, k ? AMBER : PURPLE, c.surface);
      out.innerHTML = 'After <strong>' + y + ' years</strong> the pair is ahead by <strong>' + num(sh(y), 1) + ' seconds</strong>. Each year the orbit becomes shorter by ' + num(pd * YR * 1e6, 0) + ' millionths of a second. ' + (k ? 'On a circle of the same period they would radiate <strong>twelve times less</strong>.' : 'They radiate mainly when they rush past each other closely. The elongated orbit makes it twelve times stronger.') + NOTE + 'The curve is the calculation for this pair. Observations since 1974 lie on it to within about two parts in a thousand, after a correction for motion within the galaxy.</span>';
    }
    live(draw);
  }); };

  /* Figure: chirp */
  FIG['fig-rl10-chirp'] = function (figEl) { mk(figEl, function (q) {
    var m1 = 36, m2 = 29, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl10-a', 'First mass', 5, 80, 1, m1, ' Suns', function (x) { m1 = x; draw(); }); sld(ctr, 'rl10-b', 'Second mass', 5, 80, 1, m2, ' Suns', function (x) { m2 = x; draw(); }); var bt = btn('Listen', ctr), ac = null, last = null, out = readout(q), T0 = 0.35;
    function make() { var M = m1 + m2, mc = Math.pow(m1 * m2, 0.6) / Math.pow(M, 0.2), eta = m1 * m2 / M / M, Er = 0.048 * Math.pow(4 * eta, 2) * M, Mf = M - Er, fr = 0.53 / 2 / Math.PI / (4.9255e-6 * Mf), td = 12.3 * 4.9255e-6 * Mf, f = function (s) { return 151 * Math.pow(1.21 * 0.8706 / mc / 0.8706, 0.625) * Math.pow(s, -0.375) * 134 / 151; }, sm = Math.pow(134 * Math.pow(1.21 / mc, 0.625) / (0.85 * fr), 8 / 3); return { M: M, mc: mc, Er: Er, Mf: Mf, fr: fr, td: td, f: f, sm: sm }; }
    function wave(g) { var P = [], dt = 0.00025, ph = 0, t, F = [], am = Math.pow(0.85 * g.fr, 2 / 3); for (t = -T0; t < 0.06; t += dt) { var f, a; if (t < 0) { f = g.f(-t + g.sm); a = Math.pow(f, 2 / 3) / am; } else { f = g.fr - 0.15 * g.fr * Math.exp(-t / g.td); a = Math.exp(-t / g.td); } ph += 2 * Math.PI * f * dt; P.push([t, a * Math.cos(ph)]); F.push([t, f]); } return [P, F]; }
    bt.addEventListener('click', function () { var K = window.AudioContext || window.webkitAudioContext; if (!K) return; ac = ac || new K(); if (last) { try { last.stop(); } catch (e) { /* already over */ } } var g = make(), P = wave(g)[0], sr = ac.sampleRate, n = Math.round(sr * 0.41), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0), i; for (i = 0; i < n; i++) { var x = i / sr / 0.00025, j = Math.floor(x), v = j + 1 < P.length ? P[j][1] + (P[j + 1][1] - P[j][1]) * (x - j) : 0; d[i] = 0.35 * v * Math.min(1, i / sr / 0.03) * Math.min(1, (n - i) / sr / 0.01); } last = ac.createBufferSource(); last.buffer = b; last.connect(ac.destination); last.start(); });
    function draw() {
      var g = make(), Z = wave(g), c = C(), S = newSVG(w, q, 330, 'Strain and frequency of two merging black holes'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 52, R: W - 16, T: 14, B: 150, x0: -T0, x1: 0.06, y0: -1.1, y1: 1.1, xl: '', yl: 'strain' }, W, 700, 50), ax = axes(svg, c, fs, ext(o, { xt: [], yt: [[0, '0']] })); poly(svg, Z[0], ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 1.7 }); vline(svg, ax, o, 0, c.muted); var fm = 1000, r = ext(o, { T: 176, B: 284, y0: 20, y1: fm, xl: 'seconds before the merger', yl: 'hertz' }), lg = function (f) { return Math.log10(f); }; r.y0 = lg(15); r.y1 = lg(2000); var a2 = axes(svg, c, fs, ext(r, { xt: [[-0.3, '−0.3'], [-0.2, '−0.2'], [-0.1, '−0.1'], [0, '0']], yt: [[lg(30), '30'], [2, '100'], [lg(300), '300'], [3, '1,000']] })); poly(svg, Z[1].map(function (p) { return [p[0], lg(Math.max(15, p[1]))]; }), a2.X, a2.Y, { stroke: RED, 'stroke-width': 2.8 }); vline(svg, a2, r, 0, c.muted);
      var s30 = Math.pow(134 * Math.pow(1.21 / g.mc, 0.625) / 30, 8 / 3) - g.sm; out.innerHTML = m1 + ' and ' + m2 + ' Suns become a hole of about <strong>' + num(g.Mf, 0) + '</strong>. The missing <strong>' + num(g.Er, 1) + ' solar masses</strong> go out as waves. From 30 hertz to the end it takes ' + num(Math.max(0, s30), 2) + ' s, and the last note is about <strong>' + sig2(g.fr) + ' hertz</strong>.' + (m1 === 36 && m2 === 29 ? ' These are the masses of 14 September 2015.' : '') + NOTE + 'Simplified: the approach by the basic formula, the end as a dying ring tone, without rotation of the holes. Real calculations need supercomputers. The sound is not slowed down; small loudspeakers hardly reproduce the deep tones.</span>';
    }
    live(draw);
  }); };

  /* Figure: detectors */
  FIG['fig-rl10-band'] = function (figEl) { mk(figEl, function (q) {
    var l = 1.8, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl10-m', 'Mass of the pair: 10 to the … Suns', 0.4, 10.5, 0.1, l, '', function (x) { l = x; draw(); }); var out = readout(q), DE = [[-9, -7, 'pulsars', PURPLE], [-4, -1, 'LISA (planned)', AMBER], [1, 3.6, 'LIGO, Virgo, KAGRA', BLUE]];
    function draw() {
      var lf = Math.log10(4400) - l, f = Math.pow(10, lf), c = C(), S = newSVG(w, q, 260, 'Frequency ranges of the detectors and the last note of a pair'), svg = S.svg, fs = S.fs, W = S.W, x0 = 30, x1 = W - 30, X = function (a) { return x0 + (a + 9.6) / 13.8 * (x1 - x0); }, hit = null; DE.forEach(function (d, i) { var on = lf >= d[0] && lf <= d[1], y = 34; if (on) hit = d; box(svg, X(d[0]), y, X(d[1]) - X(d[0]), 88, d[3], on ? 0.45 : 0.15, d[3]); var tx = (X(d[0]) + X(d[1])) / 2; (W < 560 && i === 2 ? ['LIGO', 'Virgo', 'KAGRA'] : W < 560 && i === 1 ? ['LISA', '(planned)'] : [d[2]]).forEach(function (s, j) { txt(svg, tx, y + 24 + 15 * j, s, { size: fs(11), fill: c.ink, weight: 700 }); }); }); line(svg, x0, 122, x1, 122, c.ink2, 1.5); [[-9, 'years'], [-7.5, 'a year'], [-4.9, 'a day'], [-3.56, 'an hour'], [0, 'a second'], [2, 'a hundredth']].forEach(function (a) { line(svg, X(a[0]), 122, X(a[0]), 128, c.ink2, 1.3); if (W < 560 && (a[0] === -7.5 || a[0] === -3.56 || a[0] === 2)) return; if (a[0] !== -9 || W < 560) txt(svg, X(a[0]), 143, a[1], { size: fs(10), fill: c.muted }); }); txt(svg, W / 2, 162, 'time for one vibration', { size: fs(10.5), fill: c.ink2 }); line(svg, X(lf), 20, X(lf), 122, RED, 3); dot(svg, X(lf), 20, 6, RED, c.surface); var rr = 6 + 2.1 * l, sp = rr + 8; dot(svg, W / 2 - sp, 214, rr, '#000', c.muted); dot(svg, W / 2 + sp, 214, rr, '#000', c.muted);
      var M = Math.pow(10, l), T = 1 / f; out.innerHTML = 'Two holes with together <strong>' + (M < 1e6 ? sig2(M) : M < 1e9 ? sig2(M / 1e6) + ' million' : sig2(M / 1e9) + ' billion') + ' Suns</strong>: shortly before the end one vibration takes <strong>' + duration(T) + '</strong>. ' + (hit ? 'This falls in the range of <strong>' + hit[2] + '</strong>.' : l > 7.5 ? 'This falls between LISA and the pulsars. Such giants are heard by the pulsars only thousands of years <strong>before</strong> the end, when they still circle slowly.' : 'Here there is a gap between the ground and space.') + NOTE + 'Tone at the last stable orbit, 4,400 hertz divided by the total mass. The merger itself is a few times higher. For distant pairs the expansion of the universe makes everything deeper. The holes are not drawn to scale.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-rl10'] = function (figEl) { quiz(figEl, [
    ['What sends out gravitational waves?', 'Masses that circle or collide', 'Any magnet', 'Only the Sun', 'Light', 'The curvature has to follow the masses.'],
    ['What does the wave do to a ring of beads?', 'It stretches it one way and squeezes it the other', 'It pushes it away', 'It makes it glow', 'It spins it', 'Half a period later it is the other way round.'],
    ['What did Einstein think of gravitational waves?', 'He doubted them for a long time', 'He was always sure', 'He never heard of them', 'He measured them', 'In 1936 he even thought he had refuted them.'],
    ['What was the first proof?', 'A pair of dead stars that slowly falls together', 'A ringing aluminium cylinder', 'A photograph', 'The eclipse of 1919', 'Discovered by Hulse and Taylor in 1974.'],
    ['Which old instrument is LIGO based on?', 'Michelson’s interferometer', 'Galileo’s telescope', 'The torsion balance', 'The pendulum clock', 'It once looked for the ether.'],
    ['What was heard on 14 September 2015?', 'Two black holes merging', 'A supernova', 'An earthquake', 'The Big Bang', 'With 36 and 29 solar masses.'],
    ['What became of the missing three solar masses?', 'They went out as gravitational waves', 'They became light', 'They fell into the hole', 'It was a measuring error', 'E = mc².'],
    ['What did the collision of 2017 show?', 'Gravitational waves are as fast as light', 'Black holes are blue', 'There is no gold in space', 'Neutron stars do not exist', 'They arrived 1.7 seconds apart after 130 million years.'],
    ['How does one hear waves with periods of years?', 'With pulsars all over the galaxy', 'With LIGO', 'With microphones', 'With the Moon', 'Some ticks come early and others late.'],
    ['How does the tone depend on the mass?', 'The heavier, the deeper', 'The heavier, the higher', 'Not at all', 'Only on the distance', 'Giant pairs vibrate once in years.']
  ]); };
})();
