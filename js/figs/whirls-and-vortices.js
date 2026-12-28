/* ==========================================================================
   RNLearn — Flow: The Physics of Fluids | Whirls and Vortices, Part 5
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
  var SER_PART = 5;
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
  var ERAS = [{ name: 'Laws of whirls', color: '#2563eb' }, { name: 'Streets and tones', color: '#0d9488' }, { name: 'Modern tests', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1858', icon: '🌀', era: 0, sec: 4, title: 'Three theorems', text: 'Hermann von Helmholtz shows that vortices last for ever in a fluid without friction.' },
    { year: '1867', icon: '💍', era: 0, sec: 5, title: 'Smoke rings as atoms', text: 'William Thomson sees smoke rings and imagines that atoms are made of them.' },
    { year: '1878', icon: '🎶', era: 1, sec: 7, title: 'The tone of the wind', text: 'Vincenc Strouhal finds what determines the pitch of singing wires.' },
    { year: '1911', icon: '🛤️', era: 1, sec: 6, title: 'The vortex street', text: 'Theodore von Kármán explains the staggered rows behind an obstacle.' },
    { year: '1940', icon: '🌉', era: 1, sec: 7, title: 'Galloping Gertie', text: 'The bridge over the Tacoma Narrows tears itself apart in a moderate storm.' },
    { year: '1962', icon: '🛁', era: 2, sec: 1, title: 'The most careful bathtub', text: 'Ascher Shapiro proves that the rotation of the Earth does show, after 24 hours of patience.' },
    { year: '2013', icon: '🪢', era: 2, sec: 5, title: 'Knots in water', text: 'Dustin Kleckner and William Irvine tie vortices into knots.' }
  ];
  FIG['fig-fl5-timeline'] = function (figEl) {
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
  /* Figure: inside a vortex */
  FIG['fig-fl5-whirl'] = function (figEl) { mk(figEl, function (q) {
    var v = 0.6, a = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fl5-v', 'Greatest speed', 0.1, 1.2, 0.05, v, ' m/s', function (x) { v = x; draw(); }); sld(ctr, 'fl5-a', 'Radius of the core', 0.4, 4, 0.1, a, ' cm', function (x) { a = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 340, 'Speed and surface height across a vortex'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 58, R: W - 16, T: 14, B: 134, x0: -10, x1: 10, y0: 0, y1: 1.25, xl: '', yl: 'speed (m/s)' }, W, 660), xt = [[-10, '10'], [-5, '5'], [0, '0'], [5, '5'], [10, '10']], ax = axes(svg, c, fs, ext(o, { xt: xt, yt: [[0, '0'], [0.5, '0.5'], [1, '1']] })), o2 = ext(o, { T: 168, B: 296, y0: -16, y1: 2, xl: 'distance from the middle (cm)', yl: 'height (cm)' }), a2 = axes(svg, c, fs, ext(o2, { xt: xt, yt: [[-15, '−15'], [-10, '−10'], [-5, '−5'], [0, '0']] })); [[o, ax], [o2, a2]].forEach(function (u) { box(svg, ax.X(-a), u[0].T, ax.X(a) - ax.X(-a), u[0].B - u[0].T, AMBER, 0.1); }); fplot(svg, ax, o, function (x) { x = Math.abs(x); return x < a ? v * x / a : v * a / x; }, { stroke: RED, 'stroke-width': 2.8 }); function h(x) { x = Math.abs(x); var k = 100 * v * v / (2 * 9.81); return x < a ? -k * (2 - x * x / (a * a)) : -k * a * a / (x * x); } var P = [], x; for (x = -10; x <= 10.001; x += 0.05) P.push([a2.X(x), a2.Y(h(x))]); shape(svg, P.concat([[a2.X(10), o2.B], [a2.X(-10), o2.B]]), { fill: BLUE, 'fill-opacity': 0.28 }); polyline(svg, P, { stroke: BLUE, 'stroke-width': 2.6 }); txt(svg, ax.X(0), o.T + 10, 'core', { size: fs(9.5), fill: AMBER, weight: 600 });
      var d = 100 * v * v / 9.81; out.innerHTML = 'At the edge of the core, <strong>' + num(a, 1) + ' cm</strong> from the middle, the water runs at <strong>' + num(v, 2) + ' m/s</strong>. At 10 cm it is still ' + p2(100 * v * a / 10) + ' cm/s. The surface dips by <strong>' + p2(d) + ' cm</strong>, half of it inside the core. One turn of the core takes ' + p2(2 * Math.PI * a / 100 / v) + ' s.' + NOTE + 'Simple model: the core turns like a disc, outside the speed falls as 1/distance. The depth depends only on the greatest speed.</span>';
    }
    live(draw);
  }); };

  /* Figure: point vortices */
  FIG['fig-fl5-dance'] = function (figEl) { mk(figEl, function (q) {
    var Q = [{ n: 'Same sense', z: [[-0.5, 0, 1], [0.5, 0, 1]], T: 20 }, { n: 'Opposite', z: [[-1.6, 0.4, 1], [-1.6, -0.4, -1]], T: 6 }, { n: 'Unequal', z: [[-0.6, 0, 2], [0.6, 0, -0.8]], T: 20 }, { n: 'Leapfrog', z: [[-2.6, 0.6, 1], [-2.6, -0.6, -1], [-2.1, 0.6, 1], [-2.1, -0.6, -1]], T: 6 }, { n: 'Four', z: [[-0.9, 0.5, 1], [0.35, 0.15, 1], [0.9, -0.2, 1], [-0.1, -0.85, 1]], T: 26 }], k = 3, t = 0.55, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a.n; }), function (i) { k = i; draw(); }), memo = {}; sld(ctr, 'fl5-t', 'Time', 0, 100, 1, 55, ' %', function (v) { t = v / 100; draw(); }); var out = readout(q);
    function f(y, G) { var o = [], i, j; for (i = 0; i < G.length; i++) { var u = 0, v = 0; for (j = 0; j < G.length; j++) if (j !== i) { var dx = y[2 * i] - y[2 * j], dy = y[2 * i + 1] - y[2 * j + 1], r = dx * dx + dy * dy; u -= G[j] * dy / r; v += G[j] * dx / r; } o.push(u / 2, v / 2); } return o; }
    function run(i) { if (memo[i]) return memo[i]; var a = Q[i], G = a.z.map(function (z) { return z[2]; }), y = [].concat.apply([], a.z.map(function (z) { return [z[0], z[1]]; })), P = [y], n, s; for (n = 0; n < 500; n++) { for (s = 0; s < 4; s++) y = rk4(function (u) { return f(u, G); }, y, 0, a.T / 2000); P.push(y); } return memo[i] = { P: P, G: G }; }
    function draw() {
      set(k); var c = C(), R = run(k), n = Math.round(t * 500), S = newSVG(w, q, 300, 'Paths of vortices that carry one another'), svg = S.svg, W = S.W, H = 300, x0 = 1e9, x1 = -1e9, i, j; R.P.forEach(function (y) { for (var i = 0; i < y.length; i += 2) { x0 = Math.min(x0, y[i]); x1 = Math.max(x1, y[i]); } }); var z = Math.min(100, (W - 60) / (x1 - x0 + 0.6)), ox = W / 2 - z * (x0 + x1) / 2, oy = H / 2, COL = [RED, BLUE, AMBER, GREEN]; function X(v) { return ox + v * z; } function Y(v) { return oy - v * z; } var y = R.P[n], gx, gy, st = 30; for (gx = st / 2; gx < W; gx += st) for (gy = st / 2; gy < H; gy += st) { var u = 0, v = 0, near = false; for (i = 0; i < R.G.length; i++) { var dx = (gx - X(y[2 * i])) / z, dy = -(gy - Y(y[2 * i + 1])) / z, r = dx * dx + dy * dy; if (r * z * z < 220) near = true; u -= R.G[i] * dy / r / 2; v += R.G[i] * dx / r / 2; } if (near) continue; var sp = Math.hypot(u, v), L = Math.min(18, 5 + 14 * sp); if (sp > 0.02) arrow(svg, gx - u / sp * L / 2, gy + v / sp * L / 2, gx + u / sp * L / 2, gy - v / sp * L / 2, c.faint, 1, 4); } for (i = 0; i < R.G.length; i++) { polyline(svg, R.P.slice(0, n + 1).map(function (p) { return [X(p[2 * i]), Y(p[2 * i + 1])]; }), { stroke: COL[i], 'stroke-width': 2, 'stroke-opacity': 0.75 }); } for (i = 0; i < R.G.length; i++) { var px = X(y[2 * i]), py = Y(y[2 * i + 1]), rr = 9 + 2 * Math.abs(R.G[i]); dot(svg, px, py, rr, COL[i], c.surface); txt(svg, px, py + 5, R.G[i] > 0 ? '↺' : '↻', { size: 14, fill: '#fff', weight: 700 }); }
      out.innerHTML = ['Two whirls of the same sense <strong>circle</strong> around the point halfway between them.', 'Two opposite whirls push each other forwards and <strong>march in a straight line</strong>.', 'Opposite but unequal: the pair runs in a <strong>circle</strong>, and the weaker one takes the wide path.', 'A cut through two rings, one behind the other. The rear pair becomes narrower, speeds up and <strong>slips through</strong> the front one.', 'Four whirls of the same sense. Their dance is as a rule <strong>chaotic</strong> and never repeats itself.'][k] + NOTE + '↺ and ↻ show the turning sense. Without friction, in two dimensions. Arrows: the current in the water at this moment.</span>';
    }
    live(draw);
  }); };

  /* Figure: a wind tunnel (lattice Boltzmann method) */
  FIG['fig-fl5-street'] = function (figEl) { mk(figEl, function (q) {
    var nx = 220, ny = 80, N = nx * ny, D = 12, U = 0.1, Re = 100, cx = 44, cy = 39.5, f, g, ux, uy, sol = new Uint8Array(N), om, steps = 0, goal = 0, busy = false, cv = document.createElement('canvas'); cv.width = nx; cv.height = ny; cv.style.cssText = 'width:100%;display:block;border-radius:6px;border:1px solid var(--border);box-sizing:border-box;'; cv.style.setProperty('width', '100%', 'important'); cv.style.setProperty('height', 'auto', 'important'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Calculated flow behind a round post, coloured by the sense of turning'); q.appendChild(cv);
    var ctr = div('fig-controls', q), row = div('', ctr); row.style.cssText = ROW_CSS; var b1 = btn('Run', row), b2 = btn('Start again', row); sld(ctr, 'fl5-R', 'Reynolds number', 20, 150, 5, Re, '', function (v) { Re = v; relax(); go(3000); }); var out = readout(q), trace = [], per = 0;
    function relax() { om = 1 / (3 * U * D / Re + 0.5); }
    function init() { f = []; g = []; ux = new Float32Array(N); uy = new Float32Array(N); var k, i, x, y, EX = [0, 1, 0, -1, 0, 1, -1, -1, 1], EY = [0, 0, 1, 0, -1, 1, 1, -1, -1], WT = [4 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 36, 1 / 36, 1 / 36, 1 / 36]; for (k = 0; k < 9; k++) { f.push(new Float32Array(N)); g.push(new Float32Array(N)); } for (y = 0; y < ny; y++) for (x = 0; x < nx; x++) { i = y * nx + x; sol[i] = (x - cx) * (x - cx) + (y - cy) * (y - cy) <= D * D / 4 ? 1 : 0; var v = 0.4 * U * Math.exp(-((x - cx - D) * (x - cx - D) + (y - cy) * (y - cy)) / (D * D)); ux[i] = sol[i] ? 0 : U; uy[i] = sol[i] ? 0 : v; for (k = 0; k < 9; k++) { var e = EX[k] * U + EY[k] * v; f[k][i] = g[k][i] = WT[k] * (1 + 3 * e + 4.5 * e * e - 1.5 * (U * U + v * v)); } } steps = 0; trace = []; per = 0; relax(); }
    // one step: particles stream to neighbouring cells, bounce back from the post and relax towards balance
    function step() {
      var f0 = f[0], f1 = f[1], f2 = f[2], f3 = f[3], f4 = f[4], f5 = f[5], f6 = f[6], f7 = f[7], f8 = f[8], g0 = g[0], g1 = g[1], g2 = g[2], g3 = g[3], g4 = g[4], g5 = g[5], g6 = g[6], g7 = g[7], g8 = g[8], x, y, i, o4 = om * 4 / 9, o9 = om / 9, o36 = om / 36, q1 = 1 - om, eU = 1 - 1.5 * U * U;
      for (y = 0; y < ny; y++) { var r = y * nx, s = (y ? y - 1 : ny - 1) * nx, n = (y < ny - 1 ? y + 1 : 0) * nx; for (x = 1; x < nx - 1; x++) { i = r + x; if (sol[i]) continue; var j, a0 = f0[i], a1 = sol[j = i - 1] ? f3[i] : f1[j], a2 = sol[j = s + x] ? f4[i] : f2[j], a3 = sol[j = i + 1] ? f1[i] : f3[j], a4 = sol[j = n + x] ? f2[i] : f4[j], a5 = sol[j = s + x - 1] ? f7[i] : f5[j], a6 = sol[j = s + x + 1] ? f8[i] : f6[j], a7 = sol[j = n + x + 1] ? f5[i] : f7[j], a8 = sol[j = n + x - 1] ? f6[i] : f8[j], h = a0 + a1 + a2 + a3 + a4 + a5 + a6 + a7 + a8, u = (a1 + a5 + a8 - a3 - a6 - a7) / h, v = (a2 + a5 + a6 - a4 - a7 - a8) / h, k = 1 - 1.5 * (u * u + v * v), p = u + v, m = u - v; ux[i] = u; uy[i] = v; g0[i] = q1 * a0 + o4 * h * k; g1[i] = q1 * a1 + o9 * h * (k + 3 * u + 4.5 * u * u); g3[i] = q1 * a3 + o9 * h * (k - 3 * u + 4.5 * u * u); g2[i] = q1 * a2 + o9 * h * (k + 3 * v + 4.5 * v * v); g4[i] = q1 * a4 + o9 * h * (k - 3 * v + 4.5 * v * v); g5[i] = q1 * a5 + o36 * h * (k + 3 * p + 4.5 * p * p); g7[i] = q1 * a7 + o36 * h * (k - 3 * p + 4.5 * p * p); g8[i] = q1 * a8 + o36 * h * (k + 3 * m + 4.5 * m * m); g6[i] = q1 * a6 + o36 * h * (k - 3 * m + 4.5 * m * m); }
        i = r; g0[i] = 4 / 9 * eU; g1[i] = (eU + 3 * U + 4.5 * U * U) / 9; g3[i] = (eU - 3 * U + 4.5 * U * U) / 9; g2[i] = g4[i] = eU / 9; g5[i] = g8[i] = (eU + 3 * U + 4.5 * U * U) / 36; g6[i] = g7[i] = (eU - 3 * U + 4.5 * U * U) / 36; j = r + nx - 1; for (var z = 0; z < 9; z++) g[z][j] = g[z][j - 1]; ux[j] = ux[j - 1]; uy[j] = uy[j - 1]; }
      var t = f; f = g; g = t; steps++; if (steps % 5 === 0) { var pv = uy[40 * nx + cx + 50]; if (trace.length && trace[trace.length - 1][1] < 0 && pv >= 0) { var last = trace.up; if (last) per = steps - last; trace.up = steps; } trace.push([steps, pv]); if (trace.length > 4) trace.shift(); }
    }
    function paint() {
      var c = C(), G = cv.getContext('2d'), im = G.createImageData(nx, ny), s = rgbOf(c.surface), rd = [220, 38, 38], bl = [37, 99, 235], ob = rgbOf(c.ink2), x, y, k = 0, i; for (y = ny - 1; y >= 0; y--) for (x = 0; x < nx; x++) { i = y * nx + x; var a = s, b = s, t = 0; if (sol[i]) a = ob; else if (x > 0 && x < nx - 1) { var yu = (y < ny - 1 ? y + 1 : 0) * nx + x, yd = (y ? y - 1 : ny - 1) * nx + x, wz = (uy[i + 1] - uy[i - 1] - ux[yu] + ux[yd]) * D / (2 * U); t = Math.min(1, Math.abs(wz) / 2.6); b = wz > 0 ? rd : bl; } im.data[k++] = a[0] + (b[0] - a[0]) * t; im.data[k++] = a[1] + (b[1] - a[1]) * t; im.data[k++] = a[2] + (b[2] - a[2]) * t; im.data[k++] = 255; } G.putImageData(im, 0, 0);
      b1.textContent = goal > steps ? 'Pause' : 'Run'; b1.classList.toggle('active', goal > steps); var wv = Math.abs(uy[40 * nx + cx + 50]) / U, St = per ? D / (per * U) : 0; out.innerHTML = 'Reynolds number <strong>' + Re + '</strong>, time ' + num(steps * U / D, 0) + ' (in post widths of flow). ' + (Re < 50 ? 'Behind the post sit two quiet eddies. The wake is <strong>calm</strong>, or it calms down.' : 'The eddies come loose <strong>alternately</strong>, left and right.' + (steps > 2500 && St > 0.08 && St < 0.35 ? ' Their beat gives a Strouhal number of ' + num(St, 2) + '.' : '')) + NOTE + 'Calculated in this page by the lattice Boltzmann method. The narrow channel shifts the threshold and the beat a little. A small push at the start speeds things up.</span>';
    }
    function tick() { if (!q.isConnected || steps >= goal) { busy = false; paint(); return; } var t0 = performance.now(), n = 0; while (n < 14 && steps < goal && performance.now() - t0 < 11) { step(); n++; } paint(); requestAnimationFrame(tick); }
    function go(n) { goal = steps + n; if (!busy) { busy = true; requestAnimationFrame(tick); } }
    b1.addEventListener('click', function () { if (goal > steps) goal = steps; else go(6000); }); b2.addEventListener('click', function () { init(); go(6000); }); init(); paint(); onTheme(paint);
    if (window.IntersectionObserver) { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); go(5000); } }, { threshold: 0.3 }); io.observe(cv); } else go(3000);
  }); };

  /* Figure: Strouhal tones */
  FIG['fig-fl5-tone'] = function (figEl) { mk(figEl, function (q) {
    var Q = [['Guitar string', 0.001], ['Telephone wire', 0.003], ['Power line', 0.03], ['Lamp post', 0.15], ['Steel chimney', 3]], k = 1, v = 8, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a[0]; }), function (i) { k = i; draw(); }); sld(ctr, 'fl5-V', 'Wind', 1, 35, 0.5, v, ' m/s', function (x) { v = x; draw(); }); var out = readout(q), NM = ['C', 'C sharp', 'D', 'D sharp', 'E', 'F', 'F sharp', 'G', 'G sharp', 'A', 'A sharp', 'B'];
    function draw() {
      set(k); var d = Q[k][1], fr = 0.2 * v / d, R = v * d / 1.5e-5, c = C(), S = newSVG(w, q, 254, 'Vortex street behind a wire and its frequency'), svg = S.svg, fs = S.fs, W = S.W, x0 = Math.max(20, W / 2 - 330), x1 = W - x0, y = 62, i; dot(svg, x0 + 60, y, 14, c.ink2); arrow(svg, x0, y, x0 + 36, y, BLUE, 2.4); var n = Math.floor((x1 - x0 - 110) / 34); for (i = 0; i < n; i++) { var s = i % 2 ? 1 : -1, ex = x0 + 104 + i * 34, P = [], t; for (t = 0; t < 12; t += 0.3) P.push([ex + 14 * (1 - t / 13) * Math.cos(t), y + s * 15 - s * 14 * (1 - t / 13) * Math.sin(t)]); polyline(svg, P, { stroke: s > 0 ? RED : BLUE, 'stroke-width': 1.8, 'stroke-opacity': 1 - 0.6 * i / n }); }
      var o = { L: x0 + 10, R: x1 - 10 }, yb = 190; function X(u) { return o.L + (u + 1.5) / 5.7 * (o.R - o.L); } box(svg, X(1.3), yb - 16, X(4.2) - X(1.3), 32, GREEN, 0.14); txt(svg, X(2.75), yb - 24, 'audible', { size: fs(10), fill: GREEN, weight: 600 }); line(svg, o.L, yb, o.R, yb, c.muted, 1.5); [-1, 0, 1, 2, 3, 4].forEach(function (u) { line(svg, X(u), yb - 5, X(u), yb + 5, c.muted); txt(svg, X(u), yb + 30, ['0.1', '1', '10', '100', '1,000', '10,000'][u + 1], { size: fs(9.5), fill: c.muted }); }); txt(svg, (o.L + o.R) / 2, yb + 50, 'eddies on one side per second (Hz)', { size: fs(10), fill: c.ink2 }); dot(svg, X(Math.log10(fr)), yb, 7, RED, c.surface); var m = Math.round(12 * Math.log2(fr / 440)) + 69;
      out.innerHTML = '<strong>' + Q[k][0] + '</strong> (' + len(d) + ' thick) in a wind of ' + v + ' m/s: <strong>' + (fr < 10 ? p2(fr) : p3(fr)) + ' Hz</strong>. ' + (fr > 16000 ? 'Too high for the ear.' : fr >= 20 ? 'The nearest note is <strong>' + NM[m % 12] + '</strong>, ' + (Math.abs(fr - 440) < 12 ? 'the concert pitch.' : 'number ' + (Math.floor(m / 12) - 1) + ' in the count of octaves.') : 'Too deep to hear, but the ' + Q[k][0].toLowerCase() + ' feels a push every <strong>' + p2(1 / (2 * fr)) + ' s</strong>. If it likes to sway at this beat, that is a danger.') + NOTE + 'Beat = 0.2 × wind / thickness. Reynolds number ' + (R < 1e5 ? Number(R.toPrecision(2)).toLocaleString('en-GB') : sci(R, 2)) + (R > 2e5 ? '; here the beat becomes less regular and the factor is no longer exactly 0.2' : '') + '.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-fl5'] = function (figEl) { quiz(figEl, [
    ['In an ordinary bathtub, what decides which way the water turns?', 'Chance and what is left from filling', 'The hemisphere', 'The Moon', 'The colour of the tub', 'The effect of the Earth is about a thousand times weaker.'],
    ['How does the speed change outside the core of a vortex?', 'It falls as one over the distance', 'It rises', 'It stays the same', 'It is zero', 'Like the skater who spreads out their arms.'],
    ['Where is the wind strongest in a tornado?', 'At the edge of the core', 'Exactly in the middle', 'Far outside', 'Everywhere the same', 'In the middle it is calm.'],
    ['What do two equal whirls of opposite sense do?', 'They march side by side in a straight line', 'They circle each other', 'They stand still', 'They vanish at once', 'Each is carried by the other.'],
    ['What does a vortex ring do?', 'It pushes itself forwards', 'It sinks', 'It stands still', 'It becomes a ball', 'It is a pair of vortices bent into a circle.'],
    ['What did William Thomson believe about atoms in 1867?', 'That they were vortices in the ether', 'That they did not exist', 'That they were small balls of glass', 'That they were charged', 'Wrong, but the theory of knots grew out of it.'],
    ['What is a vortex street?', 'Two staggered rows of eddies behind an obstacle', 'A road in Vienna', 'A line of tornadoes', 'A pipe with bends', 'Kármán explained its arrangement in 1911.'],
    ['How does the pitch of a singing wire change if the wind doubles?', 'It doubles too', 'It halves', 'It stays the same', 'It becomes four times as high', 'Beat = 0.2 × speed / thickness.'],
    ['What are the spiral ridges on chimneys for?', 'To stop eddies coming loose everywhere at once', 'For climbing', 'For cooling', 'For decoration', 'So the pushes do not add up.'],
    ['What destroyed the bridge at Tacoma?', 'A twisting motion that fed itself from the wind', 'An earthquake', 'A ship', 'Too many cars', 'The beat of the eddies did not match its twisting.']
  ]); };
})();
