/* ==========================================================================
   RNLearn — Knots in Nature: Topological Physics and Photonics | Vortices and Skyrmions, Part 9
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
  var SER_PART = 9;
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
  var ERAS = [{ name: 'Light', color: '#d97706' }, { name: 'Magnets', color: '#dc2626' }, { name: 'Ideas', color: '#2563eb' }];
  var EVENTS = [
    { year: '1961', icon: '⚛️', era: 2, sec: 5, title: 'Skyrme', text: 'Protons as whirls in a field.' },
    { year: '1974', icon: '❄️', era: 2, sec: 1, title: 'Nye and Berry', text: 'Waves have dislocations like crystals.' },
    { year: '1989', icon: '🧲', era: 1, sec: 5, title: 'A prediction', text: 'Alexei Bogdanov and Dmitrii Yablonskii expect whirls in certain magnets.' },
    { year: '1992', icon: '🌀', era: 0, sec: 3, title: 'Twisted light', text: 'Allen, Woerdman and colleagues calculate its angular momentum.' },
    { year: '2009', icon: '🔬', era: 1, sec: 5, title: 'Skyrmions', text: 'A lattice of whirls is found in manganese silicide.' },
    { year: '2010', icon: '🪢', era: 0, sec: 1, title: 'Knots of darkness', text: 'In a laser beam dark threads are tied into knots.' },
    { year: '2018', icon: '✨', era: 0, sec: 7, title: 'Skyrmions of light', text: 'Whirls of plasmon waves are seen on a gold surface.' }
  ];
  FIG['fig-tp9-timeline'] = function (figEl) {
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
  /* Figure: twist */
  FIG['fig-tp9-twist'] = function (figEl) { mk(figEl, function (q) {
    var l = 1, k = 2, t = 40, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp9-l', 'Winding number', -5, 5, 1, l, '', function (v) { l = v; draw(); }); sld(ctr, 'tp9-t', 'Tilt of the flat wave', 0, 100, 1, t, '', function (v) { t = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), W = w.clientWidth || q.clientWidth || 700, n = 48, big = W >= 560, L = big ? Math.min(210, (W - 60) / 3) : Math.min(200, W - 90), s = Math.floor(L / n * 2) / 2, H = big ? n * s + 40 : 3 * (n * s + 34), S = newSVG(w, q, H, 'Brightness, phase and interference of a twisted beam'), svg = S.svg, fs = S.fs, m = Math.abs(l), mx = m ? Math.pow(m / 2, m / 2) * Math.exp(-m / 2) : 1, A = function (x, y) { var r2 = x * x + y * y; return Math.pow(r2, m / 2) * Math.exp(-r2) / mx; }; ['brightness', 'phase', 'with a flat wave'].forEach(function (nm, p) { var x0 = big ? (S.W - 3 * n * s - 40) / 2 + p * (n * s + 20) : (S.W - n * s) / 2, y0 = big ? 8 : 6 + p * (n * s + 34), i, j; for (j = 0; j < n; j++) for (i = 0; i < n; i++) { var x = (i + 0.5) / n * 5 - 2.5, y = 2.5 - (j + 0.5) / n * 5, a = A(x, y), ph = l * Math.atan2(y, x), col; if (p === 0) col = rgbmix([12, 10, 24], [255, 120, 60], Math.pow(a * a, 0.7)); else if (p === 1) col = hsv(ph / (2 * Math.PI)); else { var kx = t / 100 * 15, re = a * Math.cos(ph) + 0.75 * Math.cos(kx * x), im = a * Math.sin(ph) + 0.75 * Math.sin(kx * x); col = rgbmix([12, 10, 24], [255, 120, 60], Math.min(1, (re * re + im * im) / 2.6)); } cell(svg, x0 + i * s, y0 + j * s, s, s, col); } txt(svg, x0 + n * s / 2, y0 + n * s + 18, nm, { size: fs(10.5), fill: c.muted }); });
      out.innerHTML = (l ? 'The phase turns <strong>' + (m === 1 ? 'once' : m === 2 ? 'twice' : m + ' times') + '</strong> ' + (l > 0 ? 'anticlockwise' : 'clockwise') + ' round the dark core. Each photon carries ' + (l < 0 ? '−' : '') + (m > 1 ? m : '') + 'ħ of angular momentum.' : 'An ordinary beam: bright in the middle, phase the same everywhere.') + '<br>' + (l ? t > 12 ? 'In the interference pattern ' + plural(m, 'additional line') + (m === 1 ? ' begins' : ' begin') + ' at the core: a fork.' : 'With an untilted flat wave a spiral with ' + plural(m, 'arm') + ' appears.' : 'Without a winding the lines run straight through.') + NOTE + 'Colour in the middle picture: phase, once round the colour circle is 360°.</span>';
    }
    live(draw);
  }); };

  /* Figure: grain */
  FIG['fig-tp9-grain'] = function (figEl) { mk(figEl, function (q) {
    var z = 0, sh = [1], sd = 2, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp9-z', 'Move the screen', 0, 100, 1, z, '', function (v) { z = v; draw(); }); toggles(ctr, ['Show phase'], sh, function () { draw(); }); acts(ctr, ['Other wall'], function () { sd++; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), W0 = w.clientWidth || q.clientWidth || 700, NX = W0 < 560 ? 60 : 100, NY = 46, s = Math.floor(Math.min(7, (W0 - 12) / NX) * 2) / 2, S = newSVG(w, q, NY * s + 16, 'Speckle with its dark points'), svg = S.svg, x0 = (S.W - NX * s) / 2, r = warm(sd * 13), M = [], i, j, k; for (k = 0; k < 26; k++) { var a = 2 * Math.PI * r(), kk = 0.42 * Math.sqrt(r()); M.push([kk * Math.cos(a), kk * Math.sin(a), 2 * Math.PI * r() + kk * kk * z * 0.9, gauss(r)]); } var R = [], I = []; for (j = 0; j <= NY; j++) for (i = 0; i <= NX; i++) { var re = 0, im = 0; for (k = 0; k < M.length; k++) { var m = M[k], f = m[0] * i + m[1] * j + m[2]; re += m[3] * Math.cos(f); im += m[3] * Math.sin(f); } R.push(re); I.push(im); } var mx = 0; R.forEach(function (v, n) { mx = Math.max(mx, v * v + I[n] * I[n]); }); var p = 0, n = 0, at = function (i, j) { return j * (NX + 1) + i; }, V = []; for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) { var q0 = [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)], t = 0; for (k = 0; k < 4; k++) { var d = Math.atan2(I[q0[(k + 1) % 4]], R[q0[(k + 1) % 4]]) - Math.atan2(I[q0[k]], R[q0[k]]); d -= 2 * Math.PI * Math.round(d / (2 * Math.PI)); t += d; } var u = q0[0], b = Math.pow((R[u] * R[u] + I[u] * I[u]) / mx, 0.45), h = Math.atan2(I[u], R[u]) / (2 * Math.PI); box(svg, x0 + i * s, 8 + j * s, s + 0.3, s + 0.3, sh[0] ? hsv(h) : rgbmix([10, 8, 20], [240, 90, 60], b), sh[0] ? 0.25 + 0.75 * b : 1); if (Math.abs(t) > 3) { V.push([i, j, t]); if (t > 0) p++; else n++; } } V.forEach(function (v) { dot(svg, x0 + (v[0] + 0.5) * s, 8 + (v[1] + 0.5) * s, 5.5, v[2] > 0 ? '#fff' : '#111', v[2] > 0 ? '#111' : '#fff'); });
      out.innerHTML = '<strong>' + p + '</strong> points with plus (white), <strong>' + n + '</strong> with minus (black). Sum ' + String(p - n).replace('-', '−') + '.<br>Move the screen slowly: pairs appear and vanish. The sum only changes when one crosses the edge.' + NOTE + '26 waves with random directions. ' + (sh[0] ? 'Colour: phase. Round each point all colours occur once.' : 'Brightness only: the points all lie in the dark.') + '</span>';
    }
    live(draw);
  }); };

  /* Figure: whirl */
  FIG['fig-tp9-whirl'] = function (figEl) { mk(figEl, function (q) {
    var R = 50, k = 0, co = 100, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Hedgehog (Néel)', 'Whirl (Bloch)', 'Antiskyrmion', 'Just a bubble'], function (i) { k = i; set(i); draw(); }); set(0); sld(ctr, 'tp9-R', 'Size', 20, 80, 1, R, '', function (v) { R = v; draw(); }); sld(ctr, 'tp9-co', 'How far the core tips over', 0, 100, 1, co, '%', function (v) { co = v; draw(); }); var out = readout(q);
    function th(r) { var x = r / (R / 100 * 9); return Math.PI * co / 100 * Math.max(0, 1 - 0.5 * (1 + Math.tanh((x - 1) * 1.7)) / 1) * (1); }
    function mv(x, y) { var r = Math.hypot(x, y), a = Math.atan2(y, x), t = th(r) * (r < 0.01 ? 1 : 1), ph = k === 0 ? a : k === 1 ? a + Math.PI / 2 : k === 2 ? -a : 0.4; return [Math.sin(t) * Math.cos(ph), Math.sin(t) * Math.sin(ph), Math.cos(t)]; }
    function count() { var n = 44, h = 30 / n, s = 0, i, j; function tri(a, b, c) { var v = dot3(a, [b[1] * c[2] - b[2] * c[1], b[2] * c[0] - b[0] * c[2], b[0] * c[1] - b[1] * c[0]]); return 2 * Math.atan2(v, 1 + dot3(a, b) + dot3(b, c) + dot3(c, a)); } for (i = 0; i < n; i++) for (j = 0; j < n; j++) { var x = -15 + i * h + 0.013, y = -15 + j * h + 0.017, a = mv(x, y), b = mv(x + h, y), c = mv(x + h, y + h), d = mv(x, y + h); s += tri(a, b, c) + tri(a, c, d); } return s / (4 * Math.PI); } function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function draw() {
      var c = C(), S = newSVG(w, q, 300, 'Arrows of a magnetic whirl'), svg = S.svg, fs = S.fs, s = 17, cx = S.W / 2, cy = 150, NX = Math.floor(Math.min(S.W - 20, 620) / 2 / s), x, y; for (y = -8; y <= 8; y++) for (x = -NX; x <= NX; x++) { var m = mv(x + 0.001, -y + 0.001), col = m[2] > 0 ? rgbmix([190, 190, 200], [220, 38, 38], m[2]) : rgbmix([190, 190, 200], [37, 99, 235], -m[2]), l = Math.hypot(m[0], m[1]) * 8, X = cx + x * s, Y = cy + y * s; if (l > 1.5) { var u = m[0] / Math.hypot(m[0], m[1]), v = m[1] / Math.hypot(m[0], m[1]); arrow(svg, X - l * u, Y + l * v, X + l * u, Y - l * v, col, 2.2, 7); } else dot(svg, X, Y, 3.4, col); }
      var Q = count(), I = Math.round(Q), wh = Math.abs(Q - I) < 0.06; var Z = 'The ball of directions is wrapped <strong>' + (Math.abs(Q) < 0.005 ? '0' : String(wh ? Math.abs(I) : Math.abs(Q).toFixed(2))) + ' times</strong>' + (Math.abs(Q) > 0.06 ? (Q > 0 ? ', with plus sign' : ', with minus sign') : '') + '.<br>' + (k === 3 ? 'Arrows that all tip over on the same side cover only a line. Such a bubble is not protected.' : co === 100 ? k === 2 ? 'Here the arrows turn the other way round: the opposite number.' : 'Hedgehog and whirl look different but have the same number.' : co === 0 ? 'All arrows parallel: the whirl is gone.' : 'If the core does not point all the way down, the whirl can be smoothed out without a tear.') + NOTE + 'Red: arrow towards you, blue: away from you. The number is added up from all small triangles between the arrows.</span>';
    }
    live(draw);
  }); };

  /* Figure: track */
  FIG['fig-tp9-track'] = function (figEl) { mk(figEl, function (q) {
    var J = 50, T = 60, two = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['One layer', 'Two opposite layers'], function (i) { two = i; set(i); draw(); }); set(0); sld(ctr, 'tp9-J', 'Current', 0, 100, 1, J, '', function (v) { J = v; draw(); }); sld(ctr, 'tp9-T', 'Time', 0, 100, 1, T, '', function (v) { T = v; draw(); }); var out = readout(q), bits = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1];
    function draw() {
      var c = C(), S = newSVG(w, q, 200, 'Skyrmions on a track'), svg = S.svg, fs = S.fs, W = Math.min(S.W - 24, 780), x0 = (S.W - W) / 2, y0 = 40, H = 110, r = Math.min(13, W / 32), d = W / 20, j = Math.max(0, J - 10) / 90, sx = j * T / 100 * W * 0.62 * (two ? 1.35 : 1), ang = two ? 0 : rad(28), sy = Math.tan(ang) * sx, lim0 = H / 2 - r - 2, push = Math.min(sy, lim0), crit = j > 0.62, n = 0, lost = 0; box(svg, x0, y0, W, H, RED, 0.12, c.ink2); var hx = x0 + W * 0.8; bits.forEach(function (b, i) { var X = x0 + d * (i + 0.8), Y = y0 + H / 2; if (sy > lim0 && !crit) { } var gone = !two && crit && sy > lim0 + 6; if (b) { n++; if (gone) { lost++; var gx = X + lim0 / Math.tan(ang || 1); el('circle', { cx: gx, cy: y0 + H - 3, r: 5, fill: 'none', stroke: c.muted, 'stroke-dasharray': '2 2' }, svg); return; } X += sx; if (X > x0 + W) return; Y -= -push; el('circle', { cx: X, cy: Y, r: r, fill: BLUE, 'fill-opacity': 0.25, stroke: BLUE, 'stroke-width': 2.5 }, svg); dot(svg, X, Y, r * 0.4, BLUE); if (two) el('circle', { cx: X + 4, cy: Y - 4, r: r, fill: 'none', stroke: RED, 'stroke-width': 1.5 }, svg); } }); line(svg, hx, y0 - 10, hx, y0 + H + 10, GREEN, 2.5, '5 3'); txt(svg, hx, y0 - 16, 'reading head', { size: fs(10), fill: GREEN, weight: 600 }); var rd = bits.map(function (b, i) { return x0 + d * (i + 0.8) + sx >= hx ? b : null; }).filter(function (v) { return v !== null; }).reverse(); arrow(svg, x0 + 8, y0 + H + 26, x0 + 8 + 60 * Math.max(0.05, J / 100), y0 + H + 26, AMBER, 4, 12); txt(svg, x0 + 80, y0 + H + 30, 'current', { size: fs(10), fill: AMBER, anchor: 'start' });
      out.innerHTML = (J <= 10 ? '<strong>Stuck.</strong> A current this small does not free the whirls from the flaws of the material.' : lost ? '<strong>Data lost:</strong> ' + plural(lost, 'whirl') + ' pushed out at the edge.' : two ? '<strong>Straight on.</strong> The sideways drifts of the two layers cancel.' : 'The whirls drift <strong>sideways</strong>' + (sy > lim0 ? ' and now slide along the edge.' : ' by 28°.')) + '<br>Read so far: ' + (rd.length && !lost ? '<strong>' + rd.join(' ') + '</strong>' : 'nothing') + '. Written was, from right to left: ' + bits.slice().reverse().join(' ') + '.' + NOTE + 'A schematic picture. Angle and speed differ greatly from material to material.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-tp9'] = function (figEl) { quiz(figEl, [
    ['What is an optical vortex?', 'A dark point round which the phase winds', 'A whirl of air', 'A bright spot', 'A lens', 'At zero strength the phase is undefined.'],
    ['How can one make a twisted beam?', 'With a plate like a spiral staircase', 'By turning the laser', 'With a prism', 'By heating', 'It adds a phase that grows with the angle.'],
    ['What does each photon of such a beam carry?', 'Angular momentum of ℓ times ħ', 'Charge', 'Mass', 'Nothing special', 'It can set small particles turning.'],
    ['How do new vortices arise?', 'In pairs of plus and minus', 'Singly', 'Only at the edge', 'By heat', 'So the sum stays the same.'],
    ['What does one see if a twisted beam interferes with a tilted flat wave?', 'A fork', 'A cross', 'Nothing', 'A star', 'The number of extra lines is the winding number.'],
    ['What is a skyrmion?', 'A whirl of arrows that covers every direction once', 'A new chemical element', 'A kind of laser', 'A hole in a magnet', 'It wraps the ball of directions once.'],
    ['For what did Tony Skyrme invent them?', 'As a model for protons and neutrons', 'For data storage', 'For telescopes', 'For ships', 'In the early 1960s.'],
    ['Where were they first found in a magnet?', 'In manganese silicide', 'In iron', 'In gold', 'In water', 'In 2009, with neutrons.'],
    ['Why do skyrmions drift sideways?', 'Because of their winding', 'Because of gravity', 'Because of the wind', 'They do not', 'Two opposite layers cancel the effect.'],
    ['What protects a skyrmion?', 'An energy barrier of finite height', 'An infinite barrier', 'Nothing', 'A coating', 'The atoms are not a continuous sheet.']
  ]); };
})();
