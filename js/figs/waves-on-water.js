/* ==========================================================================
   RNLearn — Flow: The Physics of Fluids | Waves on Water, Part 8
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
  var SER_PART = 8;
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
  var ERAS = [{ name: 'Understanding waves', color: '#2563eb' }, { name: 'Ships and seas', color: '#0d9488' }, { name: 'Measured anew', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1802', icon: '⭕', era: 0, sec: 1, title: 'Circles', text: 'Franz Josef von Gerstner describes a wave in which every particle runs in a circle.' },
    { year: '1844', icon: '🐎', era: 0, sec: 5, title: 'Report on Waves', text: 'John Scott Russell sums up years of observations, among them the lonely wave he followed on horseback.' },
    { year: '1845', icon: '📐', era: 0, sec: 4, title: 'Tides and waves', text: 'George Airy publishes the simple theory that is still in use.' },
    { year: '1887', icon: '🦆', era: 1, sec: 7, title: 'The angle of the wake', text: 'Lord Kelvin explains the wedge behind a boat.' },
    { year: '1963', icon: '🌏', era: 1, sec: 4, title: 'Across the Pacific', text: 'Walter Munk and colleagues follow swell from the far south to Alaska.' },
    { year: '1995', icon: '🌊', era: 2, sec: 6, title: 'The New Year’s wave', text: 'A laser on the Draupner platform measures a freak wave of 26 metres.' },
    { year: '2013', icon: '🛰️', era: 2, sec: 7, title: 'Narrow wakes', text: 'Satellite pictures show that fast boats draw a slimmer wedge.' }
  ];
  FIG['fig-fl8-timeline'] = function (figEl) {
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
  /* Figure: orbits */
  FIG['fig-fl8-orbit'] = function (figEl) { mk(figEl, function (q) {
    var L = 60, d = 60, t = 10, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fl8-L', 'Wavelength', 20, 200, 5, L, ' m', function (v) { L = v; draw(); }); sld(ctr, 'fl8-d', 'Depth of the water', 5, 60, 1, d, ' m', function (v) { d = v; draw(); }); sld(ctr, 'fl8-t', 'Time', 0, 100, 1, t, ' %', function (v) { t = v; draw(); }); var out = readout(q);
    function draw() {
      var k = 2 * Math.PI / L, om = Math.sqrt(9.81 * k * Math.tanh(k * d)), A = Math.min(3.2, 0.12 * d, 0.05 * L), c = C(), S = newSVG(w, q, 320, 'Paths of water particles under a wave'), svg = S.svg, fs = S.fs, W = S.W, z = 3.9, ph = 2 * Math.PI * t / 100 * 2, y0 = 44, X0 = 40, XR = W - 8, V = (XR - X0) / z, i, P = [], ex = 1.6; function eta(x) { return A * Math.cos(k * x - ph); } for (i = 0; i <= 200; i++) { var x = V * i / 200; P.push([X0 + x * z, y0 - eta(x) * z]); } var B = y0 + d * z; shape(svg, P.concat([[XR, B], [X0, B]]), { fill: BLUE, 'fill-opacity': 0.2 }); polyline(svg, P, { stroke: BLUE, 'stroke-width': 2.6 }); box(svg, X0, B, XR - X0, 6, AMBER, 0.6); arrow(svg, W / 2 - 34, 14, W / 2 + 34, 14, c.ink2, 2.2); [0, 10, 20, 30, 40, 50, 60].forEach(function (m) { if (m <= d) txt(svg, X0 - 5, y0 + m * z + 4, m + ' m', { anchor: 'end', size: fs(9.5), fill: c.muted }); }); var nx = Math.max(4, Math.floor(V / 22)), rows = [0, 6, 13, 21, 30, 40, 50].filter(function (r) { return r < d - 1.5; }); rows.push(d - 0.6); rows.forEach(function (r, ri) { var sh = Math.sinh(k * d), a = A * Math.cosh(k * (d - r)) / sh, b = A * Math.sinh(k * (d - r)) / sh; if (k * d > 300) { a = b = A * Math.exp(-k * r); } for (var j = 0; j < nx; j++) { var x0 = V * (j + 0.5) / nx, th = k * x0 - ph, cx = X0 + x0 * z, cy = y0 + r * z; el('ellipse', { cx: cx, cy: cy, rx: Math.max(0.3, a * z), ry: Math.max(0.2, b * z), fill: 'none', stroke: c.muted, 'stroke-width': 1 }, svg); dot(svg, cx - a * z * Math.sin(th), cy - b * z * Math.cos(th), 3.4, ri === 0 ? RED : c.ink2); } });
      var ks = k * d, v = om / k; out.innerHTML = 'Wave of <strong>' + L + ' m</strong> over <strong>' + d + ' m</strong> of water: ' + num(v, 1) + ' m/s, one crest every ' + num(2 * Math.PI / om, 1) + ' s. ' + (ks > Math.PI ? 'The water is <strong>deep</strong> for it. The circles die away before they reach the ground.' : ks < 0.35 ? 'For this wave the water is <strong>shallow</strong>. It slides to and fro down to the ground, almost equally everywhere.' : 'The wave <strong>feels the ground</strong>. The circles become ellipses.') + '' + NOTE + 'Under a crest the water moves with the wave, under a trough against it. Simple theory for low waves. The height of the waves is about ' + p2(2 * A) + ' m.</span>';
    }
    live(draw);
  }); };

  /* Figure: dispersion */
  FIG['fig-fl8-speeds'] = function (figEl) { mk(figEl, function (q) {
    var x = 1, D = 3.6, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fl8-x', 'Wavelength: 10 to the … metres', -3, 6, 0.05, x, '', function (v) { x = v; draw(); }); sld(ctr, 'fl8-D', 'Depth: 10 to the … metres', -2, 4, 0.1, D, '', function (v) { D = v; draw(); }); var out = readout(q);
    function vel(l, d) { var k = 2 * Math.PI / l; return Math.sqrt((9.81 / k + 7.3e-5 * k) * Math.tanh(k * d)); }
    function draw() {
      var c = C(), S = newSVG(w, q, 310, 'Wave speed against wavelength'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 66, R: W - 16, T: 14, B: 266, x0: -3, x1: 6, y0: -1, y1: 2.7, xl: 'wavelength', yl: '' }, W, 700, 58), ax = axes(svg, c, fs, ext(o, { xt: [[-3, '1 mm'], [0, '1 m'], [3, '1 km'], [6, '1,000 km']], yt: [[-1, '10 cm/s'], [0, '1 m/s'], [1, '10 m/s'], [2, '100 m/s']] })), d = Math.pow(10, D), l = Math.pow(10, x), v = vel(l, d); [[-1.76, 'ripples', PURPLE], [2, 'swell', TEAL], [5.3, 'tsunami', RED]].forEach(function (u) { txt(svg, ax.X(u[0]), o.T + (u[0] > 5 ? 44 : 12), u[1], { size: fs(10), fill: u[2], weight: 600 }); }); fplot(svg, ax, o, function (u) { return Math.log10(vel(Math.pow(10, u), 1e5)); }, { stroke: c.muted, 'stroke-width': 1.3, 'stroke-dasharray': '5 4' }); fplot(svg, ax, o, function (u) { return Math.log10(vel(Math.pow(10, u), d)); }, { stroke: BLUE, 'stroke-width': 3 }); vline(svg, ax, o, Math.max(-3, Math.min(6, D)), AMBER); txt(svg, ax.X(Math.max(-3, D)) + (D > 2 ? -5 : 5), o.B - 8, 'as long as deep', { anchor: D > 2 ? 'end' : 'start', size: fs(9.5), fill: AMBER }); dot(svg, ax.X(x), ax.Y(Math.log10(v)), 6.5, RED, c.surface);
      out.innerHTML = 'A wave of <strong>' + len(l) + '</strong> over ' + len(d) + ' of water runs at <strong>' + speed(v) + '</strong>' + (v > 3 ? ' (' + Math.round(3.6 * v) + ' km/h)' : '') + '. ' + (l < 0.017 * 0.8 ? 'Here the <strong>skin</strong> rules: the shorter, the faster.' : l < 0.022 && d > 0.02 ? 'This is about the <strong>slowest</strong> wave of all.' : l > 15 * d ? 'It is so long that only the <strong>depth</strong> counts.' : l > 2.2 * d ? 'It feels the ground and is slowed down.' : 'Here <strong>weight</strong> rules, and the ground is far away: the longer, the faster.') + NOTE + 'Dashed: on endlessly deep water. Clean water, low waves.</span>';
    }
    live(draw);
  }); };

  /* Figure: group velocity */
  FIG['fig-fl8-group'] = function (figEl) { mk(figEl, function (q) {
    var k = 0, t = 30, Q = [{ n: 'Deep water', r: 0.5 }, { n: 'Shallow water', r: 1 }, { n: 'Fine ripples', r: 1.5 }], w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a.n; }), function (i) { k = i; draw(); }); sld(ctr, 'fl8-T', 'Time', 0, 100, 1, t, ' %', function (v) { t = v; draw(); }); var out = readout(q);
    function draw() {
      set(k); var c = C(), S = newSVG(w, q, 330, 'A group of waves at five moments'), svg = S.svg, fs = S.fs, W = S.W, a = Q[k], lam = 1, sg = 1.7, X1 = 22, x0 = 14, z = (W - 28) / X1, T = t / 100 * 10, cp = a.r > 1 ? 0.75 : a.r === 1 ? 1 : 1.25, cg = cp * a.r, i, j; function wave(x, s) { var u = x - 5 - cg * s; return Math.exp(-u * u / (2 * sg * sg)) * Math.cos(2 * Math.PI / lam * (x - 5 - cp * s)); } for (j = 0; j < 6; j++) { var s = j * 2, y = 100 + j * 42, P = []; for (i = 0; i <= 900; i++) P.push([x0 + X1 * i / 900 * z, y - 15 * wave(X1 * i / 900, s)]); polyline(svg, P, { stroke: c.faint, 'stroke-width': 1.1 }); } function py(s) { return 100 + s * 21; } line(svg, x0 + (5 - 0) * z, py(0), x0 + (5 + cp * 10) * z, py(10), RED, 1.4, '5 4'); line(svg, x0 + 5 * z, py(0), x0 + (5 + cg * 10) * z, py(10), GREEN, 1.4, '5 4'); var M = []; for (i = 0; i <= 900; i++) M.push([x0 + X1 * i / 900 * z, 40 - 26 * wave(X1 * i / 900, T)]); shape(svg, M.concat([[x0 + X1 * z, 74], [x0, 74]]), { fill: BLUE, 'fill-opacity': 0.25 }); polyline(svg, M, { stroke: BLUE, 'stroke-width': 2.6 }); var xc = 5 + cp * T; dot(svg, x0 + xc * z, 40 - 26 * wave(xc, T), 6, RED, c.surface); dot(svg, x0 + (5 + cg * T) * z, 74, 6, GREEN, c.surface);
      var h = wave(xc, T); out.innerHTML = (k === 0 ? 'The crest (red) runs <strong>twice as fast</strong> as the group (green). ' + (h < 0.15 ? 'It has run out of the group at the front and is <strong>gone</strong>.' : 'It is moving towards the front.') : k === 1 ? 'All long waves run equally fast. Crest and group stay <strong>together</strong>, and the group keeps its shape.' : 'With ripples driven by the skin the <strong>group is faster</strong>. The crest falls back and dies at the rear.') + NOTE + 'Below: the same group at six moments, one below the other. The slow spreading of the group is left out.</span>';
    }
    live(draw);
  }); };

  /* Figure: Kelvin wake */
  FIG['fig-fl8-wake'] = function (figEl) { mk(figEl, function (q) {
    var U = 6, L = 8, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fl8-U', 'Speed of the boat', 2, 20, 0.5, U, ' m/s', function (v) { U = v; draw(); }); sld(ctr, 'fl8-l', 'Length of the boat', 2, 60, 1, L, ' m', function (v) { L = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 290, 'Wave pattern behind a boat, seen from above'), svg = S.svg, W = S.W, H = 290, l0 = 2 * Math.PI * U * U / 9.81, scale = Math.max(Math.min(9 * l0, 40 * L), 5 * L), nx = W < 560 ? 150 : 230, ny = Math.round(nx * H / W / 2), Z = new Float32Array(nx * ny), NT = 1200, i, j, n, px = scale / (nx * 0.92), Fr = U / Math.sqrt(9.81 * L), b = L / 4.44, mx = 0, k0 = 9.81 / (U * U), A = [], ce = [], TM = 1.36; for (n = 0; n < NT; n++) { var th = -TM + 2 * TM * (n + 0.5) / NT, co = Math.cos(th), k = k0 / (co * co), am = Math.exp(-k * k * b * b / 2) * Math.pow(1 / co, 4) * Math.exp(-Math.pow(k * px * 0.62, 4)) * Math.pow(Math.cos(th / TM * Math.PI / 2), 0.5); if (am > 1e-7) A.push([k * co, k * Math.sin(th), am]); }
      // sum of plane waves that keep pace with the boat, computed line by line with rotating phases
      var CO = new Float32Array(nx), SI = new Float32Array(nx); A.forEach(function (a) { for (i = 0; i < nx; i++) { var X = (nx * 0.92 - i) * px; CO[i] = a[2] * Math.sin(a[0] * X); SI[i] = a[2] * Math.cos(a[0] * X); } for (j = 0; j < ny; j++) { var Y = (j + 0.5) * px, cy = Math.cos(a[1] * Y), sy = Math.sin(a[1] * Y), r = j * nx; for (i = 0; i < nx * 0.92; i++) Z[r + i] += CO[i] * cy + SI[i] * sy; } }); var V = []; for (i = 0; i < Z.length; i += 7) V.push(Math.abs(Z[i])); V.sort(function (a, b) { return a - b; }); mx = V[Math.floor(V.length * 0.97)] || 1; var s = rgbOf(c.surface), bl = [29, 78, 216], lt = [186, 214, 254], dk = (s[0] + s[1] + s[2]) < 380; raster(svg, 0, 0, W, H, nx, 2 * ny, function (i, j) { var jj = j < ny ? ny - 1 - j : j - ny, X = nx * 0.92 - i, v = Math.max(-1, Math.min(1, Z[jj * nx + i] / mx)); if (X < 0) v = 0; var t = 0.5 + 0.5 * v; return [0, 1, 2].map(function (m) { return Math.round(dk ? 14 + (bl[m] * 1.0 - 14) * t : bl[m] + (lt[m] - bl[m]) * t); }); });
      var bx = W * 0.92, by = H / 2, pp = W / nx / px, hl = Math.max(9, L * pp), ta = Math.tan(Math.asin(1 / 3)); var gy = clipG(svg, 0, 0, W, H); line(gy, bx, by, 0, by - bx * ta, '#fbbf24', 1.8, '7 5'); line(gy, bx, by, 0, by + bx * ta, '#fbbf24', 1.8, '7 5'); shape(svg, [[bx + hl * 0.3, by], [bx, by - Math.max(3, hl * 0.13)], [bx - hl * 0.7, by - Math.max(3, hl * 0.11)], [bx - hl * 0.7, by + Math.max(3, hl * 0.11)], [bx, by + Math.max(3, hl * 0.13)]], { fill: '#fff', stroke: '#111', 'stroke-width': 1 });
      out.innerHTML = 'A boat of <strong>' + L + ' m</strong> at <strong>' + num(U, 1) + ' m/s</strong> (' + Math.round(3.6 * U) + ' km/h). Its cross waves are ' + p2(l0) + ' m long. ' + (Fr < 0.22 ? 'It is so slow for its length that it hardly makes any waves. They are shown strongly magnified.' : Fr < 0.35 ? 'It is slow for its length: many short waves, and the pattern fills the whole wedge.' : Fr < 0.6 ? 'Its bow wave is about as long as the boat itself. To go faster, it would have to <strong>climb its own wave</strong>.' : 'It is fast for its length and planes over the water. The strongest waves lie well <strong>inside</strong> the wedge.') + NOTE + 'Yellow: Kelvin’s limit of 19.5 degrees. Calculated for a simple pressure patch in place of a hull. The picture shows a stretch of ' + len(scale) + '.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-fl8'] = function (figEl) { quiz(figEl, [
    ['What travels across the sea in a wave?', 'Shape and energy', 'The water itself', 'Salt', 'Nothing at all', 'The water goes in circles and stays where it is.'],
    ['How deep does the motion of a wave reach?', 'About half a wavelength', 'Always to the bottom', 'Only a millimetre', 'Ten wavelengths', 'Below that hardly four per cent is left.'],
    ['Which waves are fastest on deep water?', 'The longest', 'The shortest', 'The highest', 'All equally fast', 'So the sea sorts its swell.'],
    ['What drives the very smallest ripples back?', 'Surface tension', 'The Moon', 'The wind', 'Friction', 'Below about 1.7 cm the skin rules.'],
    ['How fast is a group on deep water compared with its crests?', 'Half as fast', 'Twice as fast', 'Just as fast', 'It stands still', 'Crests arise at the rear and die at the front.'],
    ['On what does the speed of a tsunami depend?', 'On the depth of the sea', 'On its height', 'On the wind', 'On the salt content', 'It is far longer than the sea is deep.'],
    ['Why does a tsunami become higher near the coast?', 'It slows down and is piled up', 'The wind helps', 'It rains', 'The coast attracts it', 'The rear catches up with the front.'],
    ['What angle does the wake of a boat have at its edge on deep water?', 'About 19.5 degrees on each side', 'Always 90 degrees', '45 degrees', 'It depends on the colour', 'For a duck as for a tanker.'],
    ['Why do waves arrive almost parallel to the beach?', 'In deeper water they are faster and swing round', 'The wind always blows from the sea', 'The Earth rotates', 'By chance', 'The part in shallow water is slowed down.'],
    ['When does a wave break?', 'When the crest overtakes its foot', 'At full Moon', 'When it is cold', 'When it meets a ship', 'In shallow water the foot is slowed down first.']
  ]); };
})();
