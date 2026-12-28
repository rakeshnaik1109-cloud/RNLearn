/* ==========================================================================
   RNLearn — Semiconductors and Electronics | How Charge Moves, Part 2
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

  /* Electronics series helpers */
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
  // a value with an SI prefix: eng(0.0047, 'F') → 4.7 mF
  function eng(v, u) { if (!v) return '0 ' + u; var a = Math.abs(v), P = [[1e12, 'T'], [1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f']], i; for (i = 0; i < P.length - 1; i++) if (a >= P[i][0] * 0.9995) break; var x = v / P[i][0]; return (Math.abs(x) >= 100 ? String(Math.round(x)) : String(Number(x.toPrecision(3)))).replace('-', '−') + ' ' + P[i][1] + u; }
  // the eye's response to a wavelength in nm (fit by Wyman, Sloan and Shirley) and the screen colour of a spectrum
  function eye(l) { function g(m, a, b) { var t = (l - m) / (l < m ? a : b); return Math.exp(-t * t / 2); } return [1.056 * g(599.8, 37.9, 31) + 0.362 * g(442, 16, 26.7) - 0.065 * g(501.1, 20.4, 26.2), 0.821 * g(568.8, 46.9, 40.5) + 0.286 * g(530.9, 16.3, 31.1), 1.217 * g(437, 11.8, 36) + 0.681 * g(459, 26, 13.8)]; }
  function xyzOf(f) { var s = [0, 0, 0], l; for (l = 380; l <= 760; l += 2) { var e = eye(l), v = f(l); s[0] += e[0] * v; s[1] += e[1] * v; s[2] += e[2] * v; } return s; }
  // white: a brightness to divide by, or nothing to make the colour as bright as possible
  function hue(s, white) { var r = [3.2406 * s[0] - 1.5372 * s[1] - 0.4986 * s[2], -0.9689 * s[0] + 1.8758 * s[1] + 0.0415 * s[2], 0.0557 * s[0] - 0.204 * s[1] + 1.057 * s[2]], m = white || Math.max(r[0], r[1], r[2], 1e-9); return 'rgb(' + r.map(function (v) { v = Math.max(0, Math.min(1, v / m)); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)); }).join(',') + ')'; }
  function wave(l) { var e = eye(l); return hue([e[0], e[1], e[2]], 1); }
  // circuit symbols between two points; each draws its own leads
  function sym(svg, x1, y1, x2, y2, half, col, fn) { var L = Math.hypot(x2 - x1, y2 - y1), g = el('g', { transform: 'translate(' + (x1 + x2) / 2 + ' ' + (y1 + y2) / 2 + ') rotate(' + deg(Math.atan2(y2 - y1, x2 - x1)) + ')' }, svg); line(g, -L / 2, 0, -half, 0, col, 1.8); line(g, half, 0, L / 2, 0, col, 1.8); fn(g); return g; }
  function res(svg, x1, y1, x2, y2, col) { return sym(svg, x1, y1, x2, y2, 17, col, function (g) { el('rect', { x: -17, y: -6, width: 34, height: 12, fill: 'none', stroke: col, 'stroke-width': 1.8 }, g); }); }
  function cap(svg, x1, y1, x2, y2, col) { return sym(svg, x1, y1, x2, y2, 4, col, function (g) { line(g, -4, -11, -4, 11, col, 2.4); line(g, 4, -11, 4, 11, col, 2.4); }); }
  function coil(svg, x1, y1, x2, y2, col) { return sym(svg, x1, y1, x2, y2, 20, col, function (g) { el('path', { d: 'M-20 0a5 6 0 0 1 10 0a5 6 0 0 1 10 0a5 6 0 0 1 10 0a5 6 0 0 1 10 0', fill: 'none', stroke: col, 'stroke-width': 2 }, g); }); }
  function diode(svg, x1, y1, x2, y2, col, zen) { return sym(svg, x1, y1, x2, y2, 8, col, function (g) { shape(g, [[-8, -8], [-8, 8], [8, 0]], { fill: col }); line(g, 8, -9, 8, 9, col, 2.2); if (zen) { line(g, 8, -9, 13, -9, col, 2.2); line(g, 8, 9, 3, 9, col, 2.2); } }); }
  function gnd(svg, x, y, col) { line(svg, x, y, x, y + 6, col, 1.8); line(svg, x - 9, y + 6, x + 9, y + 6, col, 1.8); line(svg, x - 6, y + 10, x + 6, y + 10, col, 1.8); line(svg, x - 3, y + 14, x + 3, y + 14, col, 1.8); }
  function wire(svg, P, col) { return polyline(svg, P, { stroke: col, 'stroke-width': 1.8 }); }
  // a short sound made of samples between −1 and 1
  var AC = null, SRC = null;
  function play(f, sec, sr) { var K = window.AudioContext || window.webkitAudioContext; if (!K) return; AC = AC || new K(); if (SRC) { try { SRC.stop(); } catch (e) { /* already over */ } } sr = AC.sampleRate; var n = Math.round(sr * sec), b = AC.createBuffer(1, n, sr), d = b.getChannelData(0), i; for (i = 0; i < n; i++) d[i] = 0.25 * f(i / sr) * Math.min(1, i / sr / 0.03) * Math.min(1, (n - i) / sr / 0.03); SRC = AC.createBufferSource(); SRC.buffer = b; SRC.connect(AC.destination); SRC.start(); }
  /* Series map */
  var SER_PART = 2;
  var SER_SLUGS = ['a-material-you-can-tune', 'how-charge-moves', 'the-one-way-street', 'light-in-light-out', 'the-art-of-amplifying', 'the-useful-triangle', 'making-a-rhythm', 'from-smooth-to-steps', 'power-in-slices', 'the-faintest-signal'];
  var SER_PARTS = [
    ['A Material You Can Tune', 'Why a poor conductor changed the world.'],
    ['How Charge Moves', 'Drifting, spreading, vanishing and being pushed aside.'],
    ['The One-Way Street', 'Diodes, power supplies and a radio without a battery.'],
    ['Light In, Light Out', 'LEDs and solar cells, one device run in two directions.'],
    ['The Art of Amplifying', 'Making small things large without spoiling them.'],
    ['The Useful Triangle', 'The op-amp, which can add, filter and decide.'],
    ['Making a Rhythm', 'Oscillators, quartz and the beat of every machine.'],
    ['From Smooth to Steps', 'How the world becomes numbers and comes back.'],
    ['Power in Slices', 'Chargers, motors and the end of waste heat.'],
    ['The Faintest Signal', 'Noise, camera chips and the limits of measuring.']
  ];
  var SER_SHORT = ['Material', 'Charge', 'Diodes', 'Light', 'Amplifiers', 'Op-amps', 'Oscillators', 'Converters', 'Power', 'Noise'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: the material (Parts 1–2).'], [2, '#0d9488', 'Teal: junctions (3–4).'], [4, '#7c3aed', 'Purple: circuits (5–7).'], [7, '#d97706', 'Amber: electronics meets the world (8–10).']];
  FIG['fig-el-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Metals', color: '#d97706' }, { name: 'Semiconductors', color: '#7c3aed' }, { name: 'High speeds', color: '#0d9488' }];
  var EVENTS = [
    { year: '1879', icon: '🧲', era: 0, sec: 7, title: 'A voltage across', text: 'Edwin Hall finds that a magnet pushes the current in gold leaf to one side.' },
    { year: '1900', icon: '🎱', era: 0, sec: 3, title: 'A gas of electrons', text: 'Paul Drude describes conduction by electrons that collide and drift.' },
    { year: '1905', icon: '🌫️', era: 0, sec: 5, title: 'Spreading and drifting', text: 'Albert Einstein links the spreading of particles with how easily they move.' },
    { year: '1949', icon: '💨', era: 1, sec: 6, title: 'A puff of holes', text: 'J. R. Haynes and William Shockley watch a cloud of holes drift, spread and fade.' },
    { year: '1952', icon: '🕳️', era: 1, sec: 6, title: 'Death at a flaw', text: 'Shockley and W. T. Read explain how flaws help electrons and holes to recombine.' },
    { year: '1963', icon: '📳', era: 2, sec: 4, title: 'Crystals that hum', text: 'J. B. Gunn reports gallium arsenide that oscillates by itself at microwave frequencies.' },
    { year: '1975', icon: '🚦', era: 2, sec: 4, title: 'The speed limit', text: 'A group in Modena measures how the drift speed in silicon levels off.' }
  ];
  FIG['fig-el2-timeline'] = function (figEl) {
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
  /* Figure: zigzag of one electron */
  FIG['fig-el2-drift'] = function (figEl) { mk(figEl, function (q) {
    var E = 4, n = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'el2-E', 'Field', 0, 40, 1, E, 'kV/cm', function (x) { E = x; draw(); }); var b = btn('Another electron', ctr); b.addEventListener('click', function () { n++; draw(); }); var out = readout(q);
    // constant mean time between collisions; thermal speed 2.3e5 m/s, effective mass 0.26
    function draw() {
      var r = warm(n), tau = 1400e-4 * 0.26 * 9.109e-31 / 1.602e-19, x = 0, y = 0, P = [[0, 0]], i, k, mu = 1400e-4 / Math.sqrt(1 + Math.pow(1400 * E * 1e3 / 1e7, 2)), vd = mu * E * 1e5, N = 120, T = 0, h;
      for (i = 0; i < N; i++) { var t = -tau * Math.log(1 - r()), th = 2 * Math.PI * r(), v = 2.3e5; T += t; for (k = 1; k <= 3; k++) { h = t * k / 3; P.push([x + v * Math.cos(th) * h + vd / tau * h * h / 2, y + v * Math.sin(th) * h]); } x = P[P.length - 1][0]; y = P[P.length - 1][1]; }
      var c = C(), S = newSVG(w, q, 300, 'Zigzag path of an electron'), svg = S.svg, fs = S.fs, W = S.W, xs = P.map(function (p) { return p[0]; }), ys = P.map(function (p) { return p[1]; }), mx = Math.min.apply(0, xs), Mx = Math.max.apply(0, xs), my = Math.min.apply(0, ys), My = Math.max.apply(0, ys), z = Math.min((W - 60) / Math.max(1e-7, Mx - mx), 210 / Math.max(1e-7, My - my)), ox = W / 2 - z * (mx + Mx) / 2, oy = 150 + z * (my + My) / 2;
      polyline(svg, P.map(function (p) { return [ox + z * p[0], oy - z * p[1]]; }), { stroke: BLUE, 'stroke-width': 1.4, 'stroke-opacity': 0.8 }); arrow(svg, ox, oy, ox + z * x, oy - z * y, RED, 2.6, 9); dot(svg, ox, oy, 5, GREEN, c.surface); dot(svg, ox + z * x, oy - z * y, 5, RED, c.surface); if (E > 0) { arrow(svg, 20, 24, 90, 24, AMBER, 2.2); txt(svg, 20, 42, 'push', { anchor: 'start', size: fs(10), fill: AMBER }); } var sb = [1e-7, 2e-7, 5e-7, 1e-6].filter(function (a) { return a * z > 40; })[0] || 1e-6; line(svg, W - 20 - sb * z, 278, W - 20, 278, c.ink2, 2.2); txt(svg, W - 20 - sb * z / 2, 295, len(sb), { size: fs(10), fill: c.ink2 });
      out.innerHTML = 'In <strong>' + sci(T * 1e12, 2) + ' picoseconds</strong> and ' + N + ' collisions the electron has covered a path of <strong>' + len(2.3e5 * T) + '</strong>, but has moved only <strong>' + len(Math.hypot(x, y)) + '</strong> from its start. The field ' + (E ? 'accounts for about ' + len(vd * T) + ' of this, a drift of ' + sig2(vd / 1000) + ' km/s.' : 'is switched off: pure chance.') + NOTE + 'Green: start. Red: end. Simplified: random speed always 230 km/s, movement in a plane. In a lamp cable the field is millions of times smaller than on this slider.</span>';
    }
    live(draw);
  }); };

  /* Figure: drift speed against field */
  FIG['fig-el2-velocity'] = function (figEl) { mk(figEl, function (q) {
    var F = [['Silicon', BLUE, function (E) { return 1400 * E / Math.sqrt(1 + Math.pow(1400 * E / 1.05e7, 2)); }], ['Silicon, holes', AMBER, function (E) { return 450 * E / (1 + 450 * E / 9e6); }], ['Gallium arsenide', GREEN, function (E) { var a = Math.pow(E / 4000, 4); return (8500 * E + 9e6 * a) / (1 + a); }]], k = 0, l = 3, L = 1.3, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, F.map(function (a) { return a[0]; }), function (i) { k = i; draw(); }); sld(ctr, 'el2-l', 'Field: 10 to the … V/cm', 2, 6, 0.05, l, '', function (x) { l = x; draw(); }); sld(ctr, 'el2-L', 'Distance: 10 to the … nm', 1, 4, 0.1, L, '', function (x) { L = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); var c = C(), S = newSVG(w, q, 300, 'Drift speed against electric field'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 54, R: W - 16, T: 14, B: 256, x0: 2, x1: 6, y0: 0, y1: 240, xl: 'field (volts per centimetre)', yl: 'drift speed (km/s)' }, W, 680, 54), ax = axes(svg, c, fs, ext(o, { xt: [[2, '100'], [3, '1,000'], [4, '10⁴'], [5, '10⁵'], [6, '10⁶']], yt: niceTicks(0, 240, 5) })); F.forEach(function (f, i) { fplot(svg, ax, o, function (x) { return f[2](Math.pow(10, x)) / 1e5; }, { stroke: f[1], 'stroke-width': i === k ? 3.4 : 1.6 }); }); var E = Math.pow(10, l), v = F[k][2](E); dot(svg, ax.X(l), ax.Y(v / 1e5), 7, F[k][1], c.surface); vleg(svg, F.map(function (f) { return [f[1], f[0]]; }), ax.X(4.5), o.T + 8, fs, c.ink2);
      var nm = Math.pow(10, L), t = nm * 1e-7 / v, V = E * nm * 1e-7; out.innerHTML = '<strong>' + F[k][0] + '</strong> at ' + (E >= 1e4 ? sci(E, 2) : sig2(E)) + ' V/cm: <strong>' + sig2(v / 1e5) + ' km/s</strong>. For ' + sig2(nm) + ' nm this carrier needs <strong>' + eng(t, 's') + '</strong>. The voltage across this distance is ' + eng(V, 'V') + '.' + (k === 2 && E > 4000 && E < 3e4 ? ' More field makes it <strong>slower</strong> here. This is what makes Gunn’s crystals oscillate.' : v > 0.85e7 && k === 0 ? ' More field hardly helps any more.' : E < 2000 ? ' Here the speed is still proportional to the field.' : '') + NOTE + 'Smoothed formulas for pure crystals at room temperature. Over very short distances electrons can briefly be faster than this.</span>';
    }
    live(draw);
  }); };

  /* Figure: Haynes–Shockley */
  FIG['fig-el2-pulse'] = function (figEl) { mk(figEl, function (q) {
    var t = 60, E = 5, l = 200, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'el2-t', 'Time', 2, 200, 2, t, 'µs', function (x) { t = x; draw(); }); sld(ctr, 'el2-F', 'Field', 0, 12, 0.5, E, 'V/cm', function (x) { E = x; draw(); }); sld(ctr, 'el2-tau', 'Average life', 10, 500, 10, l, 'µs', function (x) { l = x; draw(); }); var out = readout(q), mu = 1900, D = 49, X0 = 0.05, XN = 0.7;
    function n(x, s) { var v = 2 * D * (s + 2e-6), d = x - X0 - mu * E * s; return Math.exp(-s / (l * 1e-6)) / Math.sqrt(2 * Math.PI * v) * Math.exp(-d * d / 2 / v); }
    function draw() {
      var c = C(), pn = panes(q, 2, 270, [1.25, 1]), S = newSVG(w, q, pn.H, 'A cloud of holes in a germanium rod and the signal at the needle'), svg = S.svg, fs = S.fs, s = t * 1e-6, o = ext(pn.P[0], { x0: -0.1, x1: 1, y0: 0, y1: 12, xl: 'place along the rod (cm)', yl: 'holes' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 1, 5), yt: [] })); [2, 20, 60, 120, 200].forEach(function (a) { if (a < t) fplot(svg, ax, o, function (x) { return n(x, a * 1e-6); }, { stroke: c.faint, 'stroke-width': 1.2 }); }); fplot(svg, ax, o, function (x) { return n(x, s); }, { stroke: BLUE, 'stroke-width': 3 }); line(svg, ax.X(XN), o.T + 14, ax.X(XN), o.B, RED, 2, '4 3'); txt(svg, ax.X(XN), o.T + 8, 'needle', { size: fs(10), fill: RED });
      var u = ext(pn.P[1], { x0: 0, x1: 200, y0: 0, y1: 5, xl: 'time (µs)', yl: 'signal at the needle' }), a2 = axes(svg, c, fs, ext(u, { xt: niceTicks(0, 200, 4), yt: [] })), mx = 0, tm = 0, i; for (i = 1; i <= 200; i++) { var v = n(XN, i * 1e-6); if (v > mx) { mx = v; tm = i; } } fplot(svg, a2, u, function (x) { return x <= 0 ? 0 : n(XN, x * 1e-6); }, { stroke: RED, 'stroke-width': 2.6 }); dot(svg, a2.X(t), a2.Y(Math.min(5, n(XN, s))), 6, RED, c.surface);
      out.innerHTML = 'After <strong>' + t + ' µs</strong> the middle of the cloud has moved ' + (E ? num(mu * E * s, 2) + ' cm' : 'nowhere') + ', it is about <strong>' + num(2 * Math.sqrt(2 * D * (s + 2e-6)), 2) + ' cm</strong> wide, and <strong>' + Math.round(100 * Math.exp(-s / (l * 1e-6))) + '%</strong> of the holes are still alive. ' + (mx < 0.15 ? 'At the needle hardly anything ever arrives.' : tm >= 200 ? 'The peak has not yet reached the needle after 200 µs.' : 'The peak passes the needle after ' + tm + ' µs.') + (E ? '' : ' Without a field it only spreads.') + NOTE + 'Holes in germanium: mobility 1,900 cm²/Vs, diffusion 49 cm²/s. Grey: earlier moments.</span>';
    }
    live(draw);
  }); };

  /* Figure: Hall effect */
  FIG['fig-el2-hall'] = function (figEl) { mk(figEl, function (q) {
    var k = 0, B = 0.3, I = 1, l = 16, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['n-type (electrons)', 'p-type (holes)', 'Copper'], function (i) { k = i; draw(); }); sld(ctr, 'el2-B', 'Magnetic field', -1, 1, 0.05, B, 'T', function (x) { B = x; draw(); }); sld(ctr, 'el2-I', 'Current', 0.1, 5, 0.1, I, 'mA', function (x) { I = x; draw(); }); sld(ctr, 'el2-n', 'Density: 10 to the …', 14, 19, 0.1, l, '', function (x) { l = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); var n = k === 2 ? 8.5e28 : Math.pow(10, l + 6), V = I * 1e-3 * B / (n * 1.602e-19 * 1e-4) * (k === 1 ? 1 : -1), c = C(), S = newSVG(w, q, 250, 'A strip with current in a magnetic field'), svg = S.svg, fs = S.fs, W = S.W, bw = Math.min(440, W - 90), x0 = (W - bw) / 2, y0 = 74, h = 96, i, up = B > 0, th = Math.abs(B) < 0.01 ? 0 : 1, col = k === 1 ? RED : BLUE, r = warm(5), nb = Math.max(1, Math.round(9 * Math.abs(B)));
      box(svg, x0, y0, bw, h, c.raised, 1, c.muted); for (i = 0; i < nb * 3; i++) { var px = x0 + bw * ((i % (nb)) + 0.5) / nb, py = y0 + 16 + 32 * Math.floor(i / nb); if (!th) break; el('circle', { cx: px, cy: py, r: 6, fill: 'none', stroke: c.faint, 'stroke-width': 1.3 }, svg); if (up) dot(svg, px, py, 1.8, c.faint); else { line(svg, px - 4, py - 4, px + 4, py + 4, c.faint, 1.3); line(svg, px - 4, py + 4, px + 4, py - 4, c.faint, 1.3); } }
      for (i = 0; i < 9; i++) { var x = x0 + bw * (i * 0.86 + (k === 1 ? 0.3 : 1.3) + 0.4 * r()) / 9, y = y0 + 18 + (h - 36) * r(), dn = up ? 1 : -1, bend = th * dn * Math.min(22, 8 + 20 * Math.abs(B)); y = Math.max(y0 + 14, Math.min(y0 + h - 14, y)); var dx = k === 1 ? 26 : -26, y2 = Math.max(y0 + 9, Math.min(y0 + h - 9, y + bend)); el('path', { d: 'M' + x + ' ' + y + 'q' + dx * 0.6 + ' 0 ' + dx + ' ' + (y2 - y), fill: 'none', stroke: col, 'stroke-width': 1.6 }, svg); dot(svg, x + dx, y2, 6.5, col); txt(svg, x + dx, y2 + 4, k === 1 ? '+' : '−', { size: 11, weight: 700, fill: '#fff' }); }
      if (th) { var lo = k === 1 ? '+ + + + +' : '− − − − −', hi = k === 1 ? '− − − − −' : '+ + + + +'; txt(svg, W / 2, y0 - 8, up ? hi : lo, { size: fs(13), weight: 700, fill: (k === 1) === up ? BLUE : RED }); txt(svg, W / 2, y0 + h + 18, up ? lo : hi, { size: fs(13), weight: 700, fill: (k === 1) === up ? RED : BLUE }); } arrow(svg, x0 + 10, 30, x0 + 120, 30, AMBER, 2.4); txt(svg, x0 + 126, 34, 'current', { anchor: 'start', size: fs(10.5), fill: AMBER }); txt(svg, W / 2, 236, !th ? 'no magnet' : up ? 'field points towards you' : 'field points away from you', { size: fs(10), fill: c.muted });
      out.innerHTML = 'Voltage of the bottom against the top: <strong>' + (th ? (V > 0 ? '+' : '') + eng(V, 'V') : '0 V') + '</strong>. ' + (!th ? 'Without a magnet nobody is pushed aside.' : (k === 1 ? 'The holes' : 'The electrons') + ' are pushed ' + (up ? 'down' : 'up') + ' and pile up there.' + (k === 2 ? ' Copper has so many electrons that they need only creep. Hall’s effect is tiny in metals.' : ' With the other type the sign would be the opposite.')) + NOTE + 'Strip 0.1 mm thick, density in carriers per cm³. The compass in a telephone has to detect 0.00005 tesla. The slider for the carriers has no effect on copper.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-el2'] = function (figEl) { quiz(figEl, [
    ['How fast do electrons drift in the cable of a lamp?', 'Less than a millimetre per second', 'At the speed of light', 'At the speed of sound', 'At walking pace', 'Yet the lamp comes on at once, because the push is fast.'],
    ['What is mobility?', 'Drift speed divided by the field', 'The number of electrons', 'The speed without a field', 'The resistance', 'In silicon about 1,400 cm²/Vs for electrons.'],
    ['What happens to electrons in silicon in very strong fields?', 'Their speed levels off', 'They become faster without limit', 'They stop', 'They turn into holes', 'At about 100 km/s.'],
    ['What drives diffusion?', 'Differences in concentration', 'A voltage', 'A magnet', 'Gravity', 'Like ink in water.'],
    ['What did Einstein’s relation link?', 'Drifting and spreading', 'Mass and energy', 'Light and heat', 'Current and magnetism', 'The factor is 26 millivolts at room temperature.'],
    ['What did Haynes and Shockley watch?', 'A cloud of holes that drifts, spreads and fades', 'The first laser', 'A solar cell', 'A magnet', 'In a rod of germanium.'],
    ['Where do electrons and holes usually recombine in silicon?', 'At flaws', 'Only in the light', 'At the contacts of the battery', 'In the vacuum', 'The flaw holds on to an electron until a hole comes by.'],
    ['What does the sign of the Hall voltage show?', 'Whether electrons or holes carry the current', 'The temperature', 'The colour of the crystal', 'The age of the sample', 'The magnet pushes both to the same side.'],
    ['Why is the Hall effect tiny in copper?', 'There are so many electrons that they only creep', 'Copper is not magnetic', 'Copper has holes', 'Copper is too hot', 'The fewer carriers, the larger the voltage.'],
    ['Where is there a Hall sensor?', 'In the compass of a telephone', 'In a candle', 'In a mechanical watch', 'In a thermos flask', 'It measures magnetic fields.']
  ]); };
})();
