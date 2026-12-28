/* ==========================================================================
   RNLearn — Flow: The Physics of Fluids | Flow at Every Scale, Part 10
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

  /* Flow series helpers */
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
  /* Series map */
  var SER_PART = 10;
  var SER_SLUGS = ['what-makes-a-fluid', 'thick-and-thin', 'the-price-of-speed', 'the-number-that-decides', 'whirls-and-vortices', 'how-wings-work', 'drops-bubbles-and-skins', 'waves-on-water', 'the-riddle-of-turbulence', 'flow-at-every-scale'];
  var SER_PARTS = [
    ['What Makes a Fluid', 'Things that give way, and how they push back.'],
    ['Thick and Thin', 'Honey, blood, pitch and ketchup.'],
    ['The Price of Speed', 'Why fast flow means low pressure.'],
    ['The Number That Decides', 'Bacteria, whales and Osborne Reynolds.'],
    ['Whirls and Vortices', 'Smoke rings, singing wires and streets of eddies.'],
    ['How Wings Work', 'Lift, stall and the curve of a ball.'],
    ['Drops, Bubbles and Skins', 'What holds a raindrop together.'],
    ['Waves on Water', 'Ripples, swell, tsunamis and wakes.'],
    ['The Riddle of Turbulence', 'Whirls that feed on whirls.'],
    ['Flow at Every Scale', 'Arteries, tiny chips and stirred paint.']
  ];
  var SER_SHORT = ['Fluid', 'Viscosity', 'Pressure', 'Reynolds', 'Vortices', 'Wings', 'Drops', 'Waves', 'Turbulence', 'Scales'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: the tools (Parts 1–4).'], [4, '#0d9488', 'Teal: the shapes of flow (5–8).'], [8, '#7c3aed', 'Purple: the wide world (9–10).']];
  FIG['fig-fl-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Blood', color: '#dc2626' }, { name: 'Faster than sound', color: '#2563eb' }, { name: 'Small channels', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1628', icon: '❤️', era: 0, sec: 3, title: 'Blood runs in a circle', text: 'William Harvey calculates what the heart moves and concludes that it must return.' },
    { year: '1887', icon: '📸', era: 1, sec: 6, title: 'The bullet’s cone', text: 'Ernst Mach and Peter Salcher publish photographs of shock waves.' },
    { year: '1926', icon: '🌿', era: 0, sec: 3, title: 'The cheapest vessel', text: 'Cecil Murray finds the rule of cubes for branchings.' },
    { year: '1947', icon: '✈️', era: 1, sec: 6, title: 'Faster than sound', text: 'Chuck Yeager flies the Bell X-1 past Mach 1 in level flight.' },
    { year: '1955', icon: '💓', era: 0, sec: 4, title: 'The pulse, calculated', text: 'John Womersley describes how blood swings in an artery.' },
    { year: '1984', icon: '🥄', era: 2, sec: 5, title: 'Chaotic stirring', text: 'Hassan Aref shows that two vortices taking turns are enough to mix.' },
    { year: '2002', icon: '🐟', era: 2, sec: 5, title: 'The herringbone mixer', text: 'Slanting ridges in a channel fold the liquid without moving parts.' }
  ];
  FIG['fig-fl10-timeline'] = function (figEl) {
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
  /* Figure: Murray's law */
  FIG['fig-fl10-vessel'] = function (figEl) { mk(figEl, function (q) {
    var x = 0.75, s = 35, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fl10-x', 'Width (1 = best)', 0.5, 2, 0.05, x, '', function (v) { x = v; draw(); }); sld(ctr, 'fl10-s', 'Share of blood in the smaller branch', 5, 50, 1, s, ' %', function (v) { s = v; draw(); }); var out = readout(q);
    function P(v) { return Math.pow(v, -4) / 3; } function K(v) { return 2 * v * v / 3; }
    function draw() {
      var c = C(), pn = panes(q, 2, 280, [1.15, 1]), S = newSVG(w, q, pn.H, 'Cost of a blood vessel against width, and a branching'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0.5, x1: 2, y0: 0, y1: 5, xl: 'width (1 = best)', yl: 'cost' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0.5, 2, 4), yt: niceTicks(0, 5, 5) })); fplot(svg, ax, o, P, { stroke: BLUE, 'stroke-width': 1.8 }); fplot(svg, ax, o, K, { stroke: AMBER, 'stroke-width': 1.8 }); fplot(svg, ax, o, function (v) { return P(v) + K(v); }, { stroke: c.ink, 'stroke-width': 3 }); vline(svg, ax, o, 1, GREEN); var tot = P(x) + K(x); dot(svg, ax.X(x), ax.Y(Math.min(5, tot)), 6, RED, c.surface); legend(svg, [[BLUE, 'pumping'], [AMBER, 'upkeep'], [c.ink, 'both']], o.L + (o.R - o.L) * 0.3, o.T + 12, fs, c);
      var p = pn.P[1], r0 = 21, f2 = s / 100, r1 = r0 * Math.cbrt(1 - f2), r2 = r0 * Math.cbrt(f2), q4 = function (r) { return Math.pow(r, 4); }, t1 = Math.acos(Math.min(1, (q4(r0) + q4(r1) - q4(r2)) / (2 * r0 * r0 * r1 * r1))), t2 = Math.acos(Math.max(-1, Math.min(1, (q4(r0) + q4(r2) - q4(r1)) / (2 * r0 * r0 * r2 * r2)))), cx = p.x + p.w * 0.45, cy = p.y + 140, Lb = Math.min(118, p.w * 0.45); function seg(a, b, d, e, r) { el('line', { x1: a, y1: b, x2: d, y2: e, stroke: '#ef4444', 'stroke-width': 2 * r, 'stroke-linecap': 'round' }, svg); } seg(p.x + 28, cy, cx, cy, r0); seg(cx, cy, cx + Lb * Math.cos(t1), cy + Lb * Math.sin(t1), r1); seg(cx, cy, cx + Lb * Math.cos(t2), cy - Lb * Math.sin(t2), r2); arrow(svg, p.x + 24, cy, cx - 12, cy, '#fff', 2.4); txt(svg, p.x + 40, cy + 42, 'radius 1', { size: fs(10), fill: c.ink2, anchor: 'start' }); txt(svg, cx + Lb * Math.cos(t1), cy + Lb * Math.sin(t1) + r1 + 16, num(r1 / r0, 2), { size: fs(11), fill: c.ink2, weight: 600 }); txt(svg, cx + Lb * Math.cos(t2), cy - Lb * Math.sin(t2) - r2 - 8, num(r2 / r0, 2), { size: fs(11), fill: c.ink2, weight: 600 });
      out.innerHTML = (Math.abs(x - 1) < 0.03 ? 'The <strong>best</strong> width: pumping and upkeep together are as cheap as possible.' : 'A vessel ' + num(x, 2) + ' times as wide as the best costs <strong>' + (tot > 1.95 ? num(tot, 1) + ' times as much' : Math.round(100 * (tot - 1)) + ' % more') + '</strong>. ' + (x < 1 ? 'The heart has to push too hard.' : 'Too much blood has to be kept.')) + ' If the smaller branch takes ' + s + ' % of the blood, the best radii are ' + num(r1 / r0, 2) + ' and ' + num(r2 / r0, 2) + '. The smaller one turns off by ' + Math.round(180 * t2 / Math.PI) + '°, the larger one by ' + Math.round(180 * t1 / Math.PI) + '°.' + NOTE + 'Murray’s calculation. Real vessels scatter around these values.</span>';
    }
    live(draw);
  }); };

  /* Figure: Womersley flow */
  FIG['fig-fl10-pulse'] = function (figEl) { mk(figEl, function (q) {
    var Q = [['Aorta', 12.5e-3], ['Leg artery', 3.5e-3], ['Small artery', 5e-4], ['Arteriole', 2.5e-5]], k = 0, t = 30, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a[0]; }), function (i) { k = i; draw(); }); sld(ctr, 'fl10-t', 'Time within one swing', 0, 100, 1, t, ' %', function (v) { t = v; draw(); }); var out = readout(q), nu = 3.3e-6, om = 2 * Math.PI * 70 / 60;
    // J0(z) with z² = −i a², by its series
    function J(a) { var s = [1, 0], m = [1, 0], n; for (n = 1; n < 80; n++) { m = cmul(m, [0, a * a / 4 / (n * n)]); s = cadd(s, m); if (Math.abs(m[0]) + Math.abs(m[1]) < 1e-17) break; } return s; }
    function cdiv(a, b) { var d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
    function draw() {
      set(k); var R = Q[k][1], al = R * Math.sqrt(om / nu), J0 = J(al), n = 60, U = [], i, mx = 0; for (i = 0; i <= n; i++) { var y = i / n, z = cdiv(J(al * y), J0), v = cmul([1 - z[0], -z[1]], [0, -1]); U.push(v); mx = Math.max(mx, Math.hypot(v[0], v[1])); } function u(i, ph) { return (U[i][0] * Math.cos(ph) - U[i][1] * Math.sin(ph)) / mx; } var c = C(), pn = panes(q, 2, 270, [1.2, 1]), S = newSVG(w, q, pn.H, 'Speed profile in a vessel, and pressure and flow over time'), svg = S.svg, fs = S.fs, p = pn.P[0], L = p.x + 14, Rr = p.x + p.w - 14, m = (L + Rr) / 2, cy = p.y + 130, h = 100, A = (Rr - L) / 2 - 8, ph = 2 * Math.PI * t / 100; box(svg, L, cy - h - 8, Rr - L, 8, RED, 0.6); box(svg, L, cy + h, Rr - L, 8, RED, 0.6); box(svg, L, cy - h, Rr - L, 2 * h, RED, 0.07); line(svg, m, cy - h, m, cy + h, c.muted, 1, '4 4'); function prof(ph) { var P = []; for (i = n; i >= 0; i--) P.push([m + A * u(i, ph), cy - h * i / n]); for (i = 1; i <= n; i++) P.push([m + A * u(i, ph), cy + h * i / n]); return P; } for (i = 0; i < 8; i++) polyline(svg, prof(ph + i * Math.PI / 4), { stroke: c.faint, 'stroke-width': 1 }); var Pn = prof(ph); shape(svg, [[m, cy - h]].concat(Pn, [[m, cy + h]]), { fill: BLUE, 'fill-opacity': 0.2 }); polyline(svg, Pn, { stroke: BLUE, 'stroke-width': 3 }); for (i = 6; i < 2 * n; i += 12) { var X = Pn[i][0]; if (Math.abs(X - m) > 7) arrow(svg, m, Pn[i][1], X, Pn[i][1], BLUE, 1.6, 7); } txt(svg, L + 6, cy + h + 26, '← back', { anchor: 'start', size: fs(10), fill: c.muted }); txt(svg, Rr - 6, cy + h + 26, 'forwards →', { anchor: 'end', size: fs(10), fill: c.muted });
      var qv = [0, 0]; for (i = 0; i <= n; i++) { var wi = (i / n) * (i === n ? 0.5 : 1); qv[0] += U[i][0] * wi; qv[1] += U[i][1] * wi; } var qa = Math.hypot(qv[0], qv[1]), lag = -Math.atan2(qv[1], qv[0]), o = ext(pn.P[1], { x0: 0, x1: 1, y0: -1.2, y1: 1.5, xl: 'time (one swing)', yl: '' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 1, 4), yt: [[0, '0']] })); fplot(svg, ax, o, function (v) { return Math.cos(2 * Math.PI * v); }, { stroke: RED, 'stroke-width': 2.2 }); fplot(svg, ax, o, function (v) { return Math.cos(2 * Math.PI * v - lag); }, { stroke: BLUE, 'stroke-width': 2.8 }); vline(svg, ax, o, t / 100, c.muted); legend(svg, [[RED, 'push'], [BLUE, 'flow']], o.L + 12, o.T + 12, fs, c);
      var mixd = false; for (i = 1; i < n; i++) if (u(i, ph) * u(0, ph) < -0.0025) mixd = true; out.innerHTML = '<strong>' + Q[k][0] + '</strong>, radius ' + len(R) + ': Womersley’s number is <strong>' + p2(al) + '</strong>. ' + (al < 1 ? 'Friction rules. The flow follows the pressure <strong>at once</strong>, with a rounded profile.' : al < 4 ? 'Friction and inertia are on a par. The flow lags behind a little.' : al < 9 ? 'Inertia is winning. The edge answers <strong>sooner</strong> than the core.' : 'Inertia rules. The core moves like a <strong>plug</strong>.') + ' The flow lags behind the push by ' + Math.round(100 * lag / (2 * Math.PI)) + ' % of a swing.' + (mixd ? ' At this moment core and edge run in <strong>opposite</strong> directions.' : '') + NOTE + 'Only the swinging part at 70 beats a minute, as a pure sine in a stiff pipe. In the body a steady flow forwards is added.</span>';
    }
    live(draw);
  }); };

  /* Figure: blinking vortex */
  FIG['fig-fl10-stir'] = function (figEl) { mk(figEl, function (q) {
    var k = 1, n = 14, T = 1.5, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['One paddle', 'Two take turns'], function (i) { k = i; draw(); }); sld(ctr, 'fl10-n', 'Turns taken', 0, 24, 1, n, '', function (v) { n = v; draw(); }); sld(ctr, 'fl10-T', 'Length of one turn', 0.1, 2.5, 0.05, T, '', function (v) { T = v; draw(); }); var out = readout(q), N = 1800;
    function run(n, k, T) { var P = [], r = warm(9), i, s, b = 0.5, G = 0.42, c = b, ci = 2, vx = 0, vy = 0; function vel(x, y) { var a = G / ((x - c) * (x - c) + y * y + 0.004), d = G / ((x - ci) * (x - ci) + y * y); vx = y * (d - a); vy = (x - c) * a - (x - ci) * d; } for (i = 0; i < N; i++) { var a = 2 * Math.PI * r(), d = 0.13 * Math.sqrt(r()); P.push([0.02 + d * Math.cos(a), 0.36 + d * Math.sin(a)]); } for (i = 0; i < n; i++) { c = k && i % 2 ? -b : b; ci = 1 / c; var m, h, j; for (j = 0; j < N; j++) { var x = P[j][0], y = P[j][1]; m = Math.max(4, Math.ceil(4 * T * G / ((x - c) * (x - c) + y * y + 0.004))); h = T / m; for (s = 0; s < m; s++) { vel(x, y); var a1 = vx, b1 = vy; vel(x + h / 2 * a1, y + h / 2 * b1); var a2 = vx, b2 = vy; vel(x + h / 2 * a2, y + h / 2 * b2); var a3 = vx, b3 = vy; vel(x + h * a3, y + h * b3); x += h / 6 * (a1 + 2 * a2 + 2 * a3 + vx); y += h / 6 * (b1 + 2 * b2 + 2 * b3 + vy); } P[j] = [x, y]; } } return P; }
    function cover(P) { var B = {}, n = 0, t = 0, g = 12, i, j; P.forEach(function (p) { var a = Math.floor((p[0] + 1) * g / 2) + ',' + Math.floor((p[1] + 1) * g / 2); if (!B[a]) { B[a] = 1; n++; } }); for (i = 0; i < g; i++) for (j = 0; j < g; j++) if (Math.hypot((i + 0.5) / g * 2 - 1, (j + 0.5) / g * 2 - 1) < 1) t++; return Math.min(1, n / t); }
    function draw() {
      set(k); var c = C(), P = run(n, k, T), S = newSVG(w, q, 310, 'Dye in a round dish, stirred by one or two paddles'), svg = S.svg, W = S.W, R = Math.min(146, W / 2 - 10), cx = W / 2, cy = 155; dot(svg, cx, cy, R, c.raised, c.ink2); specks(svg, P.map(function (p) { return [cx + p[0] * R, cy - p[1] * R]; }), 2, RED, 0.75); var on = k && n % 2 === 0 ? -1 : 1; [1].concat(k ? [-1] : []).forEach(function (s) { var act = n > 0 && s === on; dot(svg, cx + s * 0.5 * R, cy, 8, act ? BLUE : c.faint, c.surface); if (act) txt(svg, cx + s * 0.5 * R, cy + 4.5, '↺', { size: 13, fill: '#fff', weight: 700 }); }); var cv = cover(P);
      out.innerHTML = 'After <strong>' + n + '</strong> turns the dye is found in <strong>' + Math.round(100 * cv) + ' %</strong> of the dish. ' + (n === 0 ? 'Nobody has stirred yet.' : !k ? 'With only one paddle it is drawn out into a spiral <strong>within one ring</strong>. It never leaves this ring, however long one turns.' : T < 0.3 ? 'The change is so quick that it acts almost like one steady flow. Large <strong>islands</strong> remain unmixed.' : 'Every change <strong>stretches and folds</strong> the dye. Its paths have become chaotic, although no moment of the flow is turbulent.') + NOTE + 'Calculated without diffusion, after Aref 1984, with ' + N.toLocaleString('en-GB') + ' particles. Blue: the paddle that turned last.</span>';
    }
    live(draw);
  }); };

  /* Figure: Mach cone */
  FIG['fig-fl10-mach'] = function (figEl) { mk(figEl, function (q) {
    var M = 1.6, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fl10-M', 'Speed in units of the speed of sound', 0, 3, 0.05, M, '', function (v) { M = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 300, 'Sound circles around a moving source'), svg = S.svg, W = S.W, H = 300, g = clipG(svg, 0, 0, W, H), n = 12, dR = Math.min(20, W / 26), xs = W * (0.5 + 0.13 * Math.min(3, M)), cy = H / 2, i; if (M > 1) { var a = Math.asin(1 / M), L = 1200; shape(g, [[xs, cy], [xs - L, cy - L * Math.tan(a)], [xs - L, cy + L * Math.tan(a)]], { fill: AMBER, 'fill-opacity': 0.13 }); line(g, xs, cy, xs - L, cy - L * Math.tan(a), AMBER, 3); line(g, xs, cy, xs - L, cy + L * Math.tan(a), AMBER, 3); } for (i = 1; i <= n; i++) { el('circle', { cx: xs - M * dR * i, cy: cy, r: dR * i, fill: 'none', stroke: BLUE, 'stroke-width': 1.7, 'stroke-opacity': 1 - 0.055 * i }, g); dot(g, xs - M * dR * i, cy, 2, c.muted); } dot(g, xs, cy, 6, RED, c.surface); if (M > 0) arrow(g, xs + 9, cy, xs + 12 + 18 * Math.max(0.6, M), cy, RED, 2.6, 9);
      var v = M * 343; out.innerHTML = 'Mach <strong>' + num(M, 2) + '</strong>, near the ground ' + Math.round(v) + ' m/s or ' + Math.round(v * 3.6).toLocaleString('en-GB') + ' km/h. ' + (M === 0 ? 'At rest: the sound spreads equally in all directions.' : M < 0.97 ? 'In front the waves are closer together: the tone sounds <strong>higher</strong> there and deeper behind, as with a passing siren.' : M <= 1.03 ? 'All circles touch in front. The sound <strong>piles up</strong> into a wall.' : 'The source outruns its sound. The circles fill a <strong>cone</strong> with a half-angle of ' + Math.round(180 * Math.asin(1 / M) / Math.PI) + '°. Whoever stands outside hears nothing yet. When the edge arrives, there is a bang.') + NOTE + 'Very weak waves. Near a real body the shock wave is stronger and somewhat steeper.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-fl10'] = function (figEl) { quiz(figEl, [
    ['How did Harvey show that the blood circulates?', 'He calculated that the heart moves more than the body could make', 'With an X-ray picture', 'With dye', 'By asking patients', 'Some 300 litres an hour, and the body has five.'],
    ['What adds up at the branching of a vessel according to Murray?', 'The cubes of the radii', 'The radii', 'The lengths', 'The colours', 'So that the total cost is smallest.'],
    ['How do vessels find their best width?', 'Their wall cells feel the rubbing of the blood', 'The brain measures them', 'It is fixed at birth', 'By chance', 'In the optimum the rubbing is the same everywhere.'],
    ['What rules in the aorta during a heartbeat?', 'Inertia', 'Friction', 'Surface tension', 'Rotation of the Earth', 'The core lags behind the pressure.'],
    ['Why do two streams in a hair-thin channel hardly mix?', 'There is no turbulence at such a small Reynolds number', 'They are frozen', 'They are too fast', 'They repel each other', 'They run side by side like lanes.'],
    ['How can one mix without turbulence?', 'By stretching and folding', 'By waiting a second', 'By cooling', 'Not at all', 'Two paddles taking turns are enough.'],
    ['What does the angle of a Mach cone tell?', 'How fast the body is', 'How heavy it is', 'How old it is', 'What it is made of', 'The faster, the narrower.'],
    ['When does one hear the supersonic bang?', 'When the cone sweeps over the listener', 'Only at the moment of breaking the barrier', 'Before the aircraft arrives', 'Never', 'The cone goes along for the whole flight.'],
    ['Why does the wind blow round a low and not straight into it?', 'Because the Earth rotates', 'Because of mountains', 'Because air is light', 'Because of the Moon', 'Over long distances rotation rules.'],
    ['How does the mantle of the Earth move?', 'It creeps by a few centimetres a year', 'Not at all', 'As fast as a river', 'Only during earthquakes', 'It carries the continents along.']
  ]); };
})();
