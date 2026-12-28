/* ==========================================================================
   RNLearn — Flow: The Physics of Fluids | The Riddle of Turbulence, Part 9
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
  var SER_PART = 9;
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
  var ERAS = [{ name: 'First sightings', color: '#2563eb' }, { name: 'The cascade', color: '#0d9488' }, { name: 'Puffs and prizes', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1883', icon: '🖋️', era: 0, sec: 3, title: 'The torn thread', text: 'Osborne Reynolds sees flashes of disorder in his pipe.' },
    { year: '1922', icon: '🌪️', era: 1, sec: 4, title: 'A verse about whirls', text: 'Lewis Fry Richardson describes how big whirls feed small ones.' },
    { year: '1934', icon: '📜', era: 0, sec: 7, title: 'Rough solutions', text: 'Jean Leray proves that solutions exist, but not that they are smooth.' },
    { year: '1941', icon: '📉', era: 1, sec: 4, title: 'Minus five thirds', text: 'Andrei Kolmogorov finds the law of the cascade.' },
    { year: '1962', icon: '🚤', era: 1, sec: 4, title: 'Proof in the tide', text: 'Measurements in a channel off Vancouver Island confirm the law.' },
    { year: '2000', icon: '💰', era: 2, sec: 7, title: 'The prize', text: 'The Clay Institute offers a million dollars for an answer.' },
    { year: '2011', icon: '💨', era: 2, sec: 3, title: '2,040', text: 'Counting puffs in long pipes yields the border Reynolds had been looking for.' }
  ];
  FIG['fig-fl9-timeline'] = function (figEl) {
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
  /* Figure: puffs that decay or split */
  FIG['fig-fl9-puffs'] = function (figEl) { mk(figEl, function (q) {
    var Re = 2055, seed = 3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fl9-R', 'Reynolds number', 1900, 2150, 5, Re, '', function (v) { Re = v; draw(); }); var row = div('', ctr); row.style.cssText = ROW_CSS; btn('Draw lots again', row).addEventListener('click', function () { seed += 7; draw(); }); var out = readout(q);
    function lt(R) { return Math.exp(0.005556 * R - 8.499) / Math.LN10; } function ls(R) { return Math.exp(-0.003115 * R + 9.161) / Math.LN10; }
    function draw() {
      var c = C(), pn = panes(q, 2, 290, [1.1, 1]), S = newSVG(w, q, pn.H, 'Puffs in a pipe over time, and their mean lifetimes'), svg = S.svg, fs = S.fs, a = Math.pow(10, lt(Re)), b = Math.pow(10, ls(Re)), T = 2.5 * Math.min(a, b), r = warm(seed), p = pn.P[0], L = p.x + 14, R = p.x + p.w - 10, y0 = p.y + 40, y1 = p.y + 258, st = [], n = 0, alive = 0, i; for (i = 0; i < 8; i++) st.push([(i + 0.5) / 8, 0]); var g = clipG(svg, L, y0, R - L, y1 - y0); box(svg, L, y0, R - L, y1 - y0, BLUE, 0.07); function Y(t) { return y0 + (y1 - y0) * t / T; } while (st.length && n < 160) { var s = st.shift(), x = s[0], t = s[1], P = [[L + x * (R - L), Y(t)]], end = 0; n++; while (!end) { var td = -Math.log(1 - r()) * a, ts = -Math.log(1 - r()) * b, d = Math.min(td, ts, T / 60); x += 0.0035 * gauss(r); t += d; if (t >= T) { t = T; end = 1; alive++; } else if (d === td) end = 2; else if (d === ts && n + st.length < 150) st.push([x + (r() < 0.5 ? -1 : 1) * 0.035, t]); P.push([L + x * (R - L), Y(t)]); } polyline(g, P, { stroke: RED, 'stroke-width': 5, 'stroke-opacity': 0.75, 'stroke-linejoin': 'round' }); if (end === 2) dot(g, P[P.length - 1][0], P[P.length - 1][1], 3.5, c.ink); } arrow(svg, L, y0, L, y1 + 8, c.muted, 1.4); txt(svg, L + 2, y0 - 10, 'along the pipe →', { anchor: 'start', size: fs(10), fill: c.muted }); txt(svg, L + 8, y1 + 14, 'time', { anchor: 'start', size: fs(10), fill: c.muted });
      var o = ext(pn.P[1], { x0: 1900, x1: 2150, y0: 2, y1: 14, xl: 'Reynolds number', yl: 'mean time' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(1900, 2150, 4), yt: [[3, '10³'], [6, '10⁶'], [9, '10⁹'], [12, '10¹²']] })); fplot(svg, ax, o, lt, { stroke: BLUE, 'stroke-width': 2.6 }); fplot(svg, ax, o, ls, { stroke: RED, 'stroke-width': 2.6 }); txt(svg, ax.X(1905), ax.Y(5.3), 'until it dies', { anchor: 'start', size: fs(10), fill: BLUE, weight: 600 }); txt(svg, ax.X(1925), ax.Y(11.2) - 6, 'until it splits', { anchor: 'start', size: fs(10), fill: RED, weight: 600 }); vline(svg, ax, o, Re, c.muted); dot(svg, ax.X(Re), ax.Y(lt(Re)), 5, BLUE, c.surface); dot(svg, ax.X(Re), ax.Y(ls(Re)), 5, RED, c.surface);
      out.innerHTML = 'On average a puff dies after ' + sci(a, 1) + ' and splits after ' + sci(b, 1) + ' units of time. ' + (Math.abs(Re - 2040) < 8 ? 'Dying and splitting <strong>balance</strong>. Here lies the border.' : Re < 2040 ? 'It dies <strong>sooner</strong>. In the end the pipe is calm again.' : 'It splits <strong>sooner</strong>. The disorder spreads.') + ' Of 8 puffs there are now <strong>' + alive + '</strong>.' + NOTE + 'One unit is the time in which the water moves on by one pipe width. The picture shows ' + sci(T, 1) + ' units and moves with the puffs. Curves: fits to measurements, Avila et al. 2011. Black: a puff dies.</span>';
    }
    live(draw);
  }); };

  /* Figure: spectrum and a synthetic field */
  FIG['fig-fl9-cascade'] = function (figEl) { mk(figEl, function (q) {
    var x = 4, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fl9-x', 'Reynolds number: 10 to the …', 1.5, 7, 0.1, x, '', function (v) { x = v; draw(); }); var out = readout(q);
    // model spectrum: k in units of 1/L, e = eta/L
    function E(k, e) { var kn = k * e; return Math.pow(k, -5 / 3) * Math.pow(k / Math.sqrt(k * k + 6.78), 11 / 3) * Math.exp(-5.2 * (Math.pow(Math.pow(kn, 4) + 0.0256, 0.25) - 0.4)); }
    function draw() {
      var Re = Math.pow(10, x), e = Math.pow(Re, -0.75), c = C(), pn = panes(q, 2, 290, [1, 1.15]), S = newSVG(w, q, pn.H, 'A field of whirls of many sizes, and the energy at each size'), svg = S.svg, fs = S.fs, p = pn.P[0], n = 128, sz = Math.min(p.w - 12, 262), M = 190, F = new Float32Array(n * n), r = warm(11), m, i, j, CX = new Float32Array(n), SX = new Float32Array(n); for (m = 0; m < M; m++) { var u = (m + 0.5) / M, kk = Math.pow(60, u), th = 2 * Math.PI * r(), ph = 2 * Math.PI * r(), q0 = 2 * Math.PI / 2.6, k = q0 * kk, A = Math.sqrt(E(k, e) * k); if (A < 1e-4) continue; var kx = k * Math.cos(th) * 2.6 / n, ky = k * Math.sin(th) * 2.6 / n; for (i = 0; i < n; i++) { CX[i] = Math.cos(kx * i + ph); SX[i] = Math.sin(kx * i + ph); } for (j = 0; j < n; j++) { var cy = A * Math.cos(ky * j), sy = A * Math.sin(ky * j), ro = j * n; for (i = 0; i < n; i++) F[ro + i] += CX[i] * cy - SX[i] * sy; } } var s2 = 0; for (i = 0; i < F.length; i++) s2 += F[i] * F[i]; s2 = Math.sqrt(s2 / F.length) * 2.1; raster(svg, p.x + (p.w - sz) / 2, p.y + 12, sz, sz, n, n, function (i, j) { var v = Math.max(-1, Math.min(1, F[j * n + i] / s2)), t = Math.abs(v), e = v > 0 ? [37, 99, 235] : [220, 38, 38]; return [240 + (e[0] - 240) * t, 240 + (e[1] - 240) * t, 244 + (e[2] - 244) * t]; });
      var o = ext(pn.P[1], { x0: -0.5, x1: 6, y0: -11, y1: 0.4, xl: 'size of the whirl', yl: 'energy' }), ax = axes(svg, c, fs, ext(o, { xt: [[0, '1'], [2, '1/100'], [4, '1/10,000']], yt: [[0, '1'], [-5, '10⁻⁵'], [-10, '10⁻¹⁰']] })); var a0 = Math.log10(E(3, e)); fplot(svg, ax, o, function (v) { return -1.1 - 5 / 3 * (v - 0.8); }, { stroke: c.muted, 'stroke-width': 1.3, 'stroke-dasharray': '5 4' }); fplot(svg, ax, o, function (v) { var y = Math.log10(E(Math.pow(10, v), e) + 1e-99); return y < -11 ? NaN : y; }, { stroke: BLUE, 'stroke-width': 3 }); txt(svg, ax.X(3.4), ax.Y(-3.4), 'slope −5/3', { size: fs(10), fill: c.muted, anchor: 'start' }); var xe = -Math.log10(e); if (xe < 5.9) { vline(svg, ax, o, xe, RED); txt(svg, ax.X(xe) + (xe > 1.8 ? -5 : 5), o.B - 8, 'smallest whirls', { size: fs(9.5), fill: RED, anchor: xe > 1.8 ? 'end' : 'start' }); }
      out.innerHTML = 'At a Reynolds number of <strong>' + (Re < 1e6 ? Number(Re.toPrecision(2)).toLocaleString('en-GB') : sci(Re, 1)) + '</strong> the smallest whirls are about <strong>' + Number((1 / e).toPrecision(2)).toLocaleString('en-GB') + ' times</strong> smaller than the largest. ' + (x < 2.6 ? 'Friction reaches almost up to the large whirls. There is no room for a cascade.' : x < 4.5 ? 'In between a <strong>straight stretch</strong> appears: the cascade.' : 'The cascade is long. The picture can no longer show its finest whirls.') + NOTE + 'Colours: one part of the velocity, forwards or backwards. The picture is put together from random waves with this spectrum. Real turbulence has sharper threads. Vertical: energy per wave number.</span>';
    }
    live(draw);
  }); };

  /* Figure: diffusion against turbulence */
  FIG['fig-fl9-mixing'] = function (figEl) { mk(figEl, function (q) {
    var Q = [{ n: 'Cell', L: 1e-5, D: 1e-9, u: 0 }, { n: 'Cup of coffee', L: 0.04, D: 5e-10, u: 0.05 }, { n: 'Perfume in a room', L: 5, D: 1e-5, u: 0.1 }, { n: 'Engine cylinder', L: 0.08, D: 2e-5, u: 10 }, { n: 'Smoke over a town', L: 1000, D: 1e-5, u: 1 }], k = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a.n; }), function (i) { k = i; draw(); }), out = readout(q);
    function draw() {
      set(k); var a = Q[k], c = C(), S = newSVG(w, q, 310, 'Mixing time against distance, with and without whirls'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 74, R: W - 16, T: 14, B: 264, x0: -6, x1: 4, y0: -4, y1: 14, xl: 'distance', yl: '' }, W, 680, 66), ax = axes(svg, c, fs, ext(o, { xt: [[-6, '1 µm'], [-3, '1 mm'], [0, '1 m'], [3, '1 km']], yt: [[-3, '1 ms'], [0, '1 s'], [3.56, '1 hour'], [7.5, '1 year'], [13.5, 'a million y.']] })), td = a.L * a.L / a.D, tt = a.u ? a.L / a.u : 0, lx = Math.log10(a.L); fplot(svg, ax, o, function (v) { return 2 * v - Math.log10(a.D); }, { stroke: BLUE, 'stroke-width': 2.8 }); if (a.u) fplot(svg, ax, o, function (v) { var Lk = Math.pow(10, v), Rm = Lk * a.u / (a.D > 1e-7 ? 1.5e-5 : 1e-6); return Rm > 300 ? Math.log10(Lk / a.u) : NaN; }, { stroke: RED, 'stroke-width': 2.8 }); vline(svg, ax, o, lx, c.muted); dot(svg, ax.X(lx), ax.Y(Math.log10(td)), 6, BLUE, c.surface); if (a.u) dot(svg, ax.X(lx), ax.Y(Math.log10(tt)), 6, RED, c.surface); legend(svg, [[BLUE, 'only diffusion']].concat(a.u ? [[RED, 'with whirls']] : []), o.L + 14, o.T + 14, fs, c);
      out.innerHTML = '<strong>' + a.n + '</strong> (' + len(a.L) + '): by diffusion alone about <strong>' + duration(td) + '</strong>. ' + (a.u ? 'With whirls of ' + speed(a.u) + ' about <strong>' + duration(tt) + '</strong> for one turn, and complete mixing after a few turns. That is ' + (td / tt > 1e6 ? sci(td / tt, 1) : Number((td / tt).toPrecision(1)).toLocaleString('en-GB')) + ' times faster.' : 'At this size diffusion is quick enough. Turbulence could not exist here anyway: the Reynolds number is far too small.') + NOTE + 'Estimates: distance²/D against distance/speed. The red line begins where the Reynolds number is large enough for whirls.</span>';
    }
    live(draw);
  }); };

  /* Figure: cost of direct simulation */
  FIG['fig-fl9-bill'] = function (figEl) { mk(figEl, function (q) {
    var Q = [['Pipe in the lab', 4], ['Golf ball', 5.3], ['Car', 7], ['Airliner', 7.9], ['Thundercloud', 9.5]], k = 2, x = 7, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a[0]; }), function (i) { k = i; x = Q[i][1]; setR(q, 'fl9-b', x); setVal(q, 'fl9-b', num(x, 1)); draw(); }); sld(ctr, 'fl9-b', 'Reynolds number: 10 to the …', 3, 10, 0.1, x, '', function (v) { x = v; k = -1; draw(); }); var out = readout(q);
    function lt(v) { return 3 * v + 3 - 18; }
    function draw() {
      set(k); var c = C(), S = newSVG(w, q, 310, 'Calculating time against Reynolds number'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 82, R: W - 16, T: 14, B: 264, x0: 3, x1: 10, y0: -7, y1: 16, xl: 'Reynolds number', yl: '' }, W, 680, 74), ax = axes(svg, c, fs, ext(o, { xt: [[4, '10⁴'], [6, '10⁶'], [8, '10⁸'], [10, '10¹⁰']], yt: [[-6, '1 µs'], [0, '1 s'], [4.94, '1 day'], [9.5, '100 years'], [15.5, '100 million y.']] })); box(svg, o.L, ax.Y(6.5), o.R - o.L, o.B - ax.Y(6.5), GREEN, 0.1); txt(svg, o.R - 6, o.B - 10, 'feasible', { anchor: 'end', size: fs(10), fill: GREEN, weight: 600 }); fplot(svg, ax, o, lt, { stroke: BLUE, 'stroke-width': 3 }); Q.forEach(function (a) { dot(svg, ax.X(a[1]), ax.Y(lt(a[1])), 4.5, c.ink2); txt(svg, ax.X(a[1]) - 8, ax.Y(lt(a[1])) - 6, a[0], { anchor: 'end', size: fs(10), fill: c.ink2 }); }); dot(svg, ax.X(x), ax.Y(lt(x)), 7, RED, c.surface); var N = Math.pow(10, 2.25 * x), t = Math.pow(10, lt(x)), mem = N * 100 / 1e15;
      out.innerHTML = (k >= 0 ? '<strong>' + Q[k][0] + '</strong>: ' : '') + 'Reynolds number ' + sci(Math.pow(10, x), 1) + '. About <strong>' + sci(N, 1) + ' cells</strong> and ' + sci(Math.pow(10, 0.75 * x), 1) + ' steps, together about <strong>' + duration(t) + '</strong> of calculating. ' + (mem > 20 ? 'But the memory of the computer would not be large enough: ' + sci(mem, 1) + ' petabytes would be needed.' : 'It would fit into the memory.') + NOTE + 'Rough estimate: cells = Re^(9/4), steps = Re^(3/4), 1,000 operations per cell and step, 10¹⁸ operations per second without any loss. Real programs reach far less.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-fl9'] = function (figEl) { quiz(figEl, [
    ['What is a puff in a pipe?', 'A patch of turbulence between calm water', 'A bubble of air', 'A kind of valve', 'A crack', 'Puffs drift along, die or split.'],
    ['What happens above a Reynolds number of about 2,040 in a pipe?', 'Puffs split sooner than they die', 'The water boils', 'The pipe bursts', 'All flow stops', 'So the disorder spreads.'],
    ['What is the energy cascade?', 'Large whirls feed smaller and smaller ones', 'A waterfall', 'A row of pumps', 'Heat turning into whirls', 'At the end friction turns it into heat.'],
    ['Who wrote the verse about big and little whirls?', 'Lewis Fry Richardson', 'William Shakespeare', 'Andrei Kolmogorov', 'Lord Kelvin', 'In his book of 1922 on calculating the weather.'],
    ['Which exponent did Kolmogorov find for the spectrum?', 'Minus five thirds', 'Minus one', 'Two', 'Pi', 'It follows from the energy passed on alone.'],
    ['How does the time for diffusion grow with distance?', 'With the square', 'Proportionally', 'Not at all', 'With the square root', 'That is why it is hopeless in a cup without stirring.'],
    ['Why can one not simply calculate an airliner completely?', 'Smallest and largest whirls are too far apart in size', 'The equations are unknown', 'It is forbidden', 'Computers cannot multiply', 'The work grows with about the cube of the Reynolds number.'],
    ['What is a turbulence model?', 'A rule that replaces the small whirls', 'A plastic toy', 'A photograph', 'An exact solution', 'Every one is good at something, none at everything.'],
    ['What is the million-dollar question?', 'Whether the solutions always remain smooth in three dimensions', 'Who invented the pipe', 'How to stop all wind', 'What water is made of', 'In two dimensions it has been answered: yes.'],
    ['What can be predicted about turbulence?', 'Averages and the spectrum', 'Every single whirl', 'Nothing', 'Only the colour', 'Details are chaotic, averages are reliable.']
  ]); };
})();
