/* ==========================================================================
   RNLearn — Seeing Inside the Body: From X-Rays to MRI | Noise, Dose and Clever Computers, Part 8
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
  // X-ray attenuation per cm, energy in keV, log–log interpolation
  var XE = [20, 30, 40, 50, 60, 80, 100, 150], XM = { water: [0.81, 0.376, 0.268, 0.227, 0.206, 0.184, 0.171, 0.151], fat: [0.54, 0.29, 0.228, 0.2, 0.187, 0.171, 0.16, 0.142], bone: [7.68, 2.55, 1.28, 0.814, 0.605, 0.428, 0.357, 0.284] };
  function mu(m, E) { if (m === 'iodine') return mu('water', E) * 1.06 + 0.01 * (E < 33.2 ? 8.56 * Math.pow(30 / E, 2.7) : 35.8 * Math.pow(33.2 / E, 2.65)); var t = XM[m], i = 0; while (i < XE.length - 2 && E > XE[i + 1]) i++; var f = Math.log(E / XE[i]) / Math.log(XE[i + 1] / XE[i]); return Math.exp(Math.log(t[i]) * (1 - f) + Math.log(t[i + 1]) * f); }
  // phantoms made of ellipses [x, y, a, b, angle, value], values are added
  var PHAN = [[[0, 0, 0.72, 0.9, 0, 1], [0, 0, 0.64, 0.82, 0, -0.75], [-0.22, 0.05, 0.13, 0.34, 0.3, -0.2], [0.22, 0.05, 0.13, 0.34, -0.3, -0.2], [0.05, -0.5, 0.13, 0.1, 0, 0.35], [-0.15, 0.58, 0.07, 0.07, 0, 0.3]], [[0, 0, 0.95, 0.68, 0, 0.35], [-0.42, -0.05, 0.3, 0.42, 0.15, -0.3], [0.42, -0.05, 0.3, 0.42, -0.15, -0.3], [0, 0.48, 0.13, 0.12, 0, 0.6], [0.06, -0.12, 0.17, 0.2, 0.3, 0.08], [0.44, 0.08, 0.07, 0.07, 0, 0.35]], [[-0.4, -0.3, 0.28, 0.28, 0, 0.9], [0.4, 0.3, 0.38, 0.16, 0.5, 0.6], [-0.3, 0.5, 0.1, 0.1, 0, 1], [0.45, -0.45, 0.16, 0.16, 0, 0.4]]];
  function ph(k, x, y) { var v = 0, P = PHAN[k]; for (var i = 0; i < P.length; i++) { var e = P[i], c = Math.cos(e[4]), s = Math.sin(e[4]), X = x - e[0], Y = y - e[1], u = (X * c + Y * s) / e[2], w = (-X * s + Y * c) / e[3]; if (u * u + w * w <= 1) v += e[5]; } return Math.max(0, v); }
  // line integral of a phantom, exact for ellipses: direction angle a, distance t from the centre
  function ray(k, a, t) { var v = 0, P = PHAN[k]; for (var i = 0; i < P.length; i++) { var e = P[i], g = a - e[4], A2 = Math.pow(e[2] * Math.cos(g), 2) + Math.pow(e[3] * Math.sin(g), 2), d = t - e[0] * Math.cos(a) - e[1] * Math.sin(a); if (d * d < A2) v += e[5] * 2 * e[2] * e[3] * Math.sqrt(A2 - d * d) / A2; } return v; }
  function grey(v) { v = Math.round(255 * Math.max(0, Math.min(1, v))); return 'rgb(' + v + ',' + v + ',' + v + ')'; }
  /* Series map */
  var SER_PART = 8;
  var SER_SLUGS = ['the-hand-with-the-ring', 'a-puzzle-of-shadows', 'listening-to-echoes', 'spins-in-a-scanner', 'following-the-sugar', 'light-through-tissue', 'watching-the-brain-at-work', 'noise-dose-and-clever-computers', 'is-that-a-tumour', 'pictures-that-heal'];
  var SER_PARTS = [
    ['The Hand with the Ring', 'X-rays, shadows and contrast.'],
    ['A Puzzle of Shadows', 'How CT calculates a slice.'],
    ['Listening to Echoes', 'Ultrasound, from bats to babies.'],
    ['Spins in a Scanner', 'How MRI makes water speak.'],
    ['Following the Sugar', 'PET and matter that vanishes.'],
    ['Light Through Tissue', 'Red fingers, pulse oximeters and the eye.'],
    ['Watching the Brain at Work', 'What the coloured spots really mean.'],
    ['Noise, Dose and Clever Computers', 'How little is enough?'],
    ['Is That a Tumour?', 'Screening, chance and false alarms.'],
    ['Pictures That Heal', 'Navigation and operations without a knife.']
  ];
  var SER_SHORT = ['X-rays', 'CT', 'Ultrasound', 'MRI', 'PET', 'Light', 'Brain', 'Noise', 'Findings', 'Healing'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: pictures of structure (Parts 1–4).'], [4, '#d97706', 'Amber: pictures of function (5–7).'], [7, '#0d9488', 'Teal: from the picture to the decision (8–10).']];
  FIG['fig-sb-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Counting light', color: '#2563eb' }, { name: 'Calculating', color: '#7c3aed' }, { name: 'Learning', color: '#16a34a' }];
  var EVENTS = [
    { year: '1948', icon: '5️⃣', era: 0, sec: 3, title: 'The rule of five', text: 'Albert Rose works out when a spot becomes visible.' },
    { year: '1971', icon: '🔁', era: 1, sec: 4, title: 'Guessing and correcting', text: 'The first CT calculates its pictures step by step.' },
    { year: '1980', icon: '🐈', era: 2, sec: 6, title: 'A network like an eye', text: 'Kunihiko Fukushima builds a model that recognises shapes.' },
    { year: '2006', icon: '🧩', era: 1, sec: 5, title: 'Much from little', text: 'Compressed sensing astonishes mathematicians and engineers.' },
    { year: '2010', icon: '📉', era: 1, sec: 4, title: 'Half the dose', text: 'Iterative methods come into ordinary CT scanners.' },
    { year: '2018', icon: '🏷️', era: 2, sec: 6, title: 'The wrong clue', text: 'A network recognises the hospital instead of the pneumonia.' },
    { year: '2023', icon: '🇸🇪', era: 2, sec: 6, title: 'Put to the test', text: 'In Sweden 80,000 women take part in a trial with computer help.' }
  ];
  FIG['fig-sb8-timeline'] = function (figEl) {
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
  /* Figure: rose */
  FIG['fig-sb8-rose'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'sb8-rose', { d: 8, c: 10, n: 6, w: 0, r: 0, sd: 3 }, [['s', 'd', 'Diameter', 1, 14, 1, 'px'], ['s', 'c', 'Contrast', 1, 50, 1, '%'], ['s', 'n', 'Particles per pixel', 0, 13, 1, function (v) { return [1, 2, 4, 8, 16, 32, 64, 125, 250, 500, 1000, 2000, 4000, 8000][v].toLocaleString('en'); }], ['a', ['New place', 'Show me where'], function (s, i) { if (i) s.r = 1; else { s.sd++; s.r = 0; } }]], function (s, out) {
      var N = [1, 2, 4, 8, 16, 32, 64, 125, 250, 500, 1000, 2000, 4000, 8000][s.n], n = 52, c = fit(s, n, 5.5), h = canvas(s, n * c + 10, 'Noisy picture with a hidden spot'), x0 = (h.W - n * c) / 2, r = warm(s.sd * 17), px = 10 + r() * (n - 20), py = 10 + r() * (n - 20), k = s.c / 100, V = [], area = 0; for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) { var on = Math.hypot(i + 0.5 - px, j + 0.5 - py) < s.d / 2 + 0.1; if (on) area++; var m = N * (on ? 1 + k : 1); V.push(m < 40 ? poisson(m, r) : m + gauss(r) * Math.sqrt(m)); } area = Math.max(1, Math.PI * s.d * s.d / 4); var sg = Math.sqrt(N), lo = N - 2.5 * sg - N * k * 0.2, hi = N + 2.5 * sg + N * k; pic(h.svg, x0, 5, n, n, c, function (i, j) { return grey((V[j * n + i] - lo) / (hi - lo)); }); if (s.r) el('circle', { cx: x0 + px * c, cy: 5 + py * c, r: (s.d / 2 + 2.5) * c, fill: 'none', stroke: AMBER, 'stroke-width': 2.5 }, h.svg); var S = k * Math.sqrt(N * area); say(out, 'Signal-to-noise ratio of the whole spot: <strong>' + S.toFixed(1) + '</strong>.<br>' + (S < 2.5 ? 'Nobody finds that. Whoever points somewhere is guessing.' : S < 4.5 ? 'In the grey area: some see it, others see something elsewhere.' : S < 8 ? '<strong>About five: that is the limit</strong> at which one can be sure.' : 'Clear to see. It could do with ' + (S * S / 25).toFixed(0) + ' times less dose.'), 'The spot is a little brighter than its surroundings. Random noise as with real X-rays.');
    });
  }); };

  /* Figure: clean */
  FIG['fig-sb8-clean'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'sb8-clean', { m: 1, n: 30, w: 3 }, [['p', 'm', ['Original data', 'Simple average', 'Mind the edges', 'Similar patches']], ['s', 'n', 'Noise', 5, 80, 5, '%'], ['s', 'w', 'Strength', 1, 6, 1, '']], function (s, out) {
      var n = 52, r = warm(4), T = [], V = [], i, j, a, b, O = []; var f = function (x, y) { var v = 0.3; if (Math.hypot(x - 0.3, y - 0.34) < 0.2) v = 0.72; if (x > 0.58 && x < 0.9 && y > 0.14 && y < 0.48) v = 0.55; for (var k = 0; k < 5; k++) if (Math.hypot(x - 0.16 - k * 0.17, y - 0.78) < 0.05 - k * 0.0078) v = 0.85; if (Math.abs(x - y * 0.3 - 0.45) < 0.012 && y < 0.6) v = 0.9; return v; }; for (j = 0; j < n; j++) for (i = 0; i < n; i++) { var t = f((i + 0.5) / n, (j + 0.5) / n); T.push(t); V.push(t + gauss(r) * s.n / 100 * 0.5); } var at = function (A, i, j) { return A[Math.max(0, Math.min(n - 1, j)) * n + Math.max(0, Math.min(n - 1, i))]; }, sg = s.n / 100 * 0.5; for (j = 0; j < n; j++) for (i = 0; i < n; i++) { var z = 0, w = 0, R = s.m === 3 ? 4 : Math.ceil(s.w * 0.8); if (s.m === 0) { O.push(V[j * n + i]); continue; } for (b = -R; b <= R; b++) for (a = -R; a <= R; a++) { var g; if (s.m === 1) g = Math.exp(-(a * a + b * b) / (0.25 * s.w * s.w + 0.2)); else if (s.m === 2) { var loc = (at(V, i, j) * 2 + at(V, i + 1, j) + at(V, i - 1, j) + at(V, i, j + 1) + at(V, i, j - 1)) / 6, lo2 = (at(V, i + a, j + b) * 2 + at(V, i + a + 1, j + b) + at(V, i + a - 1, j + b) + at(V, i + a, j + b + 1) + at(V, i + a, j + b - 1)) / 6; g = Math.exp(-(a * a + b * b) / (0.5 * s.w * s.w)) * Math.exp(-Math.pow((loc - lo2) / (sg * (0.5 + 0.12 * s.w) + 0.02), 2)); } else { var d = 0; for (var v = -1; v <= 1; v++) for (var u = -1; u <= 1; u++) d += Math.pow(at(V, i + u, j + v) - at(V, i + a + u, j + b + v), 2); g = a || b ? Math.exp(-Math.max(0, d / 9 - 2 * sg * sg) / Math.pow(sg * (0.2 + 0.13 * s.w), 2)) : 0.6; } z += g * at(V, i + a, j + b); w += g; } O.push(z / w); } var c = fit(s, 2 * n + 4, 6), h = canvas(s, n * c + 34, 'Noisy and cleaned picture'), x0 = (h.W - (2 * n + 4) * c) / 2, er = function (A) { return Math.sqrt(sum(A.map(function (v, i) { return Math.pow(v - T[i], 2); })) / A.length); }; pic(h.svg, x0, 4, n, n, c, function (i, j) { return grey(V[j * n + i]); }); pic(h.svg, x0 + (n + 4) * c, 4, n, n, c, function (i, j) { return grey(O[j * n + i]); }); txt(h.svg, x0 + n * c / 2, n * c + 22, 'measured', { size: h.fs(11), fill: h.c.ink2 }); txt(h.svg, x0 + (1.5 * n + 4) * c, n * c + 22, 'processed', { size: h.fs(11), fill: h.c.ink2 }); var q1 = er(O) / er(V); say(out, s.m === 0 ? 'Nothing done. Choose a method.' : 'Deviation from the truth: <strong>' + Math.round(100 * q1) + '%</strong> of what it was before.<br>' + (q1 > 1 ? '<strong>Worse than before!</strong> So much smoothing destroys more than it repairs.' : s.m === 1 ? 'Less grain, but the thin line and the smallest spots fade.' : s.m === 2 ? 'Areas become smooth, and edges stay sharp.' : 'Each patch looks for similar ones and is averaged with them.'), 'How many of the five spots at the bottom do you still see? Invented test picture.');
    });
  }); };

  /* Figure: sparse */
  FIG['fig-sb8-sparse'] = function (figEl) { mk(figEl, function (q) {
    var N = 64, K = {};
    fig(q, 'sb8-sparse', { k: 4, m: 24, a: 1, sd: 1 }, [['s', 'k', 'Spikes in the signal', 1, 16, 1, ''], ['s', 'm', 'Measurements', 4, 64, 2, 'of 64'], ['p', 'a', ['Simply calculate back', 'Look for the simplest']], ['a', ['New signal'], function (s) { s.sd++; }]], function (s, out) {
      var r = warm(s.sd * 5), x = [], i, j, it; for (i = 0; i < N; i++) x.push(0); var c0 = 0; while (c0 < s.k) { j = Math.floor(r() * N); if (!x[j]) { x[j] = (r() < 0.5 ? -1 : 1) * (0.5 + 0.5 * r()); c0++; } } var A = [], y = []; for (i = 0; i < s.m; i++) { var R = [], z = 0; for (j = 0; j < N; j++) { R.push(gauss(r) / Math.sqrt(s.m)); z += R[j] * x[j]; } A.push(R); y.push(z); } var e = [], res = y.slice(); for (j = 0; j < N; j++) e.push(0); if (s.a) { var S = []; for (it = 0; it < Math.min(s.m, 30); it++) { var bi = -1, bv = 1e-9; for (j = 0; j < N; j++) if (S.indexOf(j) < 0) { z = 0; var nn = 0; for (i = 0; i < s.m; i++) { z += A[i][j] * res[i]; nn += A[i][j] * A[i][j]; } z = Math.abs(z) / Math.sqrt(nn); if (z > bv) { bv = z; bi = j; } } if (bi < 0) break; S.push(bi); var k = S.length, M = []; for (var a = 0; a < k; a++) { M.push([]); for (var b = 0; b < k; b++) { z = 0; for (i = 0; i < s.m; i++) z += A[i][S[a]] * A[i][S[b]]; M[a].push(z); } z = 0; for (i = 0; i < s.m; i++) z += A[i][S[a]] * y[i]; M[a].push(z); } for (a = 0; a < k; a++) { var pv = M[a][a]; if (Math.abs(pv) < 1e-10) pv = 1e-10; for (b = a; b <= k; b++) M[a][b] /= pv; for (var c = 0; c < k; c++) if (c !== a) { var f = M[c][a]; for (b = a; b <= k; b++) M[c][b] -= f * M[a][b]; } } for (j = 0; j < N; j++) e[j] = 0; for (a = 0; a < k; a++) e[S[a]] = M[a][k]; var rn = 0; for (i = 0; i < s.m; i++) { z = y[i]; for (a = 0; a < k; a++) z -= A[i][S[a]] * e[S[a]]; res[i] = z; rn += z * z; } if (rn < 1e-8) break; } } else for (j = 0; j < N; j++) for (i = 0; i < s.m; i++) e[j] += A[i][j] * y[i] * (s.m / N > 0.99 ? 1 : 1); var er = Math.sqrt(sum(x.map(function (v, i) { return Math.pow(v - e[i], 2); })) / sum(x.map(function (v) { return v * v; }))), h = chart(s, 280, 'True and reconstructed signal', { x0: 0, x1: 65, y0: -1.6, y1: 1.6, xt: [[1, '1'], [16, '16'], [32, '32'], [48, '48'], [64, '64']], yt: [[0, '0']], xl: 'place', yl: 'strength' }); hline(h.svg, h.ax, h.o, 0, h.c.muted); x.forEach(function (v, j) { if (v) { line(h.svg, h.ax.X(j + 1), h.ax.Y(0), h.ax.X(j + 1), h.ax.Y(v), h.c.muted, 5); } }); e.forEach(function (v, j) { if (Math.abs(v) > 0.01) { v = Math.max(-1.6, Math.min(1.6, v)); line(h.svg, h.ax.X(j + 1), h.ax.Y(0), h.ax.X(j + 1), h.ax.Y(v), er < 0.05 ? GREEN : RED, 1.8); dot(h.svg, h.ax.X(j + 1), h.ax.Y(v), 3.5, er < 0.05 ? GREEN : RED); } }); key(h, [[h.c.muted, 'truth'], [er < 0.05 ? GREEN : RED, 'worked out']], 10); say(out, '<strong>' + s.m + ' measurements for 64 unknowns.</strong> ' + (er < 0.05 ? 'Every spike is right.' : 'Error ' + Math.round(100 * Math.min(9.99, er)) + '%.') + '<br>' + (!s.a ? 'Without further knowledge everything is smeared over everything.' : er < 0.05 ? (s.m < 40 ? '<strong>Although two measurements in three or so are missing</strong>, it works: the signal is simple.' : 'With so many it is no great feat.') : 'Too few measurements for so many spikes. Roughly four to five per spike are needed.'), 'Random measurements without noise. Each one is a mixture of all 64 places.');
    });
  }); };

  /* Figure: trap */
  FIG['fig-sb8-trap'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'sb8-trap', { b: 80, t: 0 }, [['s', 'b', 'Sick people with the mark, training', 50, 100, 5, '%'], ['p', 't', ['Test at home', 'Test in another hospital']]], function (s, out) {
      var h = canvas(s, 250, 'X-ray pictures with marks and share of right answers'), b = s.b / 100, real = 0.72, lm = Math.log(b === 1 ? 99 : b / (1 - b)), lr = Math.log(real / (1 - real)), acc = function (bb) { var v = 0; [0, 1].forEach(function (m) { [0, 1].forEach(function (x) { var p = (m ? bb : 1 - bb) * (x ? real : 1 - real), sc = (m ? lm : -lm) + (x ? lr : -lr); v += p * (sc > 0.001 ? 1 : sc < -0.001 ? 0 : 0.5); }); }); return v; }, A1 = acc(b), A2 = acc(0.5), r = warm(3), n = 8, w = Math.min(64, (h.W - 20) / n - 6), x0 = (h.W - n * (w + 6)) / 2; for (var i = 0; i < n; i++) { var sick = i % 2 === 0, mk1 = r() < (s.t ? 0.5 : sick ? b : 1 - b), x = x0 + i * (w + 6), y = 16; box(h.svg, x, y, w, w * 1.15, '#111827', 1, sick ? RED : GREEN); [-1, 1].forEach(function (d) { el('ellipse', { cx: x + w / 2 + d * w * 0.2, cy: y + w * 0.6, rx: w * 0.15, ry: w * 0.38, fill: '#6b7280' }, h.svg); }); if (sick) dot(h.svg, x + w * 0.68, y + w * 0.78, w * 0.09, '#e5e7eb'); if (mk1) txt(h.svg, x + w * 0.16, y + w * 0.24, 'P', { size: w * 0.26, fill: '#fff', weight: 700 }); } txt(h.svg, h.W / 2, 16 + w * 1.15 + 18, 'red frame: sick, green: healthy, P: mark of the mobile device', { size: h.fs(10), fill: h.c.muted }); var y2 = 150, W = Math.min(420, h.W - 130), bx = (h.W - W) / 2 + 40; [['at home', A1, 0], ['elsewhere', A2, 1]].forEach(function (d, i) { var y = y2 + i * 36; txt(h.svg, bx - 10, y + 16, d[0], { size: h.fs(11.5), fill: h.c.ink, anchor: 'end', weight: s.t === i ? 700 : 400 }); box(h.svg, bx, y, W * d[1], 22, i ? AMBER : BLUE, s.t === i ? 0.9 : 0.35); txt(h.svg, bx + W * d[1] - 8, y + 16, Math.round(100 * d[1]) + '%', { size: h.fs(12), fill: '#fff', anchor: 'end', weight: 700 }); }); line(h.svg, bx + W / 2, y2 - 6, bx + W / 2, y2 + 64, h.c.muted, 1.5, '4 3'); txt(h.svg, bx + W / 2, y2 + 80, 'pure guessing', { size: h.fs(10), fill: h.c.muted }); say(out, 'Right answers at home: <strong>' + Math.round(100 * A1) + '%</strong>, elsewhere: <strong>' + Math.round(100 * A2) + '%</strong>.<br>' + (b <= 0.7 ? 'The mark says little here, so the network looks at the lungs: the same everywhere.' : '<strong>The network has learnt the mark</strong> and not the disease. In its own hospital nobody notices.'), 'Mobile devices are wheeled to the severely ill, hence the link. The lung itself gives away 72% here.');
    });
  }); };

  FIG['fig-quiz-sb8'] = function (figEl) { quiz(figEl, [
    ['By how much does a number of 100 particles scatter?', 'About 10', 'About 1', 'About 50', 'Not at all', 'The square root.'],
    ['How much dose does half the noise cost?', 'Four times as much', 'Twice as much', 'The same', 'Half', 'The square root again.'],
    ['What does the Rose criterion say?', 'A spot must stand out fivefold from the noise', 'Roses are red', 'Every picture needs 5 pixels', 'Five doctors must agree', 'Found with television cameras.'],
    ['What does simple averaging destroy?', 'Edges and small details', 'The noise only', 'The detector', 'Nothing', 'It smooths everything.'],
    ['What is iterative reconstruction?', 'Guess, compare, correct, repeat', 'Scan twice', 'A painting technique', 'Paint over', 'It allows half the dose.'],
    ['When does compressed sensing work?', 'When the picture is simple in a suitable sense', 'Always', 'Only with colours', 'Never', 'Few elements and random measurements.'],
    ['What is its danger?', 'What does not fit the assumption disappears', 'It is loud', 'It costs dose', 'It heats the patient', 'And nobody notices.'],
    ['What had a network learnt instead of pneumonia?', 'The mark of the hospital', 'The name', 'The time', 'The age', 'It worked only at home.'],
    ['How must such programs be tested?', 'In hospitals not involved in training', 'On the training data', 'Not at all', 'By the manufacturer alone', 'Otherwise one does not notice wrong clues.'],
    ['Where does most of the noise come from?', 'From light itself arriving singly', 'From dust', 'From the cable', 'From the patient', 'It cannot be removed, only reduced.']
  ]); };
})();
