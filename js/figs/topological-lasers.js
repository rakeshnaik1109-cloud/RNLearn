/* ==========================================================================
   RNLearn — Knots in Nature: Topological Physics and Photonics | Topological Lasers, Part 8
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
  var SER_PART = 8;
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
  var ERAS = [{ name: 'Lasers', color: '#dc2626' }, { name: 'Chains', color: '#2563eb' }, { name: 'Edges', color: '#d97706' }];
  var EVENTS = [
    { year: '1960', icon: '🔦', era: 0, sec: 3, title: 'The first laser', text: 'Theodore Maiman’s ruby flashes.' },
    { year: '1970s', icon: '🔗', era: 0, sec: 1, title: 'Arrays', text: 'The first coupled semiconductor lasers, and the first trouble with supermodes.' },
    { year: '2017', icon: '📍', era: 1, sec: 4, title: 'At the end of a chain', text: 'Lasing in a zigzag chain of tiny pillars near Paris.' },
    { year: '2017', icon: '🧲', era: 2, sec: 6, title: 'With a magnet', text: 'A cavity of any shape on a magnetic garnet in San Diego.' },
    { year: '2018', icon: '🔆', era: 2, sec: 5, title: 'Round the edge', text: 'A 10 × 10 array lases in one mode.' },
    { year: '2020', icon: '🔌', era: 2, sec: 7, title: 'With current', text: 'Topological lasers pumped electrically.' },
    { year: '2021', icon: '🎶', era: 2, sec: 7, title: 'In step', text: 'Thirty vertical lasers act as one.' }
  ];
  FIG['fig-tp8-timeline'] = function (figEl) {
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
  /* Figure: thresh */
  FIG['fig-tp8-thresh'] = function (figEl) { mk(figEl, function (q) {
    var P = 60, L = 30, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp8-P', 'Pump', 0, 100, 1, P, '', function (v) { P = v; draw(); }); sld(ctr, 'tp8-L', 'Loss', 10, 80, 1, L, '', function (v) { L = v; draw(); }); var out = readout(q); function I(p, l) { var x = p / l - 1, e = 0.004; return (x + Math.sqrt(x * x + 4 * e * p / l)) / 2 * l; }
    function draw() {
      var c = C(), D = duo(w, q, 260, 'Output against pump and gain against pump'), S = D.S, svg = S.svg, fs = S.fs, ax = axes(svg, c, fs, lim(D.a, { x0: 0, x1: 100, y0: 0, y1: 90, xt: niceTicks(0, 100, 4), yt: [], xl: 'pump', yl: 'laser light' })); fplot(svg, ax, D.a, function (p) { return I(p, L); }, { stroke: RED, 'stroke-width': 3 }, 300); vline(svg, ax, D.a, L, GREEN); txt(svg, ax.X(L) + 5, D.a.T + 12, 'threshold', { size: fs(10), fill: GREEN, anchor: 'start', weight: 600 }); dot(svg, ax.X(P), ax.Y(I(P, L)), 7, AMBER, c.surface); var a2 = axes(svg, c, fs, lim(D.b, { x0: 0, x1: 100, y0: 0, y1: 100, xt: niceTicks(0, 100, 4), yt: [], xl: 'pump', yl: 'gain per round' })), G = function (p) { return p / (1 + I(p, L) / L); }; fplot(svg, a2, D.b, function (p) { return p; }, { stroke: c.muted, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }); hline(svg, a2, D.b, L, GREEN); fplot(svg, a2, D.b, G, { stroke: BLUE, 'stroke-width': 3 }, 300); dot(svg, a2.X(P), a2.Y(G(P)), 7, AMBER, c.surface); txt(svg, D.b.R - 4, a2.Y(L) + 14, 'loss', { size: fs(10), fill: GREEN, anchor: 'end', weight: 600 });
      out.innerHTML = (P < L ? '<strong>Below the threshold:</strong> only a faint glow.' : P === L ? '<strong>Exactly at the threshold.</strong>' : '<strong>It lases.</strong> Everything beyond the threshold goes into the light: ' + (P - L) + ' units.') + '<br>' + (P > L ? 'The gain is held at the level of the loss. No other mode with more loss can start.' : 'The gain still grows with the pump.') + NOTE + 'Dashed: gain without light. Green: loss.</span>';
    }
    live(draw);
  }); };

  /* Figure: ends */
  FIG['fig-tp8-ends'] = function (figEl) { mk(figEl, function (q) {
    var P = 55, k = 0, un = 10, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Weak link first', 'Strong link first', 'All links equal'], function (i) { k = i; set(i); draw(); }); set(0); sld(ctr, 'tp8-eP', 'Pump on the A places', 0, 100, 1, P, '', function (v) { P = v; draw(); }); sld(ctr, 'tp8-eu', 'Unevenness', 0, 60, 5, un, '%', function (v) { un = v; draw(); }); var out = readout(q), N = 21;
    // rate equations of coupled resonators with saturating gain on every second place
    function run() { var a = [], b = [], i, t, r = warm(6), d = [], lk = []; for (i = 0; i < N; i++) { a.push(0.02 * gauss(r)); b.push(0.02 * gauss(r)); d.push((r() - 0.5) * un / 100 * 2); } for (i = 0; i < N - 1; i++) lk.push(k === 2 ? 0.7 : (i % 2 === 0) === (k === 0) ? 0.35 : 1); var g0 = P / 100 * 0.9, lo = 0.3, h = 0.05, ph = 0, px = 0, f = 0, nf = 0; function rhs(a, b) { var A = [], B = []; for (var i = 0; i < N; i++) { var n = a[i] * a[i] + b[i] * b[i], g = (i % 2 === 0 ? g0 / (1 + n) : 0) - lo, x = d[i] * a[i], y = d[i] * b[i]; if (i) { x += lk[i - 1] * a[i - 1]; y += lk[i - 1] * b[i - 1]; } if (i < N - 1) { x += lk[i] * a[i + 1]; y += lk[i] * b[i + 1]; } A.push(g * a[i] + y); B.push(g * b[i] - x); } return [A, B]; } var I = new Array(N).fill(0); for (t = 0; t < 7000; t++) { var q1 = rhs(a, b), m = [a.map(function (v, i) { return v + h / 2 * q1[0][i]; }), b.map(function (v, i) { return v + h / 2 * q1[1][i]; })], q2 = rhs(m[0], m[1]); for (i = 0; i < N; i++) { a[i] += h * q2[0][i]; b[i] += h * q2[1][i]; } if (t >= 5500) for (i = 0; i < N; i++) I[i] += (a[i] * a[i] + b[i] * b[i]) / 1500; } return I; }
    function draw() {
      var I = run(), c = C(), S = newSVG(w, q, 240, 'Light in a chain of resonators'), svg = S.svg, fs = S.fs, W = Math.min(S.W - 30, 760), x0 = (S.W - W) / 2, dx = W / N, m = Math.max(0.3, maxOf(I)), tot = sum(I), i, X = function (i) { return x0 + dx * (i + 0.5); }; for (i = 0; i < N - 1; i++) { var s = k === 2 ? 0.7 : (i % 2 === 0) === (k === 0) ? 0.35 : 1; line(svg, X(i), 196, X(i + 1), 196, c.ink2, 1 + 5 * s * s); } for (i = 0; i < N; i++) { var h = 150 * I[i] / m; box(svg, X(i) - dx * 0.34, 178 - h, dx * 0.68, h, RED, 0.85); el('circle', { cx: X(i), cy: 196, r: Math.min(11, dx * 0.42), fill: i % 2 ? c.surface : AMBER, stroke: c.ink2, 'stroke-width': 1.5 }, svg); } txt(svg, S.W / 2, 230, 'amber: pumped places (A)', { size: fs(10), fill: c.muted }); var e1 = I[0] + I[1] + I[2], e2 = I[N - 1] + I[N - 2] + I[N - 3], f = Math.max(e1, e2) / (tot || 1);
      out.innerHTML = (tot < 0.02 ? '<strong>No laser light.</strong> The pump is too weak.' : f > 0.6 ? '<strong>The end state lases:</strong> ' + Math.round(100 * f) + '% of the light comes from three places at the ' + (e1 > e2 ? 'left' : 'right') + ' end.' : '<strong>The light is spread out</strong> over the chain. No single place stands out.') + '<br>Total light: ' + tot.toFixed(1) + '. ' + (k === 1 ? 'With 21 places the lone A now sits at the other end.' : k === 2 ? 'Without alternation there is no end state.' : 'The state lives on A places only and gets the full gain.') + NOTE + 'Calculated from the equations of 21 coupled resonators with gain that saturates.</span>';
    }
    live(draw);
  }); };

  /* Figure: around */
  FIG['fig-tp8-around'] = function (figEl) { mk(figEl, function (q) {
    var W = 40, k = 0, sd = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Topological edge', 'Ordinary ring'], function (i) { k = i; set(i); draw(); }); set(0); sld(ctr, 'tp8-W', 'Unevenness', 0, 100, 5, W, '%', function (v) { W = v; draw(); }); acts(ctr, ['Other chip'], function () { sd++; draw(); }); var out = readout(q), N = 36;
    function mode() { var r = warm(sd * 9), d = [], i; for (i = 0; i < N; i++) d.push((r() - 0.5) * 2 * W / 100 * 1.6); if (k === 0) return d.map(function () { return 1; }); var H = zeros(N); for (i = 0; i < N; i++) { H[i][i] = d[i]; var j = (i + 1) % N; H[i][j] = H[j][i] = 1; } var R = eigs(H), best = null; R.v.forEach(function (v) { var p = v.map(function (x) { return x * x; }), ip = sum(p.map(function (x) { return x * x; })); if (!best || ip > best[0]) best = [ip, p]; }); if (W === 0) return d.map(function () { return 1; }); var m = maxOf(best[1]); return best[1].map(function (x) { return x / m; }); }
    function part(W, n) { var r = warm(77), s = 0, t; for (t = 0; t < n; t++) { var H = zeros(N), i; for (i = 0; i < N; i++) { H[i][i] = (r() - 0.5) * 2 * W * 1.6; H[i][(i + 1) % N] = H[(i + 1) % N][i] = 1; } var b = 0; eigs(H).v.forEach(function (v) { b = Math.max(b, sum(v.map(function (x) { return x * x * x * x; }))); }); s += 1 / (N * b); } return s / n; } var L = null;
    function draw() {
      if (!L) { L = [[0, 1]]; for (var z = 1; z <= 10; z++) L.push([z * 10, Math.min(1, part(z / 10, 5) * 1.0)]); } var c = C(), D = duo(w, q, 280, 'Light round the edge of a 10 by 10 array'), S = D.S, svg = S.svg, fs = S.fs, o = D.a, s = Math.min((o.R - o.L) / 10, (o.B - o.T + 30) / 10), x0 = (o.L + o.R) / 2 - 5 * s - 8, y0 = o.T - 6, M = mode(), i, j, e = []; for (i = 0; i < 10; i++) e.push([i, 0]); for (i = 1; i < 10; i++) e.push([9, i]); for (i = 8; i >= 0; i--) e.push([i, 9]); for (i = 8; i > 0; i--) e.push([0, i]); for (i = 0; i < 10; i++) for (j = 0; j < 10; j++) el('circle', { cx: x0 + s * (i + 0.5), cy: y0 + s * (j + 0.5), r: s * 0.38, fill: 'none', stroke: c.border, 'stroke-width': 2 }, svg); e.forEach(function (p, n) { el('circle', { cx: x0 + s * (p[0] + 0.5), cy: y0 + s * (p[1] + 0.5), r: s * 0.38, fill: RED, 'fill-opacity': (0.9 * M[n]).toFixed(3), stroke: M[n] > 0.15 ? RED : c.muted, 'stroke-width': 2 }, svg); });
      var ax = axes(svg, c, fs, lim(D.b, { x0: 0, x1: 100, y0: 0, y1: 1.1, xt: [0, 50, 100].map(function (v) { return [v, v + '%']; }), yt: [0, 0.5, 1].map(function (v) { return [v, 100 * v + '%']; }), xl: 'unevenness', yl: 'share of the edge in use' })); line(svg, ax.X(0), ax.Y(1), ax.X(100), ax.Y(1), GREEN, 3); poly(svg, L, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.8 }); var p = sum(M), u = p * p / (N * sum(M.map(function (x) { return x * x; }))); dot(svg, ax.X(W), ax.Y(u), 7, RED, c.surface); vleg(svg, [[GREEN, 'topological edge'], [BLUE, 'ordinary ring, average']], D.b.L + (D.b.R - D.b.L) * 0.3, D.b.T + 40, fs, c.ink2);
      out.innerHTML = 'The light uses <strong>' + Math.round(100 * u) + '%</strong> of the 36 places at the edge.<br>' + (k ? W ? 'The most strongly trapped mode is shown. The gain at the other places is left for further modes: the laser is no longer pure.' : 'Without unevenness this mode too uses them all.' : 'The unevenness only shifts the phase from place to place, not the brightness.') + NOTE + 'Ordinary ring: calculated modes of 36 coupled resonators. Topological edge: light runs in one direction only, as long as the unevenness is smaller than the gap.</span>';
    }
    live(draw);
  }); };

  /* Figure: fight */
  FIG['fig-tp8-fight'] = function (figEl) { mk(figEl, function (q) {
    var b = 5, a = 1, sd = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp8-b', 'Coupling by flaws', 0, 100, 1, b, '', function (v) { b = v; draw(); }); sld(ctr, 'tp8-a', 'Advantage of clockwise', -20, 20, 1, a, '', function (v) { a = v; draw(); }); acts(ctr, ['Start again'], function () { sd++; draw(); }); var out = readout(q);
    function draw() {
      var r = warm(sd * 3), x = [0.05 * gauss(r), 0.05 * gauss(r)], y = [0.05 * gauss(r), 0.05 * gauss(r)], A = [], B = [], h = 0.05, t, g = 1, bb = b / 100 * 0.8, ad = a / 100, V = []; for (t = 0; t <= 6000; t++) { var X = x[0] * x[0] + x[1] * x[1], Y = y[0] * y[0] + y[1] * y[1]; if (t % 20 === 0) { A.push([t * h, X]); B.push([t * h, Y]); } var f = function (x, y) { var X = x[0] * x[0] + x[1] * x[1], Y = y[0] * y[0] + y[1] * y[1], p = 0.3 * (1 + ad - X - 1.9 * Y), s = 0.3 * (1 - ad - Y - 1.9 * X); return [[p * x[0] + bb * y[1], p * x[1] - bb * y[0]], [s * y[0] + bb * x[1], s * y[1] - bb * x[0]]]; }, k1 = f(x, y), mx = [x[0] + h / 2 * k1[0][0], x[1] + h / 2 * k1[0][1]], my = [y[0] + h / 2 * k1[1][0], y[1] + h / 2 * k1[1][1]], k2 = f(mx, my); x = [x[0] + h * k2[0][0], x[1] + h * k2[0][1]]; y = [y[0] + h * k2[1][0], y[1] + h * k2[1][1]]; }
      var c = C(), D = duo(w, q, 260, 'Light in both directions over time'), S = D.S, svg = S.svg, fs = S.fs, n = A.length, ma = 0, mb = 0, i; for (i = n - 100; i < n; i++) { ma += A[i][1] / 100; mb += B[i][1] / 100; } var ax = axes(svg, c, fs, lim(D.a, { x0: 0, x1: 300, y0: 0, y1: 1.3, xt: [], yt: [[0, '0'], [1, '1']], xl: 'time', yl: 'light' })), gg = clipO(svg, D.a); poly(gg, A, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2 }); poly(gg, B, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2 }); var o = D.b, cx = (o.L + o.R) / 2, cy = (o.T + o.B) / 2 + 8, R = 78; el('circle', { cx: cx, cy: cy, r: R, fill: 'none', stroke: c.border, 'stroke-width': 26 }, svg); function ar(rr, col, v, s) { var P = [], i; for (i = 0; i <= 50; i++) { var q1 = s * (i / 50 * 5.2) - Math.PI / 2; P.push([cx + rr * Math.cos(q1), cy + rr * Math.sin(q1)]); } if (v > 0.02) { polyline(svg, P, { stroke: col, 'stroke-width': 1 + 9 * v }); arrow(svg, P[47][0], P[47][1], P[50][0] + (P[50][0] - P[47][0]), P[50][1] + (P[50][1] - P[47][1]), col, 1, 10 + 10 * v); } } ar(R + 6, RED, ma, 1); ar(R - 6, BLUE, mb, -1);
      var s = ma + mb, f1 = Math.max(ma, mb) / (s || 1); out.innerHTML = (f1 > 0.9 ? '<strong>' + (ma > mb ? 'Clockwise' : 'Anticlockwise') + ' has won</strong> with ' + Math.round(100 * f1) + '% of the light.' : f1 > 0.6 ? '<strong>A mixture:</strong> ' + Math.round(100 * f1) + '% in one direction.' : '<strong>Both directions share the light</strong> on average. They form a standing wave or take turns.') + '<br>' + (b === 0 && a === 0 ? 'Without any advantage chance decides. Start again a few times.' : b > 30 ? 'Strong flaws throw the light back and forth. The one-way traffic is over.' : f1 > 0.9 ? 'The winner suppresses the weak flaws.' : 'The flaws throw light back from one direction into the other.') + NOTE + 'Two modes that take the gain away from each other. Red: clockwise, blue: anticlockwise.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-tp8'] = function (figEl) { quiz(figEl, [
    ['What does a laser need?', 'Gain and a space in which light goes round', 'Only a mirror', 'A magnet', 'A vacuum', 'The gain must exceed the loss.'],
    ['What is the threshold?', 'The pump at which gain equals loss', 'The highest power', 'The colour of the laser', 'The temperature', 'Above it the light grows strongly.'],
    ['Why do modes compete?', 'They take the gain from one another', 'They repel each other', 'They have a charge', 'They do not', 'The light itself uses up the gain.'],
    ['Why does the end state of the chain win?', 'It lives only on the pumped places', 'It is the largest', 'It has the most places', 'It is the oldest', 'The others get just half of the gain.'],
    ['What is the drawback of the chain laser?', 'The light comes only from one end', 'It needs a magnet', 'It is too hot', 'It does not lase', 'For a strong laser one needs an edge.'],
    ['What was pumped in the 10 × 10 array of 2018?', 'Only the edge', 'Only the middle', 'A single ring', 'Nothing', 'The light ran round in one mode.'],
    ['Why is the efficiency higher?', 'The running mode uses the gain of all places', 'The rings are larger', 'There is no loss', 'The pump is stronger', 'Trapped modes leave part of it unused.'],
    ['What happens with strong flaws between the two directions?', 'A standing wave can form', 'The laser explodes', 'The light gets faster', 'Nothing', 'Then the advantage is lost.'],
    ['What does topology not protect automatically?', 'The phase and the stability in time', 'The path round flaws', 'The edge', 'The direction with a magnet', 'A laser is nonlinear and open.'],
    ['Where are topological lasers used today?', 'In research laboratories', 'In every telephone', 'In cars', 'In supermarkets', 'A fair comparison with good ordinary lasers is still missing.']
  ]); };
})();
