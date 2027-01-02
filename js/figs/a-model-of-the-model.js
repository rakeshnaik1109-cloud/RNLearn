/* ==========================================================================
   RNLearn — Smart Design: When Computers Invent Optics | A Model of the Model, Part 7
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
  function rgb(r, g, b) { var f = function (v) { return Math.round(255 * Math.pow(Math.max(0, Math.min(1, v)), 1 / 2.2)); }; return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; }
  function powS(lo, hi) { return function (v) { return Math.pow(10, lo + (hi - lo) * v / 100); }; }
  function grey(v) { v = Math.round(255 * Math.max(0, Math.min(1, v))); return 'rgb(' + v + ',' + v + ',' + v + ')'; }
  // thin-film merits: average reflected share over a band
  function band(L, a, b, n, ns) { var s = 0, i; for (i = 0; i < n; i++) s += stackR(L, a + (b - a) * i / (n - 1), ns); return s / n; }
  // reflected light as a colour (rough) and strength
  function tint(L, ns, g) { var r = 0, gg = 0, b = 0, i; for (i = 0; i < 5; i++) { r += stackR(L, 600 + 15 * i, ns) / 5; gg += stackR(L, 520 + 12 * i, ns) / 5; b += stackR(L, 440 + 10 * i, ns) / 5; } return rgb(r * g, gg * g, b * g); }
  /* Waves in two dimensions: 58 x 46 cells, 12 cells per wavelength in air, absorbing frame of 7 cells.
     The matrix is complex, symmetric and banded; it is factorised once and then solved for any source. */
  var WX = 58, WY = 46, WP = 7, DX = 16, DN = 10, DY = 8, DM = 30, GLASS = 4;
  function waves(eps, cells) {
    var n = WX * WY, b = WY, w = b + 1, R = new Float64Array(n * w), I = new Float64Array(n * w), k = 2 * Math.PI / (cells || 12), i, j, m, p, q;
    function st(x, N) { var d = Math.max(0, WP - 0.5 - x, x - (N - 1 - WP + 0.5)) / WP; return 3.2 * d * d / k * 0.5; }
    function rat(a, c) { var d = 1 + c * c; return [(1 + a * c) / d, (a - c) / d]; } // (1 + i a) / (1 + i c)
    var c, sx, sy, e, r;
    for (i = 0; i < WX; i++) for (j = 0; j < WY; j++) {
      p = i * WY + j; sx = st(i, WX); sy = st(j, WY); e = k * k * eps[p]; R[p * w] += e * (1 - sx * sy); I[p * w] += e * (sx + sy);
      c = rat(sy, st(i - 0.5, WX)); R[p * w] -= c[0]; I[p * w] -= c[1];
      c = rat(sy, st(i + 0.5, WX)); R[p * w] -= c[0]; I[p * w] -= c[1]; if (i < WX - 1) { R[p * w + b] = c[0]; I[p * w + b] = c[1]; }
      c = rat(sx, st(j - 0.5, WY)); R[p * w] -= c[0]; I[p * w] -= c[1];
      c = rat(sx, st(j + 0.5, WY)); R[p * w] -= c[0]; I[p * w] -= c[1]; if (j < WY - 1) { R[p * w + 1] = c[0]; I[p * w + 1] = c[1]; }
    }
    var lr = new Float64Array(w), li = new Float64Array(w);
    for (p = 0; p < n; p++) {
      var o = p * w, dr = R[o], di = I[o], dd = dr * dr + di * di, mx = Math.min(b, n - 1 - p);
      for (i = 1; i <= mx; i++) { lr[i] = (R[o + i] * dr + I[o + i] * di) / dd; li[i] = (I[o + i] * dr - R[o + i] * di) / dd; }
      for (i = 1; i <= mx; i++) { var ar = lr[i], ai = li[i]; if (ar === 0 && ai === 0) continue; q = (p + i) * w - i; for (m = i; m <= mx; m++) { var xr = R[o + m], xi = I[o + m]; R[q + m] -= ar * xr - ai * xi; I[q + m] -= ar * xi + ai * xr; } }
      for (i = 1; i <= mx; i++) { R[o + i] = lr[i]; I[o + i] = li[i]; }
    }
    return function (br, bi) {
      var x = Float64Array.from(br), y = bi ? Float64Array.from(bi) : new Float64Array(n), p, i, o, mx, a, c;
      for (p = 0; p < n; p++) { o = p * w; mx = Math.min(b, n - 1 - p); a = x[p]; c = y[p]; if (a || c) for (i = 1; i <= mx; i++) { x[p + i] -= R[o + i] * a - I[o + i] * c; y[p + i] -= R[o + i] * c + I[o + i] * a; } }
      for (p = n - 1; p >= 0; p--) { o = p * w; mx = Math.min(b, n - 1 - p); var d = R[o] * R[o] + I[o] * I[o], s = (x[p] * R[o] + y[p] * I[o]) / d, t = (y[p] * R[o] - x[p] * I[o]) / d; for (i = 1; i <= mx; i++) { s -= R[o + i] * x[p + i] - I[o + i] * y[p + i]; t -= R[o + i] * y[p + i] + I[o + i] * x[p + i]; } x[p] = s; y[p] = t; }
      return { r: x, i: y };
    };
  }
  function at(i, j) { return i * WY + j; }
  function beam() { var b = new Float64Array(WX * WY), j; for (j = WP; j < WY - WP; j++) b[at(9, j)] = Math.exp(-Math.pow((j - 22.5) / 14, 4)); return b; }
  function spike(i, j) { var b = new Float64Array(WX * WY); b[at(i, j)] = 1; return b; }
  // pattern d (DN x DM shares of glass, index a * DM + b) as permittivity
  function room(d) { var e = new Float64Array(WX * WY).fill(1); if (d) for (var a = 0; a < DN; a++) for (var b = 0; b < DM; b++) e[at(DX + a, DY + b)] = 1 + (GLASS - 1) * d[a * DM + b]; return e; }
  var EMPTY = {};
  function empty(c) { c = c || 12; if (!EMPTY[c]) { var f = waves(room(), c)(beam()); EMPTY[c] = f.r[at(46, 22)] * f.r[at(46, 22)] + f.i[at(46, 22)] * f.i[at(46, 22)]; } return EMPTY[c]; }
  // brightness at the target and (if wanted) what more glass at each design cell would change
  function bright(d, tx, ty, grad, c) {
    c = c || 12; var S = waves(room(d), c), f = S(beam()), t = at(tx, ty), er = f.r[t], ei = f.i[t], o = { v: (er * er + ei * ei) / empty(c), f: f }; if (!grad) return o;
    var a = S(spike(tx, ty)), k2 = Math.pow(2 * Math.PI / c, 2), g = new Float64Array(DN * DM); o.a = a;
    for (var i = 0; i < DN; i++) for (var j = 0; j < DM; j++) { var p = at(DX + i, DY + j), pr = a.r[p] * f.r[p] - a.i[p] * f.i[p], pi = a.r[p] * f.i[p] + a.i[p] * f.r[p]; g[i * DM + j] = -2 * k2 * (GLASS - 1) * (er * pr + ei * pi) / empty(c); }
    o.g = g; return o;
  }
  // blur with a cone of radius r (cells), and sharpen around the level h with strength b
  function blur(d, r) { if (r < 1) return Float64Array.from(d); var o = new Float64Array(DN * DM), m = Math.ceil(r); for (var i = 0; i < DN; i++) for (var j = 0; j < DM; j++) { var s = 0, w = 0; for (var a = -m; a <= m; a++) for (var b = -m; b <= m; b++) { var q = r - Math.hypot(a, b); if (q <= 0) continue; w += q; var x = i + a, y = j + b; if (x >= 0 && x < DN && y >= 0 && y < DM) s += q * d[x * DM + y]; } o[i * DM + j] = s / w; } return o; }
  function sharp(d, b, h) { if (h === undefined) h = 0.5; var t = Math.tanh(b * h), n = t + Math.tanh(b * (1 - h)); return d.map(function (x) { return (t + Math.tanh(b * (x - h))) / n; }); }
  function slope(d, b, h) { if (h === undefined) h = 0.5; var n = Math.tanh(b * h) + Math.tanh(b * (1 - h)); return d.map(function (x) { var q = Math.tanh(b * (x - h)); return b * (1 - q * q) / n; }); }
  // one step uphill for a list of wishes [target x, target y, cells per wavelength]; levels: list of edges to be tried (robust design)
  function uphill(d, goals, r, b, step, levels) {
    var g = new Float64Array(DN * DM), F = blur(d, r), L = levels || [0.5], all = [], i;
    L.forEach(function (h) { var P = b ? sharp(F, b, h) : F, D = b ? slope(F, b, h) : null; goals.forEach(function (w) { var o = bright(P, w[0], w[1], true, w[2]); all.push({ v: o.v, g: D ? o.g.map(function (x, i) { return x * D[i]; }) : o.g, f: o.f }); }); });
    var mn = Math.min.apply(null, all.map(function (a) { return a.v; })); all.forEach(function (a) { var w = all.length > 1 ? Math.exp(-4 * (a.v / mn - 1)) : 1; for (i = 0; i < g.length; i++) g[i] += w * a.g[i]; });
    g = blur(g, r); var q = Math.sqrt(sum(Array.from(g, function (x) { return x * x; })) / g.length) || 1; for (i = 0; i < g.length; i++) d[i] = Math.max(0, Math.min(1, d[i] + Math.max(-2 * step, Math.min(2 * step, step * g[i] / q)))); return { v: mn, all: all };
  }
  // patterns as text: 300 cells in 75 hexadecimal digits
  function packed(h) { var d = new Float64Array(DN * DM); for (var i = 0; i < h.length; i++) { var v = parseInt(h[i], 16); for (var k = 0; k < 4; k++) d[i * 4 + k] = (v >> (3 - k)) & 1; } return d; }
  // picture of the wave room with the pattern drawn over it; what: brightness or wave
  function scene(h, x0, y0, c, f, d, o) { o = o || {}; var mx = o.mx || 1, i, j; pic(h.svg, x0, y0, WX - 2 * WP, WY - 2 * WP, c, function (i, j) { var p = at(i + WP, j + WP); if (o.wave) { return redblue(Math.max(-1, Math.min(1, f.r[p] / mx))); } return glow(Math.pow((f.r[p] * f.r[p] + f.i[p] * f.i[p]) / mx, 0.6)); }); if (d) for (i = 0; i < DN; i++) for (j = 0; j < DM; j++) if (d[i * DM + j] > 0.04) box(h.svg, x0 + (DX - WP + i) * c, y0 + (DY - WP + j) * c, c + 0.2, c + 0.2, o.ink || '#ffffff', 0.5 * d[i * DM + j]); }
  // average reflection of a stack on glass over the visible (420-680 nm), m colours
  function vis(L, m) { return band(L, 420, 680, m || 27, 1.52); }
  function worst(L) { var w = 0, l; for (l = 420; l <= 680; l += 5) w = Math.max(w, stackR(L, l, 1.52)); return w; }
  function pc(v, d) { return num(100 * v, d === undefined ? 1 : d) + '%'; }
  /* Series map */
  var SER_PART = 7;
  var SER_SLUGS = ['asking-backwards', 'layers-that-obey', 'lost-in-the-mountains', 'breeding-better-mirrors', 'two-calculations-instead-of-a-million', 'shapes-nobody-would-draw', 'a-model-of-the-model', 'spend-each-experiment-wisely', 'machines-that-dream-up-designs', 'will-it-survive-the-workshop'];
  var SER_PARTS = [
    ['Asking Backwards', 'From a wish to a thing: what inverse design is.'],
    ['Layers That Obey', 'Coats, mirrors and filters made of thin films.'],
    ['Lost in the Mountains', 'Slopes, steps and the trouble with valleys.'],
    ['Breeding Better Mirrors', 'Evolution, cooling metal and swarms as designers.'],
    ['Two Calculations Instead of a Million', 'The adjoint method, built and checked.'],
    ['Shapes Nobody Would Draw', 'Topology optimisation and its odd islands.'],
    ['A Model of the Model', 'Neural networks as quick stand-ins for physics.'],
    ['Spend Each Experiment Wisely', 'Bayesian optimisation when every try costs money.'],
    ['Machines That Dream Up Designs', 'Tandem networks, generators and diffusion.'],
    ['Will It Survive the Workshop?', 'Errors, compromises, limits and honest tests.']
  ];
  var SER_SHORT = ['Question', 'Layers', 'Slopes', 'Evolution', 'Adjoint', 'Shapes', 'Stand-ins', 'Experiments', 'Generators', 'Reality'];
  var SER_GROUPS = [[0, '#d97706', 'Amber: the question and the search (Parts 1–4).'], [4, '#7c3aed', 'Purple: letting physics show the way (5–6).'], [6, '#0d9488', 'Teal: machines that learn, and the test of reality (7–10).']];
  FIG['fig-sd-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Simple stand-ins', color: '#d97706' }, { name: 'Networks learn physics', color: '#2563eb' }, { name: 'Doubts', color: '#dc2626' }];
  var EVENTS = [
    { year: '1951', icon: '⛏️', era: 0, sec: 1, title: 'Guessing gold', text: 'Danie Krige estimates the gold between drill holes in South Africa. The method is later named kriging.' },
    { year: '1986', icon: '🧠', era: 0, sec: 3, title: 'Networks that learn', text: 'Backpropagation makes it practical to train networks with several layers.' },
    { year: '2006', icon: '🏆', era: 2, sec: 5, title: 'The curse of the chosen', text: 'James Smith and Robert Winkler explain why the option that looks best usually disappoints.' },
    { year: '2018', icon: '🔮', era: 1, sec: 3, title: 'A network for coloured balls', text: 'John Peurifoy and colleagues at MIT train a network that knows how tiny balls of many shells scatter light.' },
    { year: '2021', icon: '📚', era: 1, sec: 6, title: 'Taking stock', text: 'Two large reviews sum up what neural networks can do for optics, and what not.' },
    { year: '2023', icon: '🕳️', era: 2, sec: 4, title: 'Leaks', text: 'Sayash Kapoor and Arvind Narayanan find at least 294 papers in 17 fields in which test data had leaked into the training.' }
  ];
  FIG['fig-sd7-timeline'] = function (figEl) {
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
  var NET = [[[1423,306,716,2048,1105,-1216,627,-404,-157,381,-565,1383,145,-81,30,427,814,-139,137,-865,-2153,152,779,-848,1709,-1429,349,32],[1166,375,295,309,-500,-835,-100,-707,923,782,-778,89,-887,-838,-1081,1020,-143,-310,-704,81,-349,-293,-87,-131,271,-1299,222,-159],[22,508,-248,48,-297,-1343,-568,-1858,62,-59,-1924,22,-1131,-522,-77,335,720,-463,103,-423,-50,-957,-199,-544,-438,-52,359,-1467]],[[384,-7,329,-221,20,186,241,292,-43,319,104,-37,-259,265,-101,251,340,-173,-54,534,-273,637,-33,-15,279,147,655,31],[-16,397,-173,407,353,-268,154,367,27,-411,178,224,-71,-244,-154,455,201,62,-165,-275,-14,-60,464,565,258,-72,-88,-48],[-274,21,-92,254,507,458,-389,105,84,-31,45,361,205,20,-48,-171,3,-312,-228,-221,215,360,304,216,-321,103,-220,-434],[203,-204,207,-97,85,157,-229,202,-290,-2,88,-138,133,279,-100,-482,27,201,-381,147,-275,450,63,140,-317,-147,203,-27],[389,380,207,135,-187,86,138,163,82,-104,-111,-119,122,167,-14,158,593,-287,-191,-14,22,309,407,193,-45,-58,-174,-149],[-266,269,-115,181,343,394,-490,-96,200,-156,-213,67,480,-233,284,127,-189,80,-54,-394,-252,-229,18,-282,-42,-162,-81,-91],[59,153,-118,-11,-132,-351,-394,-143,-140,-69,72,146,-340,159,98,34,7,-309,174,-587,381,-43,230,110,-79,10,-493,466],[224,397,-246,416,171,179,-266,483,268,739,-563,-132,940,-343,101,205,841,30,298,121,-439,540,83,-33,397,117,-217,-1],[184,-58,-36,278,-287,-220,-20,-22,-68,-40,-217,-54,0,96,97,-82,-124,-5,-20,48,-145,254,144,-62,467,-249,-594,116],[-138,-75,-86,365,304,-118,50,-33,-30,-107,-172,-272,227,-302,-184,-206,473,34,-16,-554,-265,322,14,95,202,4,292,172],[35,261,-154,249,-198,-234,306,485,181,-296,-90,324,302,-162,-357,244,-226,497,-681,-355,-75,491,-334,-460,650,-343,-223,-80],[87,-141,-80,-179,146,183,158,138,-223,-232,164,-10,-203,282,8,90,77,-399,-312,26,-151,-61,576,220,207,26,42,462],[188,119,-284,177,31,-68,125,-447,-103,-147,-8,-286,148,108,-419,-2,155,-112,41,-96,19,-295,32,21,71,41,-169,27],[-313,111,-52,35,57,132,105,269,-142,-361,-75,111,-60,-245,-75,42,-205,250,-239,141,-547,271,-359,-14,-234,-120,495,188],[306,-257,233,-92,50,198,-124,145,71,47,339,228,-119,88,-326,-142,400,-253,235,237,-167,40,123,169,2,-31,206,-243],[156,64,-307,-190,-168,193,7,478,-172,-779,-307,-87,5,584,52,233,301,-175,-374,-311,273,65,173,385,-334,91,-622,130],[452,-123,29,-76,103,-26,-194,369,-27,-287,107,163,-116,-111,-42,-209,196,-250,23,-48,135,-84,298,93,-256,-70,-435,-143],[187,-143,169,-806,-462,146,227,-174,-135,379,50,-291,-292,144,51,-145,-114,-2,421,321,-390,-153,-735,-247,-368,29,214,143],[-217,-117,-5,-109,-46,-426,238,129,12,-57,-392,-141,115,296,207,-76,39,193,-153,-113,-57,200,-227,-295,642,300,48,390],[255,-217,397,-425,-58,-12,134,270,-221,-119,236,267,-382,-160,-61,-84,-47,244,-40,205,-244,285,-119,38,-143,316,285,-198],[-122,-109,258,139,-49,205,286,-346,-398,359,477,215,-467,-391,-115,-196,-134,65,-3,145,167,-57,417,193,-503,-167,-271,-368],[-360,-30,113,251,-330,177,146,-107,-127,251,95,128,-336,-429,287,-429,-23,448,54,210,-67,-661,-312,97,-387,-43,244,175],[-209,125,-312,144,68,292,226,-267,129,129,-225,300,30,-107,325,90,45,-267,382,-201,-95,174,338,210,-255,-205,-285,286],[-69,-20,-10,-312,-106,-403,578,-971,16,-290,-219,-247,-623,-113,304,-135,-22,105,-84,355,-497,-466,-425,-576,104,374,234,141],[285,-166,-96,-454,-87,416,0,219,-9,-270,-46,205,466,-36,-105,-42,136,16,-154,-132,36,-4,-161,40,435,-69,-76,-417],[-250,-153,88,216,-116,50,-26,-192,-340,391,-76,176,-317,-315,-234,-124,-613,299,-167,23,189,353,301,321,-379,-229,-95,-49],[183,252,9,990,60,323,-160,37,68,-395,-231,-66,68,232,37,584,391,-183,-166,197,141,-93,254,547,-92,-227,2,-156],[9,-215,-42,129,-137,111,114,5,-16,156,-194,-46,-511,-224,-276,24,-180,10,206,154,372,-457,365,288,-539,-85,-167,-178]],[[-14,326,616,142,123,-101,-228,-386,-291,-165,45,-85,92,60,-95,-47],[-175,5,15,-113,-207,-58,63,168,88,-25,-114,250,51,77,250,68],[140,215,105,221,121,89,50,30,-10,-36,-100,-97,-41,-65,-102,-148],[-242,185,183,280,286,291,298,309,370,467,534,397,502,476,355,393],[-375,-298,39,43,-114,-260,-274,-162,-35,27,20,125,44,43,152,160],[340,232,133,215,237,228,200,152,94,51,27,-28,22,49,47,94],[143,-58,-174,-56,21,25,32,77,159,210,171,-43,-143,-256,-330,-239],[-161,124,210,466,299,201,103,88,-4,-67,-140,27,4,43,132,76],[-270,-46,-9,71,96,29,27,16,95,146,161,-85,149,158,55,200],[566,242,-161,-328,-227,-65,59,60,6,-58,-71,-87,12,44,27,43],[-42,-70,-201,-246,-206,-108,31,94,102,66,48,-7,112,142,100,108],[139,224,98,-64,-123,-120,-74,28,186,357,453,369,236,118,20,9],[-590,-683,-583,-154,130,291,259,155,28,-31,-56,-62,-53,-33,-28,-17],[-1,-581,-598,-280,182,399,389,193,-11,-156,-179,-195,-93,-38,-35,-3],[-446,-108,206,95,35,-91,-99,-46,91,165,180,14,-27,-84,-135,-74],[-28,-317,-197,17,98,56,6,7,46,111,172,235,175,113,55,-46],[601,630,381,0,-243,-291,-164,-16,80,82,47,21,50,59,65,72],[-411,-292,126,14,100,30,60,0,-22,-127,-151,-227,-41,41,65,148],[144,-105,-154,-203,24,224,398,452,453,372,282,131,45,-62,-162,-211],[138,196,352,287,215,130,73,25,-56,-131,-130,7,1,103,230,242],[236,316,113,20,112,275,301,199,9,-132,-168,-18,13,96,184,168],[-300,-157,10,43,209,353,398,292,102,-115,-262,-304,-287,-237,-185,-175],[56,-56,-56,4,-6,-172,-306,-282,-67,205,393,308,186,-21,-239,-310],[-61,10,-51,-285,-297,-104,218,421,429,233,-20,-253,-294,-250,-156,-23],[729,129,-310,-528,-368,-147,9,44,15,-35,-49,-61,-71,-44,-12,21],[-283,235,-30,133,-42,-36,-136,-206,-314,-255,-178,-37,13,41,15,-39],[-370,71,301,299,377,329,182,44,3,9,23,-50,-130,-166,-185,-158],[-401,-25,18,-37,-220,-329,-296,-203,-94,-26,-15,-86,-19,-73,-170,-191]],[-261,181,132,-861,-460,-849,-250,-181,-687,-162,992,-103,628,260,294,-970,-212,-151,-448,-653,-733,680,-661,814,-162,-839,402,-560],[-40,-33,15,-128,-105,-126,109,-62,-190,-165,52,-116,-101,180,-50,-10,249,42,-125,50,8,-264,-80,91,-128,49,50,60],[391,169,214,205,264,300,357,359,335,262,184,101,72,4,-57,-96]];
  function net(x) { var z = x.map(function (d) { return (d - 100) / 50; }), a, b, lay = function (z, W, B, f) { return B.map(function (c, j) { var s = c / 1000; for (var i = 0; i < z.length; i++) s += z[i] * W[i][j] / 1000; return f ? Math.tanh(s) : s; }); }; a = lay(z, NET[0], NET[3], 1); b = lay(a, NET[1], NET[4], 1); return lay(b, NET[2], NET[5], 0); }
  function real(x) { var L = [[2.3, x[0]], [1.46, x[1]], [2.3, x[2]]], o = [], i; for (i = 0; i < 16; i++) o.push(stackR(L, 420 + 20 * i, 1.52)); return o; }

  /* Figure: net */
  FIG['fig-sd7-net'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'sd7-net', { a: 70, b: 110, c: 90 }, [['s', 'a', 'First film', 50, 250, 5, 'nm'], ['s', 'b', 'Second film', 50, 250, 5, 'nm'], ['s', 'c', 'Third film', 50, 250, 5, 'nm']], function (s, out) {
      var x = [s.a, s.b, s.c], N = net(x), R = real(x), h = chart(s, 290, 'Network and truth', { x0: 420, x1: 720, y0: -20, y1: 120, yt: [[0, '0'], [50, '50'], [100, '100']], xl: 'colour, nm', yl: 'reflected, %' }), o = x.filter(function (v) { return v > 150; }).length, e = sum(N.map(function (v, i) { return Math.abs(v - R[i]); })) / 16; hline(h.svg, h.ax, h.o, 0, h.c.muted); hline(h.svg, h.ax, h.o, 100, h.c.muted); crv(h, function (l) { return 100 * stackR([[2.3, s.a], [1.46, s.b], [2.3, s.c]], l, 1.52); }, h.c.muted, 2.4, '6 4'); pts(h, N.map(function (v, i) { return [420 + 20 * i, 100 * v]; }), o ? RED : BLUE, 2.2); N.forEach(function (v, i) { mark(h, 420 + 20 * i, 100 * v, o ? RED : BLUE, 4); }); vleg(h.svg, [[o ? RED : BLUE, 'network'], [h.c.muted, 'exact physics']], h.o.R - 118, h.o.T + 6, h.fs, h.c.ink2);
      say(out, 'Average error of the network: <strong>' + num(100 * e, 1) + '</strong> percentage points.<br>' + (o ? '<strong>Outside its world.</strong> It never saw films thicker than 150 nm, and it does not say so.' : 'Inside its world. It learned from 1,000 stacks between 50 and 150 nm.'), 'A real network with two hidden layers of 28 units (1,388 numbers), trained for this page. On 2,000 new stacks from its own world it errs by 0.6 points on average.');
    });
  }); };

  /* Figure: data */
  FIG['fig-sd7-data'] = function (figEl) { mk(figEl, function (q) {
    var T = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000], N = ['10', '30', '100', '300', '3,000'], D = [
      [[36.5, 32.5, 23.4, 13.5, 9.04, 6.58, 4.87, 2.85, 1.29, 0.27, 0.16, 0.025, 0.14, 0.01], [35, 31.7, 24.3, 16.7, 13.2, 11.2, 10.9, 10.1, 9.55, 9.29, 9.36, 9.43, 9.54, 9.56]],
      [[33.7, 29.5, 19.9, 14.4, 11.8, 9.24, 7.12, 4.54, 2.88, 1.86, 0.64, 0.39, 0.17, 0.038], [33.5, 29.6, 21.1, 15.6, 13.3, 11.2, 9.32, 7.86, 7.12, 6.65, 6.2, 6.1, 5.98, 5.88]],
      [[40.1, 35.6, 24.5, 15.3, 13.6, 9.8, 7.21, 5.26, 3.34, 2.26, 1.31, 0.66, 0.46, 0.3], [39.6, 35.3, 24.6, 15.4, 14, 10.4, 8.26, 6.48, 4.4, 3.07, 2.03, 1.38, 1.14, 1]],
      [[39.6, 35.2, 24.5, 14.9, 13.6, 9.18, 7.15, 5.06, 2.97, 1.96, 1.39, 0.87, 0.52, 0.39], [39.5, 35.1, 24.4, 14.8, 13.5, 9.31, 7.3, 5.32, 3.26, 2.2, 1.61, 1.04, 0.67, 0.53]],
      [[32.3, 28.3, 20, 15.4, 12.9, 9.46, 7.29, 5.45, 3.01, 2.01, 1.48, 0.9, 0.61, 0.46], [32.5, 28.5, 20, 15.4, 12.9, 9.38, 7.2, 5.4, 3.03, 2.06, 1.51, 0.93, 0.63, 0.48]]];
    fig(q, 'sd7-data', { i: 1 }, [['s', 'i', 'Examples to learn from', 0, 4, 1, function (v) { return N[v]; }]], function (s, out) {
      var h = chart(s, 290, 'Learning curves', { x0: 0, x1: 4.3, y0: -1.3, y1: 1.7, xt: [[0, '1'], [1, '10'], [2, '100'], [3, '1,000'], [4, '10,000']], yt: [[-1, '0.1'], [0, '1'], [1, '10']], xl: 'rounds of training', yl: 'error, points' }), d = D[s.i], f = function (a) { return a.map(function (v, i) { return [Math.log10(T[i]), Math.log10(Math.max(0.05, v))]; }); }; pts(h, f(d[0]), h.c.muted, 2.6, '6 4'); pts(h, f(d[1]), BLUE, 3); vleg(h.svg, [[h.c.muted, 'examples it knows'], [BLUE, 'new examples']], h.o.R - 138, h.o.T + 8, h.fs, h.c.ink2); var a = d[0][13], b = d[1][13];
      say(out, 'At the end: error on known examples <strong>' + (a < 0.05 ? 'below 0.05' : num(a, 2)) + '</strong>, on new ones <strong>' + num(b, 2) + '</strong> points.<br>' + (b > 20 * a ? 'It has learned the examples by heart and not the physics.' : b > 2 * a ? 'It understands a good deal, but it is more at home with what it knows.' : 'It does equally well on both. Here it has really grasped the rule.'), 'The same network as above, trained five times with different amounts of data. Only the blue curve counts.');
    });
  }); };

  /* Figure: fool */
  FIG['fig-sd7-fool'] = function (figEl) { mk(figEl, function (q) {
    function m(o) { var a = 0, b = 0, i; for (i = 0; i < 16; i++) { if (i >= 5 && i <= 8) a += o[i]; else b += o[i]; } return 100 * (a / 4 - b / 12); } var memo = {}, CN = [30, 300, 3000];
    fig(q, 'sd7-fool', { w: 150, n: 2 }, [['s', 'w', 'Thickest film allowed', 150, 250, 10, 'nm'], ['s', 'n', 'Proposals to choose from', 0, 2, 1, function (v) { return whole(CN[v]); }]], function (s, out) {
      var k = s.w + '|' + s.n, a = memo[k]; if (!a) { var r = warm(17), P = [], i, n = CN[s.n]; for (i = 0; i < n; i++) { var x = [50 + (s.w - 50) * r(), 50 + (s.w - 50) * r(), 50 + (s.w - 50) * r()]; P.push([m(net(x)), x]); } P.sort(function (p, t) { return t[0] - p[0]; }); var best = P[0], tr = Math.max.apply(null, P.map(function (p) { return m(real(p[1])); })), S = P.filter(function (p, i) { return i % Math.ceil(n / 250) === 0; }).map(function (p) { return [p[0], m(real(p[1]))]; }); a = memo[k] = { S: S, p: best[0], t: m(real(best[1])), b: tr }; }
      var hi = Math.max(50, Math.ceil(a.p / 20) * 20 + 5), h = chart(s, 300, 'Promise and truth', { x0: -45, x1: hi, y0: -45, y1: 50, xl: 'merit promised by the network', yl: 'true merit' }, 560); pts(h, [[-45, -45], [hi, hi]], h.c.muted, 1.6, '6 4'); a.S.forEach(function (p) { dot(h.g, h.ax.X(p[0]), h.ax.Y(p[1]), 2.6, BLUE); }); mark(h, a.p, a.t, RED, 7);
      say(out, 'The chosen stack promises <strong>' + num(a.p, 1) + '</strong> and delivers <strong>' + num(a.t, 1) + '</strong>.<br>' + (a.p - a.t > 8 ? 'The search has gone where the network errs most in its favour. The really best proposal has ' + num(a.b, 1) + '.' : 'Inside its world the network can be trusted. The really best proposal has ' + num(a.b, 1) + '.'), 'Merit: average reflection from 520 to 580 nm minus the average elsewhere, in points. Every dot is a proposal. The network from above picks the red one.');
    });
  }); };

  /* Figure: pay */
  FIG['fig-sd7-pay'] = function (figEl) { mk(figEl, function (q) {
    var TT = [0.01, 0.1, 1, 10, 60, 600, 3600, 36000], TN = ['10 ms', '0.1 s', '1 s', '10 s', '1 min', '10 min', '1 h', '10 h'], KN = [100, 300, 1000, 3000, 10000, 30000, 100000];
    fig(q, 'sd7-pay', { t: 4, n: 3, k: 3.5 }, [['s', 't', 'Time for one exact calculation', 0, 7, 1, function (v) { return TN[v]; }], ['s', 'n', 'Examples for training', 0, 6, 1, function (v) { return whole(KN[v]); }], ['s', 'k', 'Questions you will ask', 1, 7, 0.5, function (v) { return whole(Number(Math.pow(10, v).toPrecision(1))); }]], function (s, out) {
      var t = TT[s.t], N = KN[s.n], Q = Number(Math.pow(10, s.k).toPrecision(1)), A = function (x) { return x * t; }, B = function (x) { return N * t + 600 + x * 0.001; }, a = A(Q), b = B(Q), lg = Math.log10, h = chart(s, 290, 'Time with and without a stand-in', { x0: 1, x1: 7, y0: 0, y1: 11, xt: [[1, '10'], [3, '1,000'], [5, '100,000'], [7, '10⁷']], yt: [[0, '1 s'], [1.78, '1 min'], [3.56, '1 h'], [4.94, '1 day'], [7.5, '1 year'], [9.5, '100 years']], xl: 'questions', yl: 'time in all' }); crv(h, function (x) { return lg(A(Math.pow(10, x))); }, h.c.muted, 2.8, '6 4'); crv(h, function (x) { return lg(B(Math.pow(10, x))); }, BLUE, 3); mark(h, s.k, lg(a), h.c.muted, 5); mark(h, s.k, lg(b), BLUE, 5); key(h, [[h.c.muted, 'exact every time'], [BLUE, 'train first, then ask']]); var d = function (x) { return x < 60 ? num(x, x < 1 ? 2 : 0) + ' s' : x < 5400 ? num(x / 60, 0) + ' min' : x < 172800 ? num(x / 3600, 1) + ' h' : x < 3.2e7 ? num(x / 86400, 0) + ' days' : whole(Math.round(x / 3.156e7)) + (x < 4.7e7 ? ' year' : ' years'); }, be = t > 0.001 ? (N * t + 600) / (t - 0.001) : Infinity;
      say(out, 'Exact: <strong>' + d(a) + '</strong>. With a stand-in: <strong>' + d(b) + '</strong>.<br>It pays from about <strong>' + whole(Number(be.toPrecision(2))) + '</strong> questions on.', 'Assumed: ten minutes of training and a thousandth of a second per answer. For a single design the two-calculation trick of Part 5 is usually cheaper than any training.');
    });
  }); };

  FIG['fig-quiz-sd7'] = function (figEl) { quiz(figEl, [
    ['What is a surrogate model?', 'A quick stand-in that imitates a slow calculation', 'A spare computer', 'A model of a person', 'A new law of nature', 'It learns from examples what the slow calculation would say.'],
    ['What does a network know after training?', 'A smooth rule that fits the examples', 'The laws of physics', 'All possible stacks', 'Why light is a wave', 'Whether this rule holds elsewhere is another question.'],
    ['What happens outside the range of the examples?', 'It errs badly, without a warning', 'It refuses to answer', 'It calculates exactly', 'It asks for help', 'This is called extrapolation.'],
    ['Which error counts?', 'The one on examples it has never seen', 'The one on the training examples', 'The one after the first round', 'None', 'Anyone can learn by heart.'],
    ['How does one notice that a network has learned by heart?', 'Small error on known, large error on new examples', 'It is slow', 'It has many layers', 'Both errors are large', 'With ten examples our network does exactly this.'],
    ['Why is the chosen best design usually worse than promised?', 'The search picks the errors that point in the right direction', 'Networks lie', 'Light is random', 'The computer rounds', 'This is the optimiser’s curse.'],
    ['What helps against this curse?', 'Checking the winner with the exact calculation', 'Searching longer with the network', 'A larger screen', 'Believing it', 'And learning from the check.'],
    ['When does a stand-in pay?', 'When the same kind of question is asked very often', 'For a single design', 'When the exact calculation is instant', 'Always', 'Training must be earned back first.'],
    ['What is leakage?', 'Test data that have influenced the training', 'Light that escapes', 'A hole in the chip', 'Lost data', 'Then the test is too easy, and the result too good.'],
    ['Why can one use a network for design by going downhill?', 'Its slope is easily calculated by backpropagation', 'It has no valleys', 'It is always right', 'It contains a list of the best designs', 'One keeps the network fixed and moves the input.']
  ]); };
})();
