/* ==========================================================================
   RNLearn — Relativity from Scratch | Curved Spacetime, Part 8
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
  var SER_PART = 8;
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
  var ERAS = [{ name: 'Geometry', color: '#d97706' }, { name: 'Theory', color: '#7c3aed' }, { name: 'Tests', color: '#0d9488' }];
  var EVENTS = [
    { year: '1854', icon: '🎓', era: 0, sec: 1, title: 'A lecture in Göttingen', text: 'Bernhard Riemann describes curved spaces with any number of dimensions.' },
    { year: '1859', icon: '☿️', era: 2, sec: 6, title: 'Mercury is off', text: 'Urbain Le Verrier finds a turning of the orbit that nobody can explain.' },
    { year: '1912', icon: '🤝', era: 1, sec: 5, title: 'Help from a friend', text: 'Marcel Grossmann shows Einstein Riemann’s mathematics.' },
    { year: '1915', icon: '📜', era: 1, sec: 5, title: 'The field equations', text: 'On 25 November Albert Einstein presents his theory of gravity.' },
    { year: '1922', icon: '🎈', era: 1, sec: 8, title: 'A universe that moves', text: 'Alexander Friedmann finds expanding worlds in the equations.' },
    { year: '1979', icon: '👯', era: 2, sec: 7, title: 'A quasar seen twice', text: 'Dennis Walsh and colleagues find the first gravitational lens.' },
    { year: '2020', icon: '⭐', era: 2, sec: 6, title: 'The dance of S2', text: 'The orbit of a star around the centre of our galaxy turns as predicted.' }
  ];
  FIG['fig-rl8-timeline'] = function (figEl) {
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
  /* Figure: triangles on a sphere */
  FIG['fig-rl8-triangle'] = function (figEl) { mk(figEl, function (q) {
    var a = 60, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl8-a', 'Side of the triangle', 2, 110, 1, a, '°', function (x) { a = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 270, [1, 1]), S = newSVG(w, q, pn.H, 'An equilateral triangle on a globe and the sum of its angles'), svg = S.svg, fs = S.fs, p = pn.P[0], R = 122, cx = p.x + p.w / 2, cy = p.y + 134, s = rad(a), A = Math.acos(Math.cos(s) / (1 + Math.cos(s))), rh = Math.asin(Math.min(1, 2 / Math.sqrt(3) * Math.sin(s / 2))), tilt = 0.35, i, j, V = [];
      function pr(v) { var y = v[1] * Math.cos(tilt) - v[2] * Math.sin(tilt), z = v[1] * Math.sin(tilt) + v[2] * Math.cos(tilt); return [cx + R * v[0], cy - R * y, z]; } dot(svg, cx, cy, R, BLUE, c.muted).setAttribute('fill-opacity', 0.12); function curve(P, col, wd) { var run = []; P.forEach(function (v) { var u = pr(v); if (u[2] > 0) run.push(u); else { if (run.length > 1) polyline(svg, run, { stroke: col, 'stroke-width': wd }); run = []; } }); if (run.length > 1) polyline(svg, run, { stroke: col, 'stroke-width': wd }); } for (i = -2; i <= 2; i++) { var la = i * Math.PI / 6, P = []; for (j = 0; j <= 90; j++) { var o = 2 * Math.PI * j / 90; P.push([Math.cos(la) * Math.sin(o), Math.sin(la), Math.cos(la) * Math.cos(o)]); } curve(P, c.border, 1); } for (i = 0; i < 6; i++) { var lo = i * Math.PI / 6, P2 = []; for (j = 0; j <= 90; j++) { var t = 2 * Math.PI * j / 90; P2.push([Math.cos(t) * Math.sin(lo), Math.sin(t), Math.cos(t) * Math.cos(lo)]); } curve(P2, c.border, 1); }
      // corners around the point facing the reader
      function tl(v) { return [v[0], v[1] * Math.cos(tilt) + v[2] * Math.sin(tilt), -v[1] * Math.sin(tilt) + v[2] * Math.cos(tilt)]; } for (i = 0; i < 3; i++) { var ph = Math.PI / 2 + i * 2 * Math.PI / 3; V.push([Math.sin(rh) * Math.cos(ph), Math.sin(rh) * Math.sin(ph), Math.cos(rh)]); } var F = []; for (i = 0; i < 3; i++) { var a1 = V[i], b1 = V[(i + 1) % 3]; for (j = 0; j < 30; j++) { var f = j / 30, k1 = Math.sin((1 - f) * s) / Math.sin(s), k2 = Math.sin(f * s) / Math.sin(s), v = [0, 1, 2].map(function (m) { return k1 * a1[m] + k2 * b1[m]; }); F.push([cx + R * v[0], cy - R * v[1]]); } } shape(svg, F, { fill: RED, 'fill-opacity': 0.22, stroke: RED, 'stroke-width': 2.6 }); V.forEach(function (v) { dot(svg, cx + R * v[0], cy - R * v[1], 4.5, RED, c.surface); });
      var o1 = ext(pn.P[1], { x0: 0, x1: 110, y0: 160, y1: 420, xl: 'side (degrees)', yl: 'sum of the angles' }), ax = axes(svg, c, fs, ext(o1, { xt: niceTicks(0, 110, 5), yt: [[180, '180°'], [240, '240°'], [300, '300°'], [360, '360°'], [420, '420°']] })); hline(svg, ax, o1, 180, c.muted); fplot(svg, ax, o1, function (x) { var y = rad(Math.max(0.5, x)); return 3 * deg(Math.acos(Math.cos(y) / (1 + Math.cos(y)))); }, { stroke: RED, 'stroke-width': 3 }); var sum = 3 * deg(A); dot(svg, ax.X(a), ax.Y(sum), 6, RED, c.surface);
      out.innerHTML = 'On the Earth this side would be <strong>' + sig2(a * 111.2) + ' km</strong> long. Each angle measures ' + num(deg(A), a < 10 ? 2 : 1) + '°, together <strong>' + num(sum, a < 10 ? 2 : 1) + '°</strong>, which is ' + num(sum - 180, a < 10 ? 2 : 1) + '° more than on a flat sheet. ' + (a < 8 ? 'An ant would hardly notice.' : a === 90 ? 'Three right angles.' : 'The excess grows with the area.') + NOTE + 'Sides: pieces of great circles, the straightest paths on the globe.</span>';
    }
    live(draw);
  }); };

  /* Figure: ball and bullet */
  FIG['fig-rl8-throw'] = function (figEl) { mk(figEl, function (q) {
    var v = 10, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl8-v', 'Forward speed', 5, 60, 1, v, ' m/s', function (x) { v = x; draw(); }); var out = readout(q), g = 9.81, D = 10;
    function draw() {
      var T = D / v, h = g * T * T / 8, c = C(), pn = panes(q, 2, 260, [1, 1]), S = newSVG(w, q, pn.H, 'A throw drawn over distance and over time'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0, x1: 10, y0: 0, y1: 5.2, xl: 'distance (m)', yl: 'height (m)' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 10, 5), yt: niceTicks(0, 5, 5) })), r = ext(pn.P[1], { x0: -1, x1: 1, y0: -5, y1: 0.2, xl: 'time before and after the top (s)', yl: 'height below the top (m)' }), a2 = axes(svg, c, fs, ext(r, { xt: niceTicks(-1, 1, 4), yt: niceTicks(-5, 0, 5) })); [5, 7, 10, 20, 60].forEach(function (u) { var t = D / u; fplot(svg, ax, o, function (x) { return g / 2 * x / u * (t - x / u); }, { stroke: c.faint, 'stroke-width': 1.3 }); }); fplot(svg, ax, o, function (x) { return g / 2 * x / v * (T - x / v); }, { stroke: RED, 'stroke-width': 3 }); fplot(svg, a2, r, function (x) { return -g / 2 * x * x; }, { stroke: c.faint, 'stroke-width': 7 }); fplot(svg, a2, r, function (x) { return Math.abs(x) <= T / 2 ? -g / 2 * x * x : NaN; }, { stroke: RED, 'stroke-width': 3 }, 600); dot(svg, ax.X(5), ax.Y(h), 5, RED, c.surface); dot(svg, a2.X(0), a2.Y(0), 5, RED, c.surface);
      out.innerHTML = 'To a friend 10 m away, at ' + v + ' m/s: ' + num(T, 2) + ' s, ' + (h < 1 ? num(h * 100, 0) + ' cm' : num(h, 1) + ' m') + ' high. In space the arc has a radius of <strong>' + sig2(v * v / g) + ' m</strong> at the top, and it depends on the speed. Over time <strong>every</strong> throw is a piece of the same curve. In true proportion, with one second as long as 300,000 km, its radius is <strong>0.97 light years</strong>.' + NOTE + 'Without air resistance. Grey: throws with other speeds. In the second picture they all lie on the grey band.</span>';
    }
    live(draw);
  }); };

  /* Figure: precession */
  FIG['fig-rl8-rosette'] = function (figEl) { mk(figEl, function (q) {
    var Q = [['Mercury', 0.2056, 0.1035, 0.24085, 0], ['Earth', 0.0167, 0.0384, 1, 0], ['Star S2', 0.884, 726, 16.05, 1], ['Pulsar in a pair', 0.617, 13.44, 7.752 / 24 / 365.25, 2]], k = 0, n = 5, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a[0]; }), function (i) { k = i; draw(); }); sld(ctr, 'rl8-n', 'Orbits drawn', 1, 12, 1, n, '', function (x) { n = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); var e = Q[k][1], adv = 0.26, c = C(), S = newSVG(w, q, 320, 'An elliptical orbit that turns a little each time'), svg = S.svg, fs = S.fs, W = S.W, cx = W / 2, cy = 160, R = 148 / (1 + e), i, j; for (i = 0; i < n; i++) { var P = [], f = (i + 1) / n; for (j = 0; j <= 160; j++) { var u = 2 * Math.PI * j / 160, r = R * (1 - e * e) / (1 + e * Math.cos(u)), th = u + adv * (i + j / 160); P.push([cx + r * Math.cos(th), cy - r * Math.sin(th)]); } polyline(svg, P, { stroke: i === n - 1 ? RED : BLUE, 'stroke-width': i === n - 1 ? 2.6 : 1.4, 'stroke-opacity': 0.3 + 0.7 * f }); var ap = R * (1 - e), t0 = adv * (i + 0); dot(svg, cx + ap * Math.cos(t0), cy - ap * Math.sin(t0), 3, i === n - 1 ? RED : BLUE); } dot(svg, cx, cy, k === 2 ? 6 : 9, k === 2 ? c.ink : AMBER, c.surface);
      var d = Q[k][2], yr = Q[k][3], cen = d * 100 / yr, turn = 360 * 3600 / d * yr; out.innerHTML = '<strong>' + Q[k][0] + '</strong>: each orbit turns the ellipse by <strong>' + (d > 60 ? num(d / 60, 1) + ' arc minutes' : num(d, d < 1 ? 3 : 1) + ' arc seconds') + '</strong>. ' + (k === 3 ? 'It takes only 7.75 hours per orbit, which makes <strong>4.2 degrees per year</strong>.' : k === 2 ? 'One orbit takes 16 years.' : 'That makes <strong>' + num(cen, 1) + ' arc seconds per century</strong>.') + ' A full turn takes ' + (turn < 1000 ? num(turn, 0) : sig2(turn)) + ' years.' + NOTE + 'Only the part that comes from curved spacetime. In the drawing each orbit turns by 15 degrees, far too much. Dots: the points nearest the centre.' + (k === 3 ? ' This is the pulsar of Hulse and Taylor, which returns in Part 10.' : '') + '</span>';
    }
    live(draw);
  }); };

  /* Figure: gravitational lens */
  FIG['fig-rl8-lens'] = function (figEl) { mk(figEl, function (q) {
    var d = 0.6, l = 12, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl8-d', 'Galaxy behind: shifted by', 0, 4, 0.1, d, '″', function (x) { d = x; draw(); }); sld(ctr, 'rl8-m', 'Mass in front: 10 to the … Suns', 10.5, 12.6, 0.05, l, '', function (x) { l = x; draw(); }); var out = readout(q);
    function gal(x, y) { var c1 = Math.cos(0.6), s1 = Math.sin(0.6), u = x * c1 + y * s1, v = (-x * s1 + y * c1) / 0.62, r = Math.sqrt(u * u + v * v), a = Math.atan2(v, u), arm = 1 + 0.55 * Math.cos(2 * a - 7 * Math.log(r + 0.12)); return Math.exp(-r / 0.32) * arm; }
    function draw() {
      var tE = 2 * Math.sqrt(Math.pow(10, l - 12)), c = C(), wd = w.clientWidth || 700, n2 = wd >= 560, sz = n2 ? 290 : Math.min(290, wd - 20), S = newSVG(w, q, n2 ? sz + 34 : 2 * sz + 62, 'A background galaxy without and with a lens in front'), svg = S.svg, fs = S.fs, W = S.W, F = 5.5, N = 190; [[0, 'without the lens'], [1, 'with the lens']].forEach(function (p, i) { var x0 = n2 ? W / 2 + (i ? 14 : -sz - 14) : (W - sz) / 2, y0 = 24 + (n2 ? 0 : i * (sz + 34)); txt(svg, x0 + sz / 2, y0 - 8, p[1], { size: fs(11), fill: c.ink2, weight: 700 }); raster(svg, x0, y0, sz, sz, N, N, function (a, b) { var x = (a + 0.5) / N * 2 * F - F, y = F - (b + 0.5) / N * 2 * F, r2 = x * x + y * y + 1e-6, f = i ? 1 - tE * tE / r2 : 1, g = Math.min(1, 1.15 * gal(x * f - d, y * f)), L = i ? 0.85 * Math.exp(-Math.sqrt(r2) / 0.28) : 0; return [Math.min(255, 11 + 150 * g + 255 * L), Math.min(255, 16 + 195 * g + 190 * L), Math.min(255, 32 + 223 * g + 90 * L)]; }); if (i) el('circle', { cx: x0 + sz / 2, cy: y0 + sz / 2, r: tE / F * sz / 2, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.35, 'stroke-dasharray': '3 5' }, svg); });
      var y = d / tE, mu = y < 0.02 ? 0 : (y * y + 2) / (y * Math.sqrt(y * y + 4)); out.innerHTML = 'The ring for this mass has a radius of <strong>' + num(tE, 1) + ' arc seconds</strong>. ' + (d < 0.05 ? 'Everything lies exactly in line: a complete <strong>Einstein ring</strong>.' : 'One image appears ' + num((d + Math.sqrt(d * d + 4 * tE * tE)) / 2, 1) + '″ on one side of the lens, a second one ' + num((Math.sqrt(d * d + 4 * tE * tE) - d) / 2, 1) + '″ on the other. Together the centre of the galaxy appears <strong>' + num(mu, 1) + ' times</strong> as bright.') + NOTE + 'Invented galaxy, all the mass of the lens at one point. Distances assumed: 3 billion light years to the lens, twice as far to the galaxy behind. Real lenses are spread out and often make four images.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-rl8'] = function (figEl) { quiz(figEl, [
    ['How does an ant notice that its world is curved?', 'It measures the angles of a large triangle', 'It flies up', 'It weighs itself', 'Not at all', 'On a sphere they add up to more than 180 degrees.'],
    ['What is a geodesic?', 'The straightest possible path', 'A stone with crystals', 'A curved mirror', 'A line of equal height', 'On the globe: a great circle.'],
    ['What is gravity according to Einstein?', 'Curvature of spacetime', 'A pull through empty space', 'A pressure of the ether', 'A kind of magnetism', 'Matter tells it how to curve.'],
    ['How large is the radius of a throw in spacetime?', 'About a light year', 'About a metre', 'About a kilometre', 'About the size of the Earth', 'c²/g, whatever the throw.'],
    ['Who is pushed off the straight path?', 'You, sitting in your chair', 'A falling apple', 'The Moon', 'A satellite', 'What falls runs straight.'],
    ['Which mathematics did Grossmann show to Einstein?', 'That of Riemann', 'That of Euclid', 'That of Pascal', 'That of Fermat', 'It describes curved spaces of any dimension.'],
    ['How much was unexplained in the orbit of Mercury?', '43 arc seconds per century', '43 degrees per year', '1.75 arc seconds', 'A whole turn', 'Le Verrier suspected a planet Vulcan.'],
    ['What does one see when a galaxy lies exactly behind another?', 'A ring', 'Nothing', 'A cross-section', 'A shadow', 'An Einstein ring.'],
    ['What did Alexander Friedmann find in the equations?', 'The universe can expand', 'The Earth is flat', 'Light stands still', 'Time runs backwards', 'In 1922. Einstein first thought it was a mistake.'],
    ['What is wrong with the picture of the rubber sheet?', 'It leaves out time and needs gravity to work', 'It is too large', 'Rubber is too soft', 'Nothing at all', 'For ordinary falling the curvature of time matters most.']
  ]); };
})();
