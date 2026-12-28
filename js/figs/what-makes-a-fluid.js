/* ==========================================================================
   RNLearn — Flow: The Physics of Fluids | What Makes a Fluid, Part 1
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
  var SER_PART = 1;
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
  var ERAS = [{ name: 'Fluids at rest', color: '#2563eb' }, { name: 'The weight of air', color: '#0d9488' }, { name: 'Fluids in motion', color: '#7c3aed' }];
  var EVENTS = [
    { year: '~250 BC', icon: '🛁', era: 0, sec: 7, title: 'The law of floating', text: 'Archimedes writes On Floating Bodies, the first book on the physics of fluids.' },
    { year: '1586', icon: '🏺', era: 0, sec: 5, title: 'Only depth counts', text: 'Simon Stevin shows that the shape of a vessel does not change the pressure at its bottom.' },
    { year: '1644', icon: '🌡️', era: 1, sec: 6, title: 'A sea of air', text: 'Evangelista Torricelli describes a tube of mercury held up by the air: the first barometer.' },
    { year: '1648', icon: '⛰️', era: 1, sec: 6, title: 'Up the mountain', text: 'Florin Périer carries a barometer up the Puy de Dôme for Blaise Pascal. The mercury falls.' },
    { year: '1757', icon: '✒️', era: 2, sec: 8, title: 'Flow without friction', text: 'Leonhard Euler publishes the equations of a frictionless fluid.' },
    { year: '1822', icon: '🌉', era: 2, sec: 8, title: 'Friction joins in', text: 'Claude-Louis Navier, a bridge builder, adds internal friction to the equations.' },
    { year: '1845', icon: '📐', era: 2, sec: 8, title: 'The equations stand', text: 'George Stokes derives them anew and more clearly. They have been used ever since.' }
  ];
  FIG['fig-fl1-timeline'] = function (figEl) {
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
  /* Figure: solid or fluid */
  FIG['fig-fl1-slab'] = function (figEl) { mk(figEl, function (q) {
    var M = [{ n: 'Jelly', G: 150, c: GREEN }, { n: 'Honey', e: 10, c: AMBER }, { n: 'Pitch', e: 2.3e8, c: RED }, { n: 'Mantle rock', e: 1e21, c: PURPLE }], k = 0, t = 0, TAU = 50, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, M.map(function (m) { return m.n; }), function (i) { k = i; draw(); }); sld(ctr, 'fl1-t', 'Time: 10 to the … seconds', -3, 20, 0.1, t, '', function (v) { t = v; draw(); }); var out = readout(q);
    function lg(m, x) { return m.G ? Math.log10(TAU / m.G) : Math.log10(TAU / m.e) + x; }
    function draw() {
      set(k); var c = C(), pn = panes(q, 2, 260, [1, 1.25]), S = newSVG(w, q, pn.H, 'A slab pulled sideways, and its lean against time'), svg = S.svg, fs = S.fs, p = pn.P[0], m = M[k], L = lg(m, t), sh = Math.min(Math.pow(10, Math.min(3, L)), 30), hh = 84, bw = Math.min(120, p.w * 0.42), x0 = p.x + 26, y1 = p.y + 190, dx = Math.min(sh * hh, p.w - bw - 60), y0 = y1 - hh, i;
      shape(svg, [[x0, y1], [x0 + bw, y1], [x0 + bw + dx, y0], [x0 + dx, y0]], { fill: m.c, 'fill-opacity': 0.35, stroke: m.c }); for (i = 1; i < 5; i++) line(svg, x0 + bw * i / 5, y1, x0 + bw * i / 5 + dx, y0, m.c, 1); box(svg, x0 - 8, y1, bw + 16, 7, c.muted); box(svg, x0 + dx - 8, y0 - 7, bw + 16, 7, c.muted); arrow(svg, x0 + dx + bw / 2 - 22, y0 - 20, x0 + dx + bw / 2 + 26, y0 - 20, RED, 2.4); txt(svg, x0 + dx + bw / 2, y0 - 30, 'pull', { size: fs(10), fill: RED });
      var o = ext(pn.P[1], { x0: -3, x1: 20, y0: -6, y1: 3, xl: 'seconds', yl: 'lean' }), ax = axes(svg, c, fs, ext(o, { xt: [[0, '1'], [5, '10⁵'], [10, '10¹⁰'], [15, '10¹⁵'], [20, '10²⁰']], yt: [[-6, '10⁻⁶'], [-3, '0.001'], [0, '1'], [3, '1,000']] })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); M.forEach(function (n, j) { poly(g, [[-3, lg(n, -3)], [20, lg(n, 20)]], ax.X, ax.Y, { stroke: n.c, 'stroke-width': j === k ? 3 : 1.4, 'stroke-opacity': j === k ? 1 : 0.5 }); }); vline(svg, ax, o, t, c.muted); if (L > -6 && L < 3) dot(svg, ax.X(t), ax.Y(L), 6, m.c, c.surface);
      var s = Math.pow(10, L); out.innerHTML = 'After <strong>' + duration(Math.pow(10, t)).replace(' (longer than the age of the universe)', '') + '</strong> ' + (m.G ? 'the jelly leans over by a third of its height. It has done so from the start and will stay so: a <strong>solid</strong>.' : s < 0.01 ? m.n.toLowerCase() + ' has not moved visibly. If you know only this moment, you take it for a <strong>solid</strong>.' : s < 1 ? m.n.toLowerCase() + ' is leaning: by ' + p2(s) + ' times its height.' : m.n.toLowerCase() + ' has <strong>flowed</strong>: the plate has moved ' + (s < 1e4 ? p2(s) : '10' + sup(Math.round(L))) + ' times the height of the slab.') + NOTE + 'Pull: 50 newtons per square metre, about the weight of half a centimetre of water. The first instants, in which the slab picks up speed, are left out.</span>';
    }
    live(draw);
  }); };

  /* Figure: continuum */
  FIG['fig-fl1-crowd'] = function (figEl) { mk(figEl, function (q) {
    var s = -7.6, wat = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Air', 'Water'], function (i) { wat = i; draw(); }); sld(ctr, 'fl1-s', 'Side of the cube: 10 to the … metres', -9, -4, 0.1, s, '', function (v) { s = v; draw(); }); var out = readout(q);
    function draw() {
      set(wat); var n = wat ? 3.34e28 : 2.5e25, N = n * Math.pow(10, 3 * s), c = C(), pn = panes(q, 2, 260, [1, 1.5]), S = newSVG(w, q, pn.H, 'Molecules in a small cube and repeated counts'), svg = S.svg, fs = S.fs, p = pn.P[0], r = warm(7), i, a = 170, x = p.x + (p.w - a) / 2, y = p.y + 30; box(svg, x, y, a, a, wat ? BLUE : TEAL, 0.07, c.muted); var show = Math.min(2600, poisson(N, r)), P = []; for (i = 0; i < show; i++) P.push([x + 2 + r() * (a - 6), y + 2 + r() * (a - 6)]); if (show < 200) P.forEach(function (u) { dot(svg, u[0], u[1], 3.2, wat ? BLUE : TEAL); }); else specks(svg, P, N > 2600 ? 2.4 : 2, wat ? BLUE : TEAL, 0.75); if (N > 1e5) box(svg, x, y, a, a, wat ? BLUE : TEAL, 0.35); txt(svg, x + a / 2, y + a + 18, len(Math.pow(10, s)), { size: fs(10.5), fill: c.ink2 });
      var o = ext(pn.P[1], { x0: 0, x1: 60, y0: 0, y1: 2, xl: 'count', yl: 'density / average' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 60, 4), yt: [[0, '0'], [0.5, '0.5'], [1, '1'], [1.5, '1.5'], [2, '2']] })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), D = []; for (i = 0; i < 60; i++) D.push([i + 0.5, poisson(N, r) / N]); hline(svg, ax, o, 1, AMBER); poly(g, D, ax.X, ax.Y, { stroke: wat ? BLUE : TEAL, 'stroke-width': 1.2, 'stroke-opacity': 0.5 }); D.forEach(function (d) { dot(g, ax.X(d[0]), ax.Y(d[1]), 2.8, wat ? BLUE : TEAL); }); var f = 100 / Math.sqrt(N);
      out.innerHTML = 'A cube of <strong>' + len(Math.pow(10, s)) + '</strong> holds ' + (N < 1 ? 'mostly no molecule at all' : 'about <strong>' + (N < 1e6 ? Number(N.toPrecision(2)).toLocaleString('en-GB') : sci(N, 2)) + '</strong> molecules') + '. ' + (N < 1 ? 'Here “density” has no meaning.' : 'From count to count the density varies by about <strong>' + (f < 0.001 ? 'less than a thousandth of a per cent' : p2(f) + ' %') + '</strong>. ' + (f > 20 ? 'It flickers too much to be a property of a place.' : f > 1 ? 'It flickers a little.' : 'As good as <strong>smooth</strong>.')) + NOTE + 'Counts as they would fall by chance for a gas. In water the molecules get in one another’s way and the number varies even less. At most 2,600 molecules are drawn.</span>';
    }
    live(draw);
  }); };

  /* Figure: hydrostatic pressure */
  FIG['fig-fl1-depth'] = function (figEl) { mk(figEl, function (q) {
    var F = [{ n: 'Fresh water', r: 1000, c: BLUE }, { n: 'Dead Sea', r: 1240, c: TEAL }, { n: 'Mercury', r: 13534, c: '#6b7280' }], k = 0, d = 6, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, F.map(function (f) { return f.n; }), function (i) { k = i; draw(); }); sld(ctr, 'fl1-d', 'Depth', 0, 10, 0.1, d, ' m', function (v) { d = v; draw(); }); var out = readout(q);
    function draw() {
      set(k); var c = C(), S = newSVG(w, q, 300, 'Three vessels of different shape with gauges at the same depth'), svg = S.svg, fs = S.fs, W = S.W, f = F[k], T = 34, B = 234, cw = Math.min(W, 720) / 3, ox = (W - 3 * cw) / 2, p = f.r * 9.81 * d / 1000, y = T + d / 10 * (B - T), u = cw * 0.2; [[1, 1], [2, 0.7], [0.55, 1.7]].forEach(function (v, i) { var x = ox + cw * (i + 0.5), a = u * v[0], b = u * v[1], P = [[x - a, T], [x + a, T], [x + b, B], [x - b, B]]; shape(svg, P, { fill: f.c, 'fill-opacity': 0.28 }); pts(svg, [[x - a + (b - a) * 0.07, T - 14], [x - b, B], [x + b, B], [x + a - (b - a) * 0.07, T - 14]], { stroke: c.ink2, 'stroke-width': 3 }); var h = 8 + 22 * Math.min(1, d / 10); [0, 1, 2, 3, 4, 5, 6, 7].forEach(function (j) { var t = j * Math.PI / 4; arrow(svg, x + (6 + h) * Math.cos(t), y + (6 + h) * Math.sin(t), x + 6 * Math.cos(t), y + 6 * Math.sin(t), RED, 1.3, 5); }); dot(svg, x, y, 4, RED, c.surface); txt(svg, x, B + 24, p2(p) + ' kPa', { size: fs(12), weight: 700, fill: RED }); }); line(svg, ox, y, ox + 3 * cw, y, c.muted, 1, '4 4'); txt(svg, W / 2, B + 46, 'pressure of the liquid alone', { size: fs(10), fill: c.muted });
      out.innerHTML = 'At a depth of <strong>' + num(d, 1) + ' m</strong> the liquid presses with <strong>' + p3(p) + ' kPa</strong> in all three vessels, equally from every side. With the air above it that makes ' + num((p + 101.3) / 101.3, 1) + ' atmospheres. On a hatch of one square metre rests the weight of <strong>' + p2(p / 9.81) + ' tonnes</strong> of liquid.' + NOTE + 'Pressure = density × 9.81 × depth. ' + f.n + ': ' + f.r.toLocaleString('en-GB') + ' kg per cubic metre.</span>';
    }
    live(draw);
  }); };

  /* Figure: floating block */
  FIG['fig-fl1-float'] = function (figEl) { mk(figEl, function (q) {
    var F = [{ n: 'Fresh water', r: 1000, c: BLUE }, { n: 'Dead Sea', r: 1240, c: TEAL }, { n: 'Mercury', r: 13534, c: '#6b7280' }], k = 0, L = 2.85, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, F.map(function (f) { return f.n; }), function (i) { k = i; draw(); }); sld(ctr, 'fl1-r', 'Density of the block: 10 to the … kg/m³', 1.9, 4.3, 0.01, L, '', function (v) { L = v; draw(); }); var out = readout(q), MT = [[2.08, 'cork'], [2.65, 'pine'], [2.86, 'oak'], [2.96, 'ice'], [3.43, 'stone'], [3.9, 'steel'], [4.05, 'lead'], [4.286, 'gold']];
    function draw() {
      set(k); var c = C(), f = F[k], r = Math.pow(10, L), s = r / f.r, S = newSVG(w, q, 300, 'A block in a tank'), svg = S.svg, fs = S.fs, W = S.W, x0 = Math.max(16, W / 2 - 220), x1 = W - x0, T = 66, B = 218, a = 74, cx = (x0 + x1) / 2, top = s < 1 ? T - a * (1 - s) : B - a; box(svg, cx - a / 2, top, a, a, AMBER, 0.75, AMBER); box(svg, x0, T, x1 - x0, B - T, f.c, 0.32); line(svg, x0, T, x1, T, f.c, 2); pts(svg, [[x0, 40], [x0, B], [x1, B], [x1, 40]], { stroke: c.ink2, 'stroke-width': 3 }); var hw = Math.min(56, 14 + 10 * (L - 1.9) * 2), hb = s < 1 ? hw : Math.max(6, hw / s); arrow(svg, cx + a / 2 + 24, top + a / 2, cx + a / 2 + 24, top + a / 2 + hw, RED, 2.6); arrow(svg, cx - a / 2 - 24, top + a / 2, cx - a / 2 - 24, top + a / 2 - hb, GREEN, 2.6); txt(svg, cx + a / 2 + 34, top + a / 2 + 14, 'weight', { anchor: 'start', size: fs(10), fill: RED }); txt(svg, cx - a / 2 - 34, top + a / 2 - 4, 'buoyancy', { anchor: 'end', size: fs(10), fill: GREEN });
      function X(v) { return x0 + (v - 1.9) / 2.4 * (x1 - x0); } line(svg, x0, 254, x1, 254, c.muted, 1.2); MT.forEach(function (m, i) { line(svg, X(m[0]), 250, X(m[0]), 258, c.muted); txt(svg, X(m[0]), i % 2 ? 288 : 272, m[1], { size: fs(9.5), fill: c.ink2 }); }); dot(svg, X(L), 254, 5.5, AMBER, c.surface); line(svg, X(Math.log10(f.r)), 246, X(Math.log10(f.r)), 262, f.c, 3);
      out.innerHTML = 'Block: <strong>' + Number(r.toPrecision(3)).toLocaleString('en-GB') + ' kg/m³</strong>, ' + f.n.toLowerCase().replace('dead sea', 'Dead Sea') + ': ' + f.r.toLocaleString('en-GB') + '. ' + (s < 1 ? 'It <strong>floats</strong>, with ' + Math.round(100 * s) + ' % under the surface.' : 'It <strong>sinks</strong>. Buoyancy carries only ' + Math.round(100 / s) + ' % of its weight, so that is how much lighter it feels.') + NOTE + 'Below: the scale of densities. The thick mark is the fluid. Whatever lies to the left of it floats.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-fl1'] = function (figEl) { quiz(figEl, [
    ['What does a fluid do when you push it sideways?', 'It moves for as long as you push', 'It bends and stops', 'It breaks', 'Nothing', 'A solid would stop at a certain angle.'],
    ['Which of these are fluids?', 'Liquids and gases', 'Only liquids', 'Only water', 'Only gases', 'Both flow and obey the same laws.'],
    ['What does the pitch drop experiment show?', 'That a brittle material can flow very slowly', 'That pitch evaporates', 'That glass flows', 'That tar is a gas', 'A drop falls about once in ten years.'],
    ['Why can we treat air as smooth?', 'Even tiny volumes hold huge numbers of molecules', 'It has no molecules', 'The molecules are at rest', 'It is transparent', 'The number then hardly varies.'],
    ['On what does the pressure in still water depend?', 'On the depth', 'On the width of the vessel', 'On the colour', 'On the shape of the walls', 'That is the hydrostatic paradox.'],
    ['By how much does the pressure rise for every 10 metres of water?', 'By about one atmosphere', 'By ten atmospheres', 'Not at all', 'By a hundredth of an atmosphere', '1,000 × 9.81 × 10 is nearly 100 kPa.'],
    ['What holds up the mercury in a barometer?', 'The air pressing on the bowl', 'Suction from the vacuum', 'Magnetism', 'The glass', 'Torricelli recognised this in 1644.'],
    ['How large is the buoyancy of a body?', 'As large as the weight of the displaced fluid', 'As large as its own weight', 'Always the same', 'As large as its surface', 'Archimedes’ law.'],
    ['Why does a steel ship float?', 'Its hull encloses air and displaces much water', 'Steel is lighter than water', 'Because it moves', 'Because the sea is salty', 'On average it is less dense than water.'],
    ['What does a hydraulic press gain?', 'Force, at the cost of distance', 'Energy', 'Time', 'Force and distance', 'Pressure times area is the force.']
  ]); };
})();
