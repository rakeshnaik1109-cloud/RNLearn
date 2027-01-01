/* ==========================================================================
   RNLearn — Knots in Nature: Topological Physics and Photonics | The Turn That Stays, Part 2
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
  var SER_PART = 2;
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
  var ERAS = [{ name: 'Mechanics', color: '#2563eb' }, { name: 'Light', color: '#d97706' }, { name: 'Quantum', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1851', icon: '🕰️', era: 0, sec: 4, title: 'The pendulum', text: 'Foucault makes the rotation of the Earth visible in Paris.' },
    { year: '1938', icon: '🌈', era: 1, sec: 5, title: 'Light in bent paths', text: 'Sergei Rytov finds that polarisation turns along a bent ray.' },
    { year: '1956', icon: '🔍', era: 1, sec: 5, title: 'Pancharatnam', text: 'Light comes back from a loop of polarisations with a shifted phase.' },
    { year: '1959', icon: '🧲', era: 2, sec: 7, title: 'Aharonov and Bohm', text: 'Electrons feel a magnetic field they never touch.' },
    { year: '1984', icon: '📝', era: 2, sec: 5, title: 'Berry', text: 'The geometric phase is recognised as a general law.' },
    { year: '1986', icon: '🧵', era: 1, sec: 5, title: 'A coiled fibre', text: 'Tomita and Chiao measure it with light.' },
    { year: '2005', icon: '✏️', era: 2, sec: 6, title: 'Graphene', text: 'The half step in the Hall effect shows the changed sign.' }
  ];
  FIG['fig-tp2-timeline'] = function (figEl) {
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
  function v3(a, b, s) { return [a[0] + s * b[0], a[1] + s * b[1], a[2] + s * b[2]]; }
  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function unit(a) { var n = Math.sqrt(dot3(a, a)) || 1; return [a[0] / n, a[1] / n, a[2] / n]; }
  function sph(la, lo) { return [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)]; }
  function slerp(a, b, t) { var w = Math.acos(Math.max(-1, Math.min(1, dot3(a, b)))); if (w < 1e-6) return a; return unit(v3([a[0] * Math.sin((1 - t) * w), a[1] * Math.sin((1 - t) * w), a[2] * Math.sin((1 - t) * w)], b, Math.sin(t * w))); }
  function ball(svg, c, cx, cy, R, rz, rx) { var pj = function (p) { var x = p[0] * Math.cos(rz) - p[1] * Math.sin(rz), y = p[0] * Math.sin(rz) + p[1] * Math.cos(rz), z = p[2]; var Y = y * Math.cos(rx) - z * Math.sin(rx), Z = y * Math.sin(rx) + z * Math.cos(rx); return [cx + R * x, cy - R * Z, -Y]; }; el('circle', { cx: cx, cy: cy, r: R, fill: BLUE, 'fill-opacity': 0.07, stroke: c.muted }, svg); function path(f, n, at, both) { var P = []; function out() { if (P.length > 1) polyline(svg, P, at); P = []; } for (var i = 0; i <= n; i++) { var p = pj(f(i / n)); if (p[2] >= -0.02 || both) P.push(p); else out(); } out(); } for (var k = 0; k < 12; k++) (function (k) { path(function (t) { return sph(Math.PI * (t - 0.5), k * Math.PI / 6); }, 40, { stroke: c.border, 'stroke-width': 1 }); })(k); [-60, -30, 0, 30, 60].forEach(function (d) { path(function (t) { return sph(rad(d), 2 * Math.PI * t); }, 60, { stroke: d ? c.border : c.muted, 'stroke-width': d ? 1 : 1.4 }); }); return { p: pj, path: path }; }

  /* Figure: globe */
  FIG['fig-tp2-globe'] = function (figEl) { mk(figEl, function (q) {
    var lo = 90, la = 0, t = 100, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp2-lo', 'Width of the route', 10, 180, 5, lo, '°', function (v) { lo = v; draw(); }); sld(ctr, 'tp2-la', 'Turn round at latitude', -60, 75, 5, la, '°', function (v) { la = v; draw(); }); sld(ctr, 'tp2-t', 'How far you have walked', 0, 100, 1, t, '%', function (v) { t = v; draw(); }); var out = readout(q);
    function draw() {
      // pole → meridian 0 → along latitude la → back; transport in small steps by projecting onto the tangent plane
      var c = C(), S = newSVG(w, q, 300, 'An arrow carried round a loop on a globe'), svg = S.svg, fs = S.fs, R = 130, cx = S.W / 2, cy = 150, B = ball(svg, c, cx, cy, R, -Math.PI / 2 - rad(lo / 2), rad(28)), a = Math.PI / 2 - rad(la), b = rad(lo) * Math.cos(rad(la)), tot = 2 * a + b, pos = function (s) { return s < a ? sph(Math.PI / 2 - s, 0) : s < a + b ? sph(rad(la), (s - a) / Math.cos(rad(la))) : sph(rad(la) + s - a - b, rad(lo)); }, n = 900, v = [1, 0, 0], V = [], i, p; for (i = 0; i <= n; i++) { p = pos(tot * i / n); v = unit(v3(v, p, -dot3(v, p))); V.push([p, v]); } var m = Math.round(n * t / 100); B.path(function (u) { return pos(tot * u); }, 240, { stroke: c.muted, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, true); B.path(function (u) { return pos(tot * u * t / 100); }, 240, { stroke: AMBER, 'stroke-width': 3 }, true); function ar(k, col, wd) { var P = B.p(V[k][0]), Q = B.p(v3(V[k][0], V[k][1], 0.24)); arrow(svg, P[0], P[1], Q[0], Q[1], col, wd, 9); } for (i = 0; i < m; i += 75) ar(i, c.ink2, 1.6); ar(0, BLUE, 3); ar(m, RED, 3.4);
      var om = lo * (1 - Math.sin(rad(la))); out.innerHTML = (t === 100 ? 'Back home the arrow has turned by <strong>' + om.toFixed(0) + '°</strong>.' : 'On the way the arrow never turns within the surface.') + '<br>The area enclosed is ' + (om / 720 * 100).toFixed(1) + '% of the sphere, a solid angle of ' + om.toFixed(0) + '°' + (la === 0 ? ', here simply the width of the route.' : '.') + NOTE + 'Blue: arrow at the start, red: now. The angle is the same whether you walk or run. (The whole sphere has a solid angle of 4π, or 720°.)</span>';
    }
    live(draw);
  }); };

  /* Figure: foucault */
  FIG['fig-tp2-foucault'] = function (figEl) { mk(figEl, function (q) {
    var la = 49, h = 24, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Paris', 'North Pole', 'Kolkata', 'Quito', 'Sydney'], function (i) { la = [49, 90, 23, 0, -34][i]; setR(ctr, 'tp2-fl', la); setVal(ctr, 'tp2-fl', la + ' °'); set(i); draw(); }); set(0); sld(ctr, 'tp2-fl', 'Latitude', -90, 90, 1, la, '°', function (v) { la = v; set(-1); draw(); }); sld(ctr, 'tp2-h', 'Hours', 0, 48, 0.5, h, '', function (v) { h = v; draw(); }); var out = readout(q);
    function draw() {
      var D = duo(w, q, 260, 'Swing plane of the pendulum and turning time by latitude'), S = D.S, svg = S.svg, c = C(), fs = S.fs, o = D.a, cx = (o.L + o.R) / 2 - 10, cy = (o.T + o.B) / 2 + 8, R = Math.min(98, (o.R - o.L) / 2 - 6), tr = h / 23.934 * 360 * Math.sin(rad(la)), i, A = function (d) { var a = rad(90 - d); return [cx + R * Math.cos(a), cy - R * Math.sin(a)]; }; el('circle', { cx: cx, cy: cy, r: R + 6, fill: c.muted, 'fill-opacity': 0.08, stroke: c.border }, svg); for (i = 0; i < 24; i++) { var p = A(i * 15), e = [cx + (p[0] - cx) * 1.05, cy + (p[1] - cy) * 1.05]; line(svg, p[0], p[1], e[0], e[1], c.muted, 1); } for (i = 0; i < 12; i++) { var d = tr * i / 12, a = A(d), b = A(d + 180); line(svg, a[0], a[1], b[0], b[1], AMBER, 1).setAttribute('opacity', 0.15 + 0.04 * i); } a = A(0); b = A(180); line(svg, a[0], a[1], b[0], b[1], c.muted, 2, '5 4'); a = A(tr); b = A(tr + 180); line(svg, a[0], a[1], b[0], b[1], RED, 3.5); dot(svg, a[0], a[1], 9, RED, c.surface); var ax = axes(svg, c, fs, lim(D.b, { x0: 0, x1: 90, y0: 0, y1: 120, xt: [0, 30, 60, 90].map(function (v) { return [v, v + '°']; }), yt: niceTicks(0, 120, 4), xl: 'latitude', yl: 'hours for a full turn' })), g = clipO(svg, D.b); fplot(g, ax, D.b, function (x) { return 23.934 / Math.sin(rad(Math.max(5, x))); }, { stroke: BLUE, 'stroke-width': 2.6 }); hline(svg, ax, D.b, 23.934, c.muted); if (Math.abs(la) > 11) dot(svg, ax.X(Math.abs(la)), ax.Y(23.934 / Math.sin(rad(Math.abs(la)))), 7, RED, c.surface);
      var T = la ? 23.934 / Math.abs(Math.sin(rad(la))) : 0; out.innerHTML = 'After ' + h + ' hours the plane has turned by <strong>' + Math.abs(tr).toFixed(0) + '°</strong>' + (la > 0 ? ' clockwise' : la < 0 ? ' anticlockwise' : '') + '.<br>' + (la ? 'A full turn takes ' + T.toFixed(1) + ' hours.' : 'At the equator it does not turn at all.') + NOTE + 'Seen from above. Dashed: the plane at the start. The Earth turns once in 23.93 hours relative to the stars.</span>';
    }
    live(draw);
  }); };

  /* Figure: light */
  FIG['fig-tp2-light'] = function (figEl) { mk(figEl, function (q) {
    var a = 45, top = 100, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp2-a', 'Turn the second filter by', 5, 85, 1, a, '°', function (v) { a = v; draw(); }); sld(ctr, 'tp2-top', 'Third state: circular share', 0, 100, 5, top, '%', function (v) { top = v; draw(); }); var out = readout(q);
    function area(A, B, D) { var n = dot3(A, [B[1] * D[2] - B[2] * D[1], B[2] * D[0] - B[0] * D[2], B[0] * D[1] - B[1] * D[0]]); return 2 * Math.atan2(n, 1 + dot3(A, B) + dot3(B, D) + dot3(D, A)); }
    function draw() {
      var D = duo(w, q, 280, 'A loop on the Poincaré sphere and two waves'), S = D.S, svg = S.svg, c = C(), fs = S.fs, o = D.a, cx = (o.L + o.R) / 2 - 10, cy = (o.T + o.B) / 2 + 12, R = Math.min(104, (o.R - o.L) / 2 - 4), B = ball(svg, c, cx, cy, R, -Math.PI / 2 - rad(a), rad(22)), A = sph(0, 0), E = sph(0, rad(2 * a)), F = sph(rad(90 * top / 100), rad(a)), om = area(A, E, F), ph = om / 2; [[A, E], [E, F], [F, A]].forEach(function (s) { B.path(function (t) { return slerp(s[0], s[1], t); }, 40, { stroke: AMBER, 'stroke-width': 3.2 }, true); }); [[A, '1'], [E, '2'], [F, '3']].forEach(function (z) { var P = B.p(z[0]); dot(svg, P[0], P[1], 9, RED, c.surface); txt(svg, P[0], P[1] + 4, z[1], { size: fs(11), fill: '#fff', weight: 700 }); }); txt(svg, cx, cy - R - 6, 'circular', { size: fs(10), fill: c.muted });
      var ax = axes(svg, c, fs, lim(D.b, { x0: 0, x1: 3, y0: -1.3, y1: 1.3, xt: niceTicks(0, 3, 3), yt: [], xl: 'wavelengths', yl: 'light wave' })); fplot(svg, ax, D.b, function (x) { return Math.sin(2 * Math.PI * x); }, { stroke: c.muted, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, 200); fplot(svg, ax, D.b, function (x) { return Math.sin(2 * Math.PI * x - ph); }, { stroke: RED, 'stroke-width': 2.6 }, 200); out.innerHTML = 'The loop encloses ' + (om / (4 * Math.PI) * 100).toFixed(1) + '% of the sphere. The phase shifts by <strong>' + deg(ph).toFixed(0) + '°</strong>, half the solid angle.<br>' + (ph < 0.02 ? 'All three states lie on one circle: no area, no phase.' : 'The polarisation is the same as before, but the wave lags behind.') + NOTE + 'State 1: horizontal light. State 2: linear, turned by the chosen angle (on the sphere by twice as much). State 3: in between, from linear (0%) to fully circular (100%). Dashed: without the detour.</span>';
    }
    live(draw);
  }); };

  /* Figure: cross */
  FIG['fig-tp2-cross'] = function (figEl) { mk(figEl, function (q) {
    var cx0 = 0, r = 50, g = 0, t = 100, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp2-cx', 'Centre of the loop', -100, 100, 1, cx0, '', function (v) { cx0 = v; draw(); }); sld(ctr, 'tp2-r', 'Size of the loop', 10, 95, 1, r, '', function (v) { r = v; draw(); }); sld(ctr, 'tp2-g', 'Gap', 0, 60, 1, g, '', function (v) { g = v; draw(); }); var out = readout(q);
    function phase(x0, r) { var m = g / 100, n = 720, s = 0, i, last = null, first = null, re = 1, im = 0; if (m === 0) return Math.abs(x0) < r ? Math.PI : 0; for (i = 0; i <= n; i++) { var a = 2 * Math.PI * i / n, x = (x0 + r * Math.cos(a)) / 100, y = r * Math.sin(a) / 100, E = Math.sqrt(x * x + y * y + m * m), th = Math.acos(m / E), ph = Math.atan2(y, x); var u = [Math.sin(th / 2), 0, -Math.cos(th / 2) * Math.cos(ph), -Math.cos(th / 2) * Math.sin(ph)]; if (last) { var R = last[0] * u[0] + last[1] * u[1] + last[2] * u[2] + last[3] * u[3], I = last[0] * u[1] - last[1] * u[0] + last[2] * u[3] - last[3] * u[2], z = [re * R - im * I, re * I + im * R], k = Math.hypot(z[0], z[1]); re = z[0] / k; im = z[1] / k; } last = u; } return Math.abs(Math.atan2(im, re)); }
    function draw() {
      var D = duo(w, q, 260, 'Two energy surfaces and a loop in the plane of settings'), S = D.S, svg = S.svg, c = C(), fs = S.fs, o = D.a, m = g / 100, ax = axes(svg, c, fs, lim(o, { x0: -1, x1: 1, y0: -1.25, y1: 1.25, xt: [], yt: [], xl: 'knob 1', yl: 'energy' })), E = function (x) { return Math.sqrt(x * x + m * m); }; shape(svg, [[ax.X(Math.max(-1, (cx0 - r) / 100)), o.T], [ax.X(Math.min(1, (cx0 + r) / 100)), o.T], [ax.X(Math.min(1, (cx0 + r) / 100)), o.B], [ax.X(Math.max(-1, (cx0 - r) / 100)), o.B]], { fill: AMBER, 'fill-opacity': 0.1 }); fplot(svg, ax, o, E, { stroke: RED, 'stroke-width': 2.8 }, 200); fplot(svg, ax, o, function (x) { return -E(x); }, { stroke: BLUE, 'stroke-width': 2.8 }, 200);
      var b = D.b, cx = (b.L + b.R) / 2, cy = (b.T + b.B) / 2 + 6, s = Math.min((b.R - b.L) / 4, (b.B - b.T) / 2) / 100 * 1.0, i, j, n = 21, cs = 2 * 100 * s / n; for (i = 0; i < 2 * n; i++) for (j = 0; j < n; j++) { var x = (i + 0.5 - n) * cs / s / 100, y = (j + 0.5 - n / 2) * cs / s / 100, f = m ? 0.5 * m / Math.pow(x * x + y * y + m * m, 1.5) : 0, al = m ? Math.min(1, f * 0.35) : 0; if (al > 0.01) cell(svg, cx + x * 100 * s - cs / 2, cy - y * 100 * s - cs / 2, cs, cs, 'rgba(124,58,237,' + al.toFixed(3) + ')'); } if (!m) { dot(svg, cx, cy, 7, PURPLE, c.surface); } var g1 = clipG(svg, cx - 200 * s, cy - 104 * s, 400 * s, 208 * s), P = []; for (i = 0; i <= 90; i++) P.push([cx + s * (cx0 + r * Math.cos(i * Math.PI / 45)), cy - s * r * Math.sin(i * Math.PI / 45)]); polyline(g1, P, { stroke: AMBER, 'stroke-width': 3 }); arrow(g1, P[20][0], P[20][1], P[24][0], P[24][1], AMBER, 3, 12); txt(svg, cx, b.B + 30, 'plane of both knobs, purple: curvature', { size: fs(10), fill: c.muted });
      var ph = phase(cx0, r); out.innerHTML = 'After one round the phase is <strong>' + deg(ph).toFixed(0) + '°</strong>' + (Math.abs(ph - Math.PI) < 0.01 ? ': the wave has changed its sign.' : ph < 0.005 ? ': nothing has happened.' : '.') + '<br>' + (m ? 'With a gap the curvature is spread out. The loop collects as much as it encloses.' : Math.abs(cx0) < r ? 'The crossing is inside. Size and shape of the loop do not matter.' : 'The crossing is outside the loop.') + NOTE + 'Left: a cut through both levels. Right: the plane of settings from above. All curvature together gives 180° for one such crossing.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-tp2'] = function (figEl) { quiz(figEl, [
    ['What is a geometric phase?', 'A turn that depends only on the route', 'A phase of the Moon', 'A measuring error', 'A delay by friction', 'Neither time nor speed matter.'],
    ['How much does an arrow turn on a loop over a sphere?', 'By the solid angle enclosed', 'By the length of the route', 'By the speed', 'Not at all', 'On an eighth of the sphere by 90°.'],
    ['And on a flat table?', 'Not at all', '90°', '360°', 'By the area in square metres', 'A plane has no curvature.'],
    ['How long does Foucault’s pendulum take for a turn in Paris?', 'Almost 32 hours', '24 hours', '12 hours', 'A week', '23.9 h divided by the sine of the latitude.'],
    ['Where does the plane of the pendulum not turn?', 'At the equator', 'At the pole', 'In Paris', 'Nowhere', 'The sine of 0° is 0.'],
    ['What did Pancharatnam discover?', 'A phase through a loop of polarisations', 'The pendulum', 'Graphene', 'The laser', 'In 1956, aged 22.'],
    ['How large is this phase?', 'Half the solid angle on the Poincaré sphere', 'The full solid angle', 'Always 180°', 'Always zero', 'The same factor as for a spin one half.'],
    ['What happens to a state after one round about a crossing?', 'It changes its sign', 'It disappears', 'It gains energy', 'Nothing', 'Phase π. Only two rounds restore it.'],
    ['Does the size of the loop matter for this?', 'No, only whether the crossing is inside', 'Yes, large loops give more', 'Yes, small ones give more', 'Only at night', 'It is a winding number.'],
    ['What is Berry curvature like?', 'A magnetic field in the space of settings', 'A gravitational field', 'A temperature', 'A voltage', 'A loop collects as much phase as field passes through it.']
  ]); };
})();
