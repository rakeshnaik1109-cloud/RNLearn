/* ==========================================================================
   RNLearn — Knots in Nature: Topological Physics and Photonics | From Ocean Waves to Qubits, Part 10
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
  var SER_PART = 10;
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
  var ERAS = [{ name: 'Sea and air', color: '#0d9488' }, { name: 'Mechanics', color: '#d97706' }, { name: 'Quantum', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1879', icon: '🌊', era: 0, sec: 1, title: 'Kelvin', text: 'William Thomson calculates waves that run along a coast in one direction.' },
    { year: '1937', icon: '👤', era: 2, sec: 5, title: 'Majorana', text: 'A particle that is its own antiparticle.' },
    { year: '1966', icon: '🌏', era: 0, sec: 3, title: 'Matsuno', text: 'All waves of the equator in one diagram.' },
    { year: '2001', icon: '🧵', era: 2, sec: 5, title: 'Kitaev’s wire', text: 'Half an electron at each end.' },
    { year: '2015', icon: '⚙️', era: 1, sec: 4, title: 'Pendulums and gyroscopes', text: 'Edge states one can watch.' },
    { year: '2017', icon: '🌍', era: 0, sec: 1, title: 'The equator as an edge', text: 'Topology explains one-way waves in sea and air.' },
    { year: '2024', icon: '💻', era: 2, sec: 6, title: 'Larger is better', text: 'A surface code makes fewer errors when it is enlarged.' }
  ];
  FIG['fig-tp10-timeline'] = function (figEl) {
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
  /* Figure: sea */
  FIG['fig-tp10-sea'] = function (figEl) { mk(figEl, function (q) {
    var k = 0, x = 60, w = div('', q), ctr = div('fig-controls', q), NM = ['Kelvin', 'Yanai', 'Gravity wave', 'Rossby'], set = buttons(ctr, NM, function (i) { k = i; set(i); draw(); }); set(0); sld(ctr, 'tp10-x', 'Wave number', -300, 300, 5, x, '', function (v) { x = v; draw(); }); var out = readout(q);
    // Matsuno’s dispersion relation ω² − k² − k/ω = 2n + 1 in natural units
    function roots(n, k) { var p = -(k * k + 2 * n + 1), r = 2 * Math.sqrt(-p / 3), a = Math.acos(Math.max(-1, Math.min(1, -3 * -k / (p * r) * -1))), R = [0, 1, 2].map(function (j) { return r * Math.cos((a - 2 * Math.PI * j) / 3); }); return R.map(function (w) { for (var i = 0; i < 20; i++) w -= (w * w * w + p * w - k) / (3 * w * w + p || 1e-9); return w; }).sort(function (a, b) { return a - b; }); }
    function om(i, k) { if (i === 0) return k; if (i === 1) return (k + Math.sqrt(k * k + 4)) / 2; var R = roots(1, k); return i === 2 ? R[2] : R[1]; }
    function draw() {
      var K = x / 100, c = C(), D = duo(w, q, 300, 'Frequencies of equatorial waves and the chosen wave'), S = D.S, svg = S.svg, fs = S.fs, ax = axes(svg, c, fs, lim(D.a, { x0: -3, x1: 3, y0: 0, y1: 4, xt: [[-2, 'west'], [0, '0'], [2, 'east']], yt: niceTicks(0, 4, 4), xl: 'wave number', yl: 'frequency' })), g = clipO(svg, D.a), n; setVal(ctr, 'tp10-x', num(K, 2)); for (n = 1; n <= 4; n++) (function (n) { fplot(g, ax, D.a, function (k) { return roots(n, k)[2]; }, { stroke: c.muted, 'stroke-width': 1.5 }); fplot(g, ax, { x0: -3, x1: -0.01, y0: -9, y1: 9, L: D.a.L, R: D.a.R, T: D.a.T, B: D.a.B }, function (k) { return roots(n, k)[1]; }, { stroke: c.muted, 'stroke-width': 1.5 }); })(n); fplot(g, ax, lim({}, { x0: 0, x1: 3, y0: 0, y1: 4, L: D.a.L, R: D.a.R, T: D.a.T, B: D.a.B }), function (k) { return k; }, { stroke: RED, 'stroke-width': 3 }); fplot(g, ax, D.a, function (k) { return om(1, k); }, { stroke: AMBER, 'stroke-width': 3 }); var ok = k === 0 ? K > 0 : k === 3 ? K < 0 : true, O = ok ? om(k, K) : 0; if (ok) { dot(g, ax.X(K), ax.Y(O), 7, BLUE, c.surface); }
      var b = D.b, nx = 30, ny = 18, sx = (b.R - b.L) / nx, sy = (b.B - b.T + 14) / ny, i, j, y0 = b.T, kk = Math.max(0.35, Math.abs(K)), f = [function (y) { return Math.exp(-y * y / 2); }, function (y) { return y * Math.exp(-y * y / 2) * 1.5; }, function (y) { return (1 - 1.1 * y * y) * Math.exp(-y * y / 2); }, function (y) { return y * y * Math.exp(-y * y / 2) * 1.3 - 0.15 * Math.exp(-y * y / 2); }][k]; if (ok) for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var Y = 3.2 - 6.4 * (j + 0.5) / ny, X = (i + 0.5) / nx * 9; cell(svg, b.L + i * sx, y0 + j * sy, sx, sy, redblue(-f(Y) * Math.cos(kk * X * 1.2))); } var em = y0 + ny * sy / 2; line(svg, b.L, em, b.R, em, c.ink, 1.2, '5 4'); txt(svg, b.L - 4, em + 4, 'equator', { size: fs(9), fill: c.ink2, anchor: 'end' }); if (ok && K) { var h = 0.01, vg = (om(k, K + h) - om(k, K - h)) / (2 * h), sg = vg > 0 ? 1 : -1; arrow(svg, (b.L + b.R) / 2 - 34 * sg, b.B + 30, (b.L + b.R) / 2 + 34 * sg, b.B + 30, BLUE, 3.5, 13); } var vg1 = ok ? (om(k, K + 0.01) - om(k, K - 0.01)) / 0.02 : 0;
      out.innerHTML = !ok ? (k === 0 ? 'A Kelvin wave running <strong>west does not exist</strong>. Move the slider to the east.' : 'Rossby waves have crests that only move <strong>west</strong>. Move the slider there.') : '<strong>' + NM[k] + (k === 3 || k < 2 ? ' wave' : '') + ':</strong> its energy moves ' + (vg1 > 0.01 ? 'east' : vg1 < -0.01 ? 'west' : 'not at all') + ' at ' + Math.abs(vg1).toFixed(2) + ' times the speed of a Kelvin wave.' + '<br>' + (k < 2 ? 'One of the two lines that cross the gap, always with an eastward slope.' : 'One of the many ordinary waves, for which both directions occur.'); out.innerHTML += NOTE + 'Left: red Kelvin, amber Yanai, grey all others. Right: height of the sea, seen from above, red raised and blue lowered. Natural units: about 330 km and 1.5 days in the ocean.</span>';
    }
    live(draw);
  }); };

  /* Figure: spring */
  FIG['fig-tp10-spring'] = function (figEl) { mk(figEl, function (q) {
    var f = 120, k = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Weak spring first', 'Strong spring first'], function (i) { k = i; set(i); cu = null; draw(); }); set(0); sld(ctr, 'tp10-f', 'Shaking frequency', 20, 190, 1, f, '', function (v) { f = v; draw(); }); var out = readout(q), N = 16, cu = null;
    // weights held in place, so that the two kinds of end weight feel the same total stiffness; all shaken a little, with damping
    function resp(om) { var a = k ? 1 : 0.3, b = k ? 0.3 : 1, K0 = 1.3 + 0.12, n = N, i, D = [], O = [], g = 0.02; for (i = 0; i < n; i++) { D.push([K0 - om * om, g * om]); O.push(i % 2 ? b : a); } var x = [], F = D.map(function (_, i) { return i === 0 ? [1, 0] : [0, 0]; }), A = D.map(function (d) { return d.slice(); }); for (i = 1; i < n; i++) { var m = O[i - 1], d = A[i - 1], q1 = d[0] * d[0] + d[1] * d[1], r = [-m * d[0] / q1, m * d[1] / q1]; A[i][0] -= r[0] * -m; A[i][1] -= r[1] * -m; F[i][0] -= r[0] * F[i - 1][0] - r[1] * F[i - 1][1]; F[i][1] -= r[0] * F[i - 1][1] + r[1] * F[i - 1][0]; } for (i = n - 1; i >= 0; i--) { var t = F[i].slice(); if (i < n - 1) { t[0] += O[i] * x[i + 1][0]; t[1] += O[i] * x[i + 1][1]; } var e = A[i], z = e[0] * e[0] + e[1] * e[1]; x[i] = [(t[0] * e[0] + t[1] * e[1]) / z, (t[1] * e[0] - t[0] * e[1]) / z]; } return x; }
    function draw() {
      setVal(ctr, 'tp10-f', (f / 100).toFixed(2)); if (!cu) { cu = []; for (var i = 20; i <= 190; i++) { var R = resp(i / 100); cu.push([i / 100, Math.hypot(R[0][0], R[0][1]), Math.hypot(R[N - 1][0], R[N - 1][1])]); } } var c = C(), S = newSVG(w, q, 320, 'Response of a chain of springs'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 14, B: 160, x0: 0.2, x1: 1.9, y0: 0, y1: Math.max(8, maxOf(cu.map(function (v) { return v[1]; })) * 1.05), xl: 'shaking frequency', yl: 'swing' }, S.W, 720, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0.2, 1.9, 6), yt: [] })), e1 = Math.sqrt(1.42 - 0.7), e2 = Math.sqrt(1.42 + 0.7); box(svg, ax.X(e1), o.T, ax.X(e2) - ax.X(e1), o.B - o.T, GREEN, 0.1); txt(svg, ax.X(e2) - 4, o.T + 12, 'gap', { size: fs(10), fill: GREEN, weight: 700, anchor: 'end' }); poly(svg, cu.map(function (v) { return [v[0], v[1]]; }), ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.4 }); poly(svg, cu.map(function (v) { return [v[0], v[2]]; }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 1.8 }); vleg(svg, [[RED, 'first weight'], [BLUE, 'last weight']], o.L + 8, o.T + 8, fs, c.ink2); vline(svg, ax, o, f / 100, AMBER);
      var X = resp(f / 100), A = X.map(function (v) { return Math.hypot(v[0], v[1]); }), m = Math.max(3, maxOf(A)), dx = (o.R - o.L) / N, y = 262, P = X.map(function (v, i) { return o.L + dx * (i + 0.5); }); for (i = 0; i < N - 1; i++) { var s = (i % 2 === 0) === (k === 1), n = dx < 30 ? 2 : s ? 4 : 7, Z = [], j; for (j = 0; j <= 2 * n; j++) Z.push([P[i] + dx * j / (2 * n), y + (j % 2 ? 1 : -1) * (j && j < 2 * n ? (s ? 5 : 3) : 0)]); polyline(svg, Z, { stroke: s ? c.ink : c.muted, 'stroke-width': s ? 2.4 : 1 }); } P.forEach(function (x, i) { var h = 40 * A[i] / m; line(svg, x, y - h, x, y + h, RED, 2).setAttribute('opacity', 0.6); dot(svg, x, y - h * (X[i][0] >= 0 ? 1 : -1), Math.min(9, dx * 0.34), i ? BLUE : RED, c.surface); }); var tot = sum(A.map(function (v) { return v * v; })), en = (A[0] * A[0] + A[1] * A[1] + A[2] * A[2]) / tot, gp = f / 100 > e1 && f / 100 < e2;
      out.innerHTML = (gp ? k === 0 && Math.abs(f / 100 - 1.19) < 0.06 ? '<strong>The end dances alone:</strong> ' + Math.round(100 * en) + '% of the motion is in the first three weights.' : 'In the gap the shaking does not get into the chain.' : '<strong>The whole chain swings along.</strong>') + '<br>' + (k ? 'The first weight hangs on a strong spring: no state at the end.' : 'The first weight hangs on a weak spring: at 1.19 it has a state of its own.') + NOTE + 'The first weight is shaken, always with the same small force. Each weight is also held in place by a spring of its own. Lines: how far the weights swing.</span>';
    }
    live(draw);
  }); };

  /* Figure: wire */
  FIG['fig-tp10-wire'] = function (figEl) { mk(figEl, function (q) {
    var m = 80, N = 16, w = div('', q), ctr = div('fig-controls', q), L = null; sld(ctr, 'tp10-m', 'Knob (chemical potential)', 0, 400, 5, m, '', function (v) { m = v; draw(); }); var out = readout(q);
    function H(mu) { var A = zeros(2 * N), i; for (i = 0; i < N; i++) { A[i][i] = -mu; A[N + i][N + i] = mu; if (i < N - 1) { A[i][i + 1] = A[i + 1][i] = -1; A[N + i][N + i + 1] = A[N + i + 1][N + i] = 1; A[i][N + i + 1] = A[N + i + 1][i] = 0.7; A[i + 1][N + i] = A[N + i][i + 1] = -0.7; } } return A; }
    function draw() {
      var M = m / 100, c = C(), D = duo(w, q, 290, 'Energies of the wire against the knob and the lowest state'), S = D.S, svg = S.svg, fs = S.fs, i; setVal(ctr, 'tp10-m', M.toFixed(2)); if (!L) { L = []; for (i = 0; i <= 26; i++) L.push([i * 4 / 26, eigs(H(i * 4 / 26)).e]); } var ax = axes(svg, c, fs, lim(D.a, { x0: 0, x1: 4, y0: -3.2, y1: 3.2, xt: niceTicks(0, 4, 4), yt: niceTicks(-3, 3, 3), xl: 'knob', yl: 'energy' })), g = clipO(svg, D.a); for (i = 0; i < 2 * N; i++) poly(g, L.map(function (z) { return [z[0], z[1][i]]; }), ax.X, ax.Y, { stroke: i === N || i === N - 1 ? RED : c.muted, 'stroke-width': i === N || i === N - 1 ? 3 : 1 }); vline(svg, ax, D.a, M, AMBER); vline(svg, ax, D.a, 2, GREEN);
      var R = eigs(H(M)), a = R.v[N], b = R.v[N - 1], e = R.e[N], p1 = [], p2 = []; for (i = 0; i < N; i++) { p1.push(Math.pow(a[i] + b[i], 2) / 2 + Math.pow(a[N + i] + b[N + i], 2) / 2); p2.push(Math.pow(a[i] - b[i], 2) / 2 + Math.pow(a[N + i] - b[N + i], 2) / 2); } var z = e < 0.05; if (!z) { } var o = D.b, h = o.B - o.T - 20, dx = (o.R - o.L) / N, mx = Math.max(0.3, maxOf(p1), maxOf(p2)); for (i = 0; i < N; i++) { box(svg, o.L + dx * i + 1, o.B - h * p1[i] / mx, dx * 0.44, h * p1[i] / mx, RED, 0.8); box(svg, o.L + dx * (i + 0.47) + 1, o.B - h * p2[i] / mx, dx * 0.44, h * p2[i] / mx, BLUE, 0.8); } line(svg, o.L, o.B, o.R, o.B, c.ink2, 3); txt(svg, (o.L + o.R) / 2, o.B + 30, 'the two halves along the wire', { size: fs(10), fill: c.muted });
      out.innerHTML = (M < 1.95 ? '<strong>Zero states at both ends</strong> (energy ' + (e < 1e-4 ? 'below 0.0001' : e.toFixed(4)) + ').' : M > 2.3 ? '<strong>An ordinary superconductor:</strong> gap, no zero states.' : '<strong>The gap closes</strong> at 2. Here one world passes into the other.') + '<br>' + (M < 1.95 ? 'Red and blue halves sit far apart. ' + (M > 1.4 ? 'Near the limit they begin to touch in the middle.' : 'Together they make a single electron state.') : 'The halves are no longer separate.') + NOTE + 'A wire of 16 places. Green: the theoretical limit for a very long wire.</span>';
    }
    live(draw);
  }); };

  /* Figure: code */
  FIG['fig-tp10-code'] = function (figEl) { mk(figEl, function (q) {
    var p = 6, d = 7, sd = 1, rep = [1], w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp10-p', 'Error rate', 0, 20, 1, p, '%', function (v) { p = v; draw(); }); sld(ctr, 'tp10-d', 'Size of the doughnut', 3, 11, 2, d, '', function (v) { d = v; draw(); }); toggles(ctr, ['Show repair'], rep, function () { draw(); }); acts(ctr, ['New errors'], function () { sd++; draw(); }); var out = readout(q);
    // edges: h[y][x] from (x, y) to (x + 1, y), v[y][x] from (x, y) to (x, y + 1), closed in both directions; greedy pairing of nearest crossings
    function trial(r, d, p) { var E = [], i, x, y; for (i = 0; i < 2 * d * d; i++) E.push(r() < p ? 1 : 0); var s = new Array(d * d).fill(0), add = function (e, k) { var vert = e >= d * d, n = e % (d * d), x = n % d, y = (n - x) / d; k[n] ^= 1; k[vert ? ((y + 1) % d) * d + x : y * d + (x + 1) % d] ^= 1; }; E.forEach(function (v, e) { if (v) add(e, s); }); var D = [], R = new Array(2 * d * d).fill(0), syn = []; s.forEach(function (v, n) { if (v) { D.push(n); syn.push(n); } }); function del(a, b) { var t = ((b - a) % d + d) % d; return t > d / 2 ? t - d : t; } while (D.length) { var b = [1e9, 0, 0]; for (i = 0; i < D.length; i++) for (var j = i + 1; j < D.length; j++) { var dx = del(D[i] % d, D[j] % d), dy = del(Math.floor(D[i] / d), Math.floor(D[j] / d)), L = Math.abs(dx) + Math.abs(dy); if (L < b[0]) b = [L, i, j, dx, dy]; } x = D[b[1]] % d; y = Math.floor(D[b[1]] / d); for (i = 0; i < Math.abs(b[3]); i++) { if (b[3] > 0) { R[y * d + x] ^= 1; x = (x + 1) % d; } else { x = (x + d - 1) % d; R[y * d + x] ^= 1; } } for (i = 0; i < Math.abs(b[4]); i++) { if (b[4] > 0) { R[d * d + y * d + x] ^= 1; y = (y + 1) % d; } else { y = (y + d - 1) % d; R[d * d + y * d + x] ^= 1; } } D.splice(b[2], 1); D.splice(b[1], 1); } var a = 0, c = 0; for (i = 0; i < d; i++) { a ^= E[i * d + d - 1] ^ R[i * d + d - 1]; c ^= E[d * d + (d - 1) * d + i] ^ R[d * d + (d - 1) * d + i]; } return { E: E, R: R, s: syn, bad: a || c }; }
    function draw() {
      var T = trial(warm(sd * 7), d, p / 100), c = C(), D = duo(w, q, 300, 'Errors on a lattice closed like a doughnut and failure rate'), S = D.S, svg = S.svg, fs = S.fs, o = D.a, L = Math.min(o.R - o.L + 20, o.B - o.T + 24), s = L / d, x0 = (o.L + o.R) / 2 - L / 2 - 8 + s / 2 - s / 4, y0 = o.T - 6 + s / 4, i, n, F = 0; for (n = 0; n < 2 * d * d; n++) { var vert = n >= d * d, m = n % (d * d), x = m % d, y = (m - x) / d, X = x0 + x * s, Y = y0 + y * s, X2 = X + (vert ? 0 : s), Y2 = Y + (vert ? s : 0), col = T.E[n] ? RED : c.border; if (T.E[n]) F++; var cut = (vert ? y : x) === d - 1 ? 0.5 : 1; line(svg, X, Y, X + (X2 - X) * cut, Y + (Y2 - Y) * cut, col, T.E[n] ? 5 : 1.5); if (cut < 1) line(svg, vert ? X : x0 - s / 2, vert ? y0 - s / 2 : Y, vert ? X : x0, vert ? y0 : Y, col, T.E[n] ? 5 : 1.5); if (rep[0] && T.R[n]) { line(svg, X, Y, X + (X2 - X) * cut, Y + (Y2 - Y) * cut, GREEN, 2.5, '5 3'); if (cut < 1) line(svg, vert ? X : x0 - s / 2, vert ? y0 - s / 2 : Y, vert ? X : x0, vert ? y0 : Y, GREEN, 2.5, '5 3'); } } T.s.forEach(function (n) { dot(svg, x0 + (n % d) * s, y0 + Math.floor(n / d) * s, Math.min(8, s * 0.22), AMBER, c.ink); });
      if (!draw.c) { draw.c = [3, 7, 11].map(function (d, k) { return [1, 3, 5, 7, 9, 11, 13, 16, 20].map(function (p) { var r = warm(p * 31 + d), f = 0, t, n = d > 7 ? 130 : 260; for (t = 0; t < n; t++) f += trial(r, d, p / 100).bad ? 1 : 0; return [p, f / n]; }); }); } var ax = axes(svg, c, fs, lim(D.b, { x0: 0, x1: 20, y0: 0, y1: 0.8, xt: [0, 5, 10, 15, 20].map(function (v) { return [v, v + '%']; }), yt: [0, 0.25, 0.5, 0.75].map(function (v) { return [v, 100 * v + '%']; }), xl: 'error rate of the qubits', yl: 'information lost' })); draw.c.forEach(function (P, i) { poly(svg, P, ax.X, ax.Y, { stroke: [BLUE, AMBER, RED][i], 'stroke-width': 2.4 }); }); vline(svg, ax, D.b, p, c.muted); vleg(svg, [[BLUE, '3 × 3'], [AMBER, '7 × 7'], [RED, '11 × 11']], D.b.L + 12, D.b.T + 8, fs, c.ink2);
      out.innerHTML = plural(F, 'error') + ' (red), ' + T.s.length + ' conspicuous crossings (amber). ' + (T.bad ? '<strong>Repair failed:</strong> errors and repair together form a loop round the doughnut.' : '<strong>Information saved.</strong> Errors and repair form only loops that close on the spot.') + '<br>' + (p < 6 ? 'With few errors a larger doughnut is better.' : p > 8 ? 'With so many errors size makes things worse.' : 'Near the threshold size hardly matters. With the best possible repair the threshold would lie at about 10%.') + NOTE + 'Lines that leave on one side come back on the other. Repair by a simple rule, always the nearest two first. Right: simulated, with a few hundred trials per point.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-tp10'] = function (figEl) { quiz(figEl, [
    ['What plays the part of the magnet for ocean waves?', 'The rotation of the Earth', 'The Moon', 'Salt', 'The wind', 'It deflects to the right in the north and to the left in the south.'],
    ['Why is the equator an edge?', 'Two media with opposite numbers meet there', 'It is warm there', 'It is the longest line', 'The sea is deepest there', 'The difference is 2.'],
    ['In which direction does the equatorial Kelvin wave run?', 'East', 'West', 'North', 'In all directions', 'It is a herald of El Niño.'],
    ['What does a chain of springs do in the gap?', 'Only its end can swing', 'It breaks', 'It swings as a whole', 'It becomes stiff', 'If the chain begins with the weak spring.'],
    ['What are Majorana states?', 'Something like half an electron at each end of a wire', 'Heavy atoms', 'Ocean waves', 'Lasers', 'Predicted, but not proved beyond doubt.'],
    ['Why would they be good for qubits?', 'The information is at neither end alone', 'They are fast', 'They are cheap', 'They are warm', 'A local disturbance cannot destroy it.'],
    ['How does the toric code store information?', 'In loops round a doughnut', 'In a single qubit', 'On paper', 'In sound', 'Only errors that go right round can spoil it.'],
    ['What happens if the code is enlarged and errors are rare?', 'Fewer and fewer failures', 'More failures', 'Nothing', 'It gets hotter', 'Above a threshold of error rate the opposite is true.'],
    ['When can a topological number change?', 'If a gap closes', 'Always', 'On Sundays', 'If one looks', 'The second sentence of the summary.'],
    ['What should you ask about every topological invention?', 'Which number, protected against what, and how large is the gap', 'What it costs', 'Who made it', 'How old it is', 'And whether there is a simpler solution.']
  ]); };
})();
