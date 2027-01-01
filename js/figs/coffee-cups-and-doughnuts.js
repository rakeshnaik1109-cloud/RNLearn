/* ==========================================================================
   RNLearn — Knots in Nature: Topological Physics and Photonics | Coffee Cups and Doughnuts, Part 1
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

  /* Topology series helpers */
  function box(svg, x, y, w, h, col, op, st) { return el('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), fill: col, 'fill-opacity': op === undefined ? 1 : op, stroke: st || 'none' }, svg); }
  function line(svg, x1, y1, x2, y2, col, w, da) { return el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': w || 1.5, 'stroke-dasharray': da || 'none' }, svg); }
  function shape(svg, P, attrs) { var a = { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') }; for (var k in attrs) a[k] = attrs[k]; return el('polygon', a, svg); }
  function clipO(svg, o) { return clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); }
  function maxOf(a) { var m = -Infinity, i; for (i = 0; i < a.length; i++) if (a[i] > m) m = a[i]; return m; }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function whole(n) { return Math.round(n).toLocaleString('en-US'); }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function toggles(ctr, names, on, cb) { var row = div('', ctr); row.style.cssText = ROW_CSS; return names.map(function (n, i) { var b = btn(n, row); b.classList.toggle('active', !!on[i]); b.addEventListener('click', function () { on[i] = on[i] ? 0 : 1; b.classList.toggle('active', !!on[i]); cb(i); }); return b; }); }
  function acts(ctr, names, cb) { var row = div('', ctr); row.style.cssText = ROW_CSS; return names.map(function (n, i) { var b = btn(n, row); b.addEventListener('click', function () { cb(i); }); return b; }); }
  // eigenvalues and eigenvectors of a real symmetric matrix (Jacobi), sorted by value: { e: [...], v: [vector, …] }
  function eigs(M) {
    var n = M.length, A = M.map(function (r) { return r.slice(); }), V = A.map(function (_, i) { return A.map(function (_, j) { return i === j ? 1 : 0; }); }), s, p, q, k;
    for (s = 0; s < 30; s++) {
      var off = 0; for (p = 0; p < n; p++) for (q = p + 1; q < n; q++) off += A[p][q] * A[p][q]; if (off < 1e-16) break;
      for (p = 0; p < n; p++) for (q = p + 1; q < n; q++) { var a = A[p][q]; if (Math.abs(a) < 1e-12) continue; var th = (A[q][q] - A[p][p]) / (2 * a), t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), z = t * c, x, y; for (k = 0; k < n; k++) { x = A[k][p]; y = A[k][q]; A[k][p] = c * x - z * y; A[k][q] = z * x + c * y; } var P = A[p], Q = A[q]; for (k = 0; k < n; k++) { x = P[k]; y = Q[k]; P[k] = c * x - z * y; Q[k] = z * x + c * y; } for (k = 0; k < n; k++) { x = V[k][p]; y = V[k][q]; V[k][p] = c * x - z * y; V[k][q] = z * x + c * y; } }
    }
    var o = A.map(function (_, i) { return i; }).sort(function (i, j) { return A[i][i] - A[j][j]; }); return { e: o.map(function (i) { return A[i][i]; }), v: o.map(function (i) { return V.map(function (r) { return r[i]; }); }) };
  }
  function zeros(n) { var a = [], i, j; for (i = 0; i < n; i++) { a.push([]); for (j = 0; j < n; j++) a[i].push(0); } return a; }
  // two-pane layout that stacks on phones: returns { S, a, b }
  function duo(w, q, H, label) { var W = w.clientWidth || q.clientWidth || 700, big = W >= 560, S = newSVG(w, q, big ? H : 2 * H - 16, label); return { S: S, big: big, a: big ? { L: 50, R: S.W * 0.5 - 12, T: 18, B: H - 46 } : { L: 46, R: S.W - 12, T: 18, B: H - 52 }, b: big ? { L: S.W * 0.5 + 54, R: S.W - 14, T: 18, B: H - 46 } : { L: 46, R: S.W - 12, T: H + 6, B: 2 * H - 62 } }; }
  function hsv(h) { h = ((h % 1) + 1) % 1; var f = function (n) { var k = (n + h * 6) % 6; return Math.round(235 - 190 * Math.max(0, Math.min(k, 4 - k, 1))); }; return 'rgb(' + f(5) + ',' + f(3) + ',' + f(1) + ')'; }
  function lim(o, x) { for (var k in x) o[k] = x[k]; return o; }
  /* Series map */
  var SER_PART = 1;
  var SER_SLUGS = ['coffee-cups-and-doughnuts', 'the-turn-that-stays', 'the-quantum-hall-staircase', 'a-chain-with-two-ends', 'the-number-that-cannot-change', 'insulators-with-metal-edges', 'light-that-cannot-turn-back', 'topological-lasers', 'vortices-and-skyrmions', 'from-ocean-waves-to-qubits'];
  var SER_PARTS = [
    ['Coffee Cups and Doughnuts', 'Counting what bending cannot change.'],
    ['The Turn That Stays', 'Go round a loop and come back turned.'],
    ['The Quantum Hall Staircase', 'Steps so exact that they define the ohm.'],
    ['A Chain with Two Ends', 'The simplest topological material.'],
    ['The Number That Cannot Change', 'Chern numbers and why edges conduct.'],
    ['Insulators with Metal Edges', 'Topology without a magnet.'],
    ['Light That Cannot Turn Back', 'One-way roads for microwaves and light.'],
    ['Topological Lasers', 'Lasing along an edge.'],
    ['Vortices and Skyrmions', 'Knots and whirls in light and magnets.'],
    ['From Ocean Waves to Qubits', 'The same idea in sea, sound and computers.']
  ];
  var SER_SHORT = ['Holes', 'Turn', 'Stairs', 'Chain', 'Chern', 'Edges', 'Light', 'Laser', 'Whirls', 'Beyond'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: the idea (Parts 1–2).'], [2, '#7c3aed', 'Purple: electrons (3–6).'], [6, '#d97706', 'Amber: light (7–8).'], [8, '#0d9488', 'Teal: whirls and the wider world (9–10).']];
  FIG['fig-tp-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Mathematics', color: '#2563eb' }, { name: 'Physics', color: '#7c3aed' }, { name: 'Today', color: '#0d9488' }];
  var EVENTS = [
    { year: '1736', icon: '🌉', era: 0, sec: 1, title: 'Seven bridges', text: 'Euler shows that only the connections count, not the distances.' },
    { year: '1750s', icon: '🧊', era: 0, sec: 4, title: 'Corners, edges, faces', text: 'Euler’s sum is 2 for every solid without a hole.' },
    { year: '1895', icon: '🍩', era: 0, sec: 5, title: 'Analysis situs', text: 'Henri Poincaré makes topology a subject of its own.' },
    { year: '1912', icon: '🦔', era: 0, sec: 5, title: 'The hedgehog', text: 'Brouwer publishes his proof that a ball cannot be combed.' },
    { year: '1973', icon: '🌀', era: 1, sec: 6, title: 'Melting by whirls', text: 'Kosterlitz and Thouless describe a new kind of phase transition.' },
    { year: '1980', icon: '🪜', era: 1, sec: 7, title: 'An exact staircase', text: 'The quantum Hall effect brings topology into the laboratory (Part 3).' },
    { year: '2016', icon: '🏅', era: 2, sec: 6, title: 'A Nobel Prize with a pretzel', text: 'The committee explains the prize with a bun, a bagel and a pretzel.' }
  ];
  FIG['fig-tp1-timeline'] = function (figEl) {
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
  /* Figure: wind */
  FIG['fig-tp1-wind'] = function (figEl) { mk(figEl, function (q) {
    var k = 0, px = 30, py = 0, wob = 35, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Once round', 'Twice round', 'Figure of eight', 'Five loops'], function (i) { k = i; set(i); draw(); }); set(0); sld(ctr, 'tp1-x', 'Post, sideways', -100, 100, 1, px, '', function (v) { px = v; draw(); }); sld(ctr, 'tp1-y', 'Post, up', -100, 100, 1, py, '', function (v) { py = v; draw(); }); sld(ctr, 'tp1-b', 'Bend the loop', 0, 100, 1, wob, '%', function (v) { wob = v; draw(); }); var out = readout(q);
    function at(t) { var a = 2 * Math.PI * t, b = wob / 100, r = 1 + 0.22 * b * Math.sin(3 * a + 1) + 0.13 * b * Math.cos(5 * a); if (k === 0) return [78 * r * Math.cos(a), 78 * r * Math.sin(a)]; if (k === 1) return [(62 + 26 * Math.cos(a)) * r * Math.cos(2 * a), (62 + 26 * Math.cos(a)) * r * Math.sin(2 * a)]; if (k === 2) return [88 * Math.sin(a) * r, 80 * Math.sin(2 * a) * r]; return [(40 * Math.cos(a) + 48 * Math.cos(-4 * a)) * (1 + 0.12 * b * Math.sin(2 * a)), (40 * Math.sin(a) + 48 * Math.sin(-4 * a)) * (1 + 0.12 * b * Math.cos(3 * a))]; }
    function draw() {
      var D = duo(w, q, 270, 'A loop round a post and the angle along it'), S = D.S, svg = S.svg, c = C(), fs = S.fs, o = D.a, cx = (o.L + o.R) / 2 - 16, cy = (o.T + o.B) / 2 + 8, s = Math.min((o.R - o.L) / 2, (o.B - o.T) / 2 + 6) / 105, P = [], A = [], n = 600, i, a0 = 0, tot = 0, near = 1e9; for (i = 0; i <= n; i++) { var p = at(i / n), dx = p[0] - px, dy = p[1] - py, a = Math.atan2(dy, dx); near = Math.min(near, Math.hypot(dx, dy)); if (i) { var d = a - a0; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI)); tot += d; } a0 = a; P.push([cx + s * p[0], cy - s * p[1]]); A.push([i / n, tot / (2 * Math.PI)]); }
      for (i = 0; i < 24; i++) line(svg, cx + s * px, cy - s * py, P[i * 25][0], P[i * 25][1], c.border, 1); polyline(svg, P, { stroke: BLUE, 'stroke-width': 3 }); for (i = 40; i < n; i += 120) arrow(svg, P[i - 4][0], P[i - 4][1], P[i + 4][0], P[i + 4][1], BLUE, 3, 12); dot(svg, cx + s * px, cy - s * py, 8, RED, c.surface); var W = Math.round(tot / (2 * Math.PI)), lo = Math.min(0, W) - 1, hi = Math.max(0, W) + 1, T = []; A.forEach(function (v) { lo = Math.min(lo, Math.floor(v[1])); hi = Math.max(hi, Math.ceil(v[1])); }); for (i = lo; i <= hi; i++) T.push([i, String(i).replace('-', '−')]); var ax = axes(svg, c, fs, lim(D.b, { x0: 0, x1: 1, y0: lo, y1: hi, xt: [[0, 'start'], [1, 'end']], yt: T, xl: 'along the loop', yl: 'turns seen from the post' })); hline(svg, ax, D.b, W, GREEN); poly(svg, A, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.6 }); dot(svg, ax.X(1), ax.Y(tot / (2 * Math.PI)), 6, GREEN, c.surface);
      out.innerHTML = 'The winding number is <strong>' + String(W).replace('-', '−') + '</strong>.<br>' + (near < 3 ? 'The loop is just touching the post. Here, and only here, the number can jump.' : W ? 'Bend the loop as you like: only if it crosses the post does the number change.' : 'The post is outside, or the turns cancel.') + NOTE + 'Plus is anticlockwise. Right: the angle as seen from the post, added up step by step. It always ends on a whole number.</span>';
    }
    live(draw);
  }); };

  /* Figure: holes */
  FIG['fig-tp1-holes'] = function (figEl) { mk(figEl, function (q) {
    var g = 1, n = 2, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp1-g', 'Holes', 0, 4, 1, g, '', function (v) { g = v; draw(); }); sld(ctr, 'tp1-n', 'Finer division', 1, 5, 1, n, '', function (v) { n = v; draw(); }); var out = readout(q);
    function draw() {
      // a slab of blocks (2g + 1) × 3 with every second block of the middle row missing; count cells of its surface
      var X = (2 * g + 1) * n, Y = 3 * n, Z = n, full = function (x, y, z) { if (x < 0 || y < 0 || z < 0 || x >= X || y >= Y || z >= Z) return false; var i = Math.floor(x / n), j = Math.floor(y / n); return !(j === 1 && i % 2 === 1); }, V = {}, E = {}, F = 0, x, y, z, k; function face(p, a, b) { F++; var P = [p, [p[0] + a[0], p[1] + a[1], p[2] + a[2]], [p[0] + a[0] + b[0], p[1] + a[1] + b[1], p[2] + a[2] + b[2]], [p[0] + b[0], p[1] + b[1], p[2] + b[2]]].map(String); P.forEach(function (s, i) { V[s] = 1; var t = P[(i + 1) % 4]; E[s < t ? s + '|' + t : t + '|' + s] = 1; }); } var ex = [1, 0, 0], ey = [0, 1, 0], ez = [0, 0, 1]; for (x = 0; x < X; x++) for (y = 0; y < Y; y++) for (z = 0; z < Z; z++) { if (!full(x, y, z)) continue; if (!full(x - 1, y, z)) face([x, y, z], ey, ez); if (!full(x + 1, y, z)) face([x + 1, y, z], ey, ez); if (!full(x, y - 1, z)) face([x, y, z], ex, ez); if (!full(x, y + 1, z)) face([x, y + 1, z], ex, ez); if (!full(x, y, z - 1)) face([x, y, z], ex, ey); if (!full(x, y, z + 1)) face([x, y, z + 1], ex, ey); }
      var v = Object.keys(V).length, e = Object.keys(E).length, c = C(), S = newSVG(w, q, 230, 'A body with holes'), svg = S.svg, fs = S.fs, u = Math.min((S.W - 40) / (X + Y * 0.45), 150 / (Y * 0.6 + Z)), W0 = u * (X + Y * 0.45), x0 = (S.W - W0) / 2, y0 = 18 + u * Y * 0.6, pj = function (a, b, d) { return [x0 + u * (a + 0.45 * (Y - b)), y0 - u * 0.6 * (Y - b) + u * (Z - d)]; }; function quad(A, col) { shape(svg, A, { fill: col, stroke: c.surface, 'stroke-width': 0.8 }); } for (y = 0; y < Y; y++) for (x = 0; x < X; x++) { if (!full(x, y, 0)) continue; if (!full(x, y + 1, 0)) for (z = 0; z < Z; z++) quad([pj(x, y + 1, z), pj(x + 1, y + 1, z), pj(x + 1, y + 1, z + 1), pj(x, y + 1, z + 1)], '#3b6fd6'); if (!full(x + 1, y, 0)) for (z = 0; z < Z; z++) quad([pj(x + 1, y, z), pj(x + 1, y + 1, z), pj(x + 1, y + 1, z + 1), pj(x + 1, y, z + 1)], '#274fa3'); quad([pj(x, y, Z), pj(x + 1, y, Z), pj(x + 1, y + 1, Z), pj(x, y + 1, Z)], '#86abf2'); }
      out.innerHTML = 'Corners ' + whole(v) + ' − edges ' + whole(e) + ' + faces ' + whole(F) + ' = <strong>' + String(v - e + F).replace('-', '−') + '</strong>.<br>Always 2 − 2 × ' + g + ' holes, however finely the surface is divided.' + NOTE + 'The figure really counts all corners, edges and faces of the surface, including the hidden ones.</span>';
    }
    live(draw);
  }); };

  /* Figure: comb */
  FIG['fig-tp1-comb'] = function (figEl) { mk(figEl, function (q) {
    var k = 0, r1 = 30, r2 = 25, w = div('', q), ctr = div('fig-controls', q), NM = ['Along the circles', 'From pole to pole', 'One point only', 'With saddles'], set = buttons(ctr, NM, function (i) { k = i; set(i); draw(); }); set(0); sld(ctr, 'tp1-r1', 'Turn', -180, 180, 2, r1, '°', function (v) { r1 = v; draw(); }); sld(ctr, 'tp1-r2', 'Tilt', -90, 90, 2, r2, '°', function (v) { r2 = v; draw(); }); var out = readout(q);
    // tangent fields on the unit ball and their zeros: [place, index]
    function fld(p) { var x = p[0], y = p[1], z = p[2]; if (k === 0) return [-y, x, 0]; if (k === 1) return [-z * x, -z * y, 1 - z * z]; if (k === 2) { var d = 1 - z + 1e-9, a = x / d, b = y / d, s = 1 + a * a + b * b; return [2 * (1 - a * a + b * b) / (s * s) * s / 2, -4 * a * b / (s * s) * s / 2, 4 * a / (s * s) * s / 2]; } var f = [x, 2 * y, 3 * z], t = x * f[0] + y * f[1] + z * f[2]; return [f[0] - t * x, f[1] - t * y, f[2] - t * z]; }
    var ZR = [[[[0, 0, 1], 1], [[0, 0, -1], 1]], [[[0, 0, 1], 1], [[0, 0, -1], 1]], [[[0, 0, 1], 2]], [[[1, 0, 0], 1], [[-1, 0, 0], 1], [[0, 1, 0], -1], [[0, -1, 0], -1], [[0, 0, 1], 1], [[0, 0, -1], 1]]];
    function rot(p) { var a = rad(r1), b = rad(r2), x = p[0] * Math.cos(a) - p[1] * Math.sin(a), y = p[0] * Math.sin(a) + p[1] * Math.cos(a), z = p[2]; return [x, y * Math.cos(b) - z * Math.sin(b), y * Math.sin(b) + z * Math.cos(b)]; }
    function draw() {
      var c = C(), S = newSVG(w, q, 290, 'A ball with hair'), svg = S.svg, fs = S.fs, R = 126, cx = S.W / 2, cy = 145, n = 420, i; el('circle', { cx: cx, cy: cy, r: R, fill: AMBER, 'fill-opacity': 0.13, stroke: c.border }, svg); for (i = 0; i < n; i++) { var z = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - z * z), a = i * 2.399963, p = [r * Math.cos(a), r * Math.sin(a), z], f = fld(p), m = Math.hypot(f[0], f[1], f[2]), P = rot(p); if (P[1] > 0.05) continue; var L = 0.13 * Math.min(1, m * 2.2) / (m || 1), F = rot([p[0] + L * f[0], p[1] + L * f[1], p[2] + L * f[2]]); var dp = -P[1]; var X = cx + R * P[0], Y = cy - R * P[2], X2 = cx + R * F[0], Y2 = cy - R * F[2]; var ln = line(svg, X, Y, X2, Y2, '#7c4a12', 1.8); ln.setAttribute('opacity', (0.25 + 0.75 * dp).toFixed(2)); dot(svg, X2, Y2, 1.7, '#7c4a12').setAttribute('opacity', (0.25 + 0.75 * dp).toFixed(2)); } var vis = 0; ZR[k].forEach(function (z) { var P = rot(z[0]); if (P[1] < 0.02) { vis++; var col = z[1] > 0 ? RED : BLUE; el('circle', { cx: cx + R * P[0], cy: cy - R * P[2], r: 12, fill: 'none', stroke: col, 'stroke-width': 2.5 }, svg); txt(svg, cx + R * P[0], cy - R * P[2] - 16, (z[1] > 0 ? '+' : '−') + Math.abs(z[1]), { size: fs(13), fill: col, weight: 700 }); } });
      out.innerHTML = '<strong>' + NM[k] + ':</strong> ' + plural(ZR[k].length, 'bald spot') + ' in all, ' + vis + ' of them in front.<br>Sum: ' + ZR[k].map(function (z) { return (z[1] > 0 ? '+' : '−') + Math.abs(z[1]); }).join(' ') + ' = <strong>2</strong>.' + NOTE + 'Dots: tips of the hairs. Red circles count plus, blue ones (saddles) minus. Turn the ball to find them all.</span>';
    }
    live(draw);
  }); };

  /* Figure: pairs */
  FIG['fig-tp1-pairs'] = function (figEl) { mk(figEl, function (q) {
    var d = 60, r = 25, px = 30, an = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp1-d', 'Distance of the whirls', 0, 100, 1, d, '', function (v) { d = v; draw(); }); sld(ctr, 'tp1-p', 'Your circle stands at', -60, 60, 1, px, '', function (v) { px = v; draw(); }); sld(ctr, 'tp1-r', 'Size of the circle', 5, 90, 1, r, '', function (v) { r = v; draw(); }); sld(ctr, 'tp1-an', 'Turn all arrows', 0, 360, 5, an, '°', function (v) { an = v; draw(); }); var out = readout(q);
    function ang(x, y) { return Math.atan2(y, x + d / 2) - Math.atan2(y, x - d / 2) + rad(an); }
    function draw() {
      var c = C(), S = newSVG(w, q, 270, 'Arrows with a vortex and an antivortex'), svg = S.svg, fs = S.fs, s = Math.min(1.9, S.W / 210), cx = S.W / 2, cy = 135, NX = Math.floor(S.W / 20 / 2), x, y, E = 0, pr = {}; for (y = -6; y <= 6; y++) for (x = -NX; x <= NX; x++) { var X = x * 20, Y = y * 20 + 0.01, a = ang(X / s + 0.01, Y / s); arrow(svg, cx + X - 7 * Math.cos(a), cy - Y + 7 * Math.sin(a), cx + X + 7 * Math.cos(a), cy - Y - 7 * Math.sin(a), hsv(a / (2 * Math.PI)), 2, 6); } if (d > 0) { dot(svg, cx - s * d / 2, cy, 8, RED, c.surface); dot(svg, cx + s * d / 2, cy, 8, BLUE, c.surface); } el('circle', { cx: cx + s * px, cy: cy, r: s * r, fill: 'none', stroke: c.ink, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, svg); var W = 0; if (d > 0) { if (Math.abs(px + d / 2) < r) W++; if (Math.abs(px - d / 2) < r) W--; }
      out.innerHTML = 'On your circle the arrows turn <strong>' + (W ? (W > 0 ? 'once with you (+1)' : 'once against you (−1)') : d > 0 && Math.abs(px + d / 2) < r ? 'forward and back again: 0' : 'not at all in total: 0') + '</strong>.<br>' + (d === 0 ? 'The two have met and are gone. The field is smooth.' : d < 20 ? 'Close together they almost cancel. Far away nothing is to be seen of them.' : 'The cost in energy grows with the distance. So they attract each other.') + NOTE + 'Red: vortex, blue: antivortex. Colour shows the direction of the arrow. Turning all arrows together changes nothing in the count.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-tp1'] = function (figEl) { quiz(figEl, [
    ['What does topology count?', 'Things that bending and stretching cannot change', 'Lengths', 'Angles', 'Weights', 'Such as the number of holes.'],
    ['Why is a coffee cup like a doughnut?', 'Both have exactly one hole', 'Both are round', 'Both are breakfast', 'Both weigh the same', 'The hole of the cup is in the handle.'],
    ['When can a winding number change?', 'Only if the loop crosses the point', 'If the loop is stretched', 'If the loop gets longer', 'At any time', 'Otherwise it stays the same whole number.'],
    ['What is corners − edges + faces for a cube?', '2', '0', '6', '12', '8 − 12 + 6.'],
    ['What happens to this sum with each hole?', 'It falls by 2', 'It rises by 1', 'It doubles', 'Nothing', 'For a frame it is 0.'],
    ['Can a hairy ball be combed flat?', 'No, there is always a whirl', 'Yes, with patience', 'Only if it is small', 'Only with short hair', 'The whirls always add up to 2.'],
    ['And a hairy doughnut?', 'Yes', 'No', 'Only the outside', 'Only half', 'Its Euler number is 0.'],
    ['How can a vortex vanish?', 'Together with an antivortex', 'By turning the arrows a little', 'By waiting', 'Not at all', 'Their numbers +1 and −1 cancel.'],
    ['What did Kosterlitz and Thouless describe in 1973?', 'A phase transition through whirls', 'The quantum Hall effect', 'The hedgehog theorem', 'A new metal', 'Below it the whirls are bound in pairs.'],
    ['Why are whole numbers sturdy in physics?', 'They cannot change a little', 'They are large', 'They are easy to measure', 'They are always positive', 'A small disturbance leaves them exactly as they are.']
  ]); };
})();
