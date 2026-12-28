/* ==========================================================================
   RNLearn — Relativity from Scratch | The Most Famous Equation, Part 6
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
  var SER_PART = 6;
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
  var ERAS = [{ name: 'Theory', color: '#7c3aed' }, { name: 'Nuclei and stars', color: '#d97706' }, { name: 'Tests', color: '#0d9488' }];
  var EVENTS = [
    { year: '1905', icon: '✉️', era: 0, sec: 4, title: 'Three pages', text: 'Albert Einstein asks whether the inertia of a body depends on its energy content.' },
    { year: '1920', icon: '☀️', era: 1, sec: 6, title: 'Why the Sun shines', text: 'Arthur Eddington suggests that hydrogen becomes helium in the stars.' },
    { year: '1932', icon: '💥', era: 2, sec: 7, title: 'Antimatter', text: 'Carl Anderson finds the positron, which can arise together with an electron out of light.' },
    { year: '1938', icon: '🌨️', era: 1, sec: 6, title: 'A walk in the snow', text: 'Lise Meitner and Otto Frisch explain the splitting of uranium.' },
    { year: '1964', icon: '🎬', era: 2, sec: 3, title: 'The ultimate speed', text: 'William Bertozzi films electrons that take on energy but hardly any more speed.' },
    { year: '2005', icon: '⚖️', era: 2, sec: 8, title: 'Both sides weighed', text: 'Energy and mass are compared directly. The equation is right to within less than a millionth.' },
    { year: '2008', icon: '💻', era: 0, sec: 8, title: 'The proton calculated', text: 'Supercomputers show how the mass of the proton arises from energy.' }
  ];
  FIG['fig-rl6-timeline'] = function (figEl) {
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
  /* Figure: Bertozzi's electrons */
  FIG['fig-rl6-push'] = function (figEl) { mk(figEl, function (q) {
    var l = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl6-E', 'Energy given: 10 to the … MeV', -2, 2, 0.05, l, '', function (x) { l = x; draw(); }); var out = readout(q), M = 0.511, DA = [0.5, 1, 1.5, 4.5, 15];
    function v2(E) { var g = 1 + E / M; return 1 - 1 / g / g; }
    function draw() {
      var E = Math.pow(10, l), b = Math.sqrt(v2(E)), old = Math.sqrt(2 * E / M), g = 1 + E / M, c = C(), S = newSVG(w, q, 300, 'Square of the speed against kinetic energy of electrons'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 56, R: W - 16, T: 14, B: 256, x0: -2, x1: 2, y0: 0, y1: 1.8, xl: 'kinetic energy (MeV)', yl: '(speed / c)²' }, W, 640, 52), ax = axes(svg, c, fs, ext(o, { xt: [[-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100']], yt: niceTicks(0, 1.8, 6) })), G = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); hline(svg, ax, o, 1, AMBER); fplot(G, ax, o, function (x) { return Math.min(3, 2 * Math.pow(10, x) / M); }, { stroke: c.muted, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, 300); fplot(G, ax, o, function (x) { return v2(Math.pow(10, x)); }, { stroke: BLUE, 'stroke-width': 3 }); DA.forEach(function (d) { line(svg, ax.X(Math.log10(d)), o.B, ax.X(Math.log10(d)), o.B - 14, GREEN, 4); }); dot(svg, ax.X(l), ax.Y(b * b), 7, RED, c.surface); legend(svg, [[c.muted, 'Newton'], [BLUE, 'Einstein'], [GREEN, 'Bertozzi']], W < 560 ? ax.X(-1.9) : ax.X(0.3), W < 560 ? ax.Y(1.12) : ax.Y(0.45), fs, c);
      out.innerHTML = 'With <strong>' + sig2(E) + ' MeV</strong> an electron reaches <strong>' + num(100 * b, b > 0.999 ? 4 : b > 0.99 ? 2 : 1) + ' %</strong> of the speed of light. According to Newton it would be ' + num(100 * old, 0) + ' %' + (old > 1 ? ', faster than light' : '') + '. The factor γ is ' + num(g, 2) + ': of its total energy ' + num(100 / g, 0) + ' % is rest energy and the rest is motion.' + NOTE + 'One MeV is the energy that a voltage of one million volts gives to an electron. Green marks: the five energies Bertozzi used in 1964. The speeds measured follow the blue curve.</span>';
    }
    live(draw);
  }); };

  /* Figure: scales for energy */
  FIG['fig-rl6-scales'] = function (figEl) { mk(figEl, function (q) {
    var Q = [['Phone battery', 5.4e4, 'a full charge of 15 watt hours'], ['Hot tea', 8.4e4, 'a cup, warmed by 80 degrees'], ['Tank of petrol', 1.7e9, '50 litres, burnt'], ['Lightning', 1e9, 'one bolt, roughly'], ['Hiroshima', 6.3e13, 'the bomb of 1945, about 15 kilotons'], ['World, one year', 6e20, 'all the energy humanity uses'], ['Sun, one second', 3.83e26, 'all its light']], k = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a[0]; }), function (i) { k = i; draw(); }), out = readout(q), REF;
    REF = [[-15, 'bacterium'], [-9, '1 µg'], [-6, 'sand grain'], [-3, 'paper clip'], [0, 'bag of sugar'], [3, 'small car'], [6.4, 'loaded train'], [9.8, 'Great Pyramid']];
    function draw() {
      set(k); var m = Q[k][1] / 8.98755e16, lm = Math.log10(m), c = C(), S = newSVG(w, q, 230, 'Mass belonging to different amounts of energy'), svg = S.svg, fs = S.fs, W = S.W, x0 = 40, x1 = W - 40, X = function (l) { return x0 + (l + 16) / 27 * (x1 - x0); }; line(svg, x0, 120, x1, 120, c.ink2, 2); REF.forEach(function (r, i) { line(svg, X(r[0]), 114, X(r[0]), 126, c.muted, 1.5); if (W < 560 && i % 2) return; txt(svg, X(r[0]), i % 4 < 2 && W >= 560 ? 144 + 16 * (i % 2) : 144 + (i % 4 ? 16 : 0), r[1], { size: fs(9.5), fill: c.muted }); }); Q.forEach(function (e, i) { dot(svg, X(Math.log10(e[1] / 8.98755e16)), 120, i === k ? 9 : 4, i === k ? RED : BLUE, c.surface); }); txt(svg, Math.max(90, Math.min(W - 90, X(lm))), 64, Q[k][0], { size: fs(13), fill: RED, weight: 700 }); txt(svg, Math.max(90, Math.min(W - 90, X(lm))), 84, m < 1e-9 ? sci(m * 1000, 2) + ' g' : m < 1e-3 ? sig2(m * 1e6) + ' mg' : m < 1 ? sig2(m * 1000) + ' g' : m < 1000 ? sig2(m) + ' kg' : sig2(m / 1000) + ' tonnes', { size: fs(13), fill: c.ink, weight: 700 }); line(svg, X(lm), 92, X(lm), 110, RED, 2); [-15, -10, -5, 0, 5, 10].forEach(function (l) { txt(svg, X(l), 196, l ? '10' + sup(l) : '1', { size: fs(10), fill: c.ink2 }); }); txt(svg, W / 2, 216, 'kilograms', { size: fs(10.5), fill: c.ink2 });
      out.innerHTML = '<strong>' + Q[k][0] + '</strong> (' + Q[k][2] + '): ' + sci(Q[k][1], 2) + ' joules. Divided by c² this is <strong>' + (m < 1e-9 ? sci(m * 1000, 2) + ' grams' : m < 1e-3 ? sig2(m * 1e6) + ' milligrams' : m < 1 ? num(m * 1000, 1) + ' grams' : m < 1e6 ? sig2(m / 1000) + ' tonnes' : sig2(m / 1e9) + ' million tonnes') + '</strong>. By this much the system becomes lighter when the energy leaves it.' + NOTE + 'Each step of the scale is a power of ten. Rounded values.</span>';
    }
    live(draw);
  }); };

  /* Figure: binding energy */
  FIG['fig-rl6-valley'] = function (figEl) { mk(figEl, function (q) {
    var B = [[1, 0], [2, 1.112], [3, 2.827], [4, 7.074], [6, 5.332], [7, 5.606], [9, 6.463], [12, 7.68], [14, 7.476], [16, 7.976], [20, 8.032], [24, 8.261], [28, 8.448], [32, 8.493], [40, 8.551], [56, 8.79], [62, 8.795], [90, 8.71], [120, 8.505], [136, 8.396], [197, 7.916], [208, 7.867], [235, 7.591], [238, 7.57]], NM = { 1: 'hydrogen', 4: 'helium', 12: 'carbon', 56: 'iron', 120: 'tin', 208: 'lead', 235: 'uranium' }, Q = [['The Sun', 'four hydrogen nuclei become helium', 1, 4, 26.7, 0.71, 0], ['Fusion reactor', 'heavy and superheavy hydrogen become helium and a neutron', 2.5, 4, 17.6, 0.375, 1], ['Splitting uranium', 'a uranium nucleus breaks into two', 235, 118, 200, 0.091, 0], ['Burning coal', 'carbon and oxygen become carbon dioxide', 0, 0, 4.1e-6, 1e-8, 0], ['Matter and antimatter', 'electron and positron become light', 0, 0, 1.022, 100, 0]], k = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a[0]; }), function (i) { k = i; draw(); }), out = readout(q);
    function at(A) { for (var i = 1; i < B.length; i++) if (A <= B[i][0]) return B[i - 1][1] + (B[i][1] - B[i - 1][1]) * (A - B[i - 1][0]) / (B[i][0] - B[i - 1][0]); return 7.57; }
    function draw() {
      set(k); var c = C(), S = newSVG(w, q, 310, 'Binding energy of the atomic nuclei drawn as a valley'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 56, R: W - 16, T: 14, B: 262, x0: 0, x1: 245, y0: -9.6, y1: 0.4, xl: 'protons and neutrons in the nucleus', yl: 'energy per particle (MeV)' }, W, 700, 52), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 240, 6), yt: [[0, '0'], [-2, '−2'], [-4, '−4'], [-6, '−6'], [-8, '−8']] })); poly(svg, B.map(function (b) { return [b[0], -b[1]]; }), ax.X, ax.Y, { stroke: PURPLE, 'stroke-width': 2.4 }); B.forEach(function (b) { dot(svg, ax.X(b[0]), ax.Y(-b[1]), 3, PURPLE); if (NM[b[0]] && (W > 560 || b[0] === 1 || b[0] === 56 || b[0] === 235)) txt(svg, ax.X(b[0]) + (b[0] < 5 ? 8 : 0), ax.Y(-b[1]) + (b[0] < 5 ? 4 : 18), NM[b[0]], { anchor: b[0] < 5 ? 'start' : b[0] === 235 ? 'end' : 'middle', size: fs(10), fill: c.ink2 }); }); var e = Q[k]; if (e[2]) { var ys = k === 1 ? -(2 * 1.112 + 3 * 2.827) / 5 : -at(e[2]), ye = k === 1 ? -28.3 / 5 : -at(e[3]); arrow(svg, ax.X(k === 2 ? e[2] : 30), ax.Y(ys), ax.X(k === 2 ? e[3] : 30), ax.Y(ye), RED, 3.4); }
      out.innerHTML = '<strong>' + e[0] + '</strong>: ' + e[1] + '. Energy released: ' + (e[4] < 0.001 ? '4.1 eV' : num(e[4], e[4] > 100 ? 0 : 1) + ' MeV') + ', which is <strong>' + (e[5] < 1e-3 ? 'one part in ten billion' : e[5] === 100 ? '100 %' : num(e[5], 2) + ' %') + '</strong> of the mass. From one kilogram of fuel this gives ' + (k === 3 ? 'about 9 million joules' : sci(e[5] / 100 * 8.99e16, 1) + ' joules') + ', enough to run a household ' + (k === 3 ? 'of 10 kWh a day for about <strong>six hours</strong>' : 'of 10 kWh a day for <strong>' + sig2(e[5] / 100 * 8.99e16 / 3.6e7 / 365) + ' years</strong>') + '.' + NOTE + 'The deeper a nucleus lies, the more firmly it is bound and the less it weighs per particle. Red arrow: the way down. Fuel here means everything that takes part in the reaction.</span>';
    }
    live(draw);
  }); };

  /* Figure: particle factory */
  FIG['fig-rl6-factory'] = function (figEl) { mk(figEl, function (q) {
    var k = 1, l = 2, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Target at rest', 'Two beams'], function (i) { k = i; draw(); }); sld(ctr, 'rl6-b', 'Energy of a beam: 10 to the … GeV', 0.5, 4, 0.05, l, '', function (x) { l = x; draw(); }); var out = readout(q), m = 0.938, PT = [['pion', 0.135], ['antiproton', 1.877], ['J/ψ', 3.1], ['W particle', 80.4], ['Higgs', 125.2], ['top pair', 345]];
    function avail(E, k) { return k ? 2 * E : Math.sqrt(2 * m * m + 2 * E * m); }
    function draw() {
      set(k); var E = Math.pow(10, l), s = avail(E, k), a = s - 2 * m, c = C(), S = newSVG(w, q, 300, 'Energy available for new particles against beam energy'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 60, R: W - 16, T: 14, B: 256, x0: 0.5, x1: 4, y0: -1.2, y1: 4.5, xl: 'energy of a beam (GeV)', yl: 'available for new particles (GeV)' }, W, 660, 56), ax = axes(svg, c, fs, ext(o, { xt: [[1, '10'], [2, '100'], [3, '1,000'], [4, '10,000']], yt: [[-1, '0.1'], [0, '1'], [1, '10'], [2, '100'], [3, '1,000'], [4, '10⁴']] })); PT.forEach(function (p, i) { var y = ax.Y(Math.log10(p[1])); line(svg, o.L, y, o.R, y, a > p[1] ? GREEN : c.border, a > p[1] ? 1.8 : 1.2); txt(svg, o.R - 4 - (i === 1 || i === 3 ? 74 : 0), y + (i === 1 || i === 3 ? 12 : -4), p[0], { anchor: 'end', size: fs(10), fill: a > p[1] ? GREEN : c.muted, weight: a > p[1] ? 700 : 400 }); }); [0, 1].forEach(function (j) { fplot(svg, ax, o, function (x) { return Math.log10(Math.max(0.01, avail(Math.pow(10, x), j) - 2 * m)); }, { stroke: j ? RED : BLUE, 'stroke-width': j === k ? 3.2 : 1.6 }); }); dot(svg, ax.X(l), ax.Y(Math.log10(a)), 7, k ? RED : BLUE, c.surface); legend(svg, [[BLUE, 'target at rest'], [RED, 'two beams']], ax.X(0.62), ax.Y(4.1), fs, c);
      var need = 125.2; out.innerHTML = 'Protons of <strong>' + sig2(E) + ' GeV</strong>' + (k ? ' against each other' : ' against protons at rest') + ': <strong>' + sig2(a) + ' GeV</strong> are available for new particles, ' + num(100 * a / (k ? 2 * E : E), 0) + ' % of what was put in. ' + (k ? '' : 'The rest is stuck in the forward motion of the fragments. ') + 'For a Higgs particle ' + (k ? 'two beams of at least ' + num((need + 2 * m) / 2, 0) + ' GeV are needed' : 'at least ' + sig2(((need + 2 * m) * (need + 2 * m) - 2 * m * m) / 2 / m) + ' GeV would be needed') + '.' + NOTE + 'Minimum values. In practice much more is needed, because only parts of the protons collide. One GeV is about the rest energy of a proton.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-rl6'] = function (figEl) { quiz(figEl, [
    ['What happens to electrons that get more and more energy?', 'They approach the speed of light but never reach it', 'They fly faster and faster without limit', 'They stop', 'They become light', 'Bertozzi filmed it.'],
    ['Where does the energy go if not into speed?', 'It is still in the electrons', 'It is lost', 'Into the air', 'Into the ether', 'It turns up as heat when they are stopped.'],
    ['What does E = mc² say?', 'Mass is a measure of enclosed energy', 'Energy is always light', 'Mass is always conserved', 'Everything is relative', 'With the exchange rate c².'],
    ['Which weighs more?', 'A hot cup of tea', 'The same cup when it is cold', 'Both exactly the same', 'It depends on the cup', 'By about a billionth of a gram.'],
    ['How much mass does the Sun lose per second as light?', 'Four million tonnes', 'Four grams', 'Nothing', 'Half its mass', 'And it has been doing so for 4.6 billion years.'],
    ['Which nuclei lie at the bottom of the valley?', 'Iron and nickel', 'Hydrogen', 'Uranium', 'Helium', 'They are bound most firmly.'],
    ['When do heavy nuclei release energy?', 'When they split', 'When they fuse', 'When they are heated', 'Never', 'Light ones when they fuse.'],
    ['Why do the great accelerators use two beams?', 'All the energy is then available for new particles', 'It is quieter', 'One beam would be too slow', 'Out of habit', 'With a target at rest, most of it remains in motion.'],
    ['How much of the mass of a proton comes from the masses of its quarks?', 'About one per cent', 'All of it', 'Half', 'None at all', 'The rest is energy of motion and of the field.'],
    ['Do fast things become heavier?', 'Their energy grows, their mass stays the same', 'Yes, that is the meaning of the equation', 'They become lighter', 'Only in water', 'The mass is the same for all observers.']
  ]); };
})();
