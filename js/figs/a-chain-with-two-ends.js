/* ==========================================================================
   RNLearn — Knots in Nature: Topological Physics and Photonics | A Chain with Two Ends, Part 4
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
  var SER_PART = 4;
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
  var ERAS = [{ name: 'Chemistry', color: '#16a34a' }, { name: 'Theory', color: '#2563eb' }, { name: 'Rebuilt', color: '#d97706' }];
  var EVENTS = [
    { year: '1976', icon: '🧪', era: 0, sec: 1, title: 'Jackiw and Rebbi', text: 'In particle physics, a twist in a field is found to bind a state at zero energy.' },
    { year: '1977', icon: '⚡', era: 0, sec: 1, title: 'Plastic that conducts', text: 'Shirakawa, MacDiarmid and Heeger make polyacetylene conduct.' },
    { year: '1979', icon: '🔗', era: 1, sec: 1, title: 'SSH', text: 'Su, Schrieffer and Heeger publish their chain.' },
    { year: '1983', icon: '🌀', era: 1, sec: 6, title: 'The pump', text: 'David Thouless predicts transport in whole numbers.' },
    { year: '2013', icon: '❄️', era: 2, sec: 4, title: 'Measured directly', text: 'With ultracold atoms in Munich the phase of the chain is measured.' },
    { year: '2016', icon: '🔩', era: 2, sec: 6, title: 'The pump runs', text: 'In Munich and Kyoto atoms are carried in whole steps.' },
    { year: '2017', icon: '💡', era: 2, sec: 7, title: 'A laser at the end', text: 'Light lases in the end state of a chain (Part 8).' }
  ];
  FIG['fig-tp4-timeline'] = function (figEl) {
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
  function ssh(n, v, w, rl, rs, on) { var N = 2 * n, H = zeros(N), i; for (i = 0; i < N - 1; i++) { var t = (i % 2 ? w : v) + (rl ? rl[i] : 0); H[i][i + 1] = H[i + 1][i] = t; } for (i = 0; i < N; i++) H[i][i] = (rs ? rs[i] : 0) + (on ? (i % 2 ? -on : on) : 0); return H; }
  function chainPic(svg, c, x0, W, y, psi, v, w, fs) { var N = psi.length, dx = W / N, i, X = function (i) { return x0 + dx * (i + 0.5); }, m = maxOf(psi.map(Math.abs)); for (i = 0; i < N - 1; i++) { var t = i % 2 ? w : v; line(svg, X(i), y, X(i + 1), y, i % 2 ? AMBER : GREEN, Math.max(0.6, 5 * t)); } for (i = 0; i < N; i++) { var a = psi[i] / (m || 1); if (Math.abs(a) > 0.02) line(svg, X(i), y, X(i), y - 46 * a, a > 0 ? RED : BLUE, Math.max(3, dx * 0.35)); dot(svg, X(i), y, Math.min(5, dx * 0.32), i % 2 ? c.ink2 : c.surface, c.ink2); } }

  /* Figure: chain */
  FIG['fig-tp4-chain'] = function (figEl) { mk(figEl, function (q) {
    var v = 50, u = 100, k = 10, n = 10, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp4-v', 'Link within a pair (green)', 0, 150, 1, v, '', function (x) { v = x; draw(); }); sld(ctr, 'tp4-w', 'Link between pairs (amber)', 0, 150, 1, u, '', function (x) { u = x; draw(); }); sld(ctr, 'tp4-k', 'State', 1, 20, 1, k, '', function (x) { k = x; draw(); }); var out = readout(q);
    function draw() {
      setVal(ctr, 'tp4-v', (v / 100).toFixed(2)); setVal(ctr, 'tp4-w', (u / 100).toFixed(2)); var R = eigs(ssh(n, v / 100, u / 100)), c = C(), S = newSVG(w, q, 320, 'Energy levels and the chosen state'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 170, x0: 0.5, x1: 20.5, y0: -3, y1: 3, xl: 'state number', yl: 'energy' }, S.W, 700, 50), ax = axes(svg, c, fs, ext(o, { xt: [1, 5, 10, 15, 20].map(function (x) { return [x, x]; }), yt: niceTicks(-3, 3, 3) })); R.e.forEach(function (e, i) { var z = Math.abs(e) < 0.5 * Math.abs(u - v) / 100 && u > v; dot(svg, ax.X(i + 1), ax.Y(e), i + 1 === k ? 7 : 4.5, i + 1 === k ? RED : z ? GREEN : BLUE, c.surface); }); chainPic(svg, c, o.L - 10, o.R - o.L + 10, 262, R.v[k - 1], v / 100, u / 100, fs); var e = R.e[k - 1], p = R.v[k - 1].map(function (x) { return x * x; }), end = p[0] + p[1] + p[18] + p[19];
      out.innerHTML = 'State ' + k + ': energy <strong>' + num(Math.abs(e) < 5e-3 ? 0 : e, 2) + '</strong>, ' + Math.round(100 * end) + '% of it in the two outermost pairs.<br>' + (u > v ? 'The pairs hold on to their neighbours. States 10 and 11 are left over at the ends' + (u < v * 1.35 ? ', but still reach far inward.' : '.') : u === v ? 'Both links are equal: the gap is closed.' : 'Everybody has a partner. There is a gap and nothing in it.') + NOTE + 'Ten pairs. Below: the strength of the wave on each atom, up or down. An end state belongs half to each end, because both have the same energy.</span>';
    }
    live(draw);
  }); };

  /* Figure: loop */
  FIG['fig-tp4-loop'] = function (figEl) { mk(figEl, function (q) {
    var v = 60, u = 100, k = 30, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp4-lv', 'Link within a pair', 0, 150, 1, v, '', function (x) { v = x; draw(); }); sld(ctr, 'tp4-lw', 'Link between pairs', 0, 150, 1, u, '', function (x) { u = x; draw(); }); sld(ctr, 'tp4-lk', 'Wave', -100, 100, 1, k, '', function (x) { k = x; draw(); }); var out = readout(q);
    function draw() {
      setVal(ctr, 'tp4-lv', (v / 100).toFixed(2)); setVal(ctr, 'tp4-lw', (u / 100).toFixed(2)); setVal(ctr, 'tp4-lk', (k / 100).toFixed(2) + ' π'); var D = duo(w, q, 270, 'The arrow for each wavelength and the two bands'), S = D.S, svg = S.svg, c = C(), fs = S.fs, o = D.a, cx = (o.L + o.R) / 2 - 20, cy = (o.T + o.B) / 2 + 8, s = Math.min((o.R - o.L) / 2, (o.B - o.T) / 2 + 8) / 2.6, V = v / 100, U = u / 100, a = Math.PI * k / 100, E = function (a) { return Math.sqrt(V * V + U * U + 2 * V * U * Math.cos(a)); }; s = s * 2.6 / Math.max(1.5, V + U) * 0.95; var X = function (x) { return cx + s * (x - 0.3); }, Y = function (y) { return cy - s * y; }; line(svg, o.L, Y(0), o.R, Y(0), c.border, 1); line(svg, X(0), o.T - 6, X(0), o.B + 20, c.border, 1); el('circle', { cx: X(V), cy: Y(0), r: s * U, fill: U > V ? GREEN : c.muted, 'fill-opacity': 0.08, stroke: BLUE, 'stroke-width': 2.8 }, svg); var tx = V + U * Math.cos(a), ty = U * Math.sin(a); arrow(svg, X(0), Y(0), X(tx), Y(ty), AMBER, 2.6, 10); dot(svg, X(0), Y(0), 7, RED, c.surface); dot(svg, X(V), Y(0), 3, BLUE); dot(svg, X(tx), Y(ty), 5, AMBER, c.surface);
      var ax = axes(svg, c, fs, lim(D.b, { x0: -1, x1: 1, y0: -3, y1: 3, xt: [[-1, '−π'], [0, '0'], [1, 'π']], yt: niceTicks(-3, 3, 3), xl: 'wave number', yl: 'energy' })); [1, -1].forEach(function (g) { fplot(svg, ax, D.b, function (x) { return g * E(Math.PI * x); }, { stroke: PURPLE, 'stroke-width': 2.6 }); dot(svg, ax.X(k / 100), ax.Y(g * E(a)), 5, AMBER, c.surface); }); out.innerHTML = 'Winding number <strong>' + (U > V ? '1' : U === V ? 'undefined' : '0') + '</strong>, gap ' + (2 * Math.abs(U - V)).toFixed(2) + '.<br>' + (U > V ? 'The circle goes round the red post: one state at each end.' : U === V ? 'The circle passes through the post, and the gap is closed.' : 'The post is outside: no states at the ends.') + NOTE + 'Left: the arrow for the chosen wave (amber). Its length is the energy. If the wave runs through all values, the tip goes round the blue circle once.</span>';
    }
    live(draw);
  }); };

  /* Figure: dirt */
  FIG['fig-tp4-dirt'] = function (figEl) { mk(figEl, function (q) {
    var l = 30, s = 0, sd = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp4-dl', 'Links uneven', 0, 100, 5, l, '%', function (x) { l = x; draw(); }); sld(ctr, 'tp4-ds', 'Atoms uneven', 0, 100, 5, s, '%', function (x) { s = x; draw(); }); acts(ctr, ['Other chains'], function () { sd++; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 280, 'Levels of twelve disordered chains'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 232, x0: 0, x1: 12, y0: -2.4, y1: 2.4, xl: 'twelve chains, each with different disorder', yl: 'energy' }, S.W, 760, 50), ax = axes(svg, c, fs, ext(o, { xt: [], yt: niceTicks(-2, 2, 4) })), g = clipO(svg, o), m, r = warm(sd * 5), dev = 0, far = 0, bw = ax.X(0.8) - ax.X(0); for (m = 0; m < 12; m++) { var rl = [], rs = [], i; for (i = 0; i < 24; i++) { rl.push((r() - 0.5) * l / 100 * 0.9); rs.push((r() - 0.5) * s / 100 * 1.4); } var R = eigs(ssh(12, 0.45, 1, rl, rs)); R.e.forEach(function (e, j) { var p = R.v[j], en = p[0] * p[0] + p[1] * p[1] + p[2] * p[2] + p[21] * p[21] + p[22] * p[22] + p[23] * p[23], z = en > 0.6; line(g, ax.X(m + 0.1), ax.Y(e), ax.X(m + 0.1) + bw, ax.Y(e), z ? RED : BLUE, z ? 2.6 : 1.3); if (z && Math.abs(j - 11.5) < 1) dev = Math.max(dev, Math.abs(e)); }); } hline(svg, ax, o, 0, c.muted);
      out.innerHTML = (dev < 0.02 ? '<strong>All end states lie at zero</strong>, although every chain is different.' : 'The end states wander by up to <strong>' + dev.toFixed(2) + '</strong>.') + '<br>' + (s === 0 ? 'Uneven links keep the symmetry between A and B.' : 'Uneven atoms break the symmetry. The states are still at the ends, but no longer at zero.') + NOTE + 'Red: states with more than 60% of their weight in the outermost atoms. Twelve pairs each, links 0.45 and 1 on average.</span>';
    }
    live(draw);
  }); };

  /* Figure: pump */
  FIG['fig-tp4-pump'] = function (figEl) { mk(figEl, function (q) {
    var t = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp4-t', 'Cycle', 0, 200, 1, t, '', function (x) { t = x; draw(); }); var out = readout(q), n = 9, L = null;
    function par(t) { var a = 2 * Math.PI * t; return [0.5 * (1 + Math.cos(a)) + 0.05, 0.5 * (1 - Math.cos(a)) + 0.05, 0.9 * Math.sin(a)]; }
    // centre of an electron within its pair from the phase sum over all waves (Wannier centre)
    function centre(t) { var p = par(t), M = 60, re = 1, im = 0, la = null, fi = null, i; for (i = 0; i <= M; i++) { var k = 2 * Math.PI * i / M, hx = p[0] + p[1] * Math.cos(k), hy = p[1] * Math.sin(k), hz = p[2], E = Math.sqrt(hx * hx + hy * hy + hz * hz), u = hz > 0 ? [-(hx), hy, E + hz, 0] : [hz - E, 0, hx, hy], m = Math.sqrt(u[0] * u[0] + u[1] * u[1] + u[2] * u[2] + u[3] * u[3]); u = u.map(function (x) { return x / m; }); if (i === M) u = fi; if (la) { var R = la[0] * u[0] + la[1] * u[1] + la[2] * u[2] + la[3] * u[3], I = la[0] * u[1] - la[1] * u[0] + la[2] * u[3] - la[3] * u[2], z = [re * R - im * I, re * I + im * R], h = Math.hypot(z[0], z[1]) || 1; re = z[0] / h; im = z[1] / h; } else fi = u; la = u; } return -Math.atan2(im, re) / (2 * Math.PI); }
    function track() { if (L) return L; L = [0]; var i, a = centre(0), x = 0; for (i = 1; i <= 100; i++) { var b = centre(i / 100), d = b - a; d -= Math.round(d); x += d; a = b; L.push(x); } return L; }
    function draw() {
      setVal(ctr, 'tp4-t', (t / 100).toFixed(2)); var D = duo(w, q, 290, 'Levels during the cycle and the chain'), S = D.S, svg = S.svg, c = C(), fs = S.fs, T = track(), f = (t % 100) / 100, x = T[Math.round(f * 100)] + Math.floor(t / 100) * T[100], ax = axes(svg, c, fs, lim(D.a, { x0: 0, x1: 1, y0: -1.3, y1: 1.3, xt: [[0, '0'], [0.5, '½'], [1, '1']], yt: [[0, '0']], xl: 'cycle', yl: 'energy' })), i; if (!draw.lv) { draw.lv = []; for (i = 0; i <= 50; i++) { var p = par(i / 50), R = eigs(ssh(n, p[0], p[1], null, null, p[2])); draw.lv.push(R.e.map(function (e, j) { var v = R.v[j], l = v[0] * v[0] + v[1] * v[1], r = v[2 * n - 1] * v[2 * n - 1] + v[2 * n - 2] * v[2 * n - 2]; return [e, l, r]; })); } } for (i = 0; i < 2 * n; i++) poly(svg, draw.lv.map(function (z, k) { return [k / 50, z[i][0]]; }), ax.X, ax.Y, { stroke: c.muted, 'stroke-width': 1, 'stroke-opacity': 0.7 }); draw.lv.forEach(function (z, k) { z.forEach(function (e) { if (Math.abs(e[0]) < 0.97 && e[1] + e[2] > 0.55) dot(svg, ax.X(k / 50), ax.Y(e[0]), 2.6, e[1] > e[2] ? RED : BLUE); }); }); vline(svg, ax, D.a, f, AMBER);
      var b = D.b, P = par(t / 100), m = 5, dx = (b.R - b.L) / (2 * m), y = (b.T + b.B) / 2 + 6, X = function (i) { return b.L + dx * (i + 0.5); }; for (i = 0; i < 2 * m; i++) { var h = (i % 2 ? -1 : 1) * P[2] * 46; if (i < 2 * m - 1) { var h2 = -h; line(svg, X(i), y - h, X(i + 1), y - h2, i % 2 ? AMBER : GREEN, 0.5 + 6 * (i % 2 ? P[1] : P[0])); } } for (i = 0; i < 2 * m; i++) { h = (i % 2 ? -1 : 1) * P[2] * 46; dot(svg, X(i), y - h, 7, i % 2 ? c.ink2 : c.surface, c.ink2); } for (i = -1; i < m; i++) { var ex = b.L + dx * (2 * (i + x) + 1) ; if (ex > b.L - 4 && ex < b.R + 4) dot(svg, ex, b.B - 6, i === 0 ? 9 : 6, i === 0 ? RED : BLUE, c.surface); } txt(svg, (b.L + b.R) / 2, b.B + 24, 'centres of the electrons', { size: fs(10), fill: c.muted });
      out.innerHTML = 'The red electron has moved by <strong>' + num(x, 2) + ' pairs</strong>.<br>' + (t % 100 === 0 ? t ? 'The chain is as it was at the start, the electrons are not.' : 'Push the cycle forward.' : 'On the left a state runs along each end, from one band to the other.') + NOTE + 'Left: levels of a chain with ends. Red: state at the left end, blue: at the right end. Right: height shows the energy of the atoms, thickness the strength of the links.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-tp4'] = function (figEl) { quiz(figEl, [
    ['What is the SSH model?', 'A chain with alternating weak and strong links', 'A computer program for remote access', 'A magnet', 'A polymer factory', 'Named after Su, Schrieffer and Heeger.'],
    ['When are there states at the ends?', 'If the chain begins with the weak link', 'If it begins with the strong link', 'Always', 'If it is hot', 'Then the outermost atom has no partner.'],
    ['Where does their energy lie?', 'In the middle of the gap', 'At the top', 'At the bottom', 'At infinity', 'At zero, as long as the symmetry holds.'],
    ['How do you get from one chain to the other?', 'Only by closing the gap', 'By shaking', 'By cooling', 'Not at all', 'At the moment when both links are equal.'],
    ['What plays the part of the post here?', 'The origin in the plane of the arrows', 'The first atom', 'The magnet', 'The electron', 'There the gap would be zero.'],
    ['Against what are the zero energies protected?', 'Against uneven links', 'Against everything', 'Against uneven atoms', 'Against nothing', 'Uneven atoms break the symmetry.'],
    ['What does a Thouless pump do?', 'It moves a whole number of particles per cycle', 'It pumps water', 'It cools atoms', 'It makes light', 'Even if the cycle runs unevenly.'],
    ['What is time in the pump like?', 'A second dimension', 'An obstacle', 'A temperature', 'A mass', 'So it is related to the quantum Hall effect.'],
    ['From what was the pump built in 2016?', 'From ultracold atoms in light', 'From steel', 'From plastic', 'From water', 'In Munich and Kyoto.'],
    ['Does the chain only work with electrons?', 'No, with any kind of wave', 'Yes', 'Only with light', 'Only with sound', 'Even with pendulums.']
  ]); };
})();
