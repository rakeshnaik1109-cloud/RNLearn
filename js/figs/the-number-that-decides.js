/* ==========================================================================
   RNLearn — Flow: The Physics of Fluids | The Number That Decides, Part 4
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
  var SER_PART = 4;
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
  var ERAS = [{ name: 'Riddles', color: '#2563eb' }, { name: 'One number', color: '#0d9488' }, { name: 'Small worlds', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1752', icon: '❓', era: 0, sec: 6, title: 'No resistance?', text: 'Jean le Rond d’Alembert publishes his paradox: without friction a body feels no drag.' },
    { year: '1871', icon: '🚢', era: 1, sec: 5, title: 'A tank for model ships', text: 'William Froude builds a towing tank in Torquay for the British navy.' },
    { year: '1883', icon: '🖋️', era: 1, sec: 3, title: 'The thread of ink', text: 'Osborne Reynolds finds what decides between calm and disorder.' },
    { year: '1904', icon: '🧅', era: 1, sec: 7, title: 'The boundary layer', text: 'Ludwig Prandtl gives a ten-minute talk in Heidelberg that solves the riddle of drag.' },
    { year: '1972', icon: '⚾', era: 1, sec: 6, title: 'The drag crisis measured', text: 'Elmar Achenbach publishes precise measurements on balls in very fast flow.' },
    { year: '1977', icon: '🦠', era: 2, sec: 4, title: 'Life in syrup', text: 'Edward Purcell’s talk about swimming bacteria appears in print.' },
    { year: '2014', icon: '🐚', era: 2, sec: 4, title: 'The tiny scallop swims', text: 'In a liquid that thickens, a scallop smaller than a millimetre moves forward after all.' }
  ];
  FIG['fig-fl4-timeline'] = function (figEl) {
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
  // drag coefficient of a smooth ball, and with dimples (d = 1)
  function cdBall(R, d) { var a = 24 / R * (1 + 0.15 * Math.pow(R, 0.687)) + 0.42 / (1 + 42500 * Math.pow(R, -1.16)), x = Math.log10(R), c0 = d ? 4.72 : 5.5, lo = d ? 0.25 : 0.1 + 0.1 * Math.max(0, Math.min(1, (x - 5.7) / 1)), s = 1 / (1 + Math.exp(-(x - c0) / 0.045)); return a * (1 - s) + lo * s; }
  /* Figure: map of Reynolds numbers */
  FIG['fig-fl4-world'] = function (figEl) { mk(figEl, function (q) {
    var K = [['Bacterium', -5.7, -4.5, 0], ['Sperm cell', -4.3, -4, 0], ['Water flea', -2.85, -2.2, 0], ['Goldfish', -1.2, -0.7, 0], ['Swimmer', 0.25, 0.2, 0], ['Tuna', 0.3, 1, 0], ['Blue whale', 1.4, 0.8, 0], ['Dust grain', -5, -2.1, 1], ['Mosquito', -2.5, -0.2, 1], ['Pigeon', -0.5, 1.2, 1], ['Airliner', 1.7, 2.4, 1]], air = 0, L = 0.25, V = 0.2, k = 4, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, K.map(function (a) { return a[0]; }), function (i) { k = i; L = K[i][1]; V = K[i][2]; air = K[i][3]; setR(q, 'fl4-L', L); setR(q, 'fl4-V', V); setVal(q, 'fl4-L', num(L, 1)); setVal(q, 'fl4-V', num(V, 1)); draw(); }), set2 = buttons(ctr, ['In water', 'In air'], function (i) { air = i; k = -1; draw(); }); sld(ctr, 'fl4-L', 'Size: 10 to the … metres', -6, 2, 0.05, L, '', function (v) { L = v; k = -1; draw(); }); sld(ctr, 'fl4-V', 'Speed: 10 to the … m/s', -5, 3, 0.05, V, '', function (v) { V = v; k = -1; draw(); }); var out = readout(q);
    function draw() {
      set(k); set2(air); var nu = air ? -4.82 : -6, R = L + V - nu, c = C(), S = newSVG(w, q, 320, 'Map of size and speed with lines of equal Reynolds number'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 66, R: W - 16, T: 12, B: 276, x0: -6, x1: 2, y0: -5, y1: 3, xl: 'size', yl: '' }, W, 680, 58), ax = axes(svg, c, fs, ext(o, { xt: [[-6, '1 µm'], [-3, '1 mm'], [0, '1 m'], [2, '100 m']], yt: [[-3, '1 mm/s'], [0, '1 m/s'], [2, '100 m/s']] })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), col = air ? TEAL : BLUE, i; for (i = -6; i <= 10; i += 2) { poly(g, [[-6, i + nu + 6], [2, i + nu - 2]], ax.X, ax.Y, { stroke: i <= 0 ? AMBER : c.muted, 'stroke-opacity': i === 0 ? 1 : 0.45, 'stroke-width': i === 0 ? 2.4 : 1 }); var yy = i + nu + 5.5, xx = -5.5; if (yy > 2.6) { yy = 2.6; xx = i + nu - 2.6; } if (xx < 1.8 && yy > -4.8) txt(g, ax.X(xx) + 4, ax.Y(yy) + 3, i === 0 ? '1' : '10' + sup(i), { size: fs(9.5), fill: i <= 0 ? AMBER : c.muted, anchor: 'start' }); } K.forEach(function (a, j) { if (a[3] !== air) return; dot(svg, ax.X(a[1]), ax.Y(a[2]), 4.5, col); txt(svg, ax.X(a[1]) + (a[1] > 0.9 || j === 5 ? -8 : 8), ax.Y(a[2]) + (j === 4 ? 14 : j === 5 ? 1 : -5), a[0], { size: fs(10), fill: c.ink2, anchor: a[1] > 0.9 || j === 5 ? 'end' : 'start' }); }); el('circle', { cx: ax.X(L), cy: ax.Y(V), r: 8, fill: 'none', stroke: RED, 'stroke-width': 2.6 }, svg);
      var Re = Math.pow(10, R); out.innerHTML = (k >= 0 ? '<strong>' + K[k][0] + '</strong>: ' : '') + len(Math.pow(10, L)) + ' at ' + speed(Math.pow(10, V)) + ' in ' + (air ? 'air' : 'water') + '. Reynolds number <strong>' + (Re < 1000 ? p2(Re) : Re < 1e6 ? Number(Re.toPrecision(2)).toLocaleString('en-GB') : sci(Re, 2)) + '</strong>. ' + (Re < 0.1 ? 'A world of <strong>syrup</strong>. Inertia plays no part.' : Re < 30 ? 'Friction and inertia are roughly <strong>on a par</strong>.' : Re < 3000 ? 'Inertia leads. In the wake there are orderly <strong>eddies</strong>.' : 'Inertia rules. Friction hides in a <strong>thin skin</strong>, and the wake is turbulent.') + (V > 2.45 && air ? ' Close to the speed of sound compression matters too.' : '') + NOTE + 'Numbers on the slanting lines: Reynolds number. Amber: 1 and below. Typical sizes and speeds, rounded.</span>';
    }
    live(draw);
  }); };

  /* Figure: coasting */
  FIG['fig-fl4-coast'] = function (figEl) { mk(figEl, function (q) {
    var L = -1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fl4-c', 'Diameter: 10 to the … metres', -6, 1, 0.1, L, '', function (v) { L = v; draw(); }); var out = readout(q);
    // speed about one to ten body lengths a second; mass with the water that must move along
    function v0(D) { return Math.min(10 * D, 2 * Math.pow(D, 0.5)); }
    function run(D) { var v = v0(D), x = 0, V = v, P = [[0, 0]], t = 0, nu = 1e-6, n = 0; while (v > V * 0.02 && n < 4000) { var R = Math.max(1e-12, v * D / nu), a = 0.5 * cdBall(R, 0) * Math.PI / 4 * D * D * v * v / (1.5 * Math.PI / 6 * D * D * D), h = 0.02 * v / a; x += v * h - a * h * h / 2; v -= a * h; t += h; n++; P.push([t, x]); } return { x: x, t: t, P: P, v: V }; }
    var CU = []; for (var i = -60; i <= 10; i++) { var D0 = Math.pow(10, i / 10); CU.push([i / 10, Math.log10(run(D0).x / D0)]); }
    function draw() {
      var D = Math.pow(10, L), r = run(D), c = C(), S = newSVG(w, q, 300, 'Coasting distance in body lengths against size'), svg = S.svg, fs = S.fs, W = S.W, x0 = Math.max(24, W / 2 - 300), x1 = W - x0, y = 40, rel = r.x / D, sc = Math.min(40, (x1 - x0 - 30) / Math.max(rel + 1, 1)), rd = Math.max(3, sc / 2); line(svg, x0, y + rd + 4, x1, y + rd + 4, c.muted); el('circle', { cx: x0 + rd, cy: y, r: rd, fill: 'none', stroke: BLUE, 'stroke-dasharray': '3 3' }, svg); dot(svg, x0 + rd + rel * sc, y, rd, BLUE); if (rel * sc > 24) arrow(svg, x0 + 2 * rd + 2, y, x0 + rd + rel * sc - rd - 2, y, RED, 1.6);
      var o = wide({ L: 60, R: W - 16, T: 96, B: 256, x0: -6, x1: 1, y0: -7, y1: 2, xl: 'diameter', yl: 'distance / diameter' }, W, 660, 56), ax = axes(svg, c, fs, ext(o, { xt: [[-6, '1 µm'], [-4, '0.1 mm'], [-2, '1 cm'], [0, '1 m']], yt: [[-6, '10⁻⁶'], [-3, '0.001'], [0, '1']] })); poly(svg, CU, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.6 }); dot(svg, ax.X(L), ax.Y(Math.log10(rel)), 6, RED, c.surface);
      out.innerHTML = 'A ball of <strong>' + len(D) + '</strong>, let go at ' + speed(r.v) + ', comes to rest after <strong>' + (r.x < 1e-10 ? p2(r.x * 1e12) + ' pm' : len(r.x)) + '</strong>, that is ' + (rel < 0.01 ? 'only ' + sci(rel, 2) : p2(rel)) + ' times its own diameter. ' + (r.x < 1e-10 ? 'An <strong>atom</strong> measures about 100 pm. It stops practically at once.' : rel < 1 ? 'It hardly glides at all.' : 'It glides.') + NOTE + 'Speed: ten diameters a second for small balls, less for large ones. “Stopped” means 2 % of the first speed. Streamlined animals glide considerably farther than a ball.</span>';
    }
    live(draw);
  }); };

  /* Figure: wind-tunnel models */
  FIG['fig-fl4-model'] = function (figEl) { mk(figEl, function (q) {
    var B = [{ n: 'Car', L: 4.5, v: 30 }, { n: 'Small aircraft', L: 1.6, v: 60 }, { n: 'Airliner', L: 8, v: 250, nu: 3.9e-5, a: 295 }], G = [['Air', 1.5e-5, 343], ['Air at 8 bar', 1.88e-6, 343], ['Cold nitrogen (3 bar)', 6.2e-7, 215], ['Water', 1e-6, 1480]], k = 0, s = 5, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, B.map(function (b) { return b.n; }), function (i) { k = i; draw(); }); sld(ctr, 'fl4-s', 'Scale 1 to …', 1, 50, 1, s, '', function (v) { s = v; draw(); }); var out = readout(q);
    function draw() {
      set(k); var b = B[k], Re = b.L * b.v / (b.nu || 1.5e-5), c = C(), S = newSVG(w, q, 270, 'Speed needed in four fluids for the same Reynolds number'), svg = S.svg, fs = S.fs, W = S.W, x0 = W < 560 ? 14 : 170, x1 = W - 16, sm = W < 560; function X(v) { return x0 + (Math.log10(v) + 0) / 4 * (x1 - x0); } var good = []; G.forEach(function (g, i) { var v = Re * g[1] / (b.L / s), y = 26 + i * 54, bad = v > 0.35 * g[2] && !(k === 2 && v < 0.9 * g[2]), sup1 = v > g[2]; if (!bad) good.push(g[0].toLowerCase()); if (i === 3 && v > 20) { bad = true; good = good.filter(function (n) { return n !== 'water'; }); } if (sm) txt(svg, x0, y - 6, g[0], { anchor: 'start', size: fs(10), fill: c.ink2, weight: 600 }); else txt(svg, x0 - 10, y + 13, g[0], { anchor: 'end', size: fs(11), fill: c.ink2, weight: 600 }); box(svg, x0, y, Math.max(2, Math.min(x1, X(Math.max(1, v))) - x0), 18, bad ? RED : GREEN, 0.55); var t = Number(v.toPrecision(2)).toLocaleString('en-GB') + ' m/s' + (sup1 ? ', faster than sound' : i === 3 && v > 20 ? ', far too fast' : bad ? ', air is compressed' : ''); var px = X(Math.max(1, v)); if (px > x0 + (x1 - x0) * 0.55) txt(svg, Math.min(x1, px) - 6, y + 13, t, { anchor: 'end', size: fs(10), fill: c.ink, weight: 600 }); else txt(svg, px + 6, y + 13, t, { anchor: 'start', size: fs(10), fill: c.ink }); }); [1, 10, 100, 1000].forEach(function (v) { line(svg, X(v), 232, X(v), 237, c.muted); txt(svg, X(v), 250, v.toLocaleString('en-GB') + (v === 1 ? ' m/s' : ''), { size: fs(9.5), fill: c.muted, anchor: v === 1 ? 'start' : 'middle' }); }); line(svg, x0, 232, x1, 232, c.muted);
      out.innerHTML = b.n + ' at ' + b.v + ' m/s: Reynolds number <strong>' + sci(Re, 2) + '</strong>. For the model on a scale of 1:' + s + ' to be a true likeness, the fluid needs the speeds shown. ' + (good.length ? 'Practicable (green): <strong>' + good.join(', ') + '</strong>.' : '<strong>None</strong> of these works. One tests at a smaller Reynolds number and has to correct the result, or one builds a larger model.') + NOTE + 'Length counted: ' + b.L + ' m (for aircraft the depth of the wing). Red: the gas would be compressed noticeably' + (k === 2 ? ' more than at the original' : '') + ', or the speed in water would be beyond 20 m/s.</span>';
    }
    live(draw);
  }); };

  /* Figure: drag of a ball */
  FIG['fig-fl4-drag'] = function (figEl) { mk(figEl, function (q) {
    var x = 4.5, d = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Smooth', 'With dimples'], function (i) { d = i; draw(); }); sld(ctr, 'fl4-x', 'Reynolds number: 10 to the …', -1, 6.7, 0.05, x, '', function (v) { x = v; draw(); }); var out = readout(q);
    function draw() {
      set(d); var R = Math.pow(10, x), cd = cdBall(R, d), c = C(), pn = panes(q, 2, 270, [1, 1.25]), S = newSVG(w, q, pn.H, 'Flow around a ball, and its drag'), svg = S.svg, fs = S.fs, p = pn.P[0], cx = p.x + p.w * 0.4, cy = p.y + 128, a = 36, g = clipG(svg, p.x + 4, p.y + 10, p.w - 12, 236), visc = R < 3, crisis = x > (d ? 4.75 : 5.52), wk = R < 20 ? 0 : R < 300 ? 0.45 + 0.3 * (x - 1.3) : crisis ? 0.62 : 1.08; function psi(X, Y) { var r = Math.hypot(X, Y), s2 = Y * Y / (r * r); return visc ? s2 * (r * r / 2 - 0.75 * r + 0.25 / r) : s2 * (r * r / 2 - 0.5 / r); } [0.25, 0.6, 1, 1.45, 1.95, 2.5, 3.1].forEach(function (y0) { var P = [], X, mm = 1; var c0 = visc ? psi(-6, y0) : y0 * y0 / 2; for (X = -3.6; X <= 5.4; X += 0.1) { var lo = Math.abs(X) < 1 ? Math.sqrt(1 - X * X) : 0, hi = 9, m, n; for (n = 0; n < 34; n++) { m = (lo + hi) / 2; if (psi(X, m) < c0) lo = m; else hi = m; } if (wk && X > 0) { var e = wk * (R < 300 ? Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, X - 1) / (0.5 + 2 * (x - 1.3)), 2))) : 1), u0 = Math.min(1, X / 1.3), Sm = u0 * u0 * (3 - 2 * u0); if (X < 0.05) mm = m * m - y0 * y0; m = Math.max(Math.sqrt(y0 * y0 + mm * (1 - Sm) + e * e * Sm), X < 1 ? Math.sqrt(1 - X * X) + 0.04 : 0); } P.push([X * a, m * a]); } [1, -1].forEach(function (s) { polyline(g, P.map(function (u) { return [cx + u[0], cy - s * u[1]]; }), { stroke: BLUE, 'stroke-width': 1.4, 'stroke-opacity': 0.75 }); }); }); if (wk) { var r = warm(5), n = R < 300 ? 1 : crisis ? 9 : 16, i; for (i = 0; i < n; i++) [1, -1].forEach(function (s) { var ex = R < 300 ? 1 + 0.35 * (1 + (x - 1.3)) : 1.1 + r() * 4, ey = R < 300 ? 0.34 : r() * wk * 0.85, rr = (R < 300 ? 0.2 + 0.1 * (x - 1.3) : 0.1 + 0.16 * r()) * a, P = [], t; for (t = 0; t < 11; t += 0.3) P.push([cx + ex * a + s * rr * (1 - t / 14) * Math.cos(t) * (R < 300 ? 1.7 : 1), cy - s * ey * a - rr * (1 - t / 14) * Math.sin(t)]); polyline(g, P, { stroke: RED, 'stroke-width': 1.3, 'stroke-opacity': 0.8 }); }); } dot(g, cx, cy, a, c.raised, c.ink2); if (d) for (var j = 0; j < 7; j++) for (var u = 0; u < 7; u++) { var dx = (u - 3) * 10 + (j % 2) * 5, dy = (j - 3) * 9; if (Math.hypot(dx, dy) < a - 5) dot(g, cx + dx, cy + dy, 3, c.border, c.faint); } arrow(svg, p.x + 8, p.y + 252, p.x + 60, p.y + 252, BLUE, 2);
      var o = ext(pn.P[1], { x0: -1, x1: 6.7, y0: -1.2, y1: 2.5, xl: 'Reynolds number', yl: 'drag coefficient' }), ax = axes(svg, c, fs, ext(o, { xt: [[0, '1'], [2, '100'], [4, '10⁴'], [6, '10⁶']], yt: [[-1, '0.1'], [0, '1'], [1, '10'], [2, '100']] })); [1 - d, d].forEach(function (e, i) { fplot(svg, ax, o, function (v) { return Math.log10(cdBall(Math.pow(10, v), e)); }, { stroke: e ? AMBER : BLUE, 'stroke-width': i ? 3 : 1.5, 'stroke-opacity': i ? 1 : 0.6 }); }); dot(svg, ax.X(x), ax.Y(Math.log10(cd)), 6, RED, c.surface);
      out.innerHTML = 'Reynolds number <strong>' + (R < 1000 ? p2(R) : R < 1e6 ? Number(R.toPrecision(2)).toLocaleString('en-GB') : sci(R, 2)) + '</strong>, drag coefficient <strong>' + p2(cd) + '</strong>. ' + (R < 1 ? 'Creeping flow, the same in front and behind.' : R < 20 ? 'The flow still clings to the ball all round.' : R < 300 ? 'Behind the ball sits a quiet <strong>ring of eddies</strong>.' : !crisis ? 'The flow <strong>separates</strong> at the thickest part and leaves a broad wake.' : 'The boundary layer has become turbulent and holds on for longer. The <strong>wake is narrow</strong>, the drag small.') + (x > 4.8 && x < 5.4 ? ' A well-hit golf ball is in this range: here dimples save about ' + Math.round(100 - 100 * cdBall(R, 1) / cdBall(R, 0)) + ' % of the drag.' : '') + NOTE + 'Blue: smooth ball, amber: with dimples (typical curve, simplified). The eddies are sketched, not calculated.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-fl4'] = function (figEl) { quiz(figEl, [
    ['What does the Reynolds number compare?', 'Inertia and friction', 'Weight and buoyancy', 'Heat and cold', 'Length and width', 'Speed × size × density / viscosity.'],
    ['What did Reynolds use to make the flow visible?', 'A thread of dye', 'Smoke', 'Sawdust', 'Photographs', 'At first straight, then suddenly tattered.'],
    ['How far does a bacterium glide when it stops swimming?', 'Less than the diameter of an atom', 'One body length', 'A millimetre', 'A metre', 'Its world is one of pure friction.'],
    ['Why could a tiny scallop not swim?', 'Opening undoes what closing has gained', 'It would be too heavy', 'It would have no muscles', 'Water would freeze', 'At low Reynolds number only the path counts, not the haste.'],
    ['How do many bacteria swim?', 'With a rotating corkscrew', 'With paddles', 'With a jet', 'Not at all', 'A screw has a direction.'],
    ['When does a model behave like the original?', 'When the Reynolds number is the same', 'When it has the same colour', 'When it is just as heavy', 'When the speed is the same', 'Then the flows are similar.'],
    ['How does the drag of a fast car grow with speed?', 'With the square', 'Proportionally', 'Not at all', 'With the square root', 'Twice as fast, four times the drag.'],
    ['Why do golf balls have dimples?', 'They make the wake narrower', 'They make the ball lighter', 'They look nice', 'They make the ball spin', 'The turbulent boundary layer separates later.'],
    ['What is a boundary layer?', 'The thin skin in which friction acts', 'The surface of the sea', 'The wall of a pipe', 'The edge of the atmosphere', 'Ludwig Prandtl described it in 1904.'],
    ['What did d’Alembert’s paradox say?', 'Without friction there is no drag', 'Water is a solid', 'Balls fly backwards', 'Air has no weight', 'It showed that friction must not be left out.']
  ]); };
})();
