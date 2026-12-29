/* ==========================================================================
   RNLearn — Money, Risk and Time: The Mathematics of Finance | Don’t Put All Your Eggs in One Basket, Part 6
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

  /* Finance series helpers */
  function box(svg, x, y, w, h, col, op, st) { return el('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), fill: col, 'fill-opacity': op === undefined ? 1 : op, stroke: st || 'none' }, svg); }
  function line(svg, x1, y1, x2, y2, col, w, da) { return el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': w || 1.5, 'stroke-dasharray': da || 'none' }, svg); }
  function shape(svg, P, attrs) { var a = { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') }; for (var k in attrs) a[k] = attrs[k]; return el('polygon', a, svg); }
  function clipO(svg, o) { return clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); }
  function lg(v) { return Math.log(v) / Math.LN10; }
  function maxOf(a) { var m = -Infinity, i; for (i = 0; i < a.length; i++) if (a[i] > m) m = a[i]; return m; }
  function minOf(a) { var m = Infinity, i; for (i = 0; i < a.length; i++) if (a[i] < m) m = a[i]; return m; }
  function median(a) { var b = Array.from(a).sort(function (x, y) { return x - y; }), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; }
  // money in euros: whole above 100, cents below; millions and more in words
  function eur(v) { var a = Math.abs(v), s = v < 0 ? '−' : ''; if (a >= 1e12) return s + '€' + sci(a, 2); if (a >= 1e9) return s + '€' + p2(a / 1e9) + ' billion'; if (a >= 1e6) return s + '€' + p2(a / 1e6) + ' million'; return s + '€' + (a >= 100 ? Math.round(a).toLocaleString('en-GB') : a.toFixed(2)); }
  // short labels for money on an axis
  function mTicks(a, b, n) { return niceTicks(a, b, n).map(function (t) { var v = t[0], w = Math.abs(v), f = function (x) { return String(Number(x.toPrecision(4))).replace('-', '−'); }; return [v, w >= 1e6 ? f(v / 1e6) + 'm' : w >= 1e4 ? f(v / 1e3) + 'k' : f(v)]; }); }
  // a row of buttons that can each be on or off
  function toggles(ctr, names, on, cb) { var row = div('', ctr); row.style.cssText = ROW_CSS; return names.map(function (n, i) { var b = btn(n, row); b.classList.toggle('active', !!on[i]); b.addEventListener('click', function () { on[i] = on[i] ? 0 : 1; b.classList.toggle('active', !!on[i]); cb(); }); return b; }); }
  // a row of plain buttons
  function acts(ctr, names, cb) { var row = div('', ctr); row.style.cssText = ROW_CSS; return names.map(function (n, i) { var b = btn(n, row); b.addEventListener('click', function () { cb(i); }); return b; }); }
  /* Series map */
  var SER_PART = 6;
  var SER_SLUGS = ['money-now-or-later', 'the-true-cost-of-a-loan', 'lending-to-a-government', 'what-is-a-company-worth', 'the-drunkards-walk-of-prices', 'eggs-in-many-baskets', 'how-much-to-bet', 'the-right-to-buy', 'when-everyone-runs', 'can-you-beat-the-market'];
  var SER_PARTS = [
    ['Money Now or Money Later', 'Interest, compounding, and what a future payment is worth today.'],
    ['The True Cost of a Loan', 'Instalments, and why the first years are mostly interest.'],
    ['Lending to a Government', 'Bonds, and why their price falls when interest rates rise.'],
    ['What Is a Company Worth?', 'Shares, dividends, and the difference between price and value.'],
    ['The Drunkard’s Walk of Prices', 'Random walks, a forgotten thesis and wild days.'],
    ['Don’t Put All Your Eggs in One Basket', 'What spreading can do against risk, and what it cannot.'],
    ['How Much to Bet', 'Why even a good bet can ruin you.'],
    ['The Right to Buy', 'Options, hedging, and a formula from the physics of heat.'],
    ['When Everyone Runs', 'Bank runs, borrowed money, bubbles and crashes.'],
    ['Can You Beat the Market?', 'Luck, skill, fees and tests that fool their makers.']
  ];
  var SER_SHORT = ['Time', 'Loans', 'Bonds', 'Shares', 'Walks', 'Baskets', 'Bets', 'Options', 'Runs', 'Luck'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: money and time (Parts 1–2).'], [2, '#0d9488', 'Teal: lending and owning (3–4).'], [4, '#d97706', 'Amber: chance (5–8).'], [8, '#b91c1c', 'Red: people in crowds (9–10).']];
  FIG['fig-fn-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Old wisdom', color: '#7c3aed' }, { name: 'Theory', color: '#2563eb' }, { name: 'Practice', color: '#d97706' }];
  var EVENTS = [
    { year: 'Antiquity', icon: '🥚', era: 0, sec: 1, title: 'Three parts', text: 'The Talmud advises dividing one’s money between land, goods and cash.' },
    { year: '1952', icon: '📐', era: 1, sec: 1, title: 'Fifteen pages', text: 'Harry Markowitz treats gain and risk together for the first time.' },
    { year: '1964', icon: '🌊', era: 1, sec: 4, title: 'The common part', text: 'William Sharpe shows that only risk which cannot be spread away is rewarded.' },
    { year: '1968', icon: '🔟', era: 2, sec: 4, title: 'Ten are nearly enough', text: 'John Evans and Stephen Archer fill baskets at random and measure the swing.' },
    { year: '1990', icon: '🏅', era: 1, sec: 1, title: 'Nobel Prize', text: 'Markowitz, Sharpe and Merton Miller share the prize for economics.' },
    { year: '2008', icon: '⛈️', era: 2, sec: 6, title: 'All together', text: 'In the financial crisis shares fall all over the world at the same time.' },
    { year: '2009', icon: '🟰', era: 2, sec: 5, title: 'Equal parts', text: 'None of fourteen clever methods is reliably better than the same amount in everything.' }
  ];
  FIG['fig-fn6-timeline'] = function (figEl) {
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
  /* Figure: mix */
  FIG['fig-fn6-mix'] = function (figEl) { mk(figEl, function (q) {
    var rho = -0.3, b = 50, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn6-r', 'Correlation', -1, 1, 0.1, rho, '', function (v) { rho = v; draw(); }); sld(ctr, 'fn6-b', 'Share of ice cream', 0, 100, 5, b, '%', function (v) { b = v; draw(); }); var out = readout(q), sA = 18, sB = 26, mA = 5, mB = 8;
    function pt(x, R) { return [Math.sqrt(Math.max(0, x * x * sB * sB + (1 - x) * (1 - x) * sA * sA + 2 * x * (1 - x) * R * sA * sB)), (1 - x) * mA + x * mB]; }
    function draw() {
      setVal(ctr, 'fn6-r', rho.toFixed(1).replace('-', '−')); var c = C(), S = newSVG(w, q, 300, 'Swing and expected gain of mixtures of two companies'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 252, x0: 0, x1: 32, y0: 4, y1: 9, xl: 'swing, % a year', yl: 'expected gain, % a year' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 30, 6), yt: niceTicks(4, 9, 5) })), cur = function (R, a) { var P = [], i; for (i = 0; i <= 100; i++) P.push(pt(i / 100, R)); poly(svg, P, ax.X, ax.Y, a); };
      cur(1, { stroke: c.muted, 'stroke-width': 1.3, 'stroke-dasharray': '4 4' }); cur(-1, { stroke: c.muted, 'stroke-width': 1.3, 'stroke-dasharray': '4 4' }); cur(rho, { stroke: BLUE, 'stroke-width': 2.8 }); var xm = Math.max(0, Math.min(1, (sA * sA - rho * sA * sB) / (sA * sA + sB * sB - 2 * rho * sA * sB))), m = pt(xm, rho), p = pt(b / 100, rho); dot(svg, ax.X(m[0]), ax.Y(m[1]), 5, GREEN, c.surface);
      [[0, 'umbrellas'], [1, 'ice cream']].forEach(function (z) { var e = pt(z[0], rho); dot(svg, ax.X(e[0]), ax.Y(e[1]), 5, AMBER, c.surface); txt(svg, ax.X(e[0]), ax.Y(e[1]) + (z[0] ? -10 : 18), z[1], { size: fs(10), fill: AMBER, weight: 700 }); }); dot(svg, ax.X(p[0]), ax.Y(p[1]), 7, RED, c.surface); txt(svg, ax.X(3.2), ax.Y(6.62), '−1', { size: fs(9.5), fill: c.muted }); txt(svg, ax.X(23), ax.Y(6.05), '+1', { size: fs(9.5), fill: c.muted });
      var av = (1 - b / 100) * sA + b / 100 * sB; out.innerHTML = 'Your mixture: expected gain ' + p[1].toFixed(2) + '%, swing <strong>' + p[0].toFixed(1) + '%</strong>. The average of the two would be ' + av.toFixed(1) + '%.<br>The calmest mixture (green) has ' + Math.round(100 * xm) + '% ice cream and a swing of ' + m[0].toFixed(1) + '%.' + NOTE + (rho >= 0.999 ? 'In step: nothing is gained by mixing.' : rho <= -0.999 ? 'In exact opposition the swing can be removed entirely.' : 'Red: your mixture. Dashed: what would be possible with correlations of +1 and −1.') + '</span>';
    }
    live(draw);
  }); };

  /* Figure: many */
  FIG['fig-fn6-many'] = function (figEl) { mk(figEl, function (q) {
    var n = 10, rho = 0.25, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn6-n', 'Shares in the basket', 1, 60, 1, n, '', function (v) { n = v; draw(); }); sld(ctr, 'fn6-c', 'Correlation between them', 0, 0.9, 0.05, rho, '', function (v) { rho = v; draw(); }); var out = readout(q), s = 30;
    function draw() {
      var f = function (k) { return s * Math.sqrt(rho + (1 - rho) / k); }, fl = s * Math.sqrt(rho), c = C(), S = newSVG(w, q, 290, 'Swing of a basket against the number of shares'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 242, x0: 0.4, x1: 60.6, y0: 0, y1: 33, xl: 'number of shares', yl: 'swing, % a year' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: [[1, '1'], [10, '10'], [20, '20'], [30, '30'], [40, '40'], [50, '50'], [60, '60']], yt: niceTicks(0, 30, 3) })), bw = (o.R - o.L) / 60.2, k;
      for (k = 1; k <= 60; k++) { var x = ax.X(k) - bw * 0.4, a = k === n ? 1 : 0.45; box(svg, x, ax.Y(f(k)), bw * 0.8, ax.Y(fl) - ax.Y(f(k)), BLUE, a); box(svg, x, ax.Y(fl), bw * 0.8, o.B - ax.Y(fl), RED, a); } [[BLUE, 'can be spread away'], [RED, 'common to all, remains']].forEach(function (p, i) { var xx = o.R - (S.W < 500 ? 165 : 190), yy = 14 + 18 * i; box(svg, xx, yy, 12, 12, p[0], 0.8); txt(svg, xx + 17, yy + 10, p[1], { size: fs(9.5), fill: c.ink2, anchor: 'start' }); });
      var gone = rho < 1 ? 100 * (s - f(n)) / (s - fl) : 0; out.innerHTML = 'One share alone: 30%. A basket of ' + n + ': <strong>' + f(n).toFixed(1) + '%</strong>. With endlessly many: ' + fl.toFixed(1) + '%.<br>With ' + n + (n > 1 ? ' shares' : ' share') + ', ' + Math.round(gone) + '% of what can be spread away is gone.' + NOTE + (rho === 0 ? 'Without anything in common the swing falls with the square root of the number, without a floor.' : 'More shares cannot break through the red floor.') + '</span>';
    }
    live(draw);
  }); };

  /* Figure: own */
  FIG['fig-fn6-own'] = function (figEl) { mk(figEl, function (q) {
    var NM = ['Umbrellas', 'Ice cream', 'Safe bonds', 'Machines'], M = [5, 7, 2.5, 9], SD = [18, 24, 6, 30], R = [[1, -0.3, 0.1, 0.2], [-0.3, 1, 0, 0.35], [0.1, 0, 1, -0.2], [0.2, 0.35, -0.2, 1]], W = [40, 10, 10, 60], w = div('', q), ctr = div('fig-controls', q);
    function pf(x) { var s = 0, m = 0, v = 0, i, j; x.forEach(function (a) { s += a; }); if (s <= 0) { x = [1, 1, 1, 1]; s = 4; } for (i = 0; i < 4; i++) { m += x[i] / s * M[i]; for (j = 0; j < 4; j++) v += x[i] * x[j] / s / s * R[i][j] * SD[i] * SD[j]; } return [Math.sqrt(v), m]; }
    var A = [], i, j, k; for (i = 0; i <= 20; i++) for (j = 0; i + j <= 20; j++) for (k = 0; i + j + k <= 20; k++) { var x = [5 * i, 5 * j, 5 * k, 100 - 5 * (i + j + k)]; A.push([x, pf(x)]); } var calm = A.reduce(function (a, b) { return b[1][0] < a[1][0] ? b : a; }), best = A.reduce(function (a, b) { return (b[1][1] - 2) / b[1][0] > (a[1][1] - 2) / a[1][0] ? b : a; });
    acts(ctr, ['Equal parts', 'Calmest', 'Most gain per swing'], function (i) { W = [[25, 25, 25, 25], calm[0], best[0]][i].slice(); W.forEach(function (v, k) { setR(ctr, 'fn6-w' + k, v); setVal(ctr, 'fn6-w' + k, v + ' parts'); }); draw(); }); NM.forEach(function (n, i) { sld(ctr, 'fn6-w' + i, n, 0, 100, 5, W[i], ' parts', function (v) { W[i] = v; draw(); }); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 310, 'Swing and expected gain of 1771 mixtures of four investments'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 262, x0: 0, x1: 33, y0: 2, y1: 9.8, xl: 'swing, % a year', yl: 'expected gain, % a year' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 30, 6), yt: niceTicks(2, 9, 7) })), p = pf(W), d = '', up = -9, lo = 99, alt = null;
      A.forEach(function (a) { d += 'M' + ax.X(a[1][0]).toFixed(1) + ' ' + ax.Y(a[1][1]).toFixed(1) + 'h2v2h-2z'; if (a[1][0] <= p[0] + 0.05 && a[1][1] > up) up = a[1][1]; }); el('path', { d: d, fill: BLUE, 'fill-opacity': 0.4 }, svg); NM.forEach(function (n, i) { dot(svg, ax.X(SD[i]), ax.Y(M[i]), 4.5, AMBER, c.surface); txt(svg, ax.X(SD[i]) + (i === 3 ? -4 : 8), ax.Y(M[i]) + (i === 3 ? -10 : 14), n.toLowerCase(), { size: fs(9.5), fill: AMBER, weight: 700, anchor: i === 3 ? 'end' : 'start' }); }); dot(svg, ax.X(calm[1][0]), ax.Y(calm[1][1]), 5, GREEN, c.surface); dot(svg, ax.X(p[0]), ax.Y(p[1]), 7.5, RED, c.surface);
      var s = W.reduce(function (a, b) { return a + b; }, 0), sh = s ? W.map(function (v) { return Math.round(100 * v / s) + '%'; }) : ['25%', '25%', '25%', '25%'], miss = up - p[1]; out.innerHTML = 'Your mixture (' + sh.join(', ') + '): expected gain <strong>' + p[1].toFixed(1) + '%</strong>, swing <strong>' + p[0].toFixed(1) + '%</strong>.<br>' + (miss > 0.12 ? 'With the same swing up to ' + up.toFixed(1) + '% would be possible.' : 'You are <strong>on the edge</strong>. Nothing better is possible at this swing.') + NOTE + 'Green: the calmest mixture. All figures are invented, and in reality nobody knows them so exactly.</span>';
    }
    live(draw);
  }); };

  /* Figure: storm */
  FIG['fig-fn6-storm'] = function (figEl) { mk(figEl, function (q) {
    var cr = 1, seed = 5, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Quiet year', 'Year with a crisis'], function (i) { cr = i; draw(); }); acts(ctr, ['Another year'], function () { seed++; draw(); }); var out = readout(q);
    function draw() {
      set(cr); var r = warm(seed), N = 250, K = 30, X = [], P = [], B = [[0, 100]], Rt = [], i, t; for (i = 0; i < K; i++) { X.push(100); P.push([[0, 100]]); Rt.push([]); } for (t = 1; t <= N; t++) { var st = cr && t > 120 && t <= 155, f = (st ? -0.011 + 0.028 * gauss(r) : 0.0003 + 0.006 * gauss(r)), s = 0; for (i = 0; i < K; i++) { var z = f * (0.7 + 0.6 * i / K) + 0.0135 * gauss(r); Rt[i].push(z); X[i] *= 1 + Math.max(-0.4, z); s += X[i] / K; if (t % 2 === 0) P[i].push([t, X[i]]); } B.push([t, s]); }
      var cor = function (a, b) { var s = 0, n = 0, V = Rt.map(function (R) { var x = R.slice(a, b), m = x.reduce(function (p, q) { return p + q; }, 0) / x.length, v = 0; x = x.map(function (y) { v += (y - m) * (y - m); return y - m; }); return [x, Math.sqrt(v)]; }), i, j, k; for (i = 0; i < K; i++) for (j = 0; j < i; j++) { var c = 0; for (k = 0; k < b - a; k++) c += V[i][0][k] * V[j][0][k]; s += c / V[i][1] / V[j][1]; n++; } return s / n; }, all = P.map(function (p) { return maxOf(p.map(function (z) { return z[1]; })); }), hi = Math.min(260, maxOf(all) * 1.04);
      var c = C(), S = newSVG(w, q, 310, 'Thirty shares and their average during a year'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 262, x0: 0, x1: 250, y0: 20, y1: hi, xl: 'trading days', yl: 'price, start = 100' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 250, 5), yt: niceTicks(20, hi, 5) })), g = clipO(svg, o); if (cr) { box(g, ax.X(120), o.T, ax.X(155) - ax.X(120), o.B - o.T, RED, 0.08); txt(svg, ax.X(137), o.T + 12, 'crisis', { size: fs(10), fill: RED, weight: 700 }); } P.forEach(function (p) { poly(g, p, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 0.8, 'stroke-opacity': 0.4 }); }); poly(g, B, ax.X, ax.Y, { stroke: RED, 'stroke-width': 3 });
      var dd = function (L) { var m = 0, x = 0; L.forEach(function (p) { m = Math.max(m, p[1]); x = Math.max(x, 1 - p[1] / m); }); return 100 * x; }, md = median(P.map(dd)), co = cor(0, 120), cs = cr ? cor(120, 155) : 0; out.innerHTML = 'Deepest fall: <strong>' + Math.round(dd(B)) + '%</strong> for the basket, ' + Math.round(md) + '% for a typical single share.<br>Average correlation: ' + co.toFixed(2) + ' on quiet days' + (cr ? ', <strong>' + cs.toFixed(2) + '</strong> in the crisis. The basket falls with its contents.' : '. The basket is far calmer than its contents.') + NOTE + 'Red: equal parts of all thirty. Blue: the single shares. An invented year.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-fn6'] = function (figEl) { quiz(figEl, [
    ['What decides about the risk of a mixture?', 'How strongly the parts move together', 'Only the number of parts', 'The names of the companies', 'The highest gain', 'Many baskets that fall together are of no use.'],
    ['What does a correlation of −1 mean?', 'One rises exactly when the other falls', 'They have nothing in common', 'They move in step', 'Both always fall', 'Then the swing can be removed entirely.'],
    ['Two independent shares with a swing of 20% each: how large is it with half of each?', 'About 14%', '20%', '40%', '0%', '20 divided by the square root of 2.'],
    ['What remains with very many shares?', 'The risk that all have in common', 'Nothing', 'The risk of the smallest company', 'Twice the risk', 'War, interest rates and hard times affect all.'],
    ['Which risk is rewarded in the long run, according to Sharpe?', 'The one that cannot be spread away', 'Every risk', 'The one of a single company', 'None', 'Nobody pays for something that can be avoided free of charge.'],
    ['What is an efficient mixture?', 'One with the highest gain for its swing', 'The cheapest one', 'One without any risk', 'One with only one share', 'It lies on the upper left edge.'],
    ['Why does the calculated best mixture often disappoint?', 'The data about the future are estimates', 'The mathematics is wrong', 'Computers are too slow', 'Shares cannot be divided', 'Errors in the data are even magnified.'],
    ['How did equal parts do against fourteen clever methods?', 'None was reliably better', 'All were much better', 'Equal parts lost everything', 'It was never tested', 'The study appeared in 2009.'],
    ['What happens to correlations in a crisis?', 'They rise', 'They fall to zero', 'They become negative', 'They stay the same', 'Everybody sells everything at the same time.'],
    ['You own only a calm share and add a little of a wild, independent one. What happens to the swing?', 'It usually falls', 'It always rises', 'It doubles', 'It stays the same', 'At first the cancelling outweighs the wildness.']
  ]); };
})();
