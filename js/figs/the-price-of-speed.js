/* ==========================================================================
   RNLearn — Flow: The Physics of Fluids | The Price of Speed, Part 3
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
  var SER_PART = 3;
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
  var ERAS = [{ name: 'Rules of thumb', color: '#2563eb' }, { name: 'The law', color: '#0d9488' }, { name: 'Instruments and limits', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1644', icon: '🪣', era: 0, sec: 4, title: 'The hole in the vessel', text: 'Evangelista Torricelli finds how fast water leaves an opening.' },
    { year: '1732', icon: '📏', era: 0, sec: 5, title: 'A tube in the Seine', text: 'Henri Pitot measures the speed of the river with a bent tube.' },
    { year: '1738', icon: '📖', era: 1, sec: 3, title: 'Hydrodynamica', text: 'Daniel Bernoulli links speed and pressure through the conservation of energy.' },
    { year: '1757', icon: '✒️', era: 1, sec: 3, title: 'Euler’s equations', text: 'Leonhard Euler gives the law its general form.' },
    { year: '1797', icon: '⏳', era: 1, sec: 3, title: 'The narrow waist', text: 'Giovanni Battista Venturi publishes his experiments on narrowing pipes.' },
    { year: '2009', icon: '✈️', era: 2, sec: 5, title: 'Three iced tubes', text: 'Air France flight 447 loses its speed readings over the Atlantic and crashes.' },
    { year: '2015', icon: '⛲', era: 2, sec: 6, title: 'A siphon of fifteen metres', text: 'With water almost free of air, a siphon climbs higher than the textbooks allow.' }
  ];
  FIG['fig-fl3-timeline'] = function (figEl) {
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
  /* Figure: Venturi tube */
  FIG['fig-fl3-venturi'] = function (figEl) { mk(figEl, function (q) {
    var a = 0.5, v = 1.5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fl3-a', 'Area of the waist', 25, 100, 1, 50, ' %', function (x) { a = x / 100; draw(); }); sld(ctr, 'fl3-v', 'Speed before the waist', 0.2, 2.5, 0.1, v, ' m/s', function (x) { v = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 300, 'Pipe with a narrow waist and pressure tubes'), svg = S.svg, fs = S.fs, W = S.W, x0 = 14, x1 = W - 14, L = x1 - x0, cy = 236, R = 34, i, up = [], dn = [], g = 0.6, base = 1.3; function ar(s) { return 1 - (1 - a) * Math.exp(-Math.pow((s - 0.5) / 0.13, 4)); } function hgt(s) { var u = v / ar(s); return base + (v * v - u * u) / (2 * 9.81); } for (i = 0; i <= 100; i++) { var h = R * Math.sqrt(ar(i / 100)); up.push([x0 + L * i / 100, cy - h]); dn.push([x0 + L * i / 100, cy + h]); } shape(svg, up.concat(dn.slice().reverse()), { fill: BLUE, 'fill-opacity': 0.25 }); polyline(svg, up, { stroke: c.ink2, 'stroke-width': 3 }); polyline(svg, dn, { stroke: c.ink2, 'stroke-width': 3 });
      var sc = 120; [0.15, 0.5, 0.85].forEach(function (s, j) { var x = x0 + L * s, y = cy - R * Math.sqrt(ar(s)), H = hgt(s), top = 196 - 0, yh = top - H * sc + 0; line(svg, x - 8, y, x - 8, 14, c.ink2, 2); line(svg, x + 8, y, x + 8, 14, c.ink2, 2); box(svg, x - 7, Math.max(16, Math.min(y, yh)), 14, y - Math.max(16, Math.min(y, yh)), BLUE, 0.55); if (H > -0.05) txt(svg, x + 16, Math.max(28, Math.min(y - 8, yh + 4)), p2(Math.max(0, H * 100)) + ' cm', { anchor: 'start', size: fs(10.5), fill: BLUE, weight: 600 }); var u = v / ar(s); arrow(svg, x - Math.min(46, 9 * u) / 1, cy, x + Math.min(46, 9 * u), cy, RED, 2.4); txt(svg, x, cy + 54, p2(u) + ' m/s', { size: fs(10.5), fill: RED, weight: 600 }); });
      var hm = hgt(0.5), dp = 500 * v * v * (1 / (a * a) - 1); out.innerHTML = 'In the waist the water is <strong>' + num(1 / a, 1) + '</strong> times as fast: ' + p2(v / a) + ' m/s. Its pressure is <strong>' + p2(dp / 1000) + ' kPa</strong> lower, which is ' + p2(dp / 98.1) + ' cm of water. ' + (hm <= 0 ? 'The pressure has fallen <strong>below that of the outside air</strong>. The tube no longer pushes water up, it would suck air in.' : a > 0.98 ? 'Without a waist all three tubes stand equally high.' : 'After the waist the water slows down and gets its pressure back.') + (v * v / (a * a) > 2 * (101300 + 9810 * base - 2300) / 1000 + v * v ? ' In reality the water would long since be boiling.' : '') + NOTE + 'Without friction. In a real pipe the third tube stands a little lower than the first.</span>';
    }
    live(draw);
  }); };

  /* Figure: Torricelli */
  FIG['fig-fl3-tank'] = function (figEl) { mk(figEl, function (q) {
    var h = 30, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fl3-h', 'Height of the hole', 2, 98, 1, h, ' cm', function (x) { h = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 290, 'Jets from holes at different heights of a tank'), svg = S.svg, fs = S.fs, W = S.W, z = Math.min(2.2, (W - 130) / 112), B = 246, T = B - 100 * z, x0 = Math.max(16, W / 2 - 105 * z), tw = 74, xx = x0 + tw; function jet(y, col, lw, op) { var P = [], i, R = 2 * Math.sqrt(y * (100 - y)), n = 50; for (i = 0; i <= n; i++) { var x = R * i / n; P.push([xx + x * z, B - (y - x * x / (4 * (100 - y))) * z]); } polyline(svg, P, { stroke: col, 'stroke-width': lw, 'stroke-opacity': op }); return R; } box(svg, x0, T, tw, B - T, BLUE, 0.3); line(svg, x0, T, xx, T, BLUE, 2); pts(svg, [[x0, T - 14], [x0, B], [xx, B], [xx, T - 14]], { stroke: c.ink2, 'stroke-width': 3 }); line(svg, x0, B, Math.min(W - 6, xx + 112 * z), B, c.muted, 1.5); [10, 25, 50, 75, 90].forEach(function (y) { jet(y, c.muted, 1.2, 0.6); }); var R = jet(h, BLUE, 4, 0.9), v = Math.sqrt(2 * 9.81 * (100 - h) / 100); dot(svg, xx, B - h * z, 4.5, RED); dot(svg, xx + R * z, B, 5, RED, c.surface); [0, 50, 100].forEach(function (d) { line(svg, xx + d * z, B, xx + d * z, B + 5, c.muted); txt(svg, xx + d * z, B + 18, d + ' cm', { size: fs(9.5), fill: c.muted }); });
      out.innerHTML = 'The hole is <strong>' + (100 - h) + ' cm</strong> below the surface. The water shoots out at <strong>' + num(v, 1) + ' m/s</strong> and reaches <strong>' + Math.round(R) + ' cm</strong>. ' + (Math.abs(h - 50) < 2 ? 'Farther than from any other hole!' : 'The hole at ' + (100 - h) + ' cm height would hit the <strong>same spot</strong>.') + NOTE + 'Tank filled to 1 metre and kept full, no air resistance. Grey: holes at 10, 25, 50, 75 and 90 cm.</span>';
    }
    live(draw);
  }); };

  /* Figure: Pitot tube */
  FIG['fig-fl3-pitot'] = function (figEl) { mk(figEl, function (q) {
    var v = 450, h = 8, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fl3-V', 'True speed', 50, 900, 10, v, ' km/h', function (x) { v = x; draw(); }); sld(ctr, 'fl3-H', 'Height', 0, 12, 0.5, h, ' km', function (x) { h = x; draw(); }); var out = readout(q);
    function atm(z) { z *= 1000; var T, p; if (z < 11000) { T = 288.15 - 0.0065 * z; p = 101325 * Math.pow(T / 288.15, 5.2559); } else { T = 216.65; p = 22632 * Math.exp(-(z - 11000) * 9.80665 / (287.05 * T)); } return { T: T, p: p, r: p / (287.05 * T) }; }
    function draw() {
      var A = atm(h), u = v / 3.6, M = u / Math.sqrt(1.4 * 287.05 * A.T), qc = A.p * (Math.pow(1 + 0.2 * M * M, 3.5) - 1), ias = 3.6 * 340.29 * Math.sqrt(5 * (Math.pow(qc / 101325 + 1, 2 / 7) - 1)), c = C(), pn = panes(q, 2, 260, [1, 1.2]), S = newSVG(w, q, pn.H, 'A Pitot tube with its dial, and shown speed against height'), svg = S.svg, fs = S.fs, p = pn.P[0], cx = p.x + p.w / 2, cy = p.y + 104, R = 76, i; el('circle', { cx: cx, cy: cy, r: R, fill: c.raised, stroke: c.ink2, 'stroke-width': 3 }, svg); function an(s) { return -2.35 + 4.7 * s / 900; } for (i = 0; i <= 900; i += 100) { var a = an(i); line(svg, cx + (R - 8) * Math.sin(a), cy - (R - 8) * Math.cos(a), cx + R * Math.sin(a), cy - R * Math.cos(a), c.ink2); txt(svg, cx + (R - 20) * Math.sin(a), cy - (R - 20) * Math.cos(a) + 4, String(i), { size: fs(9), fill: c.ink2 }); } var b = an(ias), d = an(v); line(svg, cx, cy, cx + (R - 30) * Math.sin(d), cy - (R - 30) * Math.cos(d), c.muted, 2, '4 3'); arrow(svg, cx, cy, cx + (R - 12) * Math.sin(b), cy - (R - 12) * Math.cos(b), RED, 3, 9); dot(svg, cx, cy, 5, c.ink); txt(svg, cx, p.y + 204, 'shown (red) and true (dashed)', { size: fs(10), fill: c.ink2 }); txt(svg, cx, p.y + 222, 'km/h', { size: fs(10), fill: c.muted });
      var o = ext(pn.P[1], { x0: 0, x1: 12, y0: 0, y1: 900, xl: 'height (km)', yl: 'km/h' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 12, 4), yt: [[0, '0'], [300, '300'], [600, '600'], [900, '900']] })); hline(svg, ax, o, v, c.muted); fplot(svg, ax, o, function (z) { var A = atm(z), M = u / Math.sqrt(1.4 * 287.05 * A.T), Q = A.p * (Math.pow(1 + 0.2 * M * M, 3.5) - 1); return 3.6 * 340.29 * Math.sqrt(5 * (Math.pow(Q / 101325 + 1, 2 / 7) - 1)); }, { stroke: RED, 'stroke-width': 2.6 }, 80); dot(svg, ax.X(h), ax.Y(ias), 6, RED, c.surface);
      out.innerHTML = 'At <strong>' + num(h, 1) + ' km</strong> the air has ' + Math.round(100 * A.r / 1.225) + ' % of its density at sea level. The tube feels <strong>' + p2(qc / 1000) + ' kPa</strong> of extra pressure, and the needle shows <strong>' + Math.round(ias) + ' km/h</strong> instead of ' + v + '. ' + (h === 0 ? 'On the ground the two agree.' : 'The wing too feels only ' + Math.round(ias) + ' km/h.') + (M > 0.6 ? ' At ' + num(M, 2) + ' times the speed of sound the air is also being compressed.' : '') + NOTE + 'Standard atmosphere, compression included. Near the ground and at low speed Bernoulli’s law gives the same values.</span>';
    }
    live(draw);
  }); };

  /* Figure: siphon */
  FIG['fig-fl3-siphon'] = function (figEl) { mk(figEl, function (q) {
    var up = 2, dn = 3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fl3-u', 'Crest above the surface', 0.5, 12, 0.1, up, ' m', function (x) { up = x; draw(); }); sld(ctr, 'fl3-n', 'Outlet below the surface', 0, 8, 0.1, dn, ' m', function (x) { dn = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 300, [1, 1]), S = newSVG(w, q, pn.H, 'A siphon and the pressure along its hose'), svg = S.svg, fs = S.fs, p = pn.P[0], z = 11.5, ys = p.y + 164, cx = p.x + p.w / 2, xa = cx - 34, xb = cx + 40, pc = 101.3 - 9.81 * (up + dn), ok = pc > 2.3, v = Math.sqrt(2 * 9.81 * dn), yt = ys - up * z, yo = ys + dn * z, col = ok ? BLUE : RED; box(svg, cx - 110, ys, 96, 88, BLUE, 0.28); pts(svg, [[cx - 110, ys - 12], [cx - 110, ys + 88], [cx - 14, ys + 88], [cx - 14, ys - 12]], { stroke: c.ink2, 'stroke-width': 3 }); var P = [[xa, ys + 50], [xa, yt + 10], [xa + 10, yt], [xb - 10, yt], [xb, yt + 10], [xb, yo]]; polyline(svg, P, { stroke: c.muted, 'stroke-width': 11, 'stroke-linejoin': 'round', 'stroke-opacity': 0.45 }); polyline(svg, P, { stroke: col, 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-opacity': 0.8 }); if (ok && dn > 0) arrow(svg, xb, yo + 2, xb, yo + 6 + 4 * v, BLUE, 3); if (!ok) [-12, 0, 12].forEach(function (d) { el('circle', { cx: (xa + xb) / 2 + d, cy: yt - 1, r: 4, fill: c.surface, stroke: RED }, svg); }); line(svg, xa - 80, ys, xb + 60, ys, c.muted, 1, '4 4'); txt(svg, xb + 12, yt + up * z / 2 + 8, num(up, 1) + ' m', { anchor: 'start', size: fs(10), fill: c.ink2 }); txt(svg, xb + 12, (ys + yo) / 2 + 8, num(dn, 1) + ' m', { anchor: 'start', size: fs(10), fill: c.ink2 });
      var tot = up + up + dn + 1.5, o = ext(pn.P[1], { x0: 0, x1: tot, y0: 0, y1: 110, xl: 'way along the hose (m)', yl: 'pressure (kPa)' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, tot, 4), yt: [[0, '0'], [50, '50'], [100, '100']] })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), pb = 101.3 - 9.81 * dn; hline(svg, ax, o, 101.3, c.muted); poly(g, [[0, pb], [up, pc], [up + 1.5, pc], [tot, 101.3]], ax.X, ax.Y, { stroke: col, 'stroke-width': 3 }); hline(svg, ax, o, 2.3, RED); txt(svg, o.R - 4, ax.Y(2.3) - 6, 'water boils', { anchor: 'end', size: fs(9.5), fill: RED }); txt(svg, o.L + 6, ax.Y(101.3) + 14, 'air pressure', { anchor: 'start', size: fs(9.5), fill: c.muted });
      out.innerHTML = ok ? (dn === 0 ? 'The outlet is level with the surface. <strong>Nothing flows.</strong>' : 'The water runs out at <strong>' + num(v, 1) + ' m/s</strong>, the same whatever the height of the crest. At the crest a pressure of <strong>' + Math.round(pc) + ' kPa</strong> is left.') : 'At the crest the pressure would fall below that of water vapour. The water boils cold and the <strong>column breaks</strong>.'; out.innerHTML += ' With this outlet the crest may be at most ' + num(Math.max(0, (101.3 - 2.3) / 9.81 - dn), 1) + ' m high.' + NOTE + 'Water at 20 °C, hose of constant width, without friction. Friction in a real hose slows the flow and allows somewhat higher crests.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-fl3'] = function (figEl) { quiz(figEl, [
    ['A pipe narrows to half its area. What does the water do?', 'It flows twice as fast', 'It flows half as fast', 'It stops', 'It becomes denser', 'The same amount must pass every second.'],
    ['What happens to the pressure where the water becomes faster?', 'It falls', 'It rises', 'It stays the same', 'It vanishes completely', 'The pressure pays for the speed.'],
    ['What does Bernoulli’s law keep account of?', 'Energy', 'Colour', 'Temperature', 'Electric charge', 'Pressure, motion and height share one budget.'],
    ['How fast does water leave a hole in a tank?', 'As if it had fallen from the surface', 'At the speed of sound', 'Always at 1 m/s', 'More slowly the deeper the hole', 'Torricelli found this in 1644.'],
    ['From which hole does the jet reach farthest?', 'From the one at half height', 'From the lowest', 'From the highest', 'From all equally far', 'It is a compromise between speed and time of falling.'],
    ['What does a Pitot tube measure?', 'The extra pressure of air brought to a stop', 'The temperature', 'The height', 'The weight of the aircraft', 'From it one calculates the speed.'],
    ['Why does the speedometer show too little at great height?', 'The air is thinner', 'It is colder in the cockpit', 'The Earth curves', 'The needle freezes', 'Less dense air presses less at the same speed.'],
    ['What drives a siphon?', 'The difference in height between surface and outlet', 'The height of the crest', 'A pump', 'The length of the hose', 'The crest does not change the speed.'],
    ['What is cavitation?', 'Bubbles of vapour where the pressure falls very low', 'A kind of friction', 'Freezing of water', 'A leak in a pipe', 'When they collapse they damage metal.'],
    ['Why does a curved strip of paper rise when you blow over it?', 'The jet follows the curve and is bent', 'All fast air has low pressure', 'The paper becomes lighter', 'Warm air rises', 'To bend a flow there must be less pressure on the inside.']
  ]); };
})();
