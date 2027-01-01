/* ==========================================================================
   RNLearn — How Structures Stand | Reaching for the Sky, Part 7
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
  function grey(v) { v = Math.round(255 * Math.max(0, Math.min(1, v))); return 'rgb(' + v + ',' + v + ',' + v + ')'; }
  function tap(n, f, label) { n.style.cursor = 'pointer'; n.setAttribute('role', 'button'); n.setAttribute('tabindex', '0'); n.setAttribute('aria-label', label); n.addEventListener('click', f); n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); return n; }
  function wid(s) { return Math.max(300, s._w.clientWidth || s._q.clientWidth || 700); }
  // colour for the share of strength used: green, amber, red
  function used(v) { v = Math.abs(v); return v >= 1 ? RED : v > 0.5 ? rgbmix([217, 119, 6], [220, 38, 38], (v - 0.5) * 2) : rgbmix([22, 163, 74], [217, 119, 6], v * 2); }
  // ground with hatching
  function ground(svg, x0, x1, y, col) { line(svg, x0, y, x1, y, col, 2); for (var x = x0 + 4; x < x1; x += 11) line(svg, x, y + 1, x - 6, y + 8, col, 1); }
  // triangular support with its tip at x, y
  function foot(svg, x, y, col) { shape(svg, [[x, y], [x - 9, y + 14], [x + 9, y + 14]], { fill: col, 'fill-opacity': 0.5, stroke: col }); }
  function person(svg, x, y, h, col) { dot(svg, x, y - h * 0.87, h * 0.13, col); line(svg, x, y - h * 0.74, x, y - h * 0.36, col, h * 0.12); line(svg, x, y - h * 0.38, x - h * 0.13, y, col, h * 0.08); line(svg, x, y - h * 0.38, x + h * 0.13, y, col, h * 0.08); line(svg, x - h * 0.2, y - h * 0.42, x, y - h * 0.68, col, h * 0.07); line(svg, x + h * 0.2, y - h * 0.42, x, y - h * 0.68, col, h * 0.07); }
  // solves A x = b by Gaussian elimination (A, b are changed)
  function solve(A, b) { var n = b.length, i, j, k; for (i = 0; i < n; i++) { var p = i; for (j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; var t = A[i]; A[i] = A[p]; A[p] = t; t = b[i]; b[i] = b[p]; b[p] = t; if (Math.abs(A[i][i]) < 1e-14) A[i][i] = 1e-14; for (j = i + 1; j < n; j++) { var f = A[j][i] / A[i][i]; if (f) { for (k = i; k < n; k++) A[j][k] -= f * A[i][k]; b[j] -= f * b[i]; } } } for (i = n - 1; i >= 0; i--) { for (k = i + 1; k < n; k++) b[i] -= A[i][k] * b[k]; b[i] /= A[i][i]; } return b; }
  // pin-jointed frame: N nodes [x, y], B bars [i, j], P loads [fx, fy] per node, fix list of fixed directions (2 i or 2 i + 1); returns { F: forces (pull positive), U: displacements, ok }
  function truss(N, B, P, fix) { var n = 2 * N.length, K = zeros(n), b = [], i; for (i = 0; i < N.length; i++) b.push(P[i][0], P[i][1]); var G = B.map(function (e) { var p = N[e[0]], q = N[e[1]], L = Math.hypot(q[0] - p[0], q[1] - p[1]), c = (q[0] - p[0]) / L, s = (q[1] - p[1]) / L, v = [-c, -s, c, s], d = [2 * e[0], 2 * e[0] + 1, 2 * e[1], 2 * e[1] + 1]; for (var a = 0; a < 4; a++) for (var z = 0; z < 4; z++) K[d[a]][d[z]] += v[a] * v[z] / L; return { v: v, d: d, L: L }; }); for (i = 0; i < n; i++) K[i][i] += 1e-7; fix.forEach(function (k) { K[k][k] += 1e7; }); var U = solve(K, b), mx = 0; U.forEach(function (u) { mx = Math.max(mx, Math.abs(u)); }); return { U: U, L: G.map(function (g) { return g.L; }), F: G.map(function (g) { return sum(g.v.map(function (v, k) { return v * U[g.d[k]]; })) / g.L; }), ok: mx < 1e4 }; }
  /* Series map */
  var SER_PART = 7;
  var SER_SLUGS = ['what-holds-a-house-up', 'how-materials-give-way', 'the-trouble-with-beams', 'the-magic-of-the-arch', 'triangles-build-bridges', 'hanging-by-a-thread', 'reaching-for-the-sky', 'when-the-ground-shakes', 'why-things-break', 'more-with-less'];
  var SER_PARTS = [
    ['What Holds a House Up', 'Pushing, pulling and the way down to the ground.'],
    ['How Materials Give Way', 'Stretch, yield, crack: what steel, stone and wood can do.'],
    ['The Trouble with Beams', 'Why an I-beam looks like an I.'],
    ['The Magic of the Arch', 'A hanging chain, turned upside down.'],
    ['Triangles Build Bridges', 'Build a bridge and load it until it fails.'],
    ['Hanging by a Thread', 'Cables, towers and two kilometres without a pillar.'],
    ['Reaching for the Sky', 'Towers, wind and a 660-tonne pendulum.'],
    ['When the Ground Shakes', 'How houses survive earthquakes.'],
    ['Why Things Break', 'Cracks, tiredness and the luck one shouldn’t need.'],
    ['More with Less', 'Bones, shells and building for a hot planet.']
  ];
  var SER_SHORT = ['Forces', 'Materials', 'Beams', 'Arches', 'Trusses', 'Cables', 'Towers', 'Quakes', 'Failure', 'Lightness'];
  var SER_GROUPS = [[0, '#dc2626', 'Red: forces, materials and beams (Parts 1–3).'], [3, '#d97706', 'Amber: the great forms, from the arch to the tower (4–7).'], [7, '#2563eb', 'Blue: shaking, breaking and building better (8–10).']];
  FIG['fig-hs-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Masonry', color: '#d97706' }, { name: 'The skeleton', color: '#6b7280' }, { name: 'The tube', color: '#2563eb' }];
  var EVENTS = [
    { year: '1311', icon: '⛪', era: 0, sec: 1, title: 'Lincoln Cathedral', text: 'With its spire it is said to overtop the pyramid of Cheops for the first time.' },
    { year: '1854', icon: '🛗', era: 1, sec: 1, title: 'The safe lift', text: 'Elisha Otis has the rope cut.' },
    { year: '1885', icon: '🏢', era: 1, sec: 1, title: 'The first skeleton', text: 'In Chicago the Home Insurance Building goes up.' },
    { year: '1889', icon: '🗼', era: 1, sec: 4, title: 'The Eiffel Tower', text: '300 metres of iron, shaped by the wind.' },
    { year: '1931', icon: '🦍', era: 1, sec: 1, title: 'Empire State Building', text: '381 metres in 410 days.' },
    { year: '1969', icon: '✖️', era: 2, sec: 4, title: 'John Hancock Center', text: 'Khan’s tube with large diagonals on the outside.' },
    { year: '2010', icon: '🏜️', era: 2, sec: 5, title: 'Burj Khalifa', text: '828 metres, stepped so that the wind gets confused.' }
  ];
  FIG['fig-hs7-timeline'] = function (figEl) {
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
  /* Figure: buckle */
  FIG['fig-hs7-buckle'] = function (figEl) { mk(figEl, function (q) {
    var K = [['Foot fixed, top free', 2], ['Hinged at both ends', 1], ['Held in the middle too', 0.5]];
    fig(q, 'hs7-buckle', { l: 3, d: 5, p: 20, k: 1 }, [['s', 'l', 'Length', 0.5, 8, 0.1, 'm'], ['s', 'd', 'Thickness', 2, 15, 0.5, 'cm'], ['s', 'p', 'Load', 0, 200, 1, 't'], ['p', 'k', K.map(function (k) { return k[0]; })]], function (s, out) {
      // solid square steel bar
      var f = function (l) { return Math.PI * Math.PI * 210e9 * Math.pow(s.d / 100, 4) / 12 / Math.pow(l * K[s.k][1], 2) / 9810; }, cr = s.d * s.d * 1e-4 * 235e6 / 9810, Pk = f(s.l), lim0 = Math.min(Pk, cr), fail = s.p > lim0, H = two(s, 320, 'Loaded column and its limit', null, { x0: 0, x1: 8, y0: 0, y1: Math.max(10, cr * 1.25), xl: 'length in m', yl: 'load in t' }), o = H.A.o, cx = (o.L + o.R) / 2, z = (o.B - o.T - 46) / 8, L = s.l * z, yb = o.B, w = Math.max(3, s.d * 0.8), amp = fail && Pk < cr ? Math.min(46, L * 0.28) : 0, P = [], i; for (i = 0; i <= 40; i++) { var u = i / 40, x = s.k === 0 ? amp * (1 - Math.cos(Math.PI * u / 2)) : s.k === 1 ? amp * Math.sin(Math.PI * u) : 0.5 * amp * Math.sin(2 * Math.PI * u); P.push([cx + x, yb - u * (L - amp * (s.k === 2 ? 0.5 : 0.35))]); } ground(H.svg, cx - 80, cx + 80, yb, H.c.muted); polyline(H.svg, P, { stroke: fail ? RED : '#64748b', 'stroke-width': w * (fail && Pk >= cr ? 1.5 : 1), 'stroke-linejoin': 'round' }); var t = P[40]; if (s.k === 2) { var m = P[20]; foot2(m[0] - w / 2); } if (s.k) { line(H.svg, t[0] - 34, t[1], t[0] - w / 2 - 2, t[1], H.c.ink2, 3); dot(H.svg, t[0], t[1], 4, AMBER, H.c.ink); dot(H.svg, P[0][0], P[0][1], 4, AMBER, H.c.ink); } if (s.p) { var b = 12 + Math.sqrt(s.p) * 2; box(H.svg, t[0] - b / 2, t[1] - b * 0.7 - 5, b, b * 0.7, AMBER, 1, H.c.ink2); txt(H.svg, t[0] + b / 2 + 6, t[1] - b * 0.3, s.p + ' t', { size: 13, fill: H.c.ink, weight: 700, anchor: 'start' }); } crv(H.B, f, RED, 3); hline(H.svg, H.B.ax, H.B.o, cr, BLUE); txt(H.svg, H.B.o.R - 4, H.B.ax.Y(cr) - 6, 'material gives way', { size: H.fs(10.5), fill: BLUE, anchor: 'end' }); txt(H.svg, H.B.o.R - 4, H.B.ax.Y(Math.min(cr * 0.85, f(7))) - 18, 'buckles above red', { size: H.fs(10.5), fill: RED, anchor: 'end' }); mark(H.B, s.l, Math.min(H.B.o.y1, s.p), fail ? RED : GREEN); say(out, fail ? (Pk < cr ? '<strong>Buckled</strong> at ' + Pk.toFixed(1) + ' t. The steel itself would have borne ' + Math.round(cr) + ' t.' : '<strong>Crushed</strong> at ' + Math.round(cr) + ' t: it is so short that it can’t buckle.') : '<strong>It holds.</strong> Limit: ' + lim0.toFixed(1) + ' t, by ' + (Pk < cr ? 'buckling.' : 'crushing.'), 'Solid square bar of steel. Twice the length: a quarter of the buckling load.');
      function foot2(x) { line(H.svg, x - 34, P[20][1], x - 1, P[20][1], H.c.ink2, 3); }
    });
  }); };

  /* Figure: wind */
  FIG['fig-hs7-wind'] = function (figEl) { mk(figEl, function (q) {
    var K = [['Frame inside', 26], ['Frame with core', 42], ['Tube outside', 75], ['Tube with diagonals', 105]];
    fig(q, 'hs7-wind', { n: 35, k: 0 }, [['s', 'n', 'Floors', 5, 130, 1, ''], ['p', 'k', K.map(function (k) { return k[0]; })]], function (s, out) {
      var base = function (n) { return 35 + 0.75 * n; }, st = function (n, k) { return base(n) + 45 * Math.pow(n / K[k][1], 2.2); }, H = two(s, 330, 'Tower in the wind and steel needed', null, { x0: 0, x1: 130, y0: 0, y1: 320, xl: 'floors', yl: 'steel in kg per m² of floor' }), o = H.A.o, cx = (o.L + o.R) / 2 + 10, z = (o.B - o.T - 6) / 130, ht = s.n * z, w = 46, v = st(s.n, s.k), sw = Math.min(40, 6 * Math.pow(s.n / K[s.k][1], 2)), X = function (x, u) { return [cx + x + sw * u * u, o.B - u * ht]; }, i; ground(H.svg, cx - 100, cx + 90, o.B, H.c.muted); var A = [], B = []; for (i = 0; i <= 20; i++) { A.push(X(-w / 2, i / 20)); B.push(X(w / 2, i / 20)); } shape(H.svg, A.concat(B.reverse()), { fill: '#bfdbfe', 'fill-opacity': 0.6, stroke: H.c.ink2 }); var col = [[-15, -5, 5, 15], [-20, -6, 6, 20], [-23, -17, -11, -5, 1, 7, 13, 19, 23], [-23, 23]][s.k]; col.forEach(function (c) { var P = []; for (i = 0; i <= 20; i++) P.push(X(c, i / 20)); polyline(H.svg, P, { stroke: H.c.ink2, 'stroke-width': s.k === 1 && Math.abs(c) < 10 ? 4 : 1.8 }); }); if (s.k === 3) { var m = Math.max(1, Math.round(ht / 50)); for (i = 0; i < m; i++) { var a = i / m, b = (i + 1) / m, p; [[-23, 23], [23, -23]].forEach(function (c) { p = X(c[0], a); var r = X(c[1], b); line(H.svg, p[0], p[1], r[0], r[1], H.c.ink2, 2.5); }); } } for (i = 1; i <= 5; i++) { var q1 = X(-w / 2, i / 5), l = 10 + 34 * Math.pow(i / 5 * s.n / 130, 0.4); arrow(H.svg, q1[0] - l - 5, q1[1], q1[0] - 3, q1[1], BLUE, 2.2, 7); } K.forEach(function (k, j) { if (j !== s.k) crv(H.B, function (x) { return st(x, j); }, H.c.faint, 1.5); }); crv(H.B, function (x) { return st(x, s.k); }, RED, 3.2); crv(H.B, base, AMBER, 2, '5 4'); mark(H.B, s.n, Math.min(320, v), RED); key(H.B, [[RED, 'with wind'], [AMBER, 'weight alone', '5 4'], [H.c.faint, 'other types']]); say(out, s.n + ' floors need about <strong>' + Math.round(v) + ' kg</strong> of steel per square metre. Of this <strong>' + Math.round((v - base(s.n)) / v * 100) + '%</strong> is the price of the wind.<br>' + (v > 220 ? 'Far too much. Choose another way of building.' : s.n < 20 ? 'So low that the wind hardly matters.' : 'Sensible up to about ' + K[s.k][1] + ' floors.'), 'Rounded curves after the scheme of Fazlur Khan. Swaying greatly exaggerated.');
    });
  }); };

  /* Figure: damper */
  FIG['fig-hs7-damper'] = function (figEl) { mk(figEl, function (q) {
    var resp = function (r, mu, f, z2, z1) { if (!mu) return 1 / Math.hypot(1 - r * r, 2 * z1 * r); /* tower and pendulum, force on tower */ var a = f * f - r * r, b = 2 * z2 * r * f, re = (1 - r * r) * a - 2 * z1 * r * b - mu * r * r * f * f, im = (1 - r * r) * b + 2 * z1 * r * a - mu * r * r * b; return Math.hypot(a, b) / Math.hypot(re, im); };
    fig(q, 'hs7-damper', { m: 1, f: 80, z: 6 }, [['s', 'm', 'Weight of the ball', 0, 5, 0.1, '% of tower'], ['s', 'f', 'Its rhythm', 60, 140, 1, '% of tower’s'], ['s', 'z', 'Oil dampers', 1, 30, 1, '%']], function (s, out) {
      var mu = s.m / 100, z1 = 0.01, pk = function (m, f, z) { var b = 0; for (var r = 0.7; r < 1.3; r += 0.002) b = Math.max(b, resp(r, m, f, z, z1)); return b; }, v = pk(mu, s.f / 100, s.z / 100), H = two(s, 310, 'Tower with pendulum and its response', null, { x0: 0.7, x1: 1.3, y0: 0, y1: 56, xt: [[0.8, '80%'], [1, '100%'], [1.2, '120%']], xl: 'beat of the wind', yl: 'swaying' }), o = H.A.o, cx = (o.L + o.R) / 2, A = Math.min(34, v * 0.62), ht = o.B - o.T - 8, X = function (x, u) { return [cx + x + A * u * u, o.B - u * ht]; }, P = [], Q = [], i; for (i = 0; i <= 20; i++) { P.push(X(-30, i / 20)); Q.push(X(30, i / 20)); } polyline(H.svg, [X(0, 0), [cx, o.T + 8]], { stroke: H.c.faint, 'stroke-dasharray': '4 4' }); shape(H.svg, P.concat(Q.reverse()), { fill: '#bfdbfe', 'fill-opacity': 0.6, stroke: H.c.ink2 }); for (i = 1; i < 12; i++) { var a = X(-30, i / 12), b = X(30, i / 12); line(H.svg, a[0], a[1], b[0], b[1], H.c.muted, 0.7); } if (mu) { var tp = X(0, 0.97), good = Math.abs(s.f - 99) < 8, bx = tp[0] - (good ? 17 : 6), R = 6 + 4 * Math.sqrt(s.m); line(H.svg, tp[0], tp[1], bx, tp[1] + 50, H.c.ink, 1.6); dot(H.svg, bx, tp[1] + 50 + R * 0.6, R, AMBER, H.c.ink); } crv(H.B, function (r) { return resp(r, 0, 1, 0, z1); }, H.c.faint, 2, '5 4', 500); crv(H.B, function (r) { return resp(r, mu, s.f / 100, s.z / 100, z1); }, RED, 3, null, 500); key(H.B, [[RED, 'with the ball'], [H.c.faint, 'without', '5 4']]); say(out, 'Worst swaying: <strong>' + Math.round(v / 50 * 100) + '%</strong> of that without a ball.<br>' + (v < 15 ? '<strong>Well tuned.</strong> The ball swings against the tower and takes the energy.' : s.m === 0 ? 'No ball, no help.' : Math.abs(s.f - 99) > 5 ? 'The ball has the wrong rhythm and hardly helps.' : s.z < 4 ? 'With too little oil two new peaks arise beside the old one.' : 'With more oil than necessary the ball is almost stuck. Or is it too light?'), 'Exact solution for a tower with 1% damping of its own, pushed evenly at the top.');
    });
  }); };

  /* Figure: lift */
  FIG['fig-hs7-lift'] = function (figEl) { mk(figEl, function (q) {
    // share of a floor taken by shafts and cores; lower floors carry the shafts of all above
    var calc = function (n, m) { var tot = 0, use = 0, F = [], i, zone = 15; for (i = 0; i < n; i++) { var above = n - i, sh; if (m === 0) sh = 0.0055 * above * (1 + n / 130); else { var sec = Math.floor(i / 35), last = Math.floor((n - 1) / 35), inS = Math.min(35, n - sec * 35) - (i - sec * 35); sh = 0.0055 * inS * 1.25 + 0.0016 * Math.max(0, n - (sec + 1) * 35) * (1 + n / 200); } sh = Math.min(1, 0.1 + sh); F.push(sh); use += 1 - sh; } return { F: F, use: use }; };
    fig(q, 'hs7-lift', { n: 60, m: 0 }, [['s', 'n', 'Floors', 5, 150, 1, ''], ['p', 'm', ['Every lift from the bottom', 'Changing in sky lobbies']]], function (s, out) {
      var H = two(s, 330, 'Lift shafts and usable floors', null, { x0: 0, x1: 150, y0: 0, y1: 115, xl: 'floors built', yl: 'usable floors' }), o = H.A.o, cx = (o.L + o.R) / 2, z = (o.B - o.T - 4) / 150, R = calc(s.n, s.m), w = 120; ground(H.svg, cx - 90, cx + 90, o.B, H.c.muted); R.F.forEach(function (f, i) { var y = o.B - (i + 1) * z; box(H.svg, cx - w / 2, y, w, z + 0.3, '#bfdbfe'); box(H.svg, cx - w / 2 * f, y, w * f, z + 0.3, '#475569'); }); [0, 1].forEach(function (m) { var P = []; for (var n = 5; n <= 150; n += 5) P.push([n, calc(n, m).use]); pts(H.B, P, m === s.m ? RED : H.c.faint, m === s.m ? 3.2 : 2); }); mark(H.B, s.n, R.use, RED); key(H.B, [[RED, s.m ? 'with sky lobbies' : 'directly'], [H.c.faint, s.m ? 'directly' : 'with sky lobbies']]); var d = calc(s.n, s.m).use - calc(s.n - 1, s.m).use; say(out, 'Of ' + s.n + ' floors <strong>' + Math.round(R.use) + '</strong> remain usable (' + Math.round(R.use / s.n * 100) + '%). On the ground floor ' + Math.round(R.F[0] * 100) + '% is shafts and stairs (dark).<br>' + (d < 0.05 ? '<strong>One floor more brings nothing at all.</strong> The shafts eat it up.' : 'One floor more brings ' + d.toFixed(1) + ' floors of space.'), 'Simplified estimate for offices. Real buildings also use double-deck cabins and clever control.');
    });
  }); };

  FIG['fig-quiz-hs7'] = function (figEl) { quiz(figEl, [
    ['What is buckling?', 'A slender column springing out sideways', 'A column rusting', 'A crack in concrete', 'A kind of screw', 'The form fails, not the material.'],
    ['How much does a column twice as long bear before buckling?', 'A quarter', 'Half', 'The same', 'Twice as much', 'Euler’s formula of 1744.'],
    ['What made skyscrapers possible?', 'Safe lifts and the steel skeleton', 'Glass and paint', 'Concrete walls two metres thick', 'The telephone', 'Before that six floors were usually the end.'],
    ['Which load is decisive for very tall towers?', 'Wind', 'Snow', 'Furniture', 'People', 'Its moment grows at least with the square of the height.'],
    ['What was Fazlur Khan’s idea?', 'Columns close together on the outside, like a tube', 'Towers without columns', 'Towers of wood', 'Only one column in the middle', 'So the whole tower resists bending.'],
    ['What does the ball in Taipei 101 do?', 'It swings against the tower and takes out energy', 'It shows the time', 'It is a counterweight for the lift', 'It stores water', 'A tuned mass damper.'],
    ['What rhythm must the ball have?', 'About the same as the tower', 'Ten times as fast', 'None', 'That of the wind in summer', 'Otherwise it hardly helps.'],
    ['Why is the Burj Khalifa stepped?', 'So that vortices do not break away in a common beat', 'To look like a cake', 'To save paint', 'For helicopters', 'The wind gets confused.'],
    ['What limits the sensible height?', 'The lifts and their shafts', 'The clouds', 'The colour of the sky', 'The number of stairs', 'At some point an extra floor brings nothing.'],
    ['What did William LeMessurier do on discovering the mistake?', 'Reported it and had the tower strengthened at night', 'Said nothing', 'Had the tower demolished', 'Blamed the wind', 'The public learned of it 17 years later.']
  ]); };
})();
