/* ==========================================================================
   RNLearn — Smart Design: When Computers Invent Optics | Machines That Dream Up Designs, Part 9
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
  var SER_PART = 9;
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
  var ERAS = [{ name: 'One to many', color: '#d97706' }, { name: 'Generators', color: '#7c3aed' }, { name: 'With physics inside', color: '#16a34a' }];
  var EVENTS = [
    { year: '2014', icon: '🎭', era: 1, sec: 5, title: 'Forger and detective', text: 'Ian Goodfellow and colleagues let two networks compete. One invents pictures, the other tries to unmask them.' },
    { year: '2018', icon: '🚲', era: 0, sec: 4, title: 'The tandem', text: 'Dianjing Liu and colleagues couple two networks, so that the trouble with many answers disappears.' },
    { year: '2018', icon: '🎨', era: 1, sec: 5, title: 'Invented surfaces', text: 'A group in Atlanta uses such a pair of networks for surfaces with tiny structures.' },
    { year: '2019', icon: '🧭', era: 2, sec: 6, title: 'Learning without examples', text: 'Jiaqi Jiang and Jonathan Fan train a generator with the advice of the waves instead of a collection of examples.' },
    { year: '2023', icon: '🌫️', era: 1, sec: 5, title: 'Designs out of noise', text: 'Zezhou Zhang and colleagues apply diffusion models to the design of such surfaces.' }
  ];
  FIG['fig-sd9-timeline'] = function (figEl) {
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
  var NF = 2, TOP = 137.5; function rf(d) { return stackR([[NF, d]], 550, 1.52); }
  function two2(x, y) { return band([[1.38, x], [2.3, y]], 420, 680, 14, 1.52); }
  function slide(x, y) { var st = 20, v = two2(x, y), n = 0; while (st > 1 && n < 60) { n++; var gx = two2(x + 0.5, y) - two2(x - 0.5, y), gy = two2(x, y + 0.5) - two2(x, y - 0.5), q = Math.hypot(gx, gy) || 1, X = Math.max(0, Math.min(400, x - st * gx / q)), Y = Math.max(0, Math.min(400, y - st * gy / q)), w = two2(X, Y); if (w < v) { x = X; y = Y; v = w; st *= 1.2; } else st *= 0.5; } return v; }

  /* Figure: mean */
  FIG['fig-sd9-mean'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'sd9-mean', { w: 12 }, [['s', 'w', 'Wanted reflection', 5, 20, 0.5, '%']], function (s, out) {
      var lo = 0, hi = TOP / 2, i; for (i = 0; i < 40; i++) { var m = (lo + hi) / 2; if (100 * rf(m) < s.w) lo = m; else hi = m; } var a = lo, b = TOP - lo, c = (a + b) / 2, h = chart(s, 290, 'Two right answers and their average', { x0: 0, x1: TOP, y0: 0, y1: 25, xt: [[0, '0'], [30, '30'], [60, '60'], [90, '90'], [120, '120']], xl: 'thickness of the film, nm', yl: 'green reflected, %' }); crv(h, function (x) { return 100 * rf(x); }, BLUE, 3); hline(h.svg, h.ax, h.o, s.w, AMBER); mark(h, a, s.w, GREEN, 7); mark(h, b, s.w, GREEN, 7); mark(h, c, 100 * rf(c), RED, 7); vleg(h.svg, [[GREEN, 'right answers'], [RED, 'their average']], h.o.L + 12, h.o.T + 6, h.fs, h.c.ink2);
      say(out, 'Right answers: <strong>' + num(a, 0) + ' nm and ' + num(b, 0) + ' nm</strong>. A network that averages says <strong>' + num(c, 0) + ' nm</strong>.<br>That reflects ' + num(100 * rf(c), 1) + '% instead of ' + num(s.w, 1) + '%. ' + (s.w > 19.4 ? 'Here the two answers meet, and for once the average is right.' : 'The middle between two right answers is wrong.'), 'A film of index 2 on glass, exactly calculated. A network trained to keep the average squared error small learns the average of all answers.');
    });
  }); };

  /* Figure: tandem */
  FIG['fig-sd9-tandem'] = function (figEl) { mk(figEl, function (q) {
    var W = [], i; for (i = 0; i <= 15; i++) W.push(0.045 + 0.155 * i / 15); var memo = {};
    function train(d0) { if (memo[d0]) return memo[d0]; var D = W.map(function () { return d0; }), H = [D.slice()], t; for (t = 1; t <= 200; t++) { D = D.map(function (d, i) { var g = (rf(d + 0.1) - rf(d - 0.1)) / 0.2; return Math.max(0, Math.min(TOP, d - 2500 * g * (rf(d) - W[i]))); }); D = D.map(function (d, i) { return i && i < 15 ? 0.99 * d + 0.005 * (D[i - 1] + D[i + 1]) : d; }); H.push(D.slice()); } return memo[d0] = H; }
    fig(q, 'sd9-tandem', { t: 20, d: 40 }, [['s', 't', 'Rounds of training', 0, 200, 5, ''], ['s', 'd', 'First guess of the network', 20, 120, 5, 'nm']], function (s, out) {
      var D = train(s.d)[s.t], h = two(s, 290, 'What the tandem proposes and what it reflects', { x0: 4, x1: 21, y0: 0, y1: TOP, xl: 'wish, %', yl: 'proposed thickness, nm' }, { x0: 4, x1: 21, y0: 0, y1: 25, xl: 'wish, %', yl: 'result, %' }), P = [], x; for (x = 0; x <= TOP; x += 1) P.push([100 * rf(x), x]); pts(h.A, P, h.c.muted, 2, '5 4'); hline(h.svg, h.A.ax, h.A.o, TOP / 2, RED); pts(h.A, D.map(function (d, i) { return [100 * W[i], d]; }), GREEN, 3); pts(h.B, [[4, 4], [21, 21]], h.c.muted, 2, '5 4'); hline(h.svg, h.B.ax, h.B.o, 100 * rf(TOP / 2), RED); pts(h.B, D.map(function (d, i) { return [100 * W[i], 100 * rf(d)]; }), GREEN, 3); vleg(h.svg, [[GREEN, 'tandem'], [RED, 'average']], h.B.o.R - 84, h.B.o.B - 40, h.fs, h.c.ink2);
      var e = 0; D.forEach(function (d, i) { e += Math.abs(rf(d) - W[i]) / 16; });
      say(out, 'The tandem misses its wishes by <strong>' + num(100 * e, 1) + '</strong> points on average, the averaging network by ' + num(100 * sum(W.map(function (w) { return Math.abs(rf(TOP / 2) - w); })) / 16, 1) + '.<br>' + (s.t < 10 ? 'It has hardly learned yet.' : Math.abs(s.d - TOP / 2) < 4 ? 'It started almost exactly in the middle, where there is hardly a slope.' : s.d < TOP / 2 ? 'It has settled on the thin films. The thick ones it will never propose.' : 'It has settled on the thick films. The thin ones it will never propose.'), 'Left, dashed: all correct pairs. Trained here step by step: the proposal is judged by its effect, not by its thickness.');
    });
  }); };

  /* Figure: dream */
  FIG['fig-sd9-dream'] = function (figEl) { mk(figEl, function (q) {
    var M = null, nx = 50, EX = [], memo = {}, SG = [], k, NN = [3, 10, 40, 300]; for (k = 0; k <= 30; k++) SG.push(160 * Math.pow(3 / 160, k / 30));
    function prep() { var r = warm(8), i, j; M = []; for (i = 0; i < nx; i++) { M.push([]); for (j = 0; j < nx; j++) M[i].push(two2(400 * (i + 0.5) / nx, 400 * (j + 0.5) / nx)); } while (EX.length < 300) { var x = 400 * r(), y = 400 * r(); if (two2(x, y) < 0.025) EX.push([x, y]); } }
    function run(n) { if (memo[n]) return memo[n]; var r = warm(77), E = EX.slice(0, n), P = [], T = [], i; for (i = 0; i < 120; i++) P.push([200 + 165 * gauss(r), 200 + 165 * gauss(r)]); T.push(P); for (k = 0; k < 30; k++) { var a = SG[k], b = SG[k + 1]; P = P.map(function (p) { var w = 0, x = 0, y = 0, m = 1e9; E.forEach(function (e) { m = Math.min(m, (p[0] - e[0]) * (p[0] - e[0]) + (p[1] - e[1]) * (p[1] - e[1])); }); E.forEach(function (e) { var g = Math.exp(-((p[0] - e[0]) * (p[0] - e[0]) + (p[1] - e[1]) * (p[1] - e[1]) - m) / (2 * a * a)); w += g; x += g * e[0]; y += g * e[1]; }); return [p[0] + (x / w - p[0]) * (1 - b / a), p[1] + (y / w - p[1]) * (1 - b / a)]; }); T.push(P); } return memo[n] = T; }
    fig(q, 'sd9-dream', { t: 0, i: 3, on: [0] }, [['s', 't', 'Noise removed', 0, 30, 1, 'steps'], ['s', 'i', 'Good examples shown', 0, 3, 1, function (v) { return String(NN[v]); }], ['t', 'on', ['Show the examples']]], function (s, out) {
      if (!M) prep(); var n = NN[s.i], P = run(n)[s.t], w = Math.min(390, (s._w.clientWidth || 400) - 50), c = w / nx, h = canvas(s, w + 46, 'Designs that condense out of noise'), x0 = Math.max(44, (h.W - w) / 2), y0 = 6, X = function (v) { return x0 + v / 400 * w; }, Y = function (v) { return y0 + w - v / 400 * w; }; pic(h.svg, x0, y0, nx, nx, c, function (i, j) { return glow(1 - Math.pow(M[i][nx - 1 - j] / 0.3, 0.45)); }); [0, 200, 400].forEach(function (v) { txt(h.svg, X(v), y0 + w + 15, String(v), { size: h.fs(10), fill: h.c.muted }); txt(h.svg, x0 - 6, Y(v) + 4, String(v), { size: h.fs(10), fill: h.c.muted, anchor: 'end' }); }); txt(h.svg, x0 + w / 2, y0 + w + 33, 'upper film, nm (lower film upwards)', { size: h.fs(11), fill: h.c.ink2 });
      var good = 0, near = 0, inb = 0; P.forEach(function (p) { var m = 1e9; EX.slice(0, n).forEach(function (e) { m = Math.min(m, Math.hypot(p[0] - e[0], p[1] - e[1])); }); near += m / 120; if (p[0] < -6 || p[1] < -6 || p[0] > 406 || p[1] > 406) return; inb++; if (two2(Math.max(0, p[0]), Math.max(0, p[1])) < 0.025) good++; dot(h.svg, X(Math.max(0, Math.min(400, p[0]))), Y(Math.max(0, Math.min(400, p[1]))), 3.6, BLUE, '#ffffff'); }); if (s.on[0]) EX.slice(0, n).forEach(function (e) { dot(h.svg, X(e[0]), Y(e[1]), 2.2, GREEN); });
      say(out, '<strong>' + Math.round(100 * good / 120) + '%</strong> of 120 proposals reflect less than 2.5%.<br>' + (s.t < 10 ? 'Still mostly noise.' : 'On average they lie ' + num(near, 0) + ' nm from the nearest example. ' + (n < 11 ? 'With so few examples the machine only repeats what it was shown.' : 'They gather in all the good regions it was shown.')), 'The denoising is calculated exactly from the examples, the ideal that a diffusion network tries to learn. The examples are coats with less than 2.5%. Drawn by chance, about one coat in ' + odds() + ' is as good.');
    });
    var OD = 0; function odds() { if (!OD) { var g = 0, i, j; for (i = 0; i < nx; i++) for (j = 0; j < nx; j++) if (M[i][j] < 0.025) g++; OD = Math.round(nx * nx / g); } return OD; }
  }); };

  /* Figure: pick */
  FIG['fig-sd9-pick'] = function (figEl) { mk(figEl, function (q) {
    var Z = null; function prep() { var r = warm(19), R = [], G = [], RD = [], GD = [], x, y; while (G.length < 400) { x = 400 * r(); y = 400 * r(); if (R.length < 400) { R.push(two2(x, y)); if (RD.length < 90) RD.push(slide(x, y)); } if (two2(x, y) < 0.025) { x = Math.max(0, x + 6 * gauss(r)); y = Math.max(0, y + 6 * gauss(r)); G.push(two2(x, y)); if (GD.length < 90) GD.push(slide(x, y)); } } Z = [R, G, RD, GD].map(function (a) { return a.sort(function (x, y) { return x - y; }); }); }
    function bestOf(a, n) { var N = a.length, s = 0, i; for (i = 0; i < N; i++) s += a[i] * (Math.pow(1 - i / N, n) - Math.pow(1 - (i + 1) / N, n)); return 100 * s; }
    fig(q, 'sd9-pick', { n: 3 }, [['s', 'n', 'Proposals checked', 1, 30, 1, '']], function (s, out) {
      if (!Z) prep(); var nm = ['chance', 'generator', 'chance, then downhill', 'generator, then downhill'], cs = [C().muted, BLUE, AMBER, GREEN], h = chart(s, 300, 'Best of several proposals', { x0: 1, x1: 30, y0: 0, y1: 12, xt: [[1, '1'], [10, '10'], [20, '20'], [30, '30']], xl: 'proposals checked', yl: 'best coat reflects, %' }); Z.forEach(function (a, j) { var P = []; for (var n = 1; n <= 30; n++) P.push([n, bestOf(a, n)]); pts(h, P, cs[j], 2.8, j ? '' : '6 4'); mark(h, s.n, bestOf(a, s.n), cs[j], 5); }); vleg(h.svg, nm.map(function (t, j) { return [cs[j], t]; }), h.o.R - 168, h.o.T + 6, h.fs, h.c.ink2);
      say(out, 'Best of ' + s.n + ': ' + Z.map(function (a, j) { return (j === 3 ? '<strong>' : '') + nm[j] + ' ' + num(bestOf(a, s.n), 2) + '%' + (j === 3 ? '</strong>' : ''); }).join(', ') + '.', 'Coats of two films as above. The best possible reflects 0.80%. Going downhill costs some hundred further calculations per proposal.');
    });
  }); };

  FIG['fig-quiz-sd9'] = function (figEl) { quiz(figEl, [
    ['Why can a network not simply learn the way from the wish to the design?', 'One wish has several right answers', 'Networks cannot read wishes', 'There are no wishes', 'Designs are secret', 'So the examples contradict each other.'],
    ['What does a network do that is punished for squared errors?', 'It learns the average of the answers', 'It learns the best answer', 'It learns all answers', 'It refuses', 'And the average of two right answers can be wrong.'],
    ['What is a tandem network?', 'A proposer coupled to a fixed network that predicts the effect', 'Two equal networks', 'A network with two screens', 'A network for bicycles', 'Only the effect is judged.'],
    ['What is the price of the tandem?', 'It knows only one answer for each wish', 'It is always wrong', 'It needs two lamps', 'It cannot be trained', 'Other, perhaps better designs stay unknown.'],
    ['How does a diffusion model create something?', 'It removes noise step by step', 'It copies and pastes', 'It melts designs', 'It tries everything', 'It has learned what good examples look like.'],
    ['What happens with too few examples?', 'The machine repeats what it was shown', 'It becomes creative', 'It gets better', 'It stops', 'Then it is an expensive copier.'],
    ['What is mode collapse in a pair of competing networks?', 'The forger keeps producing the same few things', 'The building falls down', 'The detective goes to sleep', 'All designs are different', 'If one trick works, it is used for ever.'],
    ['What is a good way to use a generator?', 'Take several proposals, check them exactly and improve them', 'Believe the first proposal', 'Ask only once', 'Switch off the physics', 'Generators are good at starting points.'],
    ['How did Jiang and Fan train without examples?', 'With the slope from wave calculations', 'With pictures of cats', 'By asking people', 'With random numbers only', 'That is the advice from Part 5.'],
    ['When is the large effort for a generator worthwhile?', 'If many similar parts are needed', 'For one single part', 'Never', 'For parts without a wish', 'As with every stand-in, the training must be earned back.']
  ]); };
})();
