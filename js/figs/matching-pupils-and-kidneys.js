/* ==========================================================================
   RNLearn — Games and Strategy: The Mathematics of Dealing with Others | Matching Pupils and Kidneys, Part 10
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
  var SER_PART = 10;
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
  var ERAS = [{ name: 'Puzzles', color: '#2563eb' }, { name: 'Doctors and schools', color: '#0d9488' }, { name: 'Kidneys', color: '#dc2626' }];
  var EVENTS = [
    { year: '1952', icon: '🩺', era: 1, sec: 1, title: 'A central office', text: 'Young doctors in the United States are matched with hospitals by lists.' },
    { year: '1962', icon: '💍', era: 0, sec: 3, title: 'Stable marriages', text: 'Gale and Shapley show in seven pages that there is always a stable solution.' },
    { year: '1974', icon: '🏠', era: 0, sec: 6, title: 'Circles of wishes', text: 'Shapley and Scarf study people who swap houses.' },
    { year: '1998', icon: '🔁', era: 1, sec: 3, title: 'Turned round', text: 'From now on the doctors do the asking.' },
    { year: '2003', icon: '🏫', era: 1, sec: 4, title: 'School places', text: 'Abdulkadiroğlu and Sönmez show why honest parents lose.' },
    { year: '2004', icon: '🔄', era: 2, sec: 5, title: 'Kidney exchange', text: 'Roth, Sönmez and Ünver design a swap for many pairs.' },
    { year: '2007', icon: '🔗', era: 2, sec: 5, title: 'The first long chain', text: 'One donor who wants nothing in return sets off ten transplants.' },
    { year: '2012', icon: '🏅', era: 0, sec: 6, title: 'A Nobel Prize', text: 'For Lloyd Shapley and Alvin Roth.' }
  ];
  FIG['fig-gs10-timeline'] = function (figEl) {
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
  function perm(r, n) { var a = [], i, j, t; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* Figure: stable */
  FIG['fig-gs10-stable'] = function (figEl) { mk(figEl, function (q) {
    var side = 0, st = 0, sd = 0, w = div('', q), ctr = div('fig-controls', q), PN = ['Ada', 'Ben', 'Cleo', 'Dan'], SN = ['North', 'South', 'East', 'West'], P, Q, H, set = buttons(ctr, ['Pupils ask', 'Schools ask'], function (i) { side = i; st = 0; set(i); run(); draw(); }); set(0); acts(ctr, ['Next step', 'To the end', 'New wishes'], function (i) { if (i === 0) st = Math.min(H.length - 1, st + 1); else if (i === 1) st = H.length - 1; else { sd++; st = 0; make(); run(); } draw(); }); var out = readout(q);
    function make() { if (!sd) { P = [[0, 1, 2, 3], [0, 2, 1, 3], [1, 0, 3, 2], [0, 1, 3, 2]]; Q = [[2, 3, 1, 0], [0, 1, 2, 3], [3, 0, 1, 2], [1, 0, 3, 2]]; return; } var r = warm(sd * 13); P = [0, 1, 2, 3].map(function () { return perm(r, 4); }); Q = [0, 1, 2, 3].map(function () { return perm(r, 4); }); }
    function run() { var A = side ? Q : P, B = side ? P : Q, nx = [0, 0, 0, 0], h = [-1, -1, -1, -1], g = 0; H = [{ h: h.slice(), nx: nx.slice(), t: 'Nobody has asked yet.', no: [] }]; for (;;) { var free = [0, 1, 2, 3].filter(function (i) { return h.indexOf(i) < 0; }); if (!free.length || g++ > 20) break; var T = [], no = []; free.forEach(function (i) { var b = A[i][nx[i]++]; T.push([i, b]); }); [0, 1, 2, 3].forEach(function (b) { var c = T.filter(function (t) { return t[1] === b; }).map(function (t) { return t[0]; }); if (!c.length) return; if (h[b] >= 0) c.push(h[b]); c.sort(function (x, y) { return B[b].indexOf(x) - B[b].indexOf(y); }); h[b] = c[0]; c.slice(1).forEach(function (x) { no.push([x, b]); }); }); H.push({ h: h.slice(), ask: T, no: no, nx: nx.slice() }); } }
    function draw() {
      var c = C(), S = newSVG(w, q, 270, 'Pupils, schools and their pairs'), svg = S.svg, fs = S.fs, W0 = Math.min(S.W - 16, 600), x0 = (S.W - W0) / 2, bw = Math.min(150, W0 * 0.36), z = H[st], Y = function (i) { return 34 + 58 * i; }, L = x0 + bw, R = x0 + W0 - bw; txt(svg, x0 + bw / 2, 16, 'pupils', { size: fs(11), fill: c.muted }); txt(svg, R + bw / 2, 16, 'schools', { size: fs(11), fill: c.muted }); function ln(a, b, col, wd, da) { var p = side ? b : a, s = side ? a : b; line(svg, L + 3, Y(p) + 23, R - 3, Y(s) + 23, col, wd, da); } (z.no || []).forEach(function (t) { ln(t[0], t[1], RED, 1.8, '5 4'); }); z.h.forEach(function (a, b) { if (a >= 0) ln(a, b, GREEN, 3.5); });
      [[PN, P, SN, x0, side ? 0 : 1], [SN, Q, PN, R, side ? 1 : 0]].forEach(function (v, k) { v[0].forEach(function (n, i) { box(svg, v[3], Y(i), bw, 46, k ? TEAL : BLUE, 0.12, k ? TEAL : BLUE); txt(svg, v[3] + bw / 2, Y(i) + 19, n, { size: fs(12.5), fill: c.ink, weight: 700 }); var d = bw / 4.4, cur = -1; if (v[4]) cur = z.h.indexOf(i); else cur = z.h[i]; v[1][i].forEach(function (o, j) { var m = o === cur; txt(svg, v[3] + bw / 2 + d * (j - 1.5), Y(i) + 37, v[2][o][0], { size: fs(11), fill: m ? GREEN : c.ink2, weight: m ? 700 : 400 }); }); }); });
      var A = side ? Q : P, nA = side ? SN : PN, nB = side ? PN : SN, end = st === H.length - 1, rk = function (T, who) { return T.map(function (t, i) { return t.indexOf(who(i)) + 1; }); }, sch = function (p) { return side ? z.h[p] : z.h.indexOf(p); }; out.innerHTML = '<strong>Step ' + st + ' of ' + (H.length - 1) + '.</strong> ' + (st ? z.ask.map(function (t) { return nA[t[0]] + ' asks ' + nB[t[1]]; }).join(', ') + '. ' + (z.no.length ? z.no.map(function (t) { return nB[t[1]] + ' turns down ' + nA[t[0]]; }).join(', ') + '.' : 'Nobody is turned down.') : (side ? 'Each school' : 'Each pupil') + ' will ask its favourite.') + '<br>' + (end ? '<strong>Stable.</strong> Pupils got their choices no. ' + rk(P, sch).join(', ') + ', schools no. ' + rk(Q, function (s) { return side ? z.h.indexOf(s) : z.h[s]; }).join(', ') + '.' : 'Green pairs hold only for now.') + NOTE + 'The letters show the order of preference, favourite on the left. Red: turned down in this step.</span>';
    }
    make(); run(); live(draw);
  }); };

  /* Figure: school */
  FIG['fig-gs10-school'] = function (figEl) { mk(figEl, function (q) {
    var pop = 60, cl = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs10-pop', 'Similar wishes', 0, 100, 5, pop, '%', function (v) { pop = v; draw(); }); sld(ctr, 'gs10-cl', 'Tactical families', 0, 100, 5, cl, '%', function (v) { cl = v; draw(); }); var out = readout(q), NP = 120, NS = 6, CAP = 20;
    function one(seed) {
      var r = warm(seed), U = [], i, s, pri = [], T = [], cle = []; for (i = 0; i < NP; i++) { var u = []; for (s = 0; s < NS; s++) u.push(pop / 100 * (NS - s) / NS * 1.2 + (1 - pop / 100) * r() + 0.15 * r()); U.push(u); T.push([0, 1, 2, 3, 4, 5].sort(function (a, b) { return u[b] - u[a]; })); cle.push(i < NP * cl / 100 ? 1 : 0); } for (s = 0; s < NS; s++) pri.push(perm(r, NP));
      function boston(L) { var left = [], got = [], k; for (s = 0; s < NS; s++) left.push(CAP); for (i = 0; i < NP; i++) got.push(-1); var cut = []; for (k = 0; k < NS; k++) for (s = 0; s < NS; s++) { var a = []; for (i = 0; i < NP; i++) if (got[i] < 0 && L[i][k] === s) a.push(i); a.sort(function (x, y) { return pri[s][x] - pri[s][y]; }); if (k === 0) cut[s] = a.length > left[s] ? pri[s][a[left[s] - 1]] : NP; a.slice(0, left[s]).forEach(function (i) { got[i] = s; left[s]--; }); } return [got, cut]; }
      function da(L) { var nx = [], h = [], fr = []; for (s = 0; s < NS; s++) h.push([]); for (i = 0; i < NP; i++) { nx.push(0); fr.push(i); } while (fr.length) { i = fr.pop(); if (nx[i] >= NS) continue; s = L[i][nx[i]++]; h[s].push(i); h[s].sort(function (x, y) { return pri[s][x] - pri[s][y]; }); if (h[s].length > CAP) fr.push(h[s].pop()); } var g = []; h.forEach(function (a, s) { a.forEach(function (i) { g[i] = s; }); }); return g; }
      // tactical families know last year’s limits and put first the best school that would have taken them
      var B0 = boston(T)[1], L = T.map(function (t) { return t.slice(); }), k; for (k = 0; k < 3; k++) { L = T.map(function (t, i) { if (!cle[i]) return t; var b = t.filter(function (s) { return pri[s][i] <= B0[s]; })[0]; if (b === undefined) return t; return [b].concat(t.filter(function (s) { return s !== b; })); }); B0 = boston(L)[1].map(function (v, s) { return Math.min(v, NP); }); } return { T: T, cle: cle, b: boston(L)[0], d: da(T) };
    }
    function draw() {
      var A = [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]], m = [0, 0], md = [0, 0], k = [0, 0], j, bl = 0; for (j = 1; j <= 12; j++) { var R = one(j * 17); R.T.forEach(function (t, i) { var x = t.indexOf(R.b[i]), y = t.indexOf(R.d[i]), c = R.cle[i]; A[0][x]++; A[1][y]++; m[c] += x + 1; md[c] += y + 1; k[c]++; }); } var n = 12 * NP, c = C(), S = newSVG(w, q, 260, 'Which choice the pupils got under two methods'), svg = S.svg, fs = S.fs, mx = Math.max(maxOf(A[0]), maxOf(A[1])) / n, o = wide({ L: 50, R: S.W - 14, T: 16, B: 210, x0: 0, x1: 6, y0: 0, y1: Math.max(0.5, mx * 1.1), xl: 'true choice', yl: 'share of pupils' }, S.W, 700, 50), ax = axes(svg, c, fs, ext(o, { xt: [0, 1, 2, 3, 4, 5].map(function (i) { return [i + 0.5, ['1st', '2nd', '3rd', '4th', '5th', '6th'][i]]; }), yt: niceTicks(0, Math.max(0.5, mx * 1.1), 5).map(function (v) { return [v.length ? v[0] : v, Math.round(100 * (v.length ? v[0] : v)) + '%']; }) })); A.forEach(function (a, z) { a.forEach(function (v, i) { var x = ax.X(i + 0.12 + 0.38 * z), h = o.B - ax.Y(v / n); box(svg, x, o.B - h, ax.X(0.38) - ax.X(0), h, z ? GREEN : AMBER, 0.8); }); }); vleg(svg, [[AMBER, 'first choices first (old Boston)'], [GREEN, 'deferred acceptance']], o.R - (S.W < 500 ? 190 : 200), o.T + 8, fs, c.ink2);
      out.innerHTML = 'Average place on the true list: old method ' + ((m[0] + m[1]) / n).toFixed(2) + ', deferred acceptance ' + ((md[0] + md[1]) / n).toFixed(2) + '.<br>' + (k[1] && k[0] ? 'Old method: honest families get choice <strong>' + (m[0] / k[0]).toFixed(2) + '</strong> on average, tactical ones <strong>' + (m[1] / k[1]).toFixed(2) + '</strong>. With deferred acceptance nobody needs tactics: ' + (md[0] / k[0]).toFixed(2) + ' and ' + (md[1] / k[1]).toFixed(2) + '.' : 'If all are honest, the old method looks good. Now let some families become tactical.') + NOTE + '120 pupils, 6 schools with 20 places each, order of admission drawn by lot at each school, average of 12 years. Tactical families know which schools would have turned them down.</span>';
    }
    live(draw);
  }); };

  /* Figure: kidney */
  FIG['fig-gs10-kidney'] = function (figEl) { mk(figEl, function (q) {
    var n = 24, L3 = [0, 0], sd = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs10-n', 'Pairs in the hospital', 4, 40, 1, n, '', function (v) { n = v; draw(); }); toggles(ctr, ['Circles of three', 'A stranger gives'], L3, function () { draw(); }); acts(ctr, ['Other patients'], function () { sd++; draw(); }); var out = readout(q), BG = ['O', 'A', 'B', 'AB'];
    function bl(r) { var u = r(); return u < 0.45 ? 0 : u < 0.85 ? 1 : u < 0.96 ? 2 : 3; } function fit(d, p) { return d === 0 || p === 3 || d === p; }
    function draw() {
      var r = warm(sd * 41), N = [], g = 0, i, j, k; while (N.length < 40 && g++ < 9999) { var d = bl(r), p = bl(r), s = r() < 0.35 ? 0.75 : 0.12; if (fit(d, p) && r() > s) continue; N.push([d, p, s]); } var X = []; for (i = 0; i <= 40; i++) { X.push([]); for (j = 0; j < 40; j++) X[i].push(r()); } N = N.slice(0, n); function e(i, j) { return i !== j && fit(N[i][0], N[j][1]) && X[i][j] > N[j][2]; } var used = N.map(function () { return 0; }), best = [], ch = [], bestV = -1, t; for (t = 0; t < 160; t++) { var o = perm(r, n), u = N.map(function () { return 0; }), res = [], cn = [], v = 0; if (L3[1]) { var cur = -1; for (;;) { var nx = o.filter(function (j) { return !u[j] && (cur < 0 ? fit(0, N[j][1]) && X[40][j] > N[j][2] : e(cur, j)); }); if (!nx.length || cn.length >= 10) break; cur = nx.sort(function (a, b) { return cnt(b, u) - cnt(a, u); })[t % 3 < 2 ? 0 : Math.floor(r() * nx.length)]; u[cur] = 1; cn.push(cur); v++; } } if (L3[0] && t % 2) o.forEach(function (a) { if (!u[a]) tri(a, o, u, res); }); o.forEach(function (a) { if (u[a]) return; for (var b = 0; b < n; b++) if (!u[o[b]] && o[b] !== a && e(a, o[b]) && e(o[b], a)) { u[a] = u[o[b]] = 1; res.push([a, o[b]]); return; } }); if (L3[0]) o.forEach(function (a) { if (!u[a]) tri(a, o, u, res); }); res.forEach(function (z) { v += z.length; }); if (v > bestV) { bestV = v; best = res; ch = cn; used = u; } }
      function cnt(a, u) { var s = 0, b; for (b = 0; b < n; b++) if (!u[b] && e(a, b)) s++; return s; } function tri(a, o, u, res) { var b, d; for (b = 0; b < n; b++) if (!u[o[b]] && e(a, o[b])) for (d = 0; d < n; d++) if (!u[o[d]] && o[d] !== a && e(o[b], o[d]) && e(o[d], a)) { u[a] = u[o[b]] = u[o[d]] = 1; res.push([a, o[b], o[d]]); return; } }
      var c = C(), H = Math.min(340, (w.clientWidth || q.clientWidth || 600) - 10), S = newSVG(w, q, H, 'Pairs of donor and patient with possible swaps'), svg = S.svg, fs = S.fs, cx = S.W / 2, cy = H / 2, R = H / 2 - 22, rr = n > 28 ? 10 : 13, P = N.map(function (_, i) { var a = 2 * Math.PI * i / n - Math.PI / 2; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; }), E = 0; for (i = 0; i < n; i++) for (j = 0; j < n; j++) if (e(i, j)) { E++; if (i < j || !e(j, i)) line(svg, P[i][0], P[i][1], P[j][0], P[j][1], c.border, 0.8); } function go(a, b, col) { var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; arrow(svg, a[0] + dx * (rr + 1) / L, a[1] + dy * (rr + 1) / L, b[0] - dx * (rr + 5) / L, b[1] - dy * (rr + 5) / L, col, 2.4, 10); } best.forEach(function (z) { if (z.length === 2) { line(svg, P[z[0]][0], P[z[0]][1], P[z[1]][0], P[z[1]][1], GREEN, 3.5); } else z.forEach(function (a, i) { go(P[a], P[z[(i + 1) % 3]], AMBER); }); }); if (L3[1]) { ch.forEach(function (a, i) { go(i ? P[ch[i - 1]] : [cx, cy], P[a], RED); }); dot(svg, cx, cy, 14, RED, c.surface); txt(svg, cx, cy + 4, '♥', { size: 13, fill: '#fff' }); } P.forEach(function (p, i) { dot(svg, p[0], p[1], rr, used[i] ? TEAL : c.muted, c.surface); txt(svg, p[0], p[1] + 3.5, BG[N[i][1]], { size: rr > 10 ? 10 : 8.5, fill: '#fff', weight: 700 }); });
      out.innerHTML = '<strong>' + bestV + ' of ' + n + ' patients</strong> receive a kidney (' + pct(bestV / n, 0) + ').<br>' + plural(best.filter(function (z) { return z.length === 2; }).length, 'swap') + ' of two' + (L3[0] ? ', ' + plural(best.filter(function (z) { return z.length === 3; }).length, 'circle') + ' of three' : '') + (L3[1] ? ', a chain with ' + plural(ch.length, 'transplant') : '') + '. In the hospital there are ' + E + ' possible donations in all.' + NOTE + 'Invented patients. Each dot is a patient with a donor who does not fit. The letter is the patient’s blood group. Blood groups as in Europe, roughly, and some patients reject most kidneys. The program tries many combinations and shows the best it finds.</span>';
    }
    live(draw);
  }); };

  /* Figure: ttc */
  FIG['fig-gs10-ttc'] = function (figEl) { mk(figEl, function (q) {
    var NM = ['Ada', 'Ben', 'Cleo', 'Dan', 'Eva'], st = 0, sd = 0, W, H, w = div('', q), ctr = div('fig-controls', q); acts(ctr, ['Next step', 'New wishes'], function (i) { if (i) { sd++; st = 0; make(); } else st = (st + 1) % H.length; draw(); }); var out = readout(q);
    function make() { if (!sd) W = [[1, 2, 0, 3, 4], [2, 0, 1, 4, 3], [1, 3, 2, 0, 4], [2, 1, 4, 0, 3], [1, 0, 3, 4, 2]]; else { var r = warm(sd * 19); W = NM.map(function () { return perm(r, 5); }); } var left = [0, 1, 2, 3, 4], got = [-1, -1, -1, -1, -1]; H = []; while (left.length) { var pt = {}; left.forEach(function (i) { pt[i] = W[i].filter(function (x) { return left.indexOf(x) >= 0; })[0]; }); H.push({ pt: pt, got: got.slice(), left: left.slice(), cyc: null }); var cy = []; left.forEach(function (i) { var p = i, k; for (k = 0; k < 6; k++) { p = pt[p]; if (p === i) { cy.push(i); break; } } }); H.push({ pt: pt, got: got.slice(), left: left.slice(), cyc: cy }); cy.forEach(function (i) { got[i] = pt[i]; }); left = left.filter(function (i) { return cy.indexOf(i) < 0; }); } H.push({ pt: {}, got: got.slice(), left: [], cyc: [] }); }
    function draw() {
      var z = H[st], c = C(), S = newSVG(w, q, 300, 'Five owners pointing at houses'), svg = S.svg, fs = S.fs, cx = S.W / 2, cy = 156, R = 112, P = NM.map(function (_, i) { var a = 2 * Math.PI * i / 5 - Math.PI / 2; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; }), COL = [RED, BLUE, GREEN, AMBER, PURPLE], end = st === H.length - 1; Object.keys(z.pt).forEach(function (k) { var a = P[k], b = P[z.pt[k]], on = z.cyc && z.cyc.indexOf(+k) >= 0; if (+k === z.pt[k]) { el('circle', { cx: a[0], cy: a[1], r: 32, fill: 'none', stroke: on ? GREEN : c.muted, 'stroke-width': on ? 4 : 2, 'stroke-dasharray': '6 4' }, svg); return; } var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L * 5, ny = dx / L * 5; arrow(svg, a[0] + dx * 28 / L + nx, a[1] + dy * 28 / L + ny, b[0] - dx * 32 / L + nx, b[1] - dy * 32 / L + ny, on ? GREEN : c.muted, on ? 4 : 2, on ? 15 : 9); }); NM.forEach(function (n, i) { var g = z.got[i], x = P[i][0], y = P[i][1], h = g < 0 ? i : g, op = z.left.indexOf(i) >= 0 || end ? 1 : 0.35; shape(svg, [[x - 20, y - 6], [x, y - 24], [x + 20, y - 6], [x + 20, y + 20], [x - 20, y + 20]], { fill: COL[h], 'fill-opacity': op, stroke: c.surface, 'stroke-width': 2 }); txt(svg, x, y + 12, n, { size: fs(11), fill: '#fff', weight: 700 }); });
      var t = z.cyc && z.cyc.length ? z.cyc.map(function (i) { return NM[i]; }).join(', ') : ''; out.innerHTML = (end ? '<strong>Done.</strong> ' + NM.map(function (n, i) { return n + (z.got[i] === i ? ' stays' : ' gets ' + NM[z.got[i]] + '’s house') + ' (choice ' + (W[i].indexOf(z.got[i]) + 1) + ')'; }).join(', ') + '.' : z.cyc ? '<strong>A circle:</strong> ' + t + (z.cyc.length > 1 ? '. They swap and leave.' : '. Nothing better is left, so nobody swaps here.') : '<strong>Everyone points</strong> at the best house still there. Can you find the circle?') + '<br>Step ' + (st + 1) + ' of ' + H.length + '. ' + (end ? 'Nobody has a worse house than before.' : '') + NOTE + 'Colour: the house. Each house carries the name of the person who is living in it now. If several circles exist, all of them swap at once.</span>';
    }
    make(); live(draw);
  }); };

  FIG['fig-quiz-gs10'] = function (figEl) { quiz(figEl, [
    ['When is a matching stable?', 'If no two who are apart would both rather have each other', 'If all get their first choice', 'If nobody complains', 'If it never changes', 'Otherwise the two would get together behind the others’ backs.'],
    ['What does “deferred acceptance” mean?', 'Requests are only kept for now', 'Answers come a year later', 'Everyone must accept', 'The first come are served', 'Something better may still come.'],
    ['Which side does best in it?', 'The one that asks', 'The one that is asked', 'Both the same', 'The larger one', 'It gets the best stable solution for itself.'],
    ['What was wrong with the old method in Boston?', 'Honest families could be punished', 'It was too slow', 'It cost money', 'It needed a computer', 'A second choice was often full by then.'],
    ['What should you name first under deferred acceptance?', 'Your real favourite', 'The safest school', 'The nearest', 'The least popular', 'Honesty cannot hurt the side that asks.'],
    ['Why are kidneys swapped?', 'A donor often does not fit their own patient', 'To save money', 'Because it is quicker', 'Because one kidney is too few', 'Another pair may have the opposite problem.'],
    ['Why must a circle be operated on at the same time?', 'So that nobody can back out after receiving', 'Because there are few surgeons', 'So that the kidneys stay warm', 'By tradition', 'Nobody can be forced to donate.'],
    ['What starts a chain?', 'A donor who wants nothing in return', 'A doctor', 'A computer', 'A payment', 'If it breaks off, nobody has lost anything.'],
    ['Why is there always a circle when everyone points?', 'Following the fingers one must come back sooner or later', 'Because people are kind', 'It is luck', 'Only with an even number', 'There are only finitely many people.'],
    ['What is the lesson of the series?', 'If many behave badly, look at the rules first', 'People are bad', 'Everything can be calculated', 'Always defect', 'Rules can be changed.']
  ]); };
})();
