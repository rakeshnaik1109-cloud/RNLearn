/* ==========================================================================
   RNLearn — Epidemics and Immunity: How Diseases Spread and How We Stop Them | Stop the Outbreak, Part 7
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

  /* Series helpers */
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
  // figure frame: state s, controls ['s', key, label, min, max, step, unit or formatter], ['p', key, names], ['t', key, names], ['a', names, fn]
  function fig(q, id, s, ctl, draw) {
    s._w = div('', q); s._q = q; var ctr = div('fig-controls', q), out;
    function run() { ctl.forEach(function (k) { if (k[0] === 's' && typeof k[6] === 'function') setVal(ctr, id + '-' + k[1], k[6](s[k[1]])); }); draw(s, out); }
    ctl.forEach(function (k) {
      if (k[0] === 's') sld(ctr, id + '-' + k[1], k[2], k[3], k[4], k[5], s[k[1]], typeof k[6] === 'string' ? k[6] : '', function (v) { s[k[1]] = v; run(); });
      else if (k[0] === 'p') { var set = buttons(ctr, k[2], function (i) { s[k[1]] = i; set(i); run(); }); set(s[k[1]]); }
      else if (k[0] === 't') toggles(ctr, k[2], s[k[1]], run);
      else acts(ctr, k[1], function (i) { k[2](s, i); run(); });
    });
    s._run = run; out = readout(q); live(run);
  }
  function tx(x) { if (!x.xt) x.xt = niceTicks(x.x0, x.x1, 5); if (!x.yt) x.yt = niceTicks(x.y0, x.y1, 4); return x; }
  function chart(s, H, label, x, pw) { var S = newSVG(s._w, s._q, H, label), c = C(), o = wide(lim({ L: 54, R: S.W - 14, T: 16, B: H - 46 }, tx(x)), S.W, pw || 720, 54); return { S: S, svg: S.svg, fs: S.fs, W: S.W, c: c, o: o, ax: axes(S.svg, c, S.fs, o), g: clipO(S.svg, o) }; }
  function two(s, H, label, xa, xb) { var D = duo(s._w, s._q, H, label), S = D.S, c = C(), p = function (o, x) { var h = { S: S, svg: S.svg, fs: S.fs, c: c, o: o }; if (x) { lim(o, tx(x)); h.ax = axes(S.svg, c, S.fs, o); } h.g = clipO(S.svg, o); return h; }; return { S: S, svg: S.svg, fs: S.fs, W: S.W, c: c, big: D.big, A: p(D.a, xa), B: p(D.b, xb) }; }
  function canvas(s, H, label) { var S = newSVG(s._w, s._q, H, label); return { S: S, svg: S.svg, fs: S.fs, W: S.W, c: C() }; }
  function crv(h, f, col, w, da, n) { return fplot(h.g, h.ax, h.o, f, { stroke: col, 'stroke-width': w || 2.6, 'stroke-dasharray': da || 'none' }, n || 240); }
  function pts(h, P, col, w, da) { return poly(h.g, P, h.ax.X, h.ax.Y, { stroke: col, 'stroke-width': w || 2.6, 'stroke-dasharray': da || 'none' }); }
  function mark(h, x, y, col, r) { return dot(h.svg, h.ax.X(x), h.ax.Y(y), r || 6, col || RED, h.c.surface); }
  function key(h, items, dx, dy) { vleg(h.svg, items, h.o.L + (dx || 12), h.o.T + (dy || 8), h.fs, h.c.ink2); }
  function say(out, a, b) { out.innerHTML = a + (b ? NOTE + b + '</span>' : ''); }
  // colour picture of f(i, j) → colour, nx × ny cells of size s
  function pic(svg, x0, y0, nx, ny, s, f) { for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) cell(svg, x0 + i * s, y0 + j * s, s, s, f(i, j)); }
  function size(W, n, mx) { return Math.max(2, Math.floor(Math.min(mx, (W - 16) / n) * 2) / 2); }
  function fit(s, n, mx) { return size(s._w.clientWidth || s._q.clientWidth || 700, n, mx); }
  function glow(v) { v = Math.max(0, Math.min(1, v)); return v < 0.5 ? rgbmix([13, 11, 30], [200, 50, 40], v * 2) : rgbmix([200, 50, 40], [255, 236, 130], v * 2 - 1); }
  // colour of a wavelength in nanometres
  function wcol(l) { var r = 0, g = 0, b = 0; if (l < 440) { r = (440 - l) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = (510 - l) / 20; } else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = (645 - l) / 65; } else r = 1; var f = function (v) { return Math.round(230 * Math.pow(Math.max(0, Math.min(1, v)), 0.8)); }; return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; }
  // layered stack at normal incidence: L = [[index, thickness], …] between air and index ns; returns reflected share
  function stackR(L, lam, ns) { var a = 1, b = 0, c = 0, d = 1, i; for (i = 0; i < L.length; i++) { var n = L[i][0], p = 2 * Math.PI * n * L[i][1] / lam, C1 = Math.cos(p), S1 = Math.sin(p), A = a * C1 - b * n * S1, B = a * S1 / n + b * C1, Cc = c * C1 + d * n * S1, Dd = -c * S1 / n + d * C1; a = A; b = B; c = Cc; d = Dd; } /* M = [[a, i b], [i c, d]] */ var x = a - d * ns, y = b * ns - c, u = a + d * ns, v = b * ns + c; return (x * x + y * y) / (u * u + v * v); }
  /* Series map */
  var SER_PART = 7;
  var SER_SLUGS = ['the-smallest-enemies', 'one-makes-three', 'how-germs-travel', 'the-army-within', 'a-key-for-every-lock', 'the-cow-and-the-vaccine', 'stop-the-outbreak', 'when-medicines-stop-working', 'viruses-that-change', 'watching-and-deciding'];
  var SER_PARTS = [
    ['The Smallest Enemies', 'A pump, a wash basin and the discovery of germs.'],
    ['One Makes Three', 'The number R and the shape of an epidemic.'],
    ['How Germs Travel', 'Air, water, hands and mosquitoes.'],
    ['The Army Within', 'How the body notices and fights an intruder.'],
    ['A Key for Every Lock', 'Antibodies, and how they get better.'],
    ['The Cow and the Vaccine', 'Learning without falling ill.'],
    ['Stop the Outbreak', 'Who should get the few doses there are?'],
    ['When Medicines Stop Working', 'Resistance, or evolution in a dish.'],
    ['Viruses That Change', 'Mutation, flu and jumps from animals.'],
    ['Watching and Deciding', 'Tests, warnings and the right moment.']
  ];
  var SER_SHORT = ['Germs', 'R', 'Routes', 'Defence', 'Antibodies', 'Vaccines', 'Outbreak', 'Resistance', 'Variants', 'Decisions'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: how diseases spread (Parts 1–3).'], [3, '#d97706', 'Amber: how the body defends itself (4–6).'], [6, '#0d9488', 'Teal: how we stop them (7–10).']];
  FIG['fig-ei-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Rings and queues', color: '#d97706' }, { name: 'Networks', color: '#2563eb' }, { name: 'Put to the test', color: '#dc2626' }];
  var EVENTS = [
    { year: '1947', icon: '🗽', era: 0, sec: 1, title: 'New York', text: 'Six million people are vaccinated against smallpox within a month.' },
    { year: '1966', icon: '⭕', era: 0, sec: 3, title: 'The ring', text: 'In Nigeria people round each case are vaccinated instead of everybody.' },
    { year: '2003', icon: '🕸️', era: 1, sec: 1, title: 'Name an acquaintance', text: 'Physicists find a trick for reaching those with many contacts.' },
    { year: '2009', icon: '🎒', era: 1, sec: 4, title: 'School children first?', text: 'For flu it may save more lives to vaccinate those who spread it.' },
    { year: '2014', icon: '🕵️', era: 2, sec: 6, title: 'Lagos', text: 'Detective work stops Ebola in a city of millions.' },
    { year: '2016', icon: '💉', era: 2, sec: 5, title: 'One fifth', text: 'In Kinshasa almost eight million people are given a fraction of the yellow fever vaccine.' },
    { year: '2020', icon: '📱', era: 2, sec: 6, title: 'Apps', text: 'Mobile phones remember who was near.' }
  ];
  FIG['fig-ei7-timeline'] = function (figEl) {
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
  /* Figure: game */
  FIG['fig-ei7-game'] = function (figEl) { mk(figEl, function (q) {
    var T = {};
    function town(sd) { if (T[sd]) return T[sd]; var r = warm(sd * 31 + 5), N = [], E = [], A = [], i, j, C5 = [[0.18, 0.28], [0.5, 0.2], [0.82, 0.3], [0.3, 0.75], [0.7, 0.76]]; for (i = 0; i < 60; i++) { var g = i % 5, x, y, t = 0, ok; do { var a = r() * 6.28, d = 0.16 * Math.sqrt(r()); x = C5[g][0] + d * Math.cos(a) * 0.95; y = C5[g][1] + d * Math.sin(a) * 1.25; ok = N.every(function (n) { return Math.hypot(n[0] - x, (n[1] - y) * 0.7) > 0.042; }); } while (!ok && t++ < 200); N.push([x, y, g]); A.push([]); } var add = function (a, b) { if (a !== b && A[a].indexOf(b) < 0) { A[a].push(b); A[b].push(a); E.push([a, b]); } }; for (i = 0; i < 60; i++) { var L = []; for (j = 0; j < 60; j++) if (j !== i && N[j][2] === N[i][2]) L.push([Math.hypot(N[j][0] - N[i][0], N[j][1] - N[i][1]), j]); L.sort(function (a, b) { return a[0] - b[0]; }); add(i, L[0][1]); add(i, L[1][1]); } for (i = 0; i < 5; i++) { var hub = i + 5 * Math.floor(r() * 12); for (j = 0; j < 5; j++) add(hub, i + 5 * Math.floor(r() * 12)); } [[0, 1], [1, 2], [0, 3], [3, 4], [2, 4], [1, 4]].forEach(function (p) { var b = null, m = 9; for (i = p[0]; i < 60; i += 5) for (j = p[1]; j < 60; j += 5) { var d = Math.hypot(N[i][0] - N[j][0], N[i][1] - N[j][1]); if (d < m) { m = d; b = [i, j]; } } add(b[0], b[1]); }); var s0 = Math.floor(r() * 12) * 5 + Math.floor(r() * 5), s1; do { s1 = Math.floor(r() * 60); } while (N[s1][2] === N[s0][2]); return (T[sd] = { N: N, E: E, A: A, S: [s0, s1] }); }
    function spread(t, V, sd) { var I = {}, Q = [], r = warm(sd), P = {}; t.E.forEach(function (e) { P[e[0] + '-' + e[1]] = P[e[1] + '-' + e[0]] = r() < 0.72; }); t.S.forEach(function (x) { I[x] = 1; Q.push(x); }); while (Q.length) { var a = Q.shift(); t.A[a].forEach(function (b) { if (!I[b] && !V[b] && P[a + '-' + b]) { I[b] = I[a] + 1; Q.push(b); } }); } return I; }
    function mean(t, V) { var z = 0, k; for (k = 1; k <= 30; k++) z += Object.keys(spread(t, V, k * 7)).length; return z / 30; }
    fig(q, 'ei7-game', { sd: 1, V: {}, go: 0, run: 1 }, [['a', ['Let it run', 'Take back all doses', 'Most contacts first', 'New town'], function (s, i) { if (i === 0) { s.go = 1; s.run++; } else { s.go = 0; if (i) s.V = {}; if (i === 3) { s.sd++; } if (i === 2) { var t = town(s.sd); t.A.map(function (a, k) { return [a.length, k]; }).filter(function (x) { return t.S.indexOf(x[1]) < 0; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 8).forEach(function (x) { s.V[x[1]] = 1; }); } } }]], function (s, out) {
      var t = town(s.sd), h = canvas(s, h0(s), 'A town of sixty people and their contacts'), W = h.W - 24, H = h0(s) - 20, X = function (n) { return 12 + n[0] * W; }, Y = function (n) { return 10 + n[1] * H; }, I = s.go ? spread(t, s.V, s.run * 7) : spread({ N: t.N, E: [], A: t.A.map(function () { return []; }), S: t.S }, {}, 1), used = Object.keys(s.V).length; t.E.forEach(function (e) { var a = t.N[e[0]], b = t.N[e[1]], hot = I[e[0]] && I[e[1]] && s.go; line(h.svg, X(a), Y(a), X(b), Y(b), hot ? RED : h.c.muted, hot ? 1.8 : 1); }); t.N.forEach(function (n, i) { var src = t.S.indexOf(i) >= 0, rr = Math.min(10, W / 42), d = el('circle', { cx: X(n), cy: Y(n), r: rr, fill: I[i] ? RED : s.V[i] ? GREEN : BLUE, stroke: src ? h.c.ink : '#fff', 'stroke-width': src ? 3 : 1.5, style: 'cursor:pointer' }, h.svg); if (!src) { d.setAttribute('role', 'button'); d.setAttribute('tabindex', '0'); d.setAttribute('aria-label', 'Person ' + (i + 1) + ', ' + t.A[i].length + ' contacts' + (s.V[i] ? ', vaccinated' : '')); var f = function () { if (s.V[i]) delete s.V[i]; else if (Object.keys(s.V).length < 8) s.V[i] = 1; s.go = 0; s._run(); }; d.addEventListener('click', f); d.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); } }); var k = Object.keys(I).length; if (!s.go) say(out, 'Doses left: <strong>' + (8 - used) + '</strong> of 8. Red with a dark rim: the two infected.<br>' + (used ? 'Tap further people or press “Let it run”.' : 'Tap the people you want to vaccinate.'), 'Each line is a daily contact. An infected person passes the germ along a line in 72 of 100 cases.'); else { var m = mean(t, s.V), m0 = mean(t, {}); say(out, '<strong>' + k + ' of 60</strong> infected this time. Over 30 runs your plan gives <strong>' + m.toFixed(0) + '</strong> on average, without doses it would be ' + m0.toFixed(0) + '.<br>' + (!used ? 'So it goes if nobody does anything.' : m < 12 ? '<strong>Outbreak stopped.</strong> That is hard to beat.' : m < 25 ? 'Good: a large part of the town is spared.' : 'There is a better way. Look for bridges, or for people round the infected.'), 'Press “Let it run” again: chance plays a part each time.'); }
    });
    function h0(s) { return (s._w.clientWidth || 700) > 560 ? 400 : 430; }
  }); };

  /* Figure: who */
  FIG['fig-ei7-who'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'ei7-who', { d: 20, o: 100, t: 40, R: 20 }, [['s', 'd', 'Doses for', 0, 80, 5, '%'], ['s', 'o', 'Share for the old', 0, 100, 5, '%'], ['s', 't', 'Protects from passing on', 0, 95, 5, '%'], ['s', 'R', 'R₀', 11, 40, 1, function (v) { return (v / 10).toFixed(1); }]], function (s, out) {
      var n = [0.5, 0.3, 0.2], a = [1.7, 0.95, 0.45], f = [0.00005, 0.0025, 0.045], run = function (D, sh) { var v = [0, 0, 0], left = D / 100, o = Math.min(0.2, left * sh); v[2] = o; left -= o; v[0] = Math.min(0.5, left); left -= v[0]; v[1] = Math.min(0.3, left); left -= v[1]; v[2] = Math.min(0.2, v[2] + left); var e = s.t / 100, z = [0.5, 0.5, 0.5], it, i, norm = 0; for (i = 0; i < 3; i++) norm += a[i] * a[i] * n[i]; var c = s.R / 10 / norm; for (it = 0; it < 300; it++) { var F = 0; for (i = 0; i < 3; i++) F += a[i] * (z[i] * (n[i] - v[i] * e)); for (i = 0; i < 3; i++) z[i] = 1 - Math.exp(-c * a[i] * F); } var I = 0, T = 0; for (i = 0; i < 3; i++) { I += z[i] * (n[i] - v[i] * e); T += f[i] * z[i] * (n[i] - v[i] + v[i] * (1 - e) * (1 - 0.9) ); } return [I * 1000, T * 1e5]; }, P = [], k; for (k = 0; k <= 20; k++) P.push([k * 5, run(s.d, k / 20)]); var now = run(s.d, s.o / 100), no = run(0, 0), ym = Math.ceil(maxOf(P.map(function (p) { return p[1][1]; })) * 1.2 / 100) * 100 || 100, h = two(s, 270, 'Infections and deaths by allocation', { x0: 0, x1: 100, y0: 0, y1: 1000, xt: [[0, 'the young'], [100, 'the old']], yt: [0, 500, 1000].map(function (v) { return [v, v]; }), xl: 'who comes first?', yl: 'infected per 1,000' }, { x0: 0, x1: 100, y0: 0, y1: ym, xt: [[0, 'the young'], [100, 'the old']], xl: 'who comes first?', yl: 'deaths per 100,000' }); pts(h.A, P.map(function (p) { return [p[0], p[1][0]]; }), AMBER, 3); mark(h.A, s.o, now[0], AMBER); pts(h.B, P.map(function (p) { return [p[0], p[1][1]]; }), RED, 3); mark(h.B, s.o, now[1], RED); var b = P.reduce(function (x, y) { return y[1][1] < x[1][1] - 1e-9 ? y : x; }); say(out, '<strong>' + Math.round(now[0]) + '</strong> infected per 1,000, <strong>' + Math.round(now[1]) + '</strong> deaths per 100,000. Without vaccine: ' + Math.round(no[0]) + ' and ' + Math.round(no[1]) + '.<br>Fewest deaths with these settings: ' + (b[0] > 75 ? '<strong>the old first.</strong>' : b[0] < 25 ? '<strong>the young first</strong>, since that breaks the wave.' : 'a mixture, about ' + b[0] + '% for the old.'), 'Invented society: 50% young with many contacts, 20% old with a 900 times higher risk. The vaccine always prevents 90% of deaths among those infected.');
    });
  }); };

  /* Figure: race */
  FIG['fig-ei7-race'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'ei7-race', { a: 20, v: 10, R: 18 }, [['s', 'a', 'Start on day', 0, 120, 5, ''], ['s', 'v', 'Vaccinated per day', 0, 40, 1, function (v) { return (v / 10).toFixed(1) + '%'; }], ['s', 'R', 'R₀', 12, 40, 1, function (v) { return (v / 10).toFixed(1); }]], function (s, out) {
      var run = function (a, v) { var S = 0.999, I = 0.001, V = 0, c = 0, P = [], Q = [], t, dt = 0.2; for (t = 0; t <= 300; t += dt) { if (Math.round(t / dt) % 5 === 0) { P.push([t, I]); Q.push([t, V]); } var n = s.R / 10 / 7 * S * I * dt, w = t >= a ? Math.min(S, v / 1000 * dt * (V < 0.85 ? 1 : 0)) : 0, e = w * 0.9 * (S / Math.max(0.05, 1 - V)); S -= n + Math.min(S - n, e); I += n - I / 7 * dt; c += n; V += w; } return [P, Q, c]; }, A = run(s.a, s.v), B = run(999, 0), C7 = run(Math.max(0, s.a - 14), s.v), m = maxOf(B[0].map(function (p) { return p[1]; })), h = chart(s, 280, 'Epidemic with and without vaccination', { x0: 0, x1: 300, y0: 0, y1: 1, yt: [0, 0.5, 1].map(function (v) { return [v, 100 * v + '%']; }), xl: 'days' }), sc = 0.9 / Math.max(0.05, m); pts(h, B[0].map(function (p) { return [p[0], p[1] * sc]; }), h.c.muted, 2, '5 4'); pts(h, A[0].map(function (p) { return [p[0], p[1] * sc]; }), RED, 3.2); pts(h, A[1], GREEN, 2.6); key(h, [[h.c.muted, 'infected, no vaccine', '5 4'], [RED, 'infected'], [GREEN, 'vaccinated']], (h.o.R - h.o.L) * (h.W > 500 ? 0.7 : 0.48), (h.o.B - h.o.T) * 0.3); say(out, 'In the end <strong>' + Math.round(100 * A[2]) + '%</strong> have been infected, without vaccine ' + Math.round(100 * B[2]) + '%.' + (s.v && s.a >= 14 ? '<br>Two weeks earlier it would have been <strong>' + Math.round(100 * C7[2]) + '%</strong>.' : '') + (s.v && B[2] - A[2] < 0.05 ? '<br>Too late or too slow: the wave was faster.' : ''), 'The red and grey curves are magnified (factor ' + sc.toFixed(1) + '). Vaccine protects 90%, at most 85% of people take it.');
    });
  }); };

  /* Figure: trace */
  FIG['fig-ei7-trace'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'ei7-trace', { d: 3, f: 60, i: 60, k: 1 }, [['p', 'k', ['Coronavirus', 'SARS or Ebola']], ['s', 'd', 'From symptom to quarantine of contacts', 0, 8, 1, 'd'], ['s', 'f', 'Contacts found', 0, 100, 5, '%'], ['s', 'i', 'Sick people detected', 0, 100, 5, '%']], function (s, out) {
      var pk = s.k ? 9 : 4.5, sy = s.k ? 5 : 5.2, w = s.k ? 3 : 2, R = s.k ? 2.5 : 2.8, f = function (t) { return t < 0 ? 0 : Math.exp(-Math.pow((t - pk) / w, 2)); }, tot = 0, pre = 0, bf = 0, t, Tq = Math.max(0, sy + s.d - (s.k ? 6.5 : 3)); for (t = 0; t < 25; t += 0.02) { var v = f(t); tot += v; if (t < sy + 0.5) pre += v; if (t < Tq) bf += v; } pre /= tot; bf = Math.min(bf / tot, 1); var i = s.i / 100, tr = i * s.f / 100, own = 1 - i * (1 - pre), Re = R * ((1 - tr) * own + tr * Math.min(own, bf)), h = chart(s, 270, 'When contacts infect others', { x0: 0, x1: 20, y0: 0, y1: 1.15, yt: [], xl: 'days since the contact was infected', yl: 'infectiousness' }), P = [[h.ax.X(Math.min(20, Tq)), h.ax.Y(0)]]; for (t = Math.min(20, Tq); t <= 20; t += 0.1) P.push([h.ax.X(t), h.ax.Y(f(t))]); P.push([h.ax.X(20), h.ax.Y(0)]); shape(h.g, P, { fill: GREEN, 'fill-opacity': 0.3 }); crv(h, f, RED, 3); vline(h.svg, h.ax, h.o, Tq, GREEN); txt(h.svg, h.ax.X(Tq) + 6, h.o.T + 12, 'quarantine', { size: h.fs(11), fill: GREEN, weight: 700, anchor: 'start' }); say(out, 'A contact that is found stays at home from about day ' + Tq.toFixed(0) + ': <strong>' + Math.round(100 * (1 - bf)) + '%</strong> of its infections are prevented (green).<br>R falls from ' + R + ' to <strong>' + Re.toFixed(1) + '</strong>. ' + (Re < 1 ? '<strong>That is enough.</strong>' : s.d > 2 ? 'Not enough. Try being faster first.' : 'Not enough. Close the gaps.'), 'Strongly simplified. The next generation is infected some days before the first symptoms of the one who infected it are noticed.');
    });
  }); };

  FIG['fig-quiz-ei7'] = function (figEl) { quiz(figEl, [
    ['Why do people with many contacts count so much?', 'They catch it more easily and pass it on more', 'They are older', 'They are careless', 'They are always ill', 'The two factors multiply.'],
    ['How does one find them without a list?', 'Let people name an acquaintance', 'By lot', 'By age', 'By looking at them', 'Popular people are named more often.'],
    ['What is a bridge in a network?', 'A person who links two groups', 'A building', 'A very old person', 'A vaccinated person', 'Vaccinate it, and the groups are separated.'],
    ['When is it better to vaccinate the old first?', 'If there is little vaccine or it hardly stops transmission', 'Always', 'Never', 'If there is plenty', 'Then it prevents deaths directly.'],
    ['When may the young be the better choice?', 'If the vaccine stops transmission well and there are many doses', 'If they wish it', 'Always', 'If it mainly prevents severe illness', 'Then it breaks the wave.'],
    ['Why is an early start so important?', 'Epidemics double again and again', 'Vaccine goes off', 'People forget', 'It is cheaper', 'A week at the start is worth a month later.'],
    ['What was done in Kinshasa in 2016?', 'People were given a fifth of a dose', 'Nobody was vaccinated', 'Only children were vaccinated', 'Mosquitoes were vaccinated', 'So the yellow fever vaccine was enough for many.'],
    ['What are the two enemies of contact tracing?', 'Delay and gaps', 'Rain and wind', 'Costs and noise', 'Age and sex', 'Contacts must be found before they infect others.'],
    ['How was Ebola stopped in Lagos?', 'By finding and isolating contacts', 'By a vaccine', 'By an app', 'By itself', 'With 20 cases in a city of millions.'],
    ['Which question can no model answer?', 'Whether lives or years of life should count', 'How many doses are needed', 'How high the peak is', 'When the wave comes', 'That is a question of values.']
  ]); };
})();
