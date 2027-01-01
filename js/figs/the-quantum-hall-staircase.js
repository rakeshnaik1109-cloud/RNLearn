/* ==========================================================================
   RNLearn — Knots in Nature: Topological Physics and Photonics | The Quantum Hall Staircase, Part 3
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
  var SER_PART = 3;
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
  var ERAS = [{ name: 'Classical', color: '#2563eb' }, { name: 'Quantum', color: '#7c3aed' }, { name: 'Standard', color: '#0d9488' }];
  var EVENTS = [
    { year: '1879', icon: '🥇', era: 0, sec: 1, title: 'Hall', text: 'A magnet pushes the current in a gold leaf to the side.' },
    { year: '1930', icon: '⭕', era: 1, sec: 4, title: 'Landau', text: 'Lev Landau calculates the levels of electrons in a magnetic field.' },
    { year: '1980', icon: '🌙', era: 1, sec: 1, title: 'A night in Grenoble', text: 'Klaus von Klitzing finds steps in the Hall resistance.' },
    { year: '1981', icon: '💡', era: 1, sec: 6, title: 'The pump', text: 'Robert Laughlin explains why the steps are exact.' },
    { year: '1982', icon: '🔢', era: 1, sec: 6, title: 'A topological number', text: 'Thouless and colleagues calculate the whole number.' },
    { year: '1982', icon: '➗', era: 1, sec: 4, title: 'Fractions', text: 'Tsui, Störmer and Gossard find a step at one third.' },
    { year: '2005', icon: '✏️', era: 1, sec: 3, title: 'Graphene', text: 'Steps in a single layer of carbon, later even at room temperature.' },
    { year: '2019', icon: '📏', era: 2, sec: 4, title: 'The new units', text: 'h and e get fixed values. The ohm rests on the staircase.' }
  ];
  FIG['fig-tp3-timeline'] = function (figEl) {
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
  /* Figure: skip */
  FIG['fig-tp3-skip'] = function (figEl) { mk(figEl, function (q) {
    var B = 5, t = 70, ob = [1], w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp3-B', 'Magnetic field', 0, 10, 0.5, B, '', function (v) { B = v; draw(); }); sld(ctr, 'tp3-t', 'Time', 1, 100, 1, t, '%', function (v) { t = v; draw(); }); toggles(ctr, ['Obstacle at the edge'], ob, function () { draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 250, 'Paths of electrons in a strip'), svg = S.svg, fs = S.fs, W = Math.min(S.W - 20, 760), x0 = (S.W - W) / 2, y0 = 20, H = 200, R = B ? 110 / B : 1e9, ox = W * 0.5, or = 34, n = Math.round(1900 * t / 100), ds = 1; box(svg, x0, y0, W, H, PURPLE, 0.06, c.ink2); if (B) for (var i = 0; i < W / 44; i++) for (var j = 0; j < 4; j++) { dot(svg, x0 + 22 + 44 * i, y0 + 28 + 48 * j, 2, c.muted); el('circle', { cx: x0 + 22 + 44 * i, cy: y0 + 28 + 48 * j, r: 5, fill: 'none', stroke: c.border }, svg); } if (ob[0]) el('path', { d: 'M' + (x0 + ox - or) + ' ' + y0 + 'A' + or + ' ' + or + ' 0 0 0 ' + (x0 + ox + or) + ' ' + y0 + 'Z', fill: c.muted, 'fill-opacity': 0.5, stroke: c.ink2 }, svg); var g = clipG(svg, x0, y0, W, H), prog = [];
      [[20, 3, 0.6, RED], [W - 20, H - 3, Math.PI + 0.6, BLUE], [W * 0.28, H / 2, 0, AMBER], [W * 0.72, H / 2 + 8, 2, AMBER]].forEach(function (s, k) { var x = s[0], y = s[1], a = s[2], P = [[x0 + x, y0 + y]], i; for (i = 0; i < n; i++) { a -= ds / R; var nx = x + ds * Math.cos(a), ny = y + ds * Math.sin(a); if (ny < 0 || ny > H) { a = -a; nx = x + ds * Math.cos(a); ny = y + ds * Math.sin(a); } if (ob[0]) { var dx = nx - ox, dy = ny, d = Math.hypot(dx, dy); if (d < or) { var ux = dx / d, uy = dy / d, vx = Math.cos(a), vy = Math.sin(a), vn = vx * ux + vy * uy; if (vn < 0) { vx -= 2 * vn * ux; vy -= 2 * vn * uy; a = Math.atan2(vy, vx); } nx = x + ds * Math.cos(a); ny = y + ds * Math.sin(a); } } x = nx; y = ny; if (x < -5 || x > W + 5) { P.push([x0 + x, y0 + y]); break; } P.push([x0 + x, y0 + y]); } polyline(g, P, { stroke: s[3], 'stroke-width': 1.8 }); dot(g, x0 + x, y0 + y, 5, s[3], c.surface); prog.push(Math.abs(x - s[0]) / W); });
      out.innerHTML = B < 1.5 ? 'With so weak a field the electrons cross the strip and bounce about.' : 'Inside: closed circles, no progress. <strong>Edge: always onward.</strong> Above to the right, below to the left.' + (ob[0] ? '<br>The electron skips round the obstacle and goes on. It cannot go back.' : '<br>The stronger the field, the smaller the skips.'); out.innerHTML += NOTE + 'Classical paths. Dots in circles: the magnetic field points out of the picture. Red and blue: electrons at the two edges.</span>';
    }
    live(draw);
  }); };

  /* Figure: stairs */
  FIG['fig-tp3-stairs'] = function (figEl) { mk(figEl, function (q) {
    var D = 30, n = 30, b = 62, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp3-D', 'Dirt', 0, 100, 1, D, '%', function (v) { D = v; draw(); }); sld(ctr, 'tp3-n', 'Electrons', 15, 50, 1, n, '', function (v) { n = v; draw(); }); sld(ctr, 'tp3-b', 'Magnetic field', 10, 140, 1, b, '', function (v) { b = v; draw(); }); var out = readout(q);
    // σ of spin-split levels: each contributes one unit once its extended state is filled; clean samples step in proportion instead
    function rho(B) { var nu = n / 10 * 4.1357 / B, d = D / 100, w0 = 0.12 * (0.25 + 0.75 * (1 - d)), sx = 0, sy = 0, i; if (B < 0.02) return [0, 0.02]; for (i = 1; i < 60; i++) { var f = 1 / (1 + Math.exp(-(nu - i + 0.5) / w0)); sy += f; sx += 1.1 * f * (1 - f); } var bl = Math.max(0, 1 - d * 8), low = 1 / (1 + Math.exp((1.3 + d * 1.5 - B) * 3)); sy = low * (sy * (1 - bl) + nu * bl) + (1 - low) * nu; sx = low * sx * (1 - bl) + (1 - low) * Math.max(0.1, nu * 0.12) + bl * 0.02; var k = sx * sx + sy * sy; return [sy / k, sx / k]; }
    function draw() {
      setVal(ctr, 'tp3-n', (n / 10).toFixed(1) + ' × 10¹⁵ per m²'); setVal(ctr, 'tp3-b', (b / 10).toFixed(1) + ' T'); var c = C(), S = newSVG(w, q, 290, 'Hall resistance and longitudinal resistance'), svg = S.svg, fs = S.fs, o = wide({ L: 56, R: S.W - 16, T: 16, B: 240, x0: 0, x1: 14, y0: 0, y1: 1.15, xl: 'magnetic field, tesla', yl: 'resistance' }, S.W, 760, 56), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 14, 7), yt: [[1, 'h/e²'], [0.5, 'h/2e²'], [0.3333, 'h/3e²'], [0.25, 'h/4e²'], [0, '0']] })), g = clipO(svg, o); fplot(g, ax, o, function (B) { return B / (n / 10 * 4.1357); }, { stroke: c.muted, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }); fplot(g, ax, o, function (B) { return rho(B)[0]; }, { stroke: RED, 'stroke-width': 2.8 }, 600); fplot(g, ax, o, function (B) { return rho(B)[1]; }, { stroke: BLUE, 'stroke-width': 2 }, 600); vline(svg, ax, o, b / 10, c.muted); var r = rho(b / 10); dot(g, ax.X(b / 10), ax.Y(r[0]), 6, RED, c.surface); dot(g, ax.X(b / 10), ax.Y(r[1]), 5, BLUE, c.surface); vleg(svg, [[RED, 'Hall resistance (sideways)'], [BLUE, 'resistance along the strip'], [c.muted, 'without quantum physics', '5 4']], o.L + 12, o.T + 8, fs, c.ink2);
      var nu = n / 10 * 4.1357 / (b / 10), k = Math.round(1 / r[0]), pl = D > 12 && Math.abs(1 / r[0] - k) < 0.02 && r[1] < 0.03; out.innerHTML = nu.toFixed(2) + ' levels would be filled. Hall resistance <strong>' + whole(25813 * r[0]) + ' Ω</strong>' + (pl ? ' = h/' + (k > 1 ? k : '') + 'e².<br>A plateau: nothing changes here, and along the strip there is no resistance.' : '.<br>' + (D <= 12 ? 'Without dirt the steps blur into the old straight line.' : 'Between two plateaus. Or the field is too weak.')) + NOTE + 'A simple model, not a calculation of a real sample.</span>';
    }
    live(draw);
  }); };

  /* Figure: lakes */
  FIG['fig-tp3-lakes'] = function (figEl) { mk(figEl, function (q) {
    var l = 35, sd = 3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp3-l', 'Water level', 0, 100, 1, l, '%', function (v) { l = v; draw(); }); acts(ctr, ['Other landscape'], function () { sd++; make(); draw(); }); var out = readout(q), NX = 72, NY = 30, F;
    function make() { var r = warm(sd), i, j, M = [], k, W = []; for (k = 0; k < 70; k++) W.push([0.16 + 0.22 * r(), 2 * Math.PI * r(), 2 * Math.PI * r()]); F = []; for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) { var s = 0; W.forEach(function (z) { s += Math.cos(2.2 * z[0] * (i * Math.cos(z[1]) + j * Math.sin(z[1])) + z[2]); }); F.push(s); } var o = F.slice().sort(function (a, b) { return a - b; }); F = F.map(function (v) { var a = 0, b = o.length; while (a < b) { var m = (a + b) >> 1; if (o[m] < v) a = m + 1; else b = m; } return a / o.length; }); }
    // does a connected region reach from the left to the right?
    function span(wet) { var seen = new Array(NX * NY).fill(0), st = [], j; for (j = 0; j < NY; j++) if (wet(j * NX)) { st.push(j * NX); seen[j * NX] = 1; } while (st.length) { var p = st.pop(), x = p % NX, y = (p - x) / NX; if (x === NX - 1) return true; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var X = x + d[0], Y = y + d[1], k = Y * NX + X; if (X >= 0 && Y >= 0 && X < NX && Y < NY && !seen[k] && wet(k)) { seen[k] = 1; st.push(k); } }); } return false; }
    function draw() {
      var c = C(), W0 = w.clientWidth || q.clientWidth || 700, s = Math.max(4, Math.floor(Math.min(10, (W0 - 16) / NX))), S = newSVG(w, q, NY * s + 20, 'Landscape filled with water'), svg = S.svg, x0 = Math.floor((S.W - NX * s) / 2), f = l / 100, i; F.forEach(function (v, k) { var x = k % NX, y = (k - x) / NX, wet = v < f, col; if (wet) col = rgbmix([147, 197, 253], [37, 99, 235], Math.min(1, (f - v) * 2)); else col = rgbmix([210, 222, 170], [140, 100, 60], (v - f) / (1.001 - f)); box(svg, x0 + x * s, 10 + y * s, s, s, col); }); var d = ''; F.forEach(function (v, k) { var x = k % NX, y = (k - x) / NX, a = v < f; if (x < NX - 1 && a !== F[k + 1] < f) d += 'M' + (x0 + (x + 1) * s) + ' ' + (10 + y * s) + 'v' + s; if (y < NY - 1 && a !== F[k + NX] < f) d += 'M' + (x0 + x * s) + ' ' + (10 + (y + 1) * s) + 'h' + s; }); if (d) el('path', { d: d, stroke: RED, 'stroke-width': 2, fill: 'none' }, svg);
      var A = span(function (k) { return F[k] < f; }), step = 50; for (i = 1; i < 100; i++) if (span(function (k) { return F[k] < i / 100; })) { step = i; break; } out.innerHTML = (A ? '<strong>The lakes have joined.</strong> The level counts as filled: one more step is climbed.' : '<strong>Only single lakes.</strong> The electrons on their shores go in circles, and nothing changes in the current.') + '<br>In this landscape the jump comes at ' + step + '%.' + NOTE + 'Water: electrons filled in. Red: shores, along which the electrons run. In an endless landscape of this kind the jump would be at exactly half.</span>';
    }
    make(); live(draw);
  }); };

  /* Figure: pump */
  FIG['fig-tp3-pump'] = function (figEl) { mk(figEl, function (q) {
    var f = 100, N = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp3-f', 'Flux pushed in', 0, 300, 5, f, '', function (v) { f = v; draw(); }); sld(ctr, 'tp3-N', 'Filled levels', 1, 3, 1, N, '', function (v) { N = v; draw(); }); var out = readout(q);
    function draw() {
      setVal(ctr, 'tp3-f', (f / 100).toFixed(2) + ' flux quanta'); var c = C(), S = newSVG(w, q, 280, 'A ring with edge states and flux'), svg = S.svg, fs = S.fs, cx = S.W / 2, cy = 140, r0 = 44, r1 = 122, fl = f / 100, fr = fl % 1, m = Math.floor(fl + 1e-9), i, k; el('circle', { cx: cx, cy: cy, r: (r0 + r1) / 2, fill: 'none', stroke: PURPLE, 'stroke-opacity': 0.1, 'stroke-width': r1 - r0 }, svg); [r0, r1].forEach(function (r) { el('circle', { cx: cx, cy: cy, r: r, fill: 'none', stroke: c.ink2, 'stroke-width': 1.5 }, svg); }); var n = 7, st = (r1 - r0) / n; for (i = -1; i < n; i++) { var r = r0 + st * (i + 0.5 + fr), op = Math.min(1, Math.max(0, (r - r0) / st + 0.5), Math.max(0, (r1 - r) / st + 0.5)); if (op > 0.02) el('circle', { cx: cx, cy: cy, r: r, fill: 'none', stroke: BLUE, 'stroke-width': 2 + N, 'stroke-opacity': (0.75 * op).toFixed(2) }, svg); } for (i = 0; i < 12; i++) { var a = i * Math.PI / 6, R = 26 * Math.sqrt(((i * 7) % 12 + 1) / 12) * 0.85; if (i < Math.round(fl * 4)) { dot(svg, cx + R * Math.cos(a), cy + R * Math.sin(a), 3, AMBER); } } txt(svg, cx, cy - 31, 'flux', { size: fs(9.5), fill: AMBER }); var tot = N * fl; for (i = 0; i < 9; i++) { var q1 = Math.max(0, Math.min(1, tot - i)); if (q1 > 0) { var A = -0.9 + i * 0.22, X = cx + (r1 + 16) * Math.cos(A), Y = cy + (r1 + 16) * Math.sin(A); dot(svg, X, Y, 7, RED, c.surface).setAttribute('opacity', (0.15 + 0.85 * q1).toFixed(2)); txt(svg, X, Y + 4, '−', { size: 12, fill: '#fff', weight: 700 }); } }
      var wh = Math.abs(fl - Math.round(fl)) < 1e-6; out.innerHTML = (wh ? 'After ' + plural(Math.round(fl), 'whole flux quantum').replace('quantums', 'quanta') + ' the ring looks as it did at the start. <strong>' + plural(Math.round(tot), 'electron') + '</strong> ' + (Math.round(tot) === 1 ? 'has' : 'have') + ' reached the outer edge.' : 'Every state has moved ' + Math.round(100 * fr) + '% of the way to its neighbour’s place.') + '<br>Per flux quantum exactly ' + N + ': hence a Hall conductance of ' + (N > 1 ? N + ' × ' : '') + 'e²/h.' + NOTE + 'Blue: circles on which the electrons sit, one electron per level and circle. Red: charge that has arrived outside. The same amount is missing inside.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-tp3'] = function (figEl) { quiz(figEl, [
    ['What did von Klitzing find in 1980?', 'Steps in the Hall resistance', 'A new element', 'Superconductivity', 'The electron', 'They are h/e² divided by whole numbers.'],
    ['What does the height of the steps depend on?', 'Only on constants of nature', 'On the size of the sample', 'On the material', 'On its purity', 'On Planck’s constant and the charge of the electron.'],
    ['Where does the current run in the simple picture?', 'At the edge', 'In the middle', 'In the magnet', 'Through the air', 'Inside the electrons go in circles.'],
    ['Why can an electron at the edge not turn round?', 'The magnet always bends it in the same sense', 'It is too fast', 'It is glued on', 'The edge is too narrow', 'The way back would be on the far side.'],
    ['What does dirt do?', 'It makes the plateaus possible', 'It destroys the effect', 'It warms the sample', 'Nothing', 'Captive electrons act as a reserve.'],
    ['When does the resistance jump?', 'When the lakes join into a continuous shore', 'When the magnet is switched off', 'At random', 'At midnight', 'In the landscape picture at half filling.'],
    ['What happens in Laughlin’s argument after one flux quantum?', 'A whole number of electrons has crossed', 'The ring melts', 'Half an electron has crossed', 'The field disappears', 'Everything else is as it was before.'],
    ['What did Thouless and colleagues show?', 'The whole number is a topological one', 'The steps are an error', 'There are no edges', 'Electrons are waves', 'It is the sum of the Berry curvature.'],
    ['What is the quantum Hall effect used for?', 'To realise the ohm', 'To heat houses', 'To weigh atoms', 'To generate light', 'Every institute gets the same value.'],
    ['What does bulk–boundary correspondence mean?', 'A number inside fixes the lanes at the edge', 'Inside and outside are equally warm', 'Edges are unimportant', 'All crystals have edges', 'It is the central law of the subject.']
  ]); };
})();
