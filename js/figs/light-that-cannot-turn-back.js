/* ==========================================================================
   RNLearn — Knots in Nature: Topological Physics and Photonics | Light That Cannot Turn Back, Part 7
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
  var SER_PART = 7;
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
  var ERAS = [{ name: 'Basics', color: '#2563eb' }, { name: 'Microwaves', color: '#7c3aed' }, { name: 'Light', color: '#d97706' }];
  var EVENTS = [
    { year: '1987', icon: '💎', era: 0, sec: 1, title: 'Photonic crystals', text: 'Eli Yablonovitch and Sajeev John propose gaps for light.' },
    { year: '2008', icon: '💡', era: 0, sec: 1, title: 'Haldane and Raghu', text: 'One-way edges for light are predicted.' },
    { year: '2009', icon: '📡', era: 1, sec: 3, title: 'Round the plate', text: 'Microwaves flow round a metal obstacle.' },
    { year: '2013', icon: '⭕', era: 2, sec: 4, title: 'Rings of silicon', text: 'Infrared light at the edge of a chip is photographed.' },
    { year: '2013', icon: '🌀', era: 2, sec: 5, title: 'Coiled fibres', text: 'Waveguides like corkscrews replace the magnet.' },
    { year: '2014', icon: '⏱️', era: 2, sec: 6, title: 'Reliable delay', text: 'Measurements on many chips compare edge and interior.' },
    { year: '2018', icon: '🔆', era: 2, sec: 7, title: 'Lasers at the edge', text: 'Topology and gain come together (Part 8).' }
  ];
  FIG['fig-tp7-timeline'] = function (figEl) {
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
  /* Figure: flow */
  FIG['fig-tp7-flow'] = function (figEl) { mk(figEl, function (q) {
    var T = 24, op = [1, 1], w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp7-T', 'Time', 1, 100, 1, T, '', function (v) { T = v; draw(); }); toggles(ctr, ['Magnet', 'Obstacle'], op, function () { cache = null; draw(); }); var out = readout(q), NX = 30, NY = 13, cache = null;
    function wall(x, y) { return x < 0 || y < 0 || x >= NX || y >= NY || (op[1] && x >= 13 && x <= 16 && y < 4); }
    // driven lattice: iψ' = Hψ + source, with flux ¼ per cell if the magnet is on; second-order differences in time
    function run() {
      var n = NX * NY, ph = op[0] ? Math.PI / 2 : 0, E = -1.85, dt = 0.12, a = new Float64Array(n), b = new Float64Array(n), a0 = new Float64Array(n), b0 = new Float64Array(n), x, y, t, L = [], cs = [], sn = [], ok = []; for (x = 0; x < NX; x++) { cs.push(Math.cos(ph * x)); sn.push(Math.sin(ph * x)); } for (y = 0; y < NY; y++) for (x = 0; x < NX; x++) ok.push(wall(x, y) ? 0 : 1); cache = []; for (t = 0; t <= 1300; t++) { var A = new Float64Array(n), B = new Float64Array(n); for (y = 0; y < NY; y++) for (x = 0; x < NX; x++) { var k = y * NX + x; if (!ok[k]) continue; var r = 0, i = 0; if (x > 0) { r -= a[k - 1]; i -= b[k - 1]; } if (x < NX - 1) { r -= a[k + 1]; i -= b[k + 1]; } if (y > 0) { r -= cs[x] * a[k - NX] - sn[x] * b[k - NX]; i -= cs[x] * b[k - NX] + sn[x] * a[k - NX]; } if (y < NY - 1) { r -= cs[x] * a[k + NX] + sn[x] * b[k + NX]; i -= cs[x] * b[k + NX] - sn[x] * a[k + NX]; } if (k === 4) { var s = Math.min(1, t / 80); r += s * Math.cos(E * t * dt); i -= s * Math.sin(E * t * dt); } A[k] = a0[k] + 2 * dt * i - 0.0016 * a0[k]; B[k] = b0[k] - 2 * dt * r - 0.0016 * b0[k]; } a0 = a; b0 = b; a = A; b = B; if (t % 13 === 0) cache.push(A.map(function (v, k) { return v * v + B[k] * B[k]; })); }
    }
    function draw() {
      if (!cache) run(); var c = C(), W0 = w.clientWidth || q.clientWidth || 700, s = Math.floor(Math.min(24, (W0 - 16) / NX)), S = newSVG(w, q, NY * s + 24, 'Intensity of light on a lattice'), svg = S.svg, x0 = Math.floor((S.W - NX * s) / 2), P = cache[T], x, y, m = 0.2, far = 0, all = 0; P.forEach(function (v) { if (v > m) m = v; all += v; }); for (y = 0; y < NY; y++) for (x = 0; x < NX; x++) { var k = y * NX + x; if (wall(x, y)) { box(svg, x0 + x * s, 12 + y * s, s, s, c.ink2, 0.7); continue; } var v = Math.pow(Math.min(1, P[k] / (m * 0.6)), 0.6); box(svg, x0 + x * s, 12 + y * s, s, s, rgbmix([30, 27, 75], [253, 224, 71], v)); if (y > 2 && y < NY - 3 && x > 2 && x < NX - 3) far += P[k]; } el('circle', { cx: x0 + 4.5 * s, cy: 12 + 0.5 * s, r: s * 0.55, fill: 'none', stroke: RED, 'stroke-width': 2.5 }, svg);
      out.innerHTML = (op[0] ? '<strong>Magnet on:</strong> the light runs along the edge in one direction' + (op[1] ? ' and goes round the obstacle.' : '.') : '<strong>Magnet off:</strong> the same light spreads through the whole area' + (op[1] ? ' and is scattered.' : '.')) + '<br>In the interior, three places or more from the outer edge, there is ' + Math.round(100 * far / (all || 1)) + '% of the light.' + NOTE + 'Red circle: here light is fed in. A calculated lattice with a quarter of a flux quantum per cell. The frequency lies in a gap of the lattice with the magnet.</span>';
    }
    live(draw);
  }); };

  /* Figure: rings */
  FIG['fig-tp7-rings'] = function (figEl) { mk(figEl, function (q) {
    var d = 80, l = 1550, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp7-d', 'Shift of the upper coupler', 0, 320, 5, d, 'nm', function (v) { d = v; draw(); }); sld(ctr, 'tp7-l', 'Wavelength', 1300, 1700, 10, l, 'nm', function (v) { l = v; draw(); }); var out = readout(q), dir = 0, set = buttons(ctr, ['Light to the right', 'Light to the left'], function (i) { dir = i; set(i); draw(); }); set(0);
    function draw() {
      var c = C(), S = newSVG(w, q, 300, 'Four rings with couplers'), svg = S.svg, fs = S.fs, cx = S.W / 2, a = 92, r = 30, rc = 14.5, sh = d / 320 * 16, Y = [90, 90 + 2 * 62], X = [cx - a / 2 - 15, cx + a / 2 + 15], i, ph = 4 * Math.PI * 2.4 * d / l, fx = (ph / (2 * Math.PI)) % 1; var gapx = (X[1] - X[0]) / 2, rx = gapx - r - 3; function ring(x, y, rx, ry, col, ww) { el('rect', { x: x - rx, y: y - ry, width: 2 * rx, height: 2 * ry, rx: 9, fill: 'none', stroke: col, 'stroke-width': ww }, svg); } [0, 1].forEach(function (j) { [0, 1].forEach(function (i) { ring(X[i], Y[j], r, r, BLUE, 5); }); }); ring(cx, Y[0] - sh, rx, 20, AMBER, 4); ring(cx, Y[1], rx, 20, c.muted, 4); ring(X[0], (Y[0] + Y[1]) / 2, 20, 62 - r - 3, c.muted, 4); ring(X[1], (Y[0] + Y[1]) / 2, 20, 62 - r - 3, c.muted, 4); line(svg, cx - rx - 8, Y[0], cx + rx + 8, Y[0], c.muted, 1, '4 3'); var up = dir === 0, y = Y[0] - sh + (up ? -20 : 20), s = up ? 1 : -1; arrow(svg, cx - 14 * s, y, cx + 14 * s, y, RED, 4, 13); txt(svg, cx, 20, up ? 'this way the longer route, over the top' : 'this way the shorter route, underneath', { size: fs(11), fill: RED, weight: 600 }); el('circle', { cx: cx, cy: (Y[0] + Y[1]) / 2, r: 20, fill: 'none', stroke: c.border, 'stroke-width': 7 }, svg); var A = 2 * Math.PI * fx, P = []; for (i = 0; i <= 40; i++) P.push([cx + 20 * Math.sin(A * i / 40), (Y[0] + Y[1]) / 2 - 20 * Math.cos(A * i / 40)]); polyline(svg, P, { stroke: GREEN, 'stroke-width': 7 }); txt(svg, cx, (Y[0] + Y[1]) / 2 + 38, 'phase', { size: fs(9.5), fill: GREEN });
      out.innerHTML = 'There and back differ by ' + 2 * d + ' nm of silicon. Once round the four rings gives an extra phase of <strong>' + deg(ph).toFixed(0) + '°</strong>, or ' + (ph / (2 * Math.PI)).toFixed(2) + ' artificial flux quanta.<br>' + (fx > 0.2 && fx < 0.3 ? 'About a quarter: this is what was aimed for on the chip.' : d === 0 ? 'No shift, no magnet.' : 'The butterfly of Part 5 says what bands belong to this.') + NOTE + 'Blue: rings in which the light is stored. Amber: the shifted coupler, strongly exaggerated. Effective index 2.4. Light that circles the other way in the blue rings sees the opposite field.</span>';
    }
    live(draw);
  }); };

  /* Figure: coil */
  FIG['fig-tp7-coil'] = function (figEl) { mk(figEl, function (q) {
    var R = 8, w = div('', q), ctr = div('fig-controls', q), z = 30; sld(ctr, 'tp7-R', 'Radius of the coil', 0, 20, 0.5, R, 'µm', function (v) { R = v; draw(); }); sld(ctr, 'tp7-z', 'Position along the glass', 0, 100, 1, z, '', function (v) { z = v; draw(); }); var out = readout(q);
    function J(n, x) { var s = 0, i; for (i = 0; i < 200; i++) { var t = Math.PI * (i + 0.5) / 200; s += Math.cos(n * t - x * Math.sin(t)); } return s / 200; }
    function draw() {
      // gauge field of a coiled honeycomb: A = k n R Ω a
      var K = 2 * Math.PI * 1.45 / 0.633e-6, Om = 2 * Math.PI / 0.01, a = 15e-6, f = function (r) { return K * r * 1e-6 * Om * a; }, g = function (r) { var x = J(1, f(r)); return x * x / 0.3386; }, c = C(), D = duo(w, q, 280, 'Coiled waveguides in a honeycomb and size of the gap'), S = D.S, svg = S.svg, fs = S.fs, o = D.a, i, j, p = 2 * Math.PI * z / 50, s = Math.min(26, (o.R - o.L) / 8.5), x0 = o.L - 20, y0 = o.T + 24; setVal(ctr, 'tp7-z', (z / 50).toFixed(2) + ' turns'); var g1 = clipG(svg, o.L - 40, o.T - 8, o.R - o.L + 50, o.B - o.T + 36), pr = s * R / 15; for (i = -1; i < 7; i++) for (j = -1; j < 6; j++) { [[0, 0], [0, 1]].forEach(function (b) { var X = x0 + s * 1.732 * (i + (j % 2 ? 0.5 : 0)), Y = y0 + s * (1.5 * j + b[1]); el('circle', { cx: X, cy: Y, r: pr, fill: 'none', stroke: c.border, 'stroke-width': 1 }, g1); var P = [], k; for (k = 0; k <= 24; k++) { var t = p - 1.6 * (1 - k / 24); P.push([X + pr * Math.cos(t), Y + pr * Math.sin(t)]); } polyline(g1, P, { stroke: AMBER, 'stroke-width': 2, 'stroke-opacity': 0.6 }); dot(g1, X + pr * Math.cos(p), Y + pr * Math.sin(p), 4.5, AMBER, c.surface); }); }
      var ax = axes(svg, c, fs, lim(D.b, { x0: 0, x1: 20, y0: 0, y1: 1.45, xt: niceTicks(0, 20, 4), yt: [[0, '0'], [1, 'largest']], xl: 'radius of the coil, µm', yl: 'gap' })); fplot(svg, ax, D.b, g, { stroke: GREEN, 'stroke-width': 2.8 }); fplot(svg, ax, D.b, function (r) { return Math.abs(J(0, f(r))); }, { stroke: BLUE, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }); dot(svg, ax.X(R), ax.Y(g(R)), 7, RED, c.surface); vleg(svg, [[GREEN, 'gap'], [BLUE, 'hopping between guides', '5 4']], D.b.L + 12, D.b.T + 6, fs, c.ink2);
      out.innerHTML = (R === 0 ? '<strong>Straight guides:</strong> no gap, no protected edge.' : '<strong>Gap at ' + Math.round(100 * g(R)) + '%</strong> of its largest value. At the edge light runs in one sense round the sample.') + '<br>' + (R > 14 ? 'Coiling too strongly also hinders the light in hopping from guide to guide.' : 'In the experiment of 2013 the radius was about 8 µm.') + NOTE + 'Left: cross-section. One turn per centimetre, guides 15 µm apart, light of 633 nm. Gap from the simplest approximation, valid for fast coils only.</span>';
    }
    live(draw);
  }); };

  /* Figure: luck */
  FIG['fig-tp7-luck'] = function (figEl) { mk(figEl, function (q) {
    var N = 30, W = 50, los = 2, sd = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp7-N', 'Resonators', 5, 80, 5, N, '', function (v) { N = v; draw(); }); sld(ctr, 'tp7-W', 'Unevenness', 0, 100, 5, W, '%', function (v) { W = v; draw(); }); sld(ctr, 'tp7-ls', 'Loss per resonator', 0, 10, 1, los, '%', function (v) { los = v; draw(); }); acts(ctr, ['Other chips'], function () { sd++; draw(); }); var out = readout(q);
    // transmission of a chain of coupled resonators at the centre of its band, by recursion from the far lead
    function chain(r) { var a = [1, 0], b = [0, 1], i, t, L = los / 100; /* ψ(N+1) = 1, ψ(N+2) = i (outgoing wave) */ for (i = 0; i < N; i++) { var e = (r() - 0.5) * 2.4 * W / 100, g = L; t = [-(e * a[0] - g * a[1]) - b[0] * 1, -(e * a[1] + g * a[0]) - b[1]]; b = a; a = t; } var x = [(a[0] + b[1]) / 2, (a[1] - b[0]) / 2]; return Math.min(1, 1 / (x[0] * x[0] + x[1] * x[1])); }
    function draw() {
      var r = warm(sd * 23), A = [], B = [], i, j; for (i = 0; i < 200; i++) { A.push(chain(r)); var t = 1; for (j = 0; j < N; j++) t *= 1 - los / 100 * (0.8 + 0.4 * r()); B.push(t); } var c = C(), S = newSVG(w, q, 270, 'Light that gets through on two hundred chips'), svg = S.svg, fs = S.fs, ha = hist(A, 0, 1.0001, 25), hb = hist(B, 0, 1.0001, 25), o = wide({ L: 50, R: S.W - 14, T: 20, B: 220, x0: 0, x1: 1, y0: 0, y1: 200, xl: 'share of the light that comes through', yl: 'chips' }, S.W, 720, 50), ax = axes(svg, c, fs, ext(o, { xt: [0, 0.25, 0.5, 0.75, 1].map(function (v) { return [v, 100 * v + '%']; }), yt: niceTicks(0, 200, 4) })); bars(svg, ax, ha, 0, 1, 1, RED, 0.6); bars(svg, ax, hb, 0, 1, 1, GREEN, 0.6); vleg(svg, [[RED, 'ordinary chain'], [GREEN, 'topological edge']], o.L + 12, o.T + 6, fs, c.ink2); var m = function (a) { return sum(a) / a.length; }, s = A.slice().sort(function (x, y) { return x - y; });
      out.innerHTML = 'Ordinary chain: on average ' + pct(m(A), 0) + ', but anything between ' + pct(s[20], 0) + ' and ' + pct(s[179], 0) + ' depending on the chip. Edge: <strong>' + pct(m(B), 0) + '</strong> on every chip.<br>' + (W === 0 ? 'If all resonators were equal, nobody would need topology.' : los >= 5 ? 'Against losses topology does not help either.' : 'The edge cannot throw light back, so chance has no say.') + NOTE + 'The chain is calculated exactly for each chip. For the edge it is assumed that there is no way back, which holds as long as the unevenness is smaller than the gap. The middle 80% of chips are quoted.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-tp7'] = function (figEl) { quiz(figEl, [
    ['Why does the idea also work for light?', 'It only needs waves in a periodic structure', 'Light has a charge', 'Photons are electrons', 'Light is magnetic', 'Chern numbers belong to waves of any kind.'],
    ['What did the group at MIT use in 2009?', 'Ferrite rods in a magnet', 'A laser', 'Water', 'Mirrors', 'With microwaves.'],
    ['What did the wave do at the metal plate?', 'It flowed round it', 'It was reflected', 'It vanished', 'It melted the plate', 'There was no way back.'],
    ['Why not simply use ferrites for visible light?', 'Their magnetism is too weak at such frequencies', 'They are too expensive', 'They are black', 'They are too heavy', 'So other tricks are needed.'],
    ['How do rings imitate a magnetic field?', 'By a detour that is longer one way than back', 'By a small coil', 'By heat', 'By rotation of the chip', 'The extra phase is the same as for an electron in a field.'],
    ['What is the catch with the rings?', 'Light circling the other way sees the opposite field', 'They only work in the dark', 'They are too large', 'They need a magnet', 'A flaw can make it change roads.'],
    ['What replaces time in the coiled waveguides?', 'The distance along the glass', 'The temperature', 'The colour', 'The radius', 'The light sees a lattice moving in circles.'],
    ['Against what does topology not protect?', 'Losses', 'Turning back', 'Corners', 'Obstacles', 'Absorbed light is gone.'],
    ['When does a topological edge pay?', 'With many uneven resonators one after another', 'For any straight line', 'Never', 'Only in space', 'Then the result no longer depends on chance.'],
    ['What is always possible without a magnet or modulation?', 'The way back', 'Nothing', 'A perfect one-way road', 'Faster light', 'That follows from reciprocity.']
  ]); };
})();
