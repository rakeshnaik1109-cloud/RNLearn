/* ==========================================================================
   RNLearn — Flow: The Physics of Fluids | How Wings Work, Part 6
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
  var SER_PART = 6;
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
  var ERAS = [{ name: 'Trying out', color: '#2563eb' }, { name: 'Theory of lift', color: '#0d9488' }, { name: 'Insects and birds', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1853', icon: '⚽', era: 0, sec: 7, title: 'Balls that curve', text: 'Heinrich Gustav Magnus studies why spinning cannon balls stray to one side.' },
    { year: '1891', icon: '🪂', era: 0, sec: 8, title: 'Off the hill', text: 'Otto Lilienthal begins his gliding flights. He makes some two thousand of them.' },
    { year: '1902', icon: '✏️', era: 1, sec: 4, title: 'The whirl around the wing', text: 'Wilhelm Kutta calculates the lift of a curved plate, Nikolai Joukowski follows in 1906.' },
    { year: '1903', icon: '✈️', era: 0, sec: 8, title: 'Twelve seconds', text: 'Orville and Wilbur Wright fly with an engine in North Carolina.' },
    { year: '1907', icon: '🌀', era: 1, sec: 6, title: 'Whirls at the tips', text: 'Frederick Lanchester describes the vortices that trail from the ends of a wing.' },
    { year: '1996', icon: '🦋', era: 2, sec: 7, title: 'How insects do it', text: 'Smoke around a hawkmoth and a large model reveals an eddy sitting on the leading edge.' },
    { year: '2014', icon: '🪿', era: 2, sec: 6, title: 'Ibises with instruments', text: 'Measurements show how birds in a V use the rising air behind the one in front.' }
  ];
  FIG['fig-fl6-timeline'] = function (figEl) {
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
  /* Figure: parcels racing past a Joukowski wing */
  FIG['fig-fl6-race'] = function (figEl) { mk(figEl, function (q) {
    var al = 8, G = 1, t = 62, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Real wing', 'Without whirl'], function (i) { G = i ? 0 : 1; draw(); }); sld(ctr, 'fl6-a', 'Angle of the wing', -4, 14, 1, al, '°', function (v) { al = v; draw(); }); sld(ctr, 'fl6-t', 'Time', 0, 100, 1, t, ' %', function (v) { t = v; draw(); }); var out = readout(q), MX = -0.09, MY = 0.09, RR = Math.hypot(1 - MX, MY), be = Math.asin(MY / RR);
    function flow(a) {
      var g = G * 4 * Math.PI * RR * Math.sin(a + be), ca = Math.cos(a), sa = Math.sin(a);
      // complex velocity in the plane of the circle, divided by the stretching: parcels move in the ζ-plane
      function vel(y) { var x = y[0] - MX, z = y[1] - MY, r2 = x * x + z * z, ix = x / r2, iz = -z / r2, sx = ix * ix - iz * iz, sz = 2 * ix * iz, u = ca - RR * RR * (ca * sx - sa * sz), v = -sa - RR * RR * (ca * sz + sa * sx); u -= g / (2 * Math.PI) * iz; v += g / (2 * Math.PI) * ix; var X = y[0], Y = y[1], d = X * X + Y * Y, i2x = (X * X - Y * Y) / (d * d), i2y = -2 * X * Y / (d * d), jx = 1 - i2x, jy = -i2y, m = Math.max(0.02, jx * jx + jy * jy); return [u / m, -v / m]; }
      return vel;
    }
    function map(y) { var d = y[0] * y[0] + y[1] * y[1]; return [y[0] + y[0] / d, y[1] - y[1] / d]; }
    function draw() {
      set(G ? 0 : 1); var a = rad(al), vel = flow(a), c = C(), S = newSVG(w, q, 300, 'Columns of air parcels passing a wing'), svg = S.svg, W = S.W, z = Math.min(88, W / 7.4), cx = W / 2, cy = 150, ca = Math.cos(a), sa = Math.sin(a), g = clipG(svg, 0, 0, W, 300); function scr(p) { return [cx + (p[0] * ca + p[1] * sa) * z, cy - (-p[0] * sa + p[1] * ca) * z]; }
      var n = 46, N = 120, dt = 0.055, pa = [], i, j, T0 = -4.6; for (i = 0; i < n; i++) { var h = (i - (n - 1) / 2) * 0.1 - 0.4, zx = T0 * ca - h * sa, zy = T0 * sa + h * ca, sx = zx * zx - zy * zy - 4, sy = 2 * zx * zy, m = Math.sqrt(Math.hypot(sx, sy)), th = Math.atan2(sy, sx) / 2, rx = m * Math.cos(th), ry = m * Math.sin(th); if (rx * zx + ry * zy < 0) { rx = -rx; ry = -ry; } var y = [(zx + rx) / 2, (zy + ry) / 2], P = [y]; for (j = 0; j < N; j++) { var r = Math.hypot(y[0] - MX, y[1] - MY), k = r < 1.6 ? 5 : 1, s; for (s = 0; s < k; s++) { y = rk4(vel, y, 0, dt * 1.35 / k); var ex = y[0] - MX, ey = y[1] - MY, e = Math.hypot(ex, ey); if (e < RR * 1.004) y = [MX + ex / e * RR * 1.004, MY + ey / e * RR * 1.004]; } P.push(y); } pa.push(P); }
      pa.forEach(function (P, i) { if (i % 3 === 0) polyline(g, P.map(function (p) { return scr(map(p)); }), { stroke: c.border, 'stroke-width': 1 }); }); var ph = t, WG = [], my = [1e9, -1e9]; for (i = 0; i <= 160; i++) { var tw = 2 * Math.PI * i / 160, wp = scr(map([MX + RR * Math.cos(tw), MY + RR * Math.sin(tw)])); WG.push(wp); if (Math.abs(wp[0] - cx) < 12) { my[0] = Math.min(my[0], wp[1]); my[1] = Math.max(my[1], wp[1]); } } var mid = -1; pa.forEach(function (P, i) { for (var j = 0; j <= N; j++) { var u = scr(map(P[j])); if (u[0] > cx) { if (u[1] > (my[0] + my[1]) / 2) mid = i; break; } } }); for (var col = -4; col < 6; col++) { var id = Math.round(ph + col * 20); if (id < 0 || id > N) continue; pa.forEach(function (P, i) { var s = scr(map(P[id])); dot(g, s[0], s[1], 2.7, col === 0 ? (i <= mid ? BLUE : RED) : (i <= mid ? '#93b4f5' : '#f0a0a0')); }); }
      shape(g, WG, { fill: c.ink2 }); var sep = (scr(map(pa[Math.min(n - 1, mid + 4)][N]))[0] - scr(map(pa[Math.max(0, mid - 3)][N]))[0]) / z / 4; var L = 2 * Math.PI * Math.sin(a + be) * RR; out.innerHTML = (G ? 'The parcels above (red) <strong>overtake</strong> those below (blue). They never meet again: behind the wing they are ahead by about <strong>' + Math.round(100 * Math.max(0, sep)) + ' %</strong> of its depth. Behind the wing the whole flow points <strong>downwards</strong>. ' + (al <= -4 ? 'At this angle hardly any lift is left.' : 'Lift coefficient: ' + num(L, 1) + '.') : 'Without the whirl the air from below would have to climb round the <strong>sharp trailing edge</strong> to the upper side. It would not be turned as a whole, and there would be <strong>no lift</strong>. Real air does not do this.') + NOTE + 'Calculated without friction for a wing of the shape used by Joukowski. Bright: the column that is followed. A real wing gives somewhat less lift and would stall at large angles.</span>';
    }
    live(draw);
  }); };

  /* Figure: lift curve and stall */
  FIG['fig-fl6-stall'] = function (figEl) { mk(figEl, function (q) {
    var a = 5, v = 40, fl = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Flaps in', 'Flaps out'], function (i) { fl = i; draw(); }); sld(ctr, 'fl6-A', 'Angle of the wing', -4, 24, 0.5, a, '°', function (x) { a = x; draw(); }); sld(ctr, 'fl6-v', 'Speed', 15, 70, 1, v, ' m/s', function (x) { v = x; draw(); }); var out = readout(q);
    function cl(x, f) { var l = 0.085 * (x + 3) + (f ? 0.55 : 0), s = f ? 14 : 16, m = 0.085 * (s + 3) + (f ? 0.55 : 0), k = 1 / (1 + Math.exp(-(x - s) / 0.9)); return l * (1 - k) + (0.62 * m - 0.01 * (x - s)) * k; }
    function draw() {
      set(fl); var c = C(), pn = panes(q, 2, 260, [1, 1.1]), S = newSVG(w, q, pn.H, 'Wing in the wind, and lift against angle'), svg = S.svg, fs = S.fs, p = pn.P[0], cx = p.x + p.w / 2, cy = p.y + 140, st = a > (fl ? 14 : 16), Lk = 0.5 * 1.225 * v * v * 16 * cl(a, fl) / (1100 * 9.81), z = Math.min(62, p.w / 5.5), i, P = [], ca = Math.cos(rad(a)), sa = Math.sin(rad(a)); function pt(x, y) { return [cx + (x * ca + y * sa) * z, cy - (-x * sa + y * ca) * z]; } for (i = 0; i <= 40; i++) { var s = i / 40, th = 0.6 * (0.2969 * Math.sqrt(s) - 0.126 * s - 0.3516 * s * s + 0.2843 * s * s * s - 0.1015 * s * s * s * s) / 1, cam = 0.16 * s * (1 - s) * 1; P.push([s * 2 - 1, (cam + th) * 2, (cam - th) * 2]); } var wing = P.map(function (u) { return pt(u[0], u[1]); }).concat(P.slice().reverse().map(function (u) { return pt(u[0], u[2]); })); [0.5, 0.85, 1.25].forEach(function (h, j) { var U = [], D = [], x; for (x = -2.2; x <= 2.3; x += 0.1) { var bump = Math.exp(-x * x / 1.2) * 0.32, sf = Math.log(1 + Math.exp(3 * x)) / 3, turn = -Math.max(0, cl(a, fl)) * 0.13 * sf * Math.exp(-h * 0.25); if (st) turn = 0.16 * Math.log(1 + Math.exp(3 * (x + 0.7))) / 3 * Math.exp(-h * 0.3); U.push([cx + x * z, cy - (h * 0.75 + bump + turn) * z]); D.push([cx + x * z, cy + (h * 0.8 + 0.12 + 0.12 * Math.exp(-x * x) + Math.max(0, cl(a, fl)) * 0.1 * sf) * z]); } polyline(svg, U, { stroke: BLUE, 'stroke-width': 1.5, 'stroke-opacity': 0.75 }); if (j < 2) polyline(svg, D, { stroke: BLUE, 'stroke-width': 1.5, 'stroke-opacity': 0.75 }); }); if (st) { var r = warm(4); for (i = 0; i < 9; i++) { var ex = cx + (-0.2 + 2.2 * r()) * z, ey = cy - (0.42 - 0.25 * r()) * z + (ex - cx) * 0.12, rr = 5 + 6 * r(), E = [], tt; for (tt = 0; tt < 11; tt += 0.3) E.push([ex + rr * (1 - tt / 13) * Math.cos(tt), ey + rr * (1 - tt / 13) * Math.sin(tt)]); polyline(svg, E, { stroke: RED, 'stroke-width': 1.3 }); } } shape(svg, wing, { fill: c.ink2 }); if (fl) polyline(svg, [pt(1, 0), pt(1.45, -0.32)], { stroke: c.ink2, 'stroke-width': 5, 'stroke-linecap': 'round' }); var k = Math.min(2.2, Math.max(-0.5, Lk)) * 44; if (Math.abs(k) > 4) arrow(svg, cx - 0.4 * z, cy - 4, cx - 0.4 * z, cy - 4 - k, GREEN, 3.4, 10); arrow(svg, cx - 0.2 * z, cy + 4, cx - 0.2 * z, cy + 48, RED, 3.4, 10); txt(svg, cx - 0.4 * z - 8, cy - 2 - k, 'lift', { anchor: 'end', size: fs(10), fill: GREEN, weight: 600 }); txt(svg, cx - 0.2 * z + 9, cy + 48, 'weight', { anchor: 'start', size: fs(10), fill: RED, weight: 600 });
      var o = ext(pn.P[1], { x0: -4, x1: 24, y0: -0.2, y1: 2.2, xl: 'angle (degrees)', yl: 'lift coefficient' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(-4, 24, 5), yt: [[0, '0'], [0.5, '0.5'], [1, '1'], [1.5, '1.5'], [2, '2']] })); [1 - fl, fl].forEach(function (f, i) { fplot(svg, ax, o, function (x) { return cl(x, f); }, { stroke: f ? AMBER : BLUE, 'stroke-width': i ? 3 : 1.4, 'stroke-opacity': i ? 1 : 0.55 }); }); var need = 1100 * 9.81 / (0.5 * 1.225 * v * v * 16); if (need < 2.2) { hline(svg, ax, o, need, RED); txt(svg, o.R - 4, ax.Y(need) - 5, 'needed to fly', { anchor: 'end', size: fs(9.5), fill: RED }); } dot(svg, ax.X(a), ax.Y(cl(a, fl)), 6, GREEN, c.surface);
      out.innerHTML = 'At <strong>' + num(a, 1).replace('.0', '') + '°</strong> and <strong>' + v + ' m/s</strong> (' + Math.round(v * 3.6) + ' km/h) the wing carries <strong>' + Math.round(100 * Lk) + ' %</strong> of the weight. ' + (st ? 'The flow has <strong>separated</strong>. Cure: nose down.' : Lk > 1.05 ? 'The aircraft is pushed upwards.' : Lk < 0.95 ? 'It sinks. ' + (need < cl(fl ? 12.5 : 14.5, fl) ? 'A larger angle would help.' : 'At this speed <strong>no angle</strong> is enough.') : 'It flies <strong>level</strong>.') + NOTE + 'Typical values, wing of 16 m². Dashed: the lift coefficient needed for level flight at this speed. Amber: with flaps.</span>';
    }
    live(draw);
  }); };

  /* Figure: gliding */
  FIG['fig-fl6-glide'] = function (figEl) { mk(figEl, function (q) {
    var Q = [{ n: 'Sailplane', m: 500, S: 11, b: 18, cd: 0.0105, r: [18, 60], e: 0.95 }, { n: 'Albatross', m: 8.5, S: 0.62, b: 3.1, cd: 0.029, r: [8, 28], e: 0.9 }, { n: 'Pigeon', m: 0.4, S: 0.063, b: 0.65, cd: 0.06, r: [7, 24], e: 0.85 }, { n: 'Light aircraft', m: 1100, S: 16, b: 11, cd: 0.032, r: [25, 70], e: 0.78 }, { n: 'Airliner', m: 65000, S: 125, b: 35, cd: 0.021, r: [70, 200], e: 0.8 }], k = 1, v = 40, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a.n; }), function (i) { k = i; draw(); }); sld(ctr, 'fl6-g', 'Speed, from slow to fast', 0, 100, 1, v, ' %', function (x) { v = x; draw(); }); var out = readout(q);
    function D(a, u) { var qd = 0.5 * 1.225 * u * u, W = a.m * 9.81; return [qd * a.S * a.cd / W, W / (qd * Math.PI * a.b * a.b * a.e)]; }
    function draw() {
      set(k); var a = Q[k], u = a.r[0] + (a.r[1] - a.r[0]) * v / 100, d = D(a, u), tot = d[0] + d[1], gr = 1 / tot, c = C(), S = newSVG(w, q, 330, 'Drag of a glider against speed, and gliding distance'), svg = S.svg, fs = S.fs, W = S.W, ym = Math.min(0.25, 1.25 * Math.max(D(a, a.r[0])[1] + D(a, a.r[0])[0], D(a, a.r[1])[0])), o = wide({ L: 58, R: W - 16, T: 14, B: 178, x0: a.r[0], x1: a.r[1], y0: 0, y1: ym, xl: 'speed (m/s)', yl: 'drag / weight' }, W, 660), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(a.r[0], a.r[1], 5), yt: niceTicks(0, ym, 4) })); fplot(svg, ax, o, function (x) { return D(a, x)[1]; }, { stroke: AMBER, 'stroke-width': 1.8 }); fplot(svg, ax, o, function (x) { return D(a, x)[0]; }, { stroke: BLUE, 'stroke-width': 1.8 }); fplot(svg, ax, o, function (x) { var e = D(a, x); return e[0] + e[1]; }, { stroke: c.ink, 'stroke-width': 3 }); vline(svg, ax, o, u, c.muted); dot(svg, ax.X(u), ax.Y(Math.min(ym, tot)), 6, RED, c.surface); legend(svg, [[AMBER, 'whirls'], [BLUE, 'friction'], [c.ink, 'both']], o.L + 24, o.T + 14, fs, c);
      var x0 = o.L, x1 = o.R, y0 = 232, gd = 292; line(svg, x0, gd, x1, gd, c.muted, 1.5); function X(m) { return x0 + m / 60 * (x1 - x0); } [0, 10, 20, 30, 40, 50, 60].forEach(function (m) { line(svg, X(m), gd, X(m), gd + 5, c.muted); txt(svg, X(m), gd + 18, m + (m ? '' : ' m'), { size: fs(9.5), fill: c.muted }); }); line(svg, X(0), y0, X(gr), gd, RED, 2.6); dot(svg, X(gr), gd, 5.5, RED, c.surface); txt(svg, x0 + 4, y0 - 6, 'one metre up', { anchor: 'start', size: fs(9.5), fill: c.ink2 }); var best = 2 * Math.sqrt(a.cd * a.S / (Math.PI * a.b * a.b * a.e)), vb = Math.sqrt(2 * a.m * 9.81 / 1.225 / Math.sqrt(a.cd * a.S * Math.PI * a.b * a.b * a.e));
      out.innerHTML = '<strong>' + a.n + '</strong> at ' + num(u, 1) + ' m/s: ' + num(gr, 0) + ' metres forward for <strong>one metre</strong> of height. ' + (d[1] > 1.25 * d[0] ? 'It is flying slowly: most of the drag comes from the <strong>whirls</strong> at the tips.' : d[0] > 1.25 * d[1] ? 'It is flying fast: <strong>friction</strong> and form dominate.' : 'Both kinds of drag are about equal. That is the <strong>best glide</strong>.') + ' Best: ' + num(1 / best, 0) + ' at ' + num(vb, 0) + ' m/s.' + NOTE + 'Rounded typical values near the ground. The slope is not drawn to scale. For birds the measured values scatter widely.</span>';
    }
    live(draw);
  }); };

  /* Figure: Magnus effect */
  FIG['fig-fl6-kick'] = function (figEl) { mk(figEl, function (q) {
    var sp = 9, ai = 10, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fl6-s', 'Spin', -10, 10, 0.5, sp, ' turns/s', function (x) { sp = x; draw(); }); sld(ctr, 'fl6-d', 'Aim outside the right post', 0, 20, 0.5, ai, '°', function (x) { ai = x; draw(); }); var out = readout(q);
    function fly(s) { var th = Math.atan2(-3.66, 25) - rad(ai) * 1, y = [0, 0, 27 * Math.cos(th), 27 * Math.sin(th)], P = [[0, 0]], n = 0, t = 0; while (y[0] < 25 && n < 400) { y = rk4(function (u) { var v = Math.hypot(u[2], u[3]), a = 0.5 * 1.2 * 0.038 / 0.43 * v, SP = 2 * Math.PI * Math.abs(s) * 0.11 / v, cl = Math.min(0.32, 1.1 * SP) * (s > 0 ? 1 : s < 0 ? -1 : 0); return [u[2], u[3], -a * 0.22 * u[2] - a * cl * u[3], -a * 0.22 * u[3] + a * cl * u[2]]; }, y, 0, 0.005); t += 0.005; n++; P.push([y[0], y[1]]); } return { P: P, t: t, y: y[1] }; }
    function draw() {
      var c = C(), R = fly(sp), R0 = fly(0), S = newSVG(w, q, 300, 'A free kick seen from above'), svg = S.svg, fs = S.fs, W = S.W, z = Math.min((W - 60) / 27.5, 21), ox = W / 2 - 12.8 * z, oy = 126; function X(x) { return ox + x * z; } function Y(y) { return oy - y * z; } box(svg, X(-0.8), 8, 26.6 * z, 268, GREEN, 0.13); line(svg, X(25), 8, X(25), 276, c.surface, 3); box(svg, X(25), Y(3.66), 0.9 * z, 7.32 * z, c.ink2, 0.35, c.ink2); box(svg, X(8.5), 8, 16.5 * z, 268, 'none', 0, c.surface); var W0 = -1.95, i; for (i = 0; i < 3; i++) dot(svg, X(9.15), Y(W0 + i * 0.6), Math.max(3.5, 0.27 * z), BLUE, c.surface); polyline(svg, R0.P.map(function (p) { return [X(p[0]), Y(p[1])]; }), { stroke: c.muted, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }); polyline(svg, R.P.map(function (p) { return [X(p[0]), Y(p[1])]; }), { stroke: RED, 'stroke-width': 3 }); dot(svg, X(0), Y(0), 5.5, c.ink, c.surface); var e = R.P[R.P.length - 1]; dot(svg, X(e[0]), Math.max(12, Math.min(272, Y(e[1]))), 5.5, RED, c.surface); var yw = 0; R.P.forEach(function (p) { if (p[0] <= 9.15) yw = p[1]; }); var hit = yw > W0 - 0.35 && yw < W0 + 1.2 + 0.35, goal = Math.abs(R.y) < 3.55; txt(svg, X(9.15), Y(W0 + 1.2) - 12, 'wall', { size: fs(10), fill: BLUE, weight: 600 });
      out.innerHTML = 'After <strong>' + num(R.t, 1) + ' s</strong> the ball has curved by <strong>' + num(Math.abs(R.y - R0.y), 1) + ' m</strong>. ' + (hit ? 'It strikes the <strong>wall</strong>, unless it is lifted over it.' : (yw < W0 ? 'It passes the wall on the outside' : 'It passes the wall on the inside') + (goal ? ' and lands in the <strong>goal</strong>.' : ', but misses the goal.')) + (sp === 0 ? ' Without spin it flies straight on.' : '') + NOTE + 'Seen from above, 27 m/s at the start. Dashed: the same shot without spin. Force coefficients simplified from wind-tunnel data for balls.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-fl6'] = function (figEl) { quiz(figEl, [
    ['What does a wing do to the air?', 'It turns it downwards', 'It heats it', 'It stops it', 'It makes it lighter', 'In return the air pushes the wing up.'],
    ['Do parcels separated at the front meet again behind the wing?', 'No, the upper one arrives earlier', 'Yes, always', 'Only in rain', 'No, the lower one arrives earlier', 'No law demands that they meet.'],
    ['Why is the pressure above a wing lower?', 'The flow is curved there', 'The air is warmer there', 'The wing is shiny', 'Because of the engine', 'To bend a flow there must be less pressure on the inside.'],
    ['What fixes the strength of the whirl around a wing?', 'The sharp trailing edge', 'The paint', 'The pilot’s weight', 'The leading edge', 'The air must leave it smoothly.'],
    ['What is a stall?', 'The flow separates from the wing', 'The engine stops', 'The aircraft stands on the runway', 'The wing breaks', 'It happens when the angle is too steep.'],
    ['What does one do in a stall?', 'Push the nose down', 'Pull the nose up', 'Switch off the engine', 'Extend the wheels', 'So the angle becomes smaller and the flow takes hold again.'],
    ['Where does induced drag come from?', 'From the whirls at the wing tips', 'From rain', 'From the wheels', 'From the rudder', 'It is the price of lift.'],
    ['Why do sailplanes have long, narrow wings?', 'The whirls at the tips are then weaker', 'They look elegant', 'They are easier to park', 'They weigh nothing', 'That improves the glide.'],
    ['Why does a spinning ball curve?', 'Its wake is turned to one side', 'It is heavier on one side', 'The Earth rotates', 'It is warm', 'That is the Magnus effect.'],
    ['How does a bumblebee stay up?', 'With an eddy at the leading edge of its flapping wings', 'Contrary to the laws of physics', 'It is lighter than air', 'With static electricity', 'Before the eddy comes loose the stroke is over.']
  ]); };
})();
