/* ==========================================================================
   RNLearn — Semiconductors and Electronics | Power in Slices, Part 9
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
  var SER_PART = 9;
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
  var ERAS = [{ name: 'Before silicon', color: '#d97706' }, { name: 'Silicon switches', color: '#2563eb' }, { name: 'New crystals', color: '#0d9488' }];
  var EVENTS = [
    { year: '1902', icon: '🟣', era: 0, sec: 3, title: 'Mercury', text: 'Peter Cooper Hewitt finds that a lamp of mercury vapour lets current through in one direction only.' },
    { year: '1956', icon: '🥪', era: 1, sec: 3, title: 'Four layers', text: 'John Moll and colleagues publish the switch that leads to the thyristor.' },
    { year: '1976', icon: '🧮', era: 1, sec: 4, title: 'Chopped but calculable', text: 'David Middlebrook and Slobodan Ćuk average out the switching.' },
    { year: '1982', icon: '🔀', era: 1, sec: 5, title: 'The IGBT', text: 'Jayant Baliga and colleagues present a crystal that combines two kinds of transistor.' },
    { year: '1989', icon: '📏', era: 2, sec: 5, title: 'A yardstick', text: 'Jayant Baliga compares what different crystals could do as fast switches.' },
    { year: '1993', icon: '⚡', era: 2, sec: 5, title: 'Gallium nitride', text: 'Asif Khan and colleagues show a transistor with an especially fast layer of electrons.' },
    { year: '2017', icon: '🚗', era: 2, sec: 6, title: 'Into the car', text: 'With the Tesla Model 3, silicon carbide moves into an electric car made in large numbers.' }
  ];
  FIG['fig-el9-timeline'] = function (figEl) {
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
  /* Figure: linear dimming against switching */
  FIG['fig-el9-dim'] = function (figEl) { mk(figEl, function (q) {
    var k = 0, b = 25, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Half-open transistor', 'Fast switch'], function (i) { k = i; draw(); }); sld(ctr, 'el9-b', 'Power for the lamp', 1, 100, 1, b, '%', function (x) { b = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); var P = b / 100, v = Math.sqrt(P), c = C(), pn = panes(q, 2, 260, [1.3, 1]), S = newSVG(w, q, pn.H, 'Voltage at the lamp and heat in the transistor'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0, x1: 4, y0: 0, y1: 13.5, xl: 'time (ms)', yl: 'at the lamp (V)' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 4, 4), yt: niceTicks(0, 12, 4) })), Q = [], i; if (k === 0) Q = [[0, 12 * v], [4, 12 * v]]; else for (i = 0; i < 4; i++) Q.push([i, 12], [i + P, 12], [i + P, P < 1 ? 0 : 12], [i + 1, P < 1 ? 0 : 12], [i + 1, 12]); var F = Q.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }); if (k) F.pop(); shape(svg, F.concat([[ax.X(4), o.B], [ax.X(0), o.B]]), { fill: AMBER, 'fill-opacity': 0.25 }); poly(svg, k ? Q.slice(0, -1) : Q, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.8 });
      var L0 = [24 * (v - P), 24 * P * 0.015 + 0.05], u = ext(pn.P[1], { x0: 0, x1: 100, y0: 0, y1: 7, xl: 'power for the lamp (%)', yl: 'heat (W)' }), a2 = axes(svg, c, fs, ext(u, { xt: niceTicks(0, 100, 4), yt: niceTicks(0, 6, 3) })), f = [function (x) { return 24 * (Math.sqrt(x / 100) - x / 100); }, function (x) { return 0.36 * x / 100 + 0.05; }]; fplot(svg, a2, u, f[0], { stroke: RED, 'stroke-width': k ? 1.6 : 3 }); fplot(svg, a2, u, f[1], { stroke: GREEN, 'stroke-width': k ? 3 : 1.6 }); dot(svg, a2.X(b), a2.Y(f[k](b)), 6.5, k ? GREEN : RED, c.surface); legend(svg, [[RED, 'half open'], [GREEN, 'switching']], u.L + 8, u.T + 2, fs, c);
      out.innerHTML = 'The lamp receives ' + num(24 * P, 1) + ' W. The transistor heats up with <strong>' + num(L0[k], 2) + ' W</strong>. Efficiency: <strong>' + Math.round(100 * 24 * P / (24 * P + L0[k])) + '%</strong>. ' + (k ? 'It is on for ' + b + '% of the time.' : b === 25 ? 'This is the worst point: it gives off as much heat as the lamp receives.' : 'It takes ' + num(12 * (1 - v), 1) + ' V away from the lamp.') + NOTE + 'A lamp for 12 V and 24 W, calculated as a fixed resistor. The switch is drawn slow, with 1,000 cycles a second.</span>';
    }
    live(draw);
  }); };

  /* Figure: buck and boost converter */
  FIG['fig-el9-buck'] = function (figEl) { mk(figEl, function (q) {
    var k = 0, D = 0.42, l = 5.3, m = 1.34, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Down (buck)', 'Up (boost)'], function (i) { k = i; draw(); }); sld(ctr, 'el9-D', 'Switch is on for', 10, 80, 1, 42, '%', function (x) { D = x / 100; draw(); }); sld(ctr, 'el9-f', 'Cycles per second', 4.7, 6.3, 0.05, l, '', function (x) { l = x; draw(); }); sld(ctr, 'el9-L', 'Coil', 0, 2, 0.02, m, '', function (x) { m = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); var f = Math.pow(10, l), L = Math.pow(10, m) * 1e-6, V = 12, R = k ? 24 : 2.5, Cc = 22e-6; setVal(ctr, 'el9-f', eng(Number(f.toPrecision(2)), 'Hz')); setVal(ctr, 'el9-L', eng(Number(L.toPrecision(2)), 'H')); var T = 1 / f, st = 100, h = T / st, v = k ? V / (1 - D) : V * D, i = k ? v / R / (1 - D) : v / R, n = Math.ceil(60 + 6 * R * Cc * f), a, j, U = [], I = [], A = [], z = 0, mn = 1e9, mx = -1e9, i0 = 1e9, i1 = -1e9; for (a = 0; a < n + 4; a++) for (j = 0; j < st; j++) { var on = j < D * st, vl = k ? (on ? V : V - v) : (on ? V - v : -v); if (!on && i <= 0 && vl < 0) vl = 0; i = Math.max(0, i + vl * h / L); v += h / Cc * ((k && on ? 0 : i) - v / R); if (a >= n) { var t = (a - n) * T + j * h, sw = k ? (on ? 0 : i > 0 ? v : V) : (on ? V : i > 0 ? 0 : v); A.push([t * 1e6, sw]); U.push([t * 1e6, v]); I.push([t * 1e6, i]); z += v; mn = Math.min(mn, v); mx = Math.max(mx, v); i0 = Math.min(i0, i); i1 = Math.max(i1, i); } } z /= U.length;
      var c = C(), S = newSVG(w, q, 350, 'Voltages and coil current of a converter'), svg = S.svg, fs = S.fs, W = S.W, vm = Math.max(14, mx * 1.12), o = wide({ L: 50, R: W - 16, T: 28, B: 166, x0: 0, x1: 4e6 * T, y0: 0, y1: vm, xl: '', yl: 'volts' }, W, 740, 50), ax = axes(svg, c, fs, ext(o, { xt: [], yt: niceTicks(0, vm, 4) })); hline(svg, ax, o, V, c.faint); poly(svg, A, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 1.7 }); poly(svg, U, ax.X, ax.Y, { stroke: RED, 'stroke-width': 3.2 }); legend(svg, [[BLUE, 'after the switch'], [RED, 'output']], o.L + 4, 12, fs, c); var im = Math.max(0.5, i1 * 1.15), u = ext(o, { T: 194, B: 310, y0: 0, y1: im, xl: 'time (µs)', yl: 'coil (A)' }), a2 = axes(svg, c, fs, ext(u, { xt: niceTicks(0, 4e6 * T, 5), yt: niceTicks(0, im, 3) })); poly(svg, I, a2.X, a2.Y, { stroke: GREEN, 'stroke-width': 3 });
      var ds = i0 <= 1e-6; out.innerHTML = '12 volts become <strong>' + num(z, 1) + ' volts</strong>' + (ds ? '' : ' (rule: ' + (k ? '12/(1 − share)' : '12 × share') + ' = ' + num(k ? V / (1 - D) : V * D, 1) + ')') + '. The output wobbles by ' + eng(mx - mn, 'V') + ', the current in the coil between ' + num(i0, 1) + ' and ' + num(i1, 1) + ' A. ' + (ds ? 'The coil runs <strong>empty</strong> in every cycle, and the simple rule no longer holds. Take a larger coil or switch faster.' : (i1 - i0) > 0.6 * (i1 + i0) / 2 ? 'The current wobbles strongly.' : 'A smooth ride.') + NOTE + 'Without losses. Load ' + R + ' Ω, capacitor 22 µF. Dashed: the input.</span>';
    }
    live(draw);
  }); };

  /* Figure: switching losses of three materials */
  FIG['fig-el9-loss'] = function (figEl) { mk(figEl, function (q) {
    var M = [['Silicon (IGBT)', 14, 6e-4, BLUE], ['Silicon carbide', 8, 1.2e-4, AMBER], ['Gallium nitride', 7, 3e-5, GREEN]], l = 4.3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'el9-lf', 'Cycles per second', 3.7, 6.7, 0.05, l, '', function (x) { l = x; draw(); }); var out = readout(q);
    function draw() {
      var f = Math.pow(10, l); setVal(ctr, 'el9-lf', eng(Number(f.toPrecision(2)), 'Hz')); var c = C(), pn = panes(q, 2, 270, [1.6, 1]), S = newSVG(w, q, pn.H, 'Heat in a power switch against frequency'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 3.7, x1: 6.7, y0: 0.7, y1: 3, xl: 'cycles per second', yl: 'heat (W)' }), ax = axes(svg, c, fs, ext(o, { xt: [[4, '10 kHz'], [5, '100 kHz'], [6, '1 MHz']], yt: [[1, '10'], [2, '100'], [3, '1,000']] })); box(svg, o.L, o.T, o.R - o.L, ax.Y(2) - o.T, RED, 0.08); M.forEach(function (z) { var g = function (x) { return Math.log10(z[1] + z[2] * Math.pow(10, x)); }; fplot(svg, ax, o, g, { stroke: z[3], 'stroke-width': 3 }); if (g(l) < 3) dot(svg, ax.X(l), ax.Y(g(l)), 6, z[3], c.surface); }); line(svg, ax.X(l), o.B, ax.X(l), ax.Y(2), c.muted, 1.4, '4 3'); txt(svg, o.R - 6, o.T + 15, 'too hot', { anchor: 'end', size: fs(10), fill: RED }); vleg(svg, M.map(function (z) { return [z[3], z[0]]; }), o.L + 10, o.T + 8, fs, c.ink2);
      var P = pn.P[1], vol = 200 * 2e4 / f, s = Math.pow(vol, 1 / 3), px = 17 * s, cx = P.x + P.w / 2, y0 = P.B; box(svg, cx - px / 2, y0 - px, px, px, '#92400e', 0.8); for (var i = 0; i < 7; i++) line(svg, cx - px / 2 + (i + 0.5) * px / 7, y0 - px, cx - px / 2 + (i + 0.5) * px / 7, y0, '#f59e0b', Math.max(0.6, px / 16)); txt(svg, cx, y0 + 24, 'coil: about ' + num(s, 1) + ' cm wide', { size: fs(10.5), fill: c.ink2 });
      out.innerHTML = 'At ' + eng(Number(f.toPrecision(2)), 'Hz') + ' heat: ' + M.map(function (z) { var p = z[1] + z[2] * f; return z[0].replace(' (IGBT)', '') + ' <strong>' + (p >= 1000 ? 'over 1,000' : sig2(p)) + ' W</strong>'; }).join(', ') + '. ' + (14 + 6e-4 * f < 100 ? 'All three can cope.' : 8 + 1.2e-4 * f < 100 ? 'Silicon is out of the race.' : 7 + 3e-5 * f < 100 ? 'Only gallium nitride is still in the race.' : 'Now it is too hot for all three.') + NOTE + 'Typical orders of magnitude for one switch at 400 V and 10 A, that is up to 4 kW. The volume of the coil is assumed to shrink in proportion to the frequency. In reality it shrinks somewhat less.</span>';
    }
    live(draw);
  }); };

  /* Figure: inverter */
  FIG['fig-el9-inverter'] = function (figEl) { mk(figEl, function (q) {
    var f = 50, r = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'el9-m', 'Speed of the motor', 10, 50, 1, f, 'Hz', function (x) { f = x; draw(); }); sld(ctr, 'el9-c', 'Switches go at', 0.25, 5, 0.25, r, 'kHz', function (x) { r = x; draw(); }); var out = readout(q);
    function draw() {
      var a = 0.9 * f / 50, h = 1e-6, tau = 4e-3, n = Math.round(1 / f * Math.ceil(0.02 * f + 1) / h), V = [], I = [], i = 0, t, j, last = null, e = 0, p = 0, om = 2 * Math.PI * f, G = 1 / Math.hypot(1, om * tau), ph = Math.atan(om * tau); for (j = 0; j < n + 40000; j++) { t = (j - n) * h; var x = ((t * r * 1000) % 1 + 1) % 1, tri = 4 * Math.abs(x - 0.5) - 1, s = a * Math.sin(om * t), v = s > tri ? 1 : -1; i += h / tau * (v - i); if (j >= n) { if (v !== last) { if (last !== null) V.push([t * 1000, last]); V.push([t * 1000, v]); last = v; } if (j % 20 === 0) I.push([t * 1000, i]); var id = a * G * Math.sin(om * t - ph); e += (i - id) * (i - id); p += id * id; } } V.push([40, last]); var ru = 100 * Math.sqrt(e / p);
      var c = C(), S = newSVG(w, q, 340, 'Pulses of an inverter and the current in the motor'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 50, R: W - 16, T: 16, B: 146, x0: 0, x1: 40, y0: -1.15, y1: 1.15, xl: '', yl: 'voltage' }, W, 760, 50), ax = plotAxes(svg, c, fs, ext(o, { xt: [], yt: [[-1, '−'], [1, '+']] })); poly(svg, V, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': r > 2.5 ? 0.7 : 1.3 }); fplot(svg, ax, o, function (x) { return a * Math.sin(om * x / 1000); }, { stroke: AMBER, 'stroke-width': 2.8 }); var ym = 1.35 * a * G * Math.max(1, 1 + ru / 100), u = ext(o, { T: 172, B: 302, y0: -ym, y1: ym, xl: 'time (ms)', yl: 'motor current' }), a2 = plotAxes(svg, c, fs, ext(u, { xt: niceTicks(0, 40, 4), yt: [] })); poly(clipG(svg, u.L, u.T, u.R - u.L, u.B - u.T), I, a2.X, a2.Y, { stroke: RED, 'stroke-width': 2.4 });
      out.innerHTML = 'The motor turns with <strong>' + (30 * f).toLocaleString('en-GB') + ' revolutions a minute</strong>. There are ' + num(r * 1000 / f, 0) + ' cycles to each wave. The current departs from a pure sine by <strong>' + num(ru, ru < 10 ? 1 : 0) + '%</strong>. ' + (ru > 25 ? 'That jerks and heats the motor.' : ru > 8 ? 'Usable, but audible as a whine.' : 'Nearly smooth.') + NOTE + 'One of three phases, for a motor with four poles. Amber: the average that the pulses are meant to have. At lower speed the voltage is lowered too. Cars switch at about 10 kHz.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-el9'] = function (figEl) { quiz(figEl, [
    ['Why does a half-open transistor get hot?', 'There is voltage across it while current flows through it', 'It is too small', 'It moves', 'It glows', 'Voltage times current is heat.'],
    ['When does a switch lose almost nothing?', 'When it is fully on or fully off', 'When it is half open', 'When it is cold', 'Never', 'One of the two factors is then practically zero.'],
    ['What does the coil do in a converter?', 'It keeps the current flowing', 'It heats the output', 'It blocks direct current', 'It makes energy', 'Like a flywheel.'],
    ['A buck converter has 24 V at the input and is on for a quarter of the time. What comes out?', '6 V', '18 V', '96 V', '24 V', 'Input times share of time.'],
    ['How does a boost converter make a higher voltage?', 'The coil pushes on when the switch opens', 'With a larger battery', 'With two diodes', 'By heating', 'A coil resists every change of current.'],
    ['Why are modern chargers so small?', 'They switch faster and so need smaller coils', 'They have no transistor', 'They give less power', 'They are hollow', 'Less energy has to be stored per cycle.'],
    ['What does an IGBT combine?', 'Easy control and large current', 'Light and sound', 'Battery and lamp', 'Two motors', 'MOSFET at the input, bipolar transistor for the current.'],
    ['What is the advantage of a larger band gap?', 'The crystal withstands a stronger field', 'It is cheaper', 'It is lighter', 'It is transparent', 'So the layer can be thinner and loses less.'],
    ['How does an inverter make a sine wave?', 'With pulses of changing width', 'With a spinning wheel', 'With a quartz', 'With many batteries', 'The coils of the motor average them.'],
    ['What does the inverter do when an electric car brakes?', 'It charges the battery', 'It switches off', 'It heats the brakes', 'It turns on the lights', 'The motor becomes a generator.']
  ]); };
})();
