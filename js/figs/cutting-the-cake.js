/* ==========================================================================
   RNLearn — Games and Strategy: The Mathematics of Dealing with Others | Cutting the Cake, Part 8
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

  /* Games series helpers */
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
  // a payoff table: A[i][j] = [row player's, column player's]; mark(i, j) gives a fill colour or nothing
  function table(svg, c, fs, x, y, w, h, R, K, A, mark, both) {
    var L = Math.min(92, w * 0.26), T = 26, cw = (w - L) / K.length, ch = (h - T) / R.length;
    K.forEach(function (k, j) { txt(svg, x + L + cw * (j + 0.5), y + 16, k, { size: fs(11), fill: RED, weight: 700 }); });
    R.forEach(function (r, i) { txt(svg, x + L - 8, y + T + ch * (i + 0.5) + 4, r, { size: fs(11), fill: BLUE, weight: 700, anchor: 'end' }); K.forEach(function (k, j) { var X = x + L + cw * j, Y = y + T + ch * i, m = mark && mark(i, j); box(svg, X + 2, Y + 2, cw - 4, ch - 4, m || c.muted, m ? 0.22 : 0.08, m || c.border); if (both === false) txt(svg, X + cw / 2, Y + ch / 2 + 6, A[i][j][0], { size: fs(15), fill: c.ink, weight: 700 }); else { txt(svg, X + cw * 0.3, Y + ch * 0.72, A[i][j][0], { size: fs(15), fill: BLUE, weight: 700 }); txt(svg, X + cw * 0.7, Y + ch * 0.45, A[i][j][1], { size: fs(15), fill: RED, weight: 700 }); } }); });
    return { X: function (j) { return x + L + cw * (j + 0.5); }, Y: function (i) { return y + T + ch * (i + 0.5); }, cw: cw, ch: ch };
  }
  /* Series map */
  var SER_PART = 8;
  var SER_SLUGS = ['thinking-one-step-ahead', 'the-prisoners-dilemma', 'nashs-balance-point', 'bluffing-and-penalty-kicks', 'why-cooperation-survives', 'games-that-evolution-plays', 'the-art-of-the-auction', 'cutting-the-cake', 'no-perfect-vote', 'matching-pupils-and-kidneys'];
  var SER_PARTS = [
    ['Thinking One Step Ahead', 'Games solved from the end, and where that fails.'],
    ['The Prisoner’s Dilemma', 'When everyone does the sensible thing and all are worse off.'],
    ['Nash’s Balance Point', 'Beaches, roads and numbers where nobody wants to move.'],
    ['Bluffing and Penalty Kicks', 'Why it can be best to let chance decide.'],
    ['Why Cooperation Survives', 'What changes when you meet again.'],
    ['Games That Evolution Plays', 'Hawks, lizards and strategies nobody chose.'],
    ['The Art of the Auction', 'Bidding, and the curse of winning.'],
    ['Cutting the Cake', 'Fair shares without a judge.'],
    ['No Perfect Vote', 'One election, many winners.'],
    ['Matching Pupils and Kidneys', 'Markets without prices.']
  ];
  var SER_SHORT = ['Ahead', 'Dilemma', 'Balance', 'Bluff', 'Again', 'Nature', 'Auction', 'Cake', 'Vote', 'Match'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: games of two (Parts 1–4).'], [4, '#d97706', 'Amber: games that go on (5–6).'], [6, '#0d9488', 'Teal: rules made on purpose (7–10).']];
  FIG['fig-gs-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Old wisdom', color: '#2563eb' }, { name: 'Mathematics', color: '#0d9488' }, { name: 'Experiments', color: '#d97706' }];
  var EVENTS = [
    { year: 'long ago', icon: '🐑', era: 0, sec: 1, title: 'Abraham and Lot', text: 'One divides the land, the other chooses.' },
    { year: 'about 200', icon: '📜', era: 0, sec: 6, title: 'The Mishnah', text: 'The rulings on the garment and the three creditors are written down.' },
    { year: '1948', icon: '🍰', era: 1, sec: 3, title: 'A problem is posed', text: 'Hugo Steinhaus publishes on fair division for many.' },
    { year: '1982', icon: '✋', era: 2, sec: 4, title: 'The ultimatum game', text: 'People refuse free money if it is offered unfairly.' },
    { year: '1985', icon: '🔑', era: 1, sec: 6, title: 'The riddle is solved', text: 'Aumann and Maschler explain the numbers of the Talmud.' },
    { year: '1999', icon: '🏠', era: 1, sec: 5, title: 'Harmony in the flat', text: 'Francis Su shows that there are always fitting rents.' },
    { year: '2016', icon: '🔪', era: 1, sec: 3, title: 'No envy for any number', text: 'Aziz and Mackenzie find a rule with a limit, though a gigantic one.' }
  ];
  FIG['fig-gs8-timeline'] = function (figEl) {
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
  /* Figure: cake */
  FIG['fig-gs8-cake'] = function (figEl) { mk(figEl, function (q) {
    var x = 50, a = 80, b = 30, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs8-x', 'Your knife', 0, 100, 1, x, '%', function (v) { x = v; draw(); }); sld(ctr, 'gs8-a', 'You like cherry', 0, 100, 1, a, '%', function (v) { a = v; draw(); }); sld(ctr, 'gs8-b', 'The other likes cherry', 0, 100, 1, b, '%', function (v) { b = v; draw(); }); acts(ctr, ['Cut in half for you', 'Best cut if you know their taste'], function (i) { x = i ? best() : half(a); setR(ctr, 'gs8-x', x); draw(); }); var out = readout(q);
    // left half cherry, right half chocolate; value of the part left of x for someone with taste t
    function L(x, t) { x /= 100; t /= 100; return x <= 0.5 ? 2 * x * t : t + (2 * x - 1) * (1 - t); } function half(t) { for (var i = 0; i <= 100; i++) if (L(i, t) >= 0.5 - 1e-9) return i; return 100; } function mine(x) { var l = L(x, b); return l > 0.5 + 1e-9 ? 1 - L(x, a) : l < 0.5 - 1e-9 ? L(x, a) : Math.max(L(x, a), 1 - L(x, a)); } function best() { var k = 0; for (var i = 1; i <= 100; i++) if (mine(i) > mine(k) + 1e-9) k = i; return k; }
    function draw() {
      var c = C(), S = newSVG(w, q, 230, 'A cake, cut in two'), svg = S.svg, fs = S.fs, W0 = Math.min(S.W - 30, 620), x0 = (S.W - W0) / 2, k = x0 + W0 * x / 100, l = L(x, b), left = l > 0.5 + 1e-9 || (l > 0.5 - 1e-9 && L(x, a) <= 0.5), my = left ? 1 - L(x, a) : L(x, a), th = left ? l : 1 - l, i, r = warm(4); [[x0, k, -5], [k, x0 + W0, 5]].forEach(function (p, j) { var g = el('g', { transform: 'translate(' + p[2] + ',0)' }, svg), me = left ? j === 1 : j === 0, mid = x0 + W0 / 2, u; u = Math.min(p[1], mid); if (u > p[0]) { box(g, p[0], 40, u - p[0], 70, '#f9a8b8'); box(g, p[0], 74, u - p[0], 8, '#fff3e0'); } u = Math.max(p[0], mid); if (p[1] > u) { box(g, u, 40, p[1] - u, 70, '#7b4a2b'); box(g, u, 74, p[1] - u, 8, '#fff3e0'); } if (p[1] - p[0] > 4) { box(g, p[0], 118, p[1] - p[0], 7, me ? BLUE : AMBER); if (p[1] - p[0] > 50) txt(g, (p[0] + p[1]) / 2, 144, me ? 'yours' : 'the other’s', { size: fs(11), fill: me ? BLUE : AMBER, weight: 700 }); } }); for (i = 0; i < 9; i++) { var cx = x0 + W0 * (i + 0.5) / 18; dot(svg, cx + (cx < k ? -5 : 5), 34, 6, '#be123c'); } line(svg, k, 14, k, 128, c.ink, 2); txt(svg, x0 + W0 / 4, 60, 'cherry', { size: fs(11), fill: '#4c0519' }); txt(svg, x0 + W0 * 3 / 4, 60, 'chocolate', { size: fs(11), fill: '#fff' });
      [['You', my, BLUE], ['The other', th, AMBER]].forEach(function (z, i) { var y = 162 + 28 * i, X = x0 + 78, W1 = W0 - 130; txt(svg, X - 8, y + 14, z[0], { size: fs(11), fill: c.ink, anchor: 'end' }); box(svg, X, y, W1, 18, c.muted, 0.15); box(svg, X, y, W1 * z[1], 18, z[2], 0.85); line(svg, X + W1 / 2, y - 3, X + W1 / 2, y + 21, c.ink2, 1.5, '3 2'); txt(svg, X + W1 + 6, y + 14, Math.round(100 * z[1]) + '%', { size: fs(11), fill: c.ink, anchor: 'start', weight: 700 }); });
      var m = mine(best()); out.innerHTML = 'The other takes the <strong>' + (left ? 'left' : 'right') + '</strong> piece. You get <strong>' + Math.round(100 * my) + '%</strong> by your taste, the other ' + Math.round(100 * th) + '% by theirs.<br>' + (my < 0.495 ? 'You will envy the other: that was a risky cut.' : my > 0.505 ? 'You both have more than half.' : 'You cut safely and get exactly half.') + ' The best you can do with knowledge of their taste is ' + Math.round(100 * m) + '%.' + NOTE + 'Per cent of the whole cake’s value, as seen by each. Dashed: half. If both pieces are the same to them, the other leaves you the better one.</span>';
    }
    live(draw);
  }); };

  /* Figure: offer */
  FIG['fig-gs8-offer'] = function (figEl) { mk(figEl, function (q) {
    var o1 = 30, pr = 1, sd = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Pure calculators', 'Typical people', 'Very proud people'], function (i) { pr = i; set(i); draw(); }); set(1); sld(ctr, 'gs8-o', 'Your offer', 0, 100, 1, o1, '', function (v) { o1 = v; draw(); }); acts(ctr, ['Other strangers'], function () { sd++; draw(); }); var out = readout(q), TT = [null, [0.21, 0.07], [0.36, 0.06]];
    function acc(v) { return pr === 0 ? v > 0 ? 1 : 0 : 1 / (1 + Math.exp(-(v - TT[pr][0]) / TT[pr][1])); }
    function draw() {
      setVal(ctr, 'gs8-o', '€' + (o1 / 10).toFixed(2) + ' of €10'); var c = C(), big = (w.clientWidth || q.clientWidth) >= 560, S = newSVG(w, q, big ? 250 : 430, 'One hundred strangers and the expected gain'), svg = S.svg, fs = S.fs, r = warm(sd * 7), v = o1 / 100, n = 0, d = big ? 21 : 19, x0 = big ? 24 : (S.W - 190) / 2, i; for (i = 0; i < 100; i++) { var y = r() < acc(v), X = x0 + d * (i % 10) + d / 2, Y = 12 + d * Math.floor(i / 10) + d / 2; if (y) n++; el('circle', { cx: X, cy: Y - 3.5, r: 3.6, fill: y ? GREEN : RED }, svg); el('path', { d: 'M' + (X - 6) + ' ' + (Y + 8) + 'a6 7 0 0 1 12 0z', fill: y ? GREEN : RED }, svg); }
      var o = big ? { L: x0 + 210 + 60, R: S.W - 14, T: 16, B: 200 } : { L: 44, R: S.W - 12, T: 220, B: 380 }, ax = axes(svg, c, fs, ext(o, { x0: 0, x1: 100, y0: 0, y1: 10, xt: [0, 20, 40, 60, 80, 100].map(function (v) { return [v, '€' + v / 10]; }), yt: niceTicks(0, 10, 4), xl: 'offer', yl: 'your average gain, €' })), P = [], b = 0; for (i = 0; i <= 100; i++) { var g = acc(i / 100) * (10 - i / 10); P.push([i, g]); if (g > P[b][1] + 1e-9) b = i; } poly(svg, P, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.6 }); dot(svg, ax.X(b), ax.Y(P[b][1]), 6, GREEN, c.surface); dot(svg, ax.X(o1), ax.Y(P[o1][1]), 7, RED, c.surface);
      out.innerHTML = '<strong>' + n + ' of 100</strong> accept. You keep €' + (n * (10 - o1 / 10) / 100).toFixed(2) + ' on average.<br>The best offer to these people is about <strong>€' + (b / 10).toFixed(2) + '</strong>. ' + (pr ? 'Being fair pays here, even for egoists.' : 'Whoever only counts takes any crumb.') + NOTE + 'A model: the chance of a yes rises with the offer. “Typical” is set so that €2 is accepted about half the time.</span>';
    }
    live(draw);
  }); };

  /* Figure: rent */
  FIG['fig-gs8-rent'] = function (figEl) { mk(figEl, function (q) {
    var V = [[600, 350, 250], [500, 420, 280], [450, 300, 450]], pn = 0, NM = ['Ada', 'Ben', 'Cleo'], RM = ['Large', 'Balcony', 'Quiet'], TOT = 1200, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, NM.map(function (n) { return n + '’s values'; }), function (i) { pn = i; set(i); show(); }); set(0); RM.forEach(function (m, j) { sld(ctr, 'gs8-r' + j, m, 0, 800, 10, V[0][j], '€', function (v) { V[pn][j] = v; draw(); }); }); var out = readout(q), PM = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    function show() { RM.forEach(function (_, j) { setR(ctr, 'gs8-r' + j, V[pn][j]); setVal(ctr, 'gs8-r' + j, V[pn][j] + ' €'); }); }
    // best allocation, then prices without envy that make the smallest gain as large as possible
    function solve() {
      var b = null, i, j, k; PM.forEach(function (p) { var s = V[0][p[0]] + V[1][p[1]] + V[2][p[2]]; if (!b || s > b[0]) b = [s, p]; }); var p = b[1]; function D() { return [0, 1, 2].map(function (i) { return [0, 1, 2].map(function (j) { return (V[i][p[i]] - V[i][p[j]]); }); }); } var d = D(); for (k = 0; k < 3; k++) for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
      // price of person i’s room minus price of person j’s room must not exceed d[i][j]
      var B = null; for (i = 0; i <= 40; i++) for (j = 0; j <= 40; j++) { var x = -d[1][0] + (d[0][1] + d[1][0]) * i / 40, y = -d[2][0] + (d[0][2] + d[2][0]) * j / 40, z = x - y; if (z > d[2][1] + 1e-6 || -z > d[1][2] + 1e-6) continue; var p0 = (TOT + x + y) / 3, P = [p0, p0 - x, p0 - y], g = [0, 1, 2].map(function (m) { return V[m][p[m]] - P[m]; }), mn = Math.min.apply(null, g), sq = g[0] * g[0] + g[1] * g[1] + g[2] * g[2]; if (!B || mn > B.mn + 1e-6 || (mn > B.mn - 1e-6 && sq < B.sq)) B = { mn: mn, sq: sq, P: P, g: g }; } return { p: p, s: b[0], B: B };
    }
    function draw() {
      var R = solve(), c = C(), S = newSVG(w, q, 230, 'Values, rents and gains'), svg = S.svg, fs = S.fs, W0 = Math.min(S.W - 16, 620), x0 = (S.W - W0) / 2, lw = 52, cw = (W0 - lw) / 3, i, j, rent = [0, 0, 0]; R.p.forEach(function (r, i) { rent[r] = R.B.P[i]; }); for (j = 0; j < 3; j++) { txt(svg, x0 + lw + cw * (j + 0.5), 18, RM[j], { size: fs(11.5), fill: c.ink, weight: 700 }); txt(svg, x0 + lw + cw * (j + 0.5), 36, 'rent €' + rent[j].toFixed(0), { size: fs(11), fill: AMBER, weight: 700 }); } for (i = 0; i < 3; i++) { var y = 48 + 58 * i; txt(svg, x0 + 4, y + 32, NM[i], { size: fs(12), fill: i === pn ? BLUE : c.ink, weight: 700, anchor: 'start' }); for (j = 0; j < 3; j++) { var X = x0 + lw + cw * j, m = R.p[i] === j, g = V[i][j] - rent[j]; box(svg, X + 2, y, cw - 4, 52, m ? GREEN : c.muted, m ? 0.2 : 0.07, m ? GREEN : c.border); txt(svg, X + cw / 2, y + 21, 'worth €' + V[i][j], { size: fs(10), fill: c.ink2 }); txt(svg, X + cw / 2, y + 41, (g >= 0 ? '+' : '−') + '€' + Math.abs(g).toFixed(0), { size: fs(12), fill: m ? GREEN : c.ink2, weight: m ? 700 : 400 }); } }
      out.innerHTML = NM.map(function (n, i) { return '<strong>' + n + '</strong> takes ' + RM[R.p[i]].toLowerCase() + ' for €' + R.B.P[i].toFixed(0); }).join(', ') + '.<br>In each row green is the best gain, or as good as the best: nobody would swap.' + (R.B.P.some(function (v) { return v < 0; }) ? ' One rent is negative: that room is so unloved that one is paid to take it.' : R.B.mn < 0 ? ' But together the rooms are worth less than the rent: look for another flat.' : '') + NOTE + 'Rent of the flat: €1,200. Second line: value minus rent. Among all prices without envy, the figure looks for those at which the least lucky gains most.</span>';
    }
    live(draw);
  }); };

  /* Figure: talmud */
  FIG['fig-gs8-talmud'] = function (figEl) { mk(figEl, function (q) {
    var E = 200, D = [100, 200, 300], w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs8-E', 'What is left', 0, 600, 10, E, '', function (v) { E = v; draw(); }); var out = readout(q);
    function eqa(e, d) { var lo = 0, hi = 400, k, m; for (k = 0; k < 50; k++) { m = (lo + hi) / 2; if (sum(d.map(function (v) { return Math.min(v, m); })) < e) lo = m; else hi = m; } return d.map(function (v) { return Math.min(v, lo); }); } function tal(e) { var h = D.map(function (v) { return v / 2; }); return e <= 300 ? eqa(e, h) : eqa(600 - e, h).map(function (v, i) { return D[i] - v; }); }
    function draw() {
      var c = C(), big = (w.clientWidth || q.clientWidth) >= 560, S = newSVG(w, q, big ? 260 : 440, 'Three ways of sharing among creditors'), svg = S.svg, fs = S.fs, R = [['Talmud', tal(E)], ['in proportion', D.map(function (v) { return v * E / 600; })], ['equal, up to the debt', eqa(E, D)]], COL = [BLUE, AMBER, TEAL], o = big ? { L: 46, R: S.W * 0.52, T: 16, B: 210 } : { L: 40, R: S.W - 12, T: 14, B: 190 }, ax = axes(svg, c, fs, ext(o, { x0: 0, x1: 3, y0: 0, y1: 300, xt: [], yt: niceTicks(0, 300, 3), yl: 'paid out' })), sw = (o.R - o.L) / 3; R.forEach(function (z, i) { z[1].forEach(function (v, j) { var bw = Math.min(34, sw / 3.8), X = o.L + sw * (i + 0.5) + (j - 1) * bw * 1.15; box(svg, X - bw / 2, ax.Y(D[j]), bw, o.B - ax.Y(D[j]), COL[j], 0.1, COL[j]); box(svg, X - bw / 2, ax.Y(v), bw, o.B - ax.Y(v), COL[j], 0.8); txt(svg, X, ax.Y(v) - 4, Math.round(v), { size: fs(9.5), fill: c.ink }); }); txt(svg, o.L + sw * (i + 0.5), o.B + 18, i === 2 && !big ? 'equal' : z[0], { size: fs(i === 2 ? 9 : 10.5), fill: c.ink2, weight: 600 }); });
      var o2 = big ? { L: S.W * 0.52 + 56, R: S.W - 14, T: 16, B: 210 } : { L: 40, R: S.W - 12, T: 244, B: 396 }, a2 = axes(svg, c, fs, ext(o2, { x0: 0, x1: 600, y0: 0, y1: 300, xt: niceTicks(0, 600, 3), yt: niceTicks(0, 300, 3), xl: 'what is left', yl: 'Talmud rule' })), i; D.forEach(function (d, j) { var P = []; for (i = 0; i <= 600; i += 10) P.push([i, tal(i)[j]]); poly(svg, P, a2.X, a2.Y, { stroke: COL[j], 'stroke-width': 2.4 }); }); vline(svg, a2, o2, E, c.muted); var t = tal(E); vleg(svg, [[COL[2], 'is owed 300'], [COL[1], 'is owed 200'], [COL[0], 'is owed 100']], o2.L + 10, o2.T + 8, fs, c.ink2);
      out.innerHTML = 'With ' + E + ' left the Talmud gives <strong>' + t.map(function (v) { return Math.abs(v - Math.round(v)) < 0.01 ? Math.round(v) : v.toFixed(1); }).join(', ') + '</strong>.<br>' + (E <= 150 ? 'Little is left: all get the same.' : E < 300 ? 'The smallest has reached half of the claim and waits. The others go on sharing equally.' : E === 300 ? 'Exactly half of all debts: everyone gets half.' : 'More than half: now everyone <em>loses</em> the same, but nobody more than half the claim.') + NOTE + 'Debts of 100, 200 and 300. The Talmud names the cases 100, 200 and 300. Pale: the debt.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-gs8'] = function (figEl) { quiz(figEl, [
    ['Why is “one cuts, the other chooses” fair?', 'Neither would rather have the other piece', 'Both pieces weigh the same', 'A judge watches', 'The cutter is generous', 'The cutter finds both pieces equal, the chooser takes the better one.'],
    ['When does the cutter have the advantage?', 'When they know the other’s taste', 'Always', 'Never', 'With small cakes', 'Then the cut can be placed so that the other just barely takes the worse piece for the cutter.'],
    ['What does envy-free mean?', 'Nobody would like to swap', 'All get the same amount', 'All are friends', 'Nobody sees the others’ shares', 'With three or more it is much harder than proportional.'],
    ['What happens in the ultimatum game if the offer is refused?', 'Both get nothing', 'The stranger gets everything', 'A new offer is made', 'The offerer keeps it all', 'That makes a refusal costly.'],
    ['What do most people offer?', 'Between a third and a half', 'One cent', 'Everything', 'A tenth', 'Low offers are often refused.'],
    ['How can both get more than half of a cake?', 'If they like different parts', 'By cutting quickly', 'Not at all', 'If it is large enough', 'Each values their own piece more highly.'],
    ['What did Francis Su show about rents?', 'There are always prices at which each wants a different room', 'All rooms should cost the same', 'It cannot be solved', 'The largest room must be cheapest', 'With a proof by colouring triangles.'],
    ['How does the Talmud divide the garment if one claims all and the other half?', 'Three quarters and one quarter', 'Half each', 'Two thirds and one third', 'All to the first', 'Only the disputed half is shared equally.'],
    ['Who solved the riddle of the three creditors?', 'Robert Aumann and Michael Maschler', 'Hugo Steinhaus', 'Werner Güth', 'John Nash', 'In 1985.'],
    ['What can mathematics not do here?', 'Decide which rule is the right one', 'Say what a rule promises', 'Find contradictions', 'Calculate shares', 'That is a question of values.']
  ]); };
})();
