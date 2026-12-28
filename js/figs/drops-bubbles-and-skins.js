/* ==========================================================================
   RNLearn — Flow: The Physics of Fluids | Drops, Bubbles and Skins, Part 7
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
  var SER_PART = 7;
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
  var ERAS = [{ name: 'Laws of the skin', color: '#2563eb' }, { name: 'Jets and films', color: '#0d9488' }, { name: 'Learning from nature', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1805', icon: '💧', era: 0, sec: 3, title: 'The angle of a drop', text: 'Thomas Young explains how a drop meets a surface.' },
    { year: '1806', icon: '🎈', era: 0, sec: 4, title: 'Pressure in a bubble', text: 'Pierre-Simon de Laplace calculates how curvature and pressure belong together.' },
    { year: '1873', icon: '🫧', era: 1, sec: 6, title: 'Soap films', text: 'Joseph Plateau publishes his life’s work on liquids without weight.' },
    { year: '1878', icon: '🚿', era: 1, sec: 6, title: 'The fastest bulge', text: 'Lord Rayleigh explains why the drops of a jet are nearly equal in size.' },
    { year: '1891', icon: '🍽️', era: 1, sec: 7, title: 'A letter from the kitchen', text: 'Nature prints Agnes Pockels’s letter on films on water.' },
    { year: '1997', icon: '🪷', era: 2, sec: 3, title: 'The clean lotus', text: 'Two botanists show how leaves clean themselves. In the same year the coffee ring is explained.' },
    { year: '2004', icon: '🦟', era: 2, sec: 3, title: 'Hairy feet', text: 'Fine hairs keep the water strider dry.' }
  ];
  FIG['fig-fl7-timeline'] = function (figEl) {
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
  /* Figure: sessile drop from the Young–Laplace equation */
  FIG['fig-fl7-sit'] = function (figEl) { mk(figEl, function (q) {
    var Q = [['Clean glass', 25], ['Plastic', 85], ['Teflon', 112], ['Lotus leaf', 160]], k = 2, lv = 1.3, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a[0]; }), function (i) { k = i; draw(); }); sld(ctr, 'fl7-v', 'Volume: 10 to the … microlitres', -1, 3, 0.1, lv, '', function (v) { lv = v; draw(); }); var out = readout(q), LC = 2.72;
    // shape from the top down; b: radius at the top (mm), th: contact angle
    function prof(b, th) { var r = 0, z = 0, p = 0, h = Math.min(b, LC) / 80, P = [[0, 0]], V = 0, n = 0; function f(y) { var s = y[0] < 1e-9 ? 1 / b : Math.sin(y[2]) / y[0]; return [Math.cos(y[2]), Math.sin(y[2]), 2 / b + y[1] / (LC * LC) - s]; } var y = [0, 0, 0]; while (y[2] < th && n < 6000) { var o = y; y = rk4(f, y, 0, h); if (y[2] > th) { var t = (th - o[2]) / (y[2] - o[2]); y = [o[0] + t * (y[0] - o[0]), o[1] + t * (y[1] - o[1]), th]; } V += Math.PI * Math.pow((o[0] + y[0]) / 2, 2) * (y[1] - o[1]); P.push([y[0], y[1]]); n++; if (y[2] >= th) break; } return { P: P, V: V }; }
    function draw() {
      set(k); var th = rad(Q[k][1]), V = Math.pow(10, lv), lo = -2.5, hi = 4.5, i, R; for (i = 0; i < 34; i++) { var m = (lo + hi) / 2; R = prof(Math.pow(10, m), th); if (R.V < V) lo = m; else hi = m; } var e = R.P[R.P.length - 1], H = e[1], rm = 0; R.P.forEach(function (p) { rm = Math.max(rm, p[0]); }); var c = C(), S = newSVG(w, q, 280, 'Side view of a drop on a surface'), svg = S.svg, fs = S.fs, W = S.W, z = Math.min((W - 60) / (2 * rm), 190 / H, 60), cx = W / 2, B = 232, A = R.P.map(function (p) { return [cx + p[0] * z, B - (H - p[1]) * z]; }), L = R.P.slice().reverse().map(function (p) { return [cx - p[0] * z, B - (H - p[1]) * z]; }); shape(svg, L.concat(A), { fill: BLUE, 'fill-opacity': 0.35, stroke: BLUE, 'stroke-width': 2 }); box(svg, 10, B, W - 20, 12, c.muted, 0.7); if (k === 3) for (i = 14; i < W - 14; i += 8) line(svg, i, B, i, B - 4, c.muted, 2); var x0 = cx + e[0] * z, l = 44; line(svg, x0, B, x0 - l * Math.cos(th), B - l * Math.sin(th), RED, 2); line(svg, x0, B, x0 - l, B, RED, 2); txt(svg, x0 - 24, B - 16, Q[k][1] + '°', { size: fs(12), fill: RED, weight: 700 }); var nice = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50].filter(function (n) { return n * z < 130; }).pop() || 0.1; line(svg, 24, 266, 24 + nice * z, 266, c.ink2, 2.5); txt(svg, 30 + nice * z, 270, nice + ' mm', { anchor: 'start', size: fs(10), fill: c.ink2 }); var rb = Math.cbrt(3 * V / (4 * Math.PI));
      out.innerHTML = 'A drop of <strong>' + p2(V) + ' microlitres</strong> on ' + Q[k][0].toLowerCase().replace('teflon', 'Teflon') + ' is <strong>' + p2(2 * rm) + ' mm</strong> wide and ' + p2(H) + ' mm high. ' + (rb < 0.8 ? 'The skin rules: it is a piece of a <strong>perfect sphere</strong>.' : rb < 2.6 ? 'Its weight is already pressing it flat a little.' : 'Its weight rules: it is a <strong>puddle</strong>. If you add more, it only becomes wider, hardly higher.') + NOTE + 'Calculated from the balance of tension and weight. Contact angles are typical values. Real surfaces vary.</span>';
    }
    live(draw);
  }); };

  /* Figure: two bubbles */
  FIG['fig-fl7-pair'] = function (figEl) { mk(figEl, function (q) {
    var a = 2.6, b = 2, x = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fl7-a', 'Left bubble', 1, 4, 0.1, a, ' cm', function (v) { a = v; draw(); }); sld(ctr, 'fl7-b', 'Right bubble', 1, 4, 0.1, b, ' cm', function (v) { b = v; draw(); }); sld(ctr, 'fl7-x', 'Time with the valve open', 0, 100, 1, 0, ' %', function (v) { x = v / 100; draw(); }); var out = readout(q), R0 = 0.35;
    // volume and curvature radius of a cap that grows on a straw end of radius R0, by height h
    function capV(h) { return Math.PI * h * (3 * R0 * R0 + h * h) / 6; } function capR(h) { return (h * h + R0 * R0) / (2 * h); } function hOf(V) { var lo = 0, hi = 20, i; for (i = 0; i < 50; i++) { var m = (lo + hi) / 2; if (capV(m) < V) lo = m; else hi = m; } return lo; } function hR(r) { return r + Math.sqrt(r * r - R0 * R0); }
    function draw() {
      var ha = hR(a), hb = hR(b), Va = capV(ha), Vb = capV(hb), eq = Math.abs(a - b) < 0.05, big = a > b, vs = Math.min(Va, Vb), vend = vs; if (!eq) { var lo = 0, hi = vs, i; for (i = 0; i < 60; i++) { var m = (lo + hi) / 2; var rs = capR(hOf(Math.max(1e-9, m))), rl = capR(hOf(Va + Vb - m)); if (hOf(m) < R0 && rs < rl) lo = m; else hi = m; } vend = lo; } var vn = vs + (vend - vs) * Math.pow(x, 1.6), Na = eq ? Va : big ? Va + Vb - vn : vn, Nb = Va + Vb - Na, h1 = hOf(Na), h2 = hOf(Nb), r1 = capR(h1), r2 = capR(h2), p1 = 0.1 / (r1 / 100), p2_ = 0.1 / (r2 / 100), c = C(), S = newSVG(w, q, 270, 'Two soap bubbles at the ends of a straw'), svg = S.svg, fs = S.fs, W = S.W, z = Math.min(25, (W - 50) / 18), cy = 120, g = Math.min(44, W * 0.07), xl = W / 2 - g, xr = W / 2 + g; function bub(xe, s, h, r) { var P = [], th0 = Math.asin(Math.min(1, R0 / r)), i, big = h > r, cxx = xe + s * (h - r) * z; var t1 = big ? Math.PI - th0 : th0; for (i = 0; i <= 80; i++) { var t = -t1 + 2 * t1 * i / 80; P.push([cxx + s * r * z * Math.cos(t), cy + r * z * Math.sin(t)]); } polyline(svg, P, { fill: TEAL, 'fill-opacity': 0.13, stroke: TEAL, 'stroke-width': 2.4 }); } bub(xl, -1, h1, r1); bub(xr, 1, h2, r2); line(svg, xl, cy - R0 * z, xr, cy - R0 * z, c.ink2, 3); line(svg, xl, cy + R0 * z, xr, cy + R0 * z, c.ink2, 3); if (x === 0) line(svg, W / 2, cy - R0 * z - 6, W / 2, cy + R0 * z + 6, RED, 4); else if (!eq && x < 1) arrow(svg, big ? xr - 6 : xl + 6, cy, big ? xl + 6 : xr - 6, cy, RED, 2.6); txt(svg, Math.max(50, xl - Math.min(h1, 8) * z / 2), 256, num(p1, 1) + ' Pa', { size: fs(12), weight: 700, fill: RED }); txt(svg, Math.min(W - 50, xr + Math.min(h2, 8) * z / 2), 256, num(p2_, 1) + ' Pa', { size: fs(12), weight: 700, fill: RED });
      out.innerHTML = eq ? 'Exactly equal: nothing happens. But this balance stands <strong>on a knife’s edge</strong>. The slightest difference tips it.' : x === 0 ? 'The valve is closed. In the smaller bubble the pressure is <strong>higher</strong>. Open the valve.' : x < 1 ? 'The air flows from the <strong>small</strong> bubble into the <strong>large</strong> one. The smaller it becomes, the harder it presses.' : 'The small bubble has shrunk to a flat cap. Now both are curved <strong>equally</strong>, and the flow ends.'; out.innerHTML += NOTE + 'Excess pressure 4 × 0.025 N/m / radius, because a soap film has two sides.</span>';
    }
    live(draw);
  }); };

  /* Figure: capillary rise */
  FIG['fig-fl7-climb'] = function (figEl) { mk(figEl, function (q) {
    var Q = [{ n: 'Water', g: 0.073, r: 1000, t: 0, c: BLUE }, { n: 'Alcohol', g: 0.022, r: 789, t: 0, c: GREEN }, { n: 'Mercury', g: 0.485, r: 13534, t: 140, c: '#6b7280' }], k = 0, lr = -3.6, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a.n; }), function (i) { k = i; draw(); }); sld(ctr, 'fl7-r', 'Radius of the tube: 10 to the … metres', -8, -2.5, 0.05, lr, '', function (v) { lr = v; draw(); }); var out = readout(q);
    function draw() {
      set(k); var a = Q[k], r = Math.pow(10, lr), h = 2 * a.g * Math.cos(rad(a.t)) / (a.r * 9.81 * r), c = C(), pn = panes(q, 2, 280, [1, 1.2]), S = newSVG(w, q, pn.H, 'A tube in a dish, and climbing height against radius'), svg = S.svg, fs = S.fs, p = pn.P[0], cx = p.x + p.w / 2, B = p.y + 246, L0 = p.y + 200, z = 1500, hp = Math.max(-34, Math.min(178, h * z)), rp = Math.max(3, Math.min(26, r * z * 6)); box(svg, cx - 100, L0, 200, B - L0, a.c, 0.3); pts(svg, [[cx - 100, L0 - 14], [cx - 100, B], [cx + 100, B], [cx + 100, L0 - 14]], { stroke: c.ink2, 'stroke-width': 3 }); box(svg, cx - rp, L0 - 190, 2 * rp, 226, c.surface); box(svg, cx - rp, L0 - hp, 2 * rp, 36 + hp, a.c, 0.55); var P = [], i, bend = a.t ? -1 : 1; for (i = -10; i <= 10; i++) P.push([cx + rp * i / 10, L0 - hp + bend * rp * 0.7 * (Math.sqrt(1 - i * i / 100 * 0.98) - 0.15)]); if (a.t) shape(svg, P, { fill: a.c, 'fill-opacity': 0.55 }); else shape(svg, P, { fill: c.surface }); line(svg, cx - rp, L0 - 194, cx - rp, L0 + 36, c.ink2, 2.4); line(svg, cx + rp, L0 - 194, cx + rp, L0 + 36, c.ink2, 2.4); line(svg, cx - 100, L0, cx + 100, L0, c.muted, 1, '4 4'); if (h * z > 178) txt(svg, cx + rp + 10, L0 - 178, 'higher still ↑', { anchor: 'start', size: fs(10), fill: RED });
      var o = ext(pn.P[1], { x0: -8, x1: -2.5, y0: -3, y1: 3.4, xl: 'radius', yl: 'height' }), ax = axes(svg, c, fs, ext(o, { xt: [[-8, '10 nm'], [-6, '1 µm'], [-4, '0.1 mm']], yt: [[-3, '1 mm'], [-1, '10 cm'], [1, '10 m'], [3, '1 km']] })); box(svg, ax.X(-5), o.T, ax.X(-4.3) - ax.X(-5), o.B - o.T, GREEN, 0.12); txt(svg, ax.X(-4.65), o.T + 12, 'wood', { size: fs(9.5), fill: GREEN, weight: 600 }); Q.forEach(function (b, j) { fplot(svg, ax, o, function (x) { return Math.log10(Math.abs(2 * b.g * Math.cos(rad(b.t)) / (b.r * 9.81 * Math.pow(10, x)))); }, { stroke: b.c, 'stroke-width': j === k ? 3 : 1.3, 'stroke-dasharray': b.t ? '6 4' : 'none' }); }); dot(svg, ax.X(lr), ax.Y(Math.max(-3, Math.min(3.4, Math.log10(Math.abs(h))))), 6, RED, c.surface);
      out.innerHTML = 'In a tube of <strong>' + len(r) + '</strong> radius ' + a.n.toLowerCase() + (h > 0 ? ' climbs by <strong>' + len(h) + '</strong>. ' : ' is pushed <strong>down</strong> by ' + len(-h) + ', because it does not wet glass. ') + (k === 0 ? (h > 9.9 ? 'Above 10 metres the water stands under <strong>tension</strong>: it is pulled, not pushed. ' : '') + (h > 100 ? 'Enough for the tallest trees, if the finest pores are in the leaf.' : lr > -5 && lr < -4.3 ? 'So narrow are the vessels in wood. It is not enough for a tree.' : '') : '') + NOTE + 'Height = 2 × tension × cos(contact angle) / (density × 9.81 × radius). Drawing of the tube not to scale in width. Dashed: how far mercury is pushed down, by chance almost as far as alcohol climbs.</span>';
    }
    live(draw);
  }); };

  /* Figure: Rayleigh–Plateau */
  FIG['fig-fl7-jet'] = function (figEl) { mk(figEl, function (q) {
    var L = 9, t = 0.55, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fl7-L', 'Length of the bulge (in jet radii)', 4, 30, 0.5, L, '', function (v) { L = v; draw(); }); sld(ctr, 'fl7-t', 'Time', 0, 100, 1, 55, ' %', function (v) { t = v / 100; draw(); }); var out = readout(q);
    function I(n, x) { var s = 0, t = Math.pow(x / 2, n) / (n ? 1 : 1), k; for (k = 0; k < 30; k++) { s += t; t *= x * x / 4 / ((k + 1) * (k + 1 + n)); } return s; }
    function sg2(k) { return k * (1 - k * k) * I(1, k) / I(0, k); }
    function draw() {
      var k = 2 * Math.PI / L, s2 = sg2(k), T = 22 * t, e0 = 0.004, amp = s2 > 0 ? e0 * Math.cosh(Math.sqrt(s2) * T) : e0 * Math.cos(Math.sqrt(-s2) * T), tb = s2 > 1e-6 ? Math.acosh(1 / e0) / Math.sqrt(s2) : Infinity, br = T >= tb, c = C(), S = newSVG(w, q, 330, 'A jet with a growing bulge, and growth against length'), svg = S.svg, fs = S.fs, W = S.W, x0 = 16, x1 = W - 16, R = Math.min(15, W / 34), cy = 58, i; if (br) { var rd = Math.cbrt(0.75 * L) * R, x; for (x = x0 + 0.5 * L * R; x < x1 + rd; x += L * R) dot(clipG(svg, x0, 0, x1 - x0, 116), x, cy, rd, BLUE); } else { var U = [], D = [], a2 = amp * amp / 2, base = Math.sqrt(Math.max(0, 1 - a2)); for (i = 0; i <= 500; i++) { var xx = x0 + (x1 - x0) * i / 500, h = Math.max(0.01, base + amp * Math.cos(2 * Math.PI * ((xx - x0) / R / L - 0.5))); U.push([xx, cy - h * R]); D.push([xx, cy + h * R]); } shape(svg, U.concat(D.reverse()), { fill: BLUE, 'fill-opacity': 0.75 }); }
      var o = wide({ L: 58, R: W - 16, T: 134, B: 284, x0: 4, x1: 30, y0: 0, y1: 0.4, xl: 'length of the bulge (in jet radii)', yl: 'growth rate' }, W, 640), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(4, 30, 5), yt: [[0, '0'], [0.2, '0.2'], [0.4, '0.4']] })); box(svg, ax.X(4), o.T, ax.X(2 * Math.PI) - ax.X(4), o.B - o.T, c.muted, 0.15); fplot(svg, ax, o, function (v) { return Math.sqrt(Math.max(0, sg2(2 * Math.PI / v))); }, { stroke: BLUE, 'stroke-width': 2.8 }); vline(svg, ax, o, 9.02, GREEN); dot(svg, ax.X(L), ax.Y(Math.sqrt(Math.max(0, s2))), 6, RED, c.surface); var ms = Math.sqrt(1000 * 1e-9 / 0.073) * 1000;
      out.innerHTML = 'Bulge of <strong>' + num(L, 1) + '</strong> jet radii: ' + (s2 <= 0 ? 'shorter than the circumference (6.28). It swings and <strong>dies away</strong>, because it would make the surface larger.' : br ? 'the jet has <strong>broken up</strong>. The drops have ' + num(Math.cbrt(0.75 * L), 2) + ' times the radius of the jet.' : 'it grows. A jet of 1 mm radius would break after about <strong>' + Math.round(tb * ms) + ' ms</strong>.') + (Math.abs(L - 9) < 0.6 ? ' This is the <strong>fastest</strong> of all.' : '') + NOTE + 'Rayleigh’s theory for water without friction, continued up to break-up in a simplified way. Between the drops, real jets often leave tiny extra droplets. Green: the fastest bulge.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-fl7'] = function (figEl) { quiz(figEl, [
    ['Where does surface tension come from?', 'Molecules at the surface lack neighbours', 'From air pressure', 'From dust on the water', 'From gravity', 'So the liquid keeps its surface as small as possible.'],
    ['Below what size does surface tension win against weight in water?', 'About 3 millimetres', 'About 3 metres', 'About 3 nanometres', 'Never', 'That is why small drops are round.'],
    ['What does a contact angle of 160 degrees mean?', 'The drop is strongly repelled', 'The drop spreads out', 'The drop freezes', 'The drop evaporates', 'The lotus leaf manages this with bumps and wax.'],
    ['In which soap bubble is the pressure higher?', 'In the smaller one', 'In the larger one', 'Equal in both', 'In neither', 'The more curved, the more pressure.'],
    ['What happens if one joins two unequal bubbles?', 'The small one empties into the large one', 'They become equal', 'Both burst', 'Nothing', 'The rich become richer.'],
    ['Where does water climb highest?', 'In the narrowest tube', 'In the widest tube', 'Equally high everywhere', 'Only in plastic tubes', 'The height is inversely proportional to the radius.'],
    ['How does water reach the top of a redwood?', 'Evaporation in the leaves draws it up', 'The roots pump it', 'Rain fills the tree', 'Capillary action in the wood alone', 'The column hangs under tension.'],
    ['Why does a jet fall apart into drops?', 'Drops have less surface', 'Because of the wind', 'Because it freezes', 'Because water is heavy', 'Bulges longer than the circumference grow.'],
    ['Why does spilt coffee leave a ring?', 'Fluid flows to the edge and carries grains along', 'Coffee is round', 'The table is warm in the middle', 'Because of the milk', 'At the fixed edge evaporation is fastest.'],
    ['Who studied films on water at the kitchen sink?', 'Agnes Pockels', 'Marie Curie', 'Lord Rayleigh', 'Thomas Young', 'Her letter appeared in Nature in 1891.']
  ]); };
})();
