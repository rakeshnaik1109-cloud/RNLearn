/* ==========================================================================
   RNLearn — Knots in Nature: Topological Physics and Photonics | Insulators with Metal Edges, Part 6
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
  var SER_PART = 6;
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
  var ERAS = [{ name: 'Theory', color: '#2563eb' }, { name: 'Thin layers', color: '#d97706' }, { name: 'Crystals', color: '#0d9488' }];
  var EVENTS = [
    { year: '1928', icon: '⚛️', era: 0, sec: 1, title: 'Dirac', text: 'Paul Dirac’s equation joins spin and relativity.' },
    { year: '2005', icon: '📝', era: 0, sec: 1, title: 'Kane and Mele', text: 'A new kind of insulator is predicted.' },
    { year: '2006', icon: '🥪', era: 0, sec: 4, title: 'The recipe', text: 'Bernevig, Hughes and Zhang propose mercury telluride.' },
    { year: '2007', icon: '📈', era: 1, sec: 5, title: 'Würzburg', text: 'The conductance stays at two units in the gap.' },
    { year: '2008', icon: '💎', era: 2, sec: 6, title: 'The surface', text: 'In Princeton the cone is seen on a crystal of bismuth and antimony.' },
    { year: '2009', icon: '🧊', era: 2, sec: 6, title: 'One simple cone', text: 'Bismuth selenide becomes the model crystal.' },
    { year: '2019', icon: '🗂️', era: 2, sec: 7, title: 'Catalogues', text: 'Computers search tens of thousands of crystals.' }
  ];
  FIG['fig-tp6-timeline'] = function (figEl) {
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
  /* Figure: lanes */
  FIG['fig-tp6-lanes'] = function (figEl) { mk(figEl, function (q) {
    var L = 8, k = 0, mg = 0, sd = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Topological edge', 'Ordinary wire'], function (i) { k = i; set(i); draw(); }); set(0); sld(ctr, 'tp6-L', 'Impurities on the way', 0, 20, 1, L, '', function (v) { L = v; draw(); }); sld(ctr, 'tp6-m', 'Of these magnetic', 0, 20, 1, mg, '', function (v) { mg = v; draw(); }); acts(ctr, ['Other electrons'], function () { sd++; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 230, 'Electrons on their way past impurities'), svg = S.svg, fs = S.fs, W = Math.min(S.W - 30, 780), x0 = (S.W - W) / 2, r = warm(sd * 11), m = Math.min(mg, L), X = function (i) { return x0 + 40 + (W - 80) * (i + 0.5) / Math.max(1, L); }, mag = [], i, n; for (i = 0; i < L; i++) mag.push(0); for (i = 0; i < m; i++) mag[Math.floor((i + 0.5) * L / m)] = 1; var back = function (i) { return k ? 0.3 : mag[i] ? 0.3 : 0; }; for (i = 0; i < L; i++) { box(svg, X(i) - 6, 30, 12, 160, mag[i] ? RED : c.muted, 0.18); txt(svg, X(i), 22, mag[i] ? '⇅' : '•', { size: fs(14), fill: mag[i] ? RED : c.ink2, weight: 700 }); } var T = 0, RR = 0; for (n = 0; n < 9; n++) { var y = 40 + 18 * n, x = x0, dir = 1, pos = -1, P = [[x0, y]], g = 0, seg = 0; while (g++ < 400) { var nx = pos + dir; if (nx < 0) { P.push([x0, y + seg * 1.5]); break; } if (nx >= L) { P.push([x0 + W, y + seg * 1.5]); break; } pos = nx; if (r() < back(pos)) { P.push([X(pos), y + seg * 1.5]); seg = (seg + 1) % 6; P.push([X(pos), y + seg * 1.5]); dir = -dir; } else if (false) { } } var ok = dir > 0; if (ok) T++; polyline(svg, P, { stroke: ok ? (k ? GREEN : BLUE) : RED, 'stroke-width': 1.8, 'stroke-opacity': 0.85 }); var e = P[P.length - 1]; arrow(svg, e[0] - 8 * dir, e[1], e[0], e[1], ok ? (k ? GREEN : BLUE) : RED, 1.8, 9); } var z = 0; for (i = 0; i < L; i++) { var b = back(i); z += b / (1 - b); } var tr = 1 / (1 + z); if (!k) { txt(svg, x0 + W / 2, 216, 'to the right: spin ↑    to the left: spin ↓', { size: fs(11), fill: c.ink2 }); }
      out.innerHTML = '<strong>' + T + ' of 9</strong> electrons shown get through. On average it is ' + pct(tr, 0) + '.<br>' + (k ? 'In the ordinary wire every impurity can throw an electron back.' : m ? 'Magnetic impurities can flip the spin, and then the electron can turn round.' : 'To turn round, the spin would have to flip. None of these impurities can do that.') + NOTE + 'Each impurity that can throw back does so in 30% of cases. Counted like balls: as waves, electrons in a long ordinary wire would fare even worse.</span>';
    }
    live(draw);
  }); };

  /* Figure: well */
  FIG['fig-tp6-well'] = function (figEl) { mk(figEl, function (q) {
    var d = 75, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp6-d', 'Thickness of the layer', 40, 90, 1, d, '', function (v) { d = v; draw(); }); var out = readout(q); function M(t) { return -10 * (t - 6.3) * (t < 6.3 ? 1.5 : 1); }
    function draw() {
      var t = d / 10, m = M(t), c = C(), D = duo(w, q, 280, 'Order of the bands against thickness and the bands themselves'), S = D.S, svg = S.svg, fs = S.fs, ax = axes(svg, c, fs, lim(D.a, { x0: 4, x1: 9, y0: -45, y1: 45, xt: niceTicks(4, 9, 5), yt: niceTicks(-40, 40, 4), xl: 'thickness, nm', yl: 'energy, meV' })); fplot(svg, ax, D.a, function (x) { return M(x); }, { stroke: BLUE, 'stroke-width': 2.8 }); fplot(svg, ax, D.a, function (x) { return -M(x); }, { stroke: RED, 'stroke-width': 2.8 }); box(svg, ax.X(6.3), D.a.T, D.a.R - ax.X(6.3), D.a.B - D.a.T, GREEN, 0.08); vline(svg, ax, D.a, 6.3, GREEN); vline(svg, ax, D.a, t, c.muted); dot(svg, ax.X(t), ax.Y(m), 6, BLUE, c.surface); dot(svg, ax.X(t), ax.Y(-m), 6, RED, c.surface);
      setVal(ctr, 'tp6-d', t.toFixed(1) + ' nm'); var a2 = axes(svg, c, fs, lim(D.b, { x0: -1, x1: 1, y0: -90, y1: 90, xt: [[0, '0']], yt: niceTicks(-80, 80, 4), xl: 'momentum along the edge', yl: 'energy, meV' })), g = clipO(svg, D.b), A = 75, B = 55, i, P; [1, -1].forEach(function (s) { P = []; for (i = -60; i <= 60; i++) { var k = i / 60, e = m + B * k * k * (1), E = Math.sqrt(e * e + A * A * k * k), mix = s > 0 ? (1 + e / E) / 2 : (1 - e / E) / 2; if (!(E > 0)) mix = 0.5; P.push([k, s * E, mix]); } for (i = 0; i < P.length - 1; i++) line(g, a2.X(P[i][0]), a2.Y(P[i][1]), a2.X(P[i + 1][0]), a2.Y(P[i + 1][1]), rgbmix([220, 38, 38], [37, 99, 235], P[i][2]), 3.4); }); if (t > 6.3) { var kx = Math.min(0.9, Math.sqrt(Math.abs(m) / B)); [1, -1].forEach(function (s) { line(g, a2.X(-kx), a2.Y(-s * A * kx * 0.92), a2.X(kx), a2.Y(s * A * kx * 0.92), GREEN, 2.6, '6 4'); }); txt(svg, a2.X(0.1), a2.Y(-4) + 16, '↑↓', { size: fs(13), fill: GREEN, weight: 700, anchor: 'start' }); }
      out.innerHTML = t.toFixed(1) + ' nm: gap <strong>' + (2 * Math.abs(m)).toFixed(0) + ' meV</strong>. ' + (t < 6.3 ? 'The normal order: an ordinary insulator.' : t === 6.3 ? 'The critical thickness: the gap is closed.' : 'The order is <strong>inverted</strong>. At the edge there are two lanes (green), one for each spin.') + NOTE + 'Blue and red: the two kinds of orbital. On the right the colour shows what the band is made of. The course is right, the numbers only roughly.</span>';
    }
    live(draw);
  }); };

  /* Figure: gate */
  FIG['fig-tp6-gate'] = function (figEl) { mk(figEl, function (q) {
    var d = 73, L = 1, g0 = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp6-gd', 'Thickness', 50, 90, 1, d, '', function (v) { d = v; draw(); }); sld(ctr, 'tp6-gL', 'Length of the strip', 0, 20, 1, L, '', function (v) { L = v; draw(); }); sld(ctr, 'tp6-gv', 'Gate voltage', -100, 100, 1, g0, '', function (v) { g0 = v; draw(); }); var out = readout(q);
    function G(v, t, l) { var gap = t < 6.3 ? (6.3 - t) * 0.16 + 0.03 : (t - 6.3) * 0.16 + 0.03, x = Math.max(0, Math.abs(v) - gap), bulk = 26 * x / (1 + l * 0.35) * (v > 0 ? 1.3 : 0.8), ed = t > 6.3 ? 2 / (1 + Math.max(0, l - 1) / 2.8) : 0; return Math.min(14, bulk + (ed || 0.02)); }
    function draw() {
      var t = d / 10, l = Math.max(0.5, L), c = C(), S = newSVG(w, q, 280, 'Conductance against gate voltage'), svg = S.svg, fs = S.fs, o = wide({ L: 54, R: S.W - 14, T: 16, B: 232, x0: -1, x1: 1, y0: 0, y1: 8, xl: 'gate voltage (holes ← gap → electrons)', yl: 'conductance, e²/h' }, S.W, 720, 54), ax = axes(svg, c, fs, ext(o, { xt: [[0, 'gap']], yt: niceTicks(0, 8, 4) })), g = clipO(svg, o); setVal(ctr, 'tp6-gd', t.toFixed(1) + ' nm'); setVal(ctr, 'tp6-gL', l + ' µm'); setVal(ctr, 'tp6-gv', num(g0 / 100, 2)); hline(svg, ax, o, 2, GREEN); txt(svg, o.R - 4, ax.Y(2) - 6, '2 lanes', { size: fs(10.5), fill: GREEN, anchor: 'end', weight: 700 }); fplot(g, ax, o, function (v) { return G(v, 5.5, l); }, { stroke: c.muted, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }, 300); fplot(g, ax, o, function (v) { return G(v, t, l); }, { stroke: t > 6.3 ? RED : BLUE, 'stroke-width': 2.8 }, 300); var y = G(g0 / 100, t, l); dot(g, ax.X(g0 / 100), ax.Y(Math.min(y, 8)), 7, AMBER, c.surface); var m = G(0, t, l);
      out.innerHTML = 'In the gap the conductance is <strong>' + m.toFixed(2) + ' e²/h</strong>, a resistance of ' + (m < 0.1 ? 'more than a million' : whole(25813 / m)) + ' Ω.<br>' + (t <= 6.3 ? 'The thin layer insulates.' : l <= 1 ? 'Two lanes, whatever the width: a topological insulator.' : 'The longer the strip, the more often an electron does turn round after all.') + NOTE + 'A model curve that follows the pattern of the measurements of 2007. Dashed: a thin layer of 5.5 nm.</span>';
    }
    live(draw);
  }); };

  /* Figure: cone */
  FIG['fig-tp6-cone'] = function (figEl) { mk(figEl, function (q) {
    var f = 45, m = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp6-f', 'Filling level', -100, 100, 1, f, '', function (v) { f = v; draw(); }); sld(ctr, 'tp6-mg', 'Magnet', 0, 100, 1, m, '%', function (v) { m = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), D = duo(w, q, 280, 'Cone of surface electrons and their spins'), S = D.S, svg = S.svg, fs = S.fs, M = m / 100 * 0.35, F = f / 100, E = function (k) { return Math.sqrt(k * k + M * M); }, ax = axes(svg, c, fs, lim(D.a, { x0: -1.1, x1: 1.1, y0: -1.1, y1: 1.1, xt: [[0, '0']], yt: [[0, '0']], xl: 'momentum', yl: 'energy' })), g = clipO(svg, D.a), i, U = [], V = []; for (i = -55; i <= 55; i++) { U.push([ax.X(i / 50), ax.Y(E(i / 50))]); V.push([ax.X(i / 50), ax.Y(-E(i / 50))]); } var fl = []; if (F > M) { var k = Math.sqrt(F * F - M * M); for (i = -40; i <= 40; i++) fl.push([ax.X(k * i / 40), ax.Y(E(k * i / 40))]); shape(g, fl, { fill: AMBER, 'fill-opacity': 0.35 }); } var fv = []; for (i = -55; i <= 55; i++) fv.push([ax.X(i / 50), ax.Y(Math.min(F, -E(i / 50)))]); shape(g, fv.concat([[ax.X(1.1), ax.Y(-1.1)], [ax.X(-1.1), ax.Y(-1.1)]]), { fill: AMBER, 'fill-opacity': 0.35 }); polyline(g, U, { stroke: PURPLE, 'stroke-width': 3 }); polyline(g, V, { stroke: PURPLE, 'stroke-width': 3 }); hline(svg, ax, D.a, F, RED);
      var b = D.b, cx = (b.L + b.R) / 2, cy = (b.T + b.B) / 2 + 6, R0 = Math.min((b.R - b.L) / 2, (b.B - b.T) / 2) - 2, K = Math.abs(F) > M ? Math.sqrt(F * F - M * M) : 0, tz = K ? M / Math.abs(F) : 1; line(svg, cx - R0, cy, cx + R0, cy, c.border, 1); line(svg, cx, cy - R0, cx, cy + R0, c.border, 1); if (K > 0.03) { var R = R0 * Math.min(0.8, 0.25 + 0.6 * K); el('circle', { cx: cx, cy: cy, r: R, fill: F > 0 ? AMBER : 'none', 'fill-opacity': 0.15, stroke: PURPLE, 'stroke-width': 2.4 }, svg); for (i = 0; i < 12; i++) { var a = i * Math.PI / 6, s = (F > 0 ? 1 : -1), px = cx + (R + 12) * Math.cos(a), py = cy - (R + 12) * Math.sin(a), l = 10 * Math.sqrt(1 - tz * tz), dx = Math.sin(a) * l * s, dy = Math.cos(a) * l * s; arrow(svg, px - dx, py - dy, px + dx, py + dy, RED, 2.2, 8); } } txt(svg, cx, b.B + 30, 'momenta at the filling level, with spins', { size: fs(10), fill: c.muted });
      out.innerHTML = K ? 'The spins (red) ' + (tz > 0.15 ? 'tilt out of the plane by ' + deg(Math.asin(tz)).toFixed(0) + '°' : 'stand <strong>across</strong> the direction of motion') + '. An electron opposite has the opposite spin.' : '<strong>The level lies in the gap.</strong> The surface insulates. Only at its rim does a lane remain, as in Part 5.'; out.innerHTML += '<br>' + (M ? 'The magnet has opened a gap of ' + (2 * M).toFixed(2) + ' units.' : 'Without a magnet the cone cannot be opened.') + NOTE + 'Left: a cut through the cone. Amber: filled states. Right: seen from above.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-tp6'] = function (figEl) { quiz(figEl, [
    ['What is a topological insulator?', 'It insulates inside and conducts at the edge', 'It conducts inside and insulates outside', 'A superconductor', 'A plastic film', 'The conducting skin cannot be removed.'],
    ['What replaces the magnet?', 'Spin–orbit coupling', 'Heat', 'Pressure', 'Light', 'It is strong in heavy atoms.'],
    ['What is tied together at the edge?', 'Direction and spin', 'Charge and mass', 'Energy and colour', 'Nothing', 'Right: spin up, left: spin down.'],
    ['Which impurity can turn an electron round?', 'A magnetic one', 'Any', 'A large one', 'None at all', 'It can flip the spin.'],
    ['What does an inverted gap mean?', 'Two bands have exchanged their order', 'There is no gap', 'The crystal is upside down', 'The gap is very large', 'Mercury telluride is an example.'],
    ['From what thickness is the layer topological?', '6.3 nanometres', '6.3 millimetres', '1 nanometre', '1 micrometre', 'Below that the walls win.'],
    ['What was measured in Würzburg in the gap?', 'A conductance of 2e²/h', 'Zero', 'An infinite conductance', 'Light', 'One unit for each lane.'],
    ['How do you know the current does not flow inside?', 'The width of the strip does not matter', 'The inside is hot', 'The inside is empty', 'You can see it', 'An interior current would grow with the width.'],
    ['What does the energy look like on the surface of bismuth selenide?', 'Like a cone', 'Like a ball', 'Like a staircase', 'Like a flat plate', 'The electrons act as if they had no mass.'],
    ['What opens a gap in the cone?', 'A magnet', 'Dust', 'Scratches', 'Water', 'It breaks the symmetry that protects the crossing.']
  ]); };
})();
