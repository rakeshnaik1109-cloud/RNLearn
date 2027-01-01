/* ==========================================================================
   RNLearn — Secrets and Codes | The Cipher Nobody Could Read, Part 3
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
  // letters: FQ = frequency of A–Z in English in per cent, SAMP = an English text written for these pages
  var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', FQ = [8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2, 6.1, 7, 0.15, 0.77, 4, 2.4, 6.7, 7.5, 1.9, 0.1, 6, 6.3, 9.1, 2.8, 0.98, 2.4, 0.15, 2, 0.07];
  var SAMP = 'the old lighthouse keeper wrote every evening in a small green book nobody knew what was in it because the letters made no sense when the storm came in november the keeper vanished and only the book was found on the table the people of the village tried for years to read it at last a schoolgirl noticed that one sign stood at the end of very many words and that the same three signs came back again and again she wrote the most common word of our language over them and from that hour the book began to speak it told of ships and stars and of a great loneliness and on the last page there was a drawing of the place where the keeper had hidden the lamp oil and a letter to whoever had been patient enough';
  function num26(ch) { return ch.toUpperCase().charCodeAt(0) - 65; }
  function only(t) { return t.toUpperCase().replace(/[^A-Z]/g, ''); }
  function shiftT(t, k) { return t.toUpperCase().replace(/[A-Z]/g, function (c) { return ABC[((num26(c) + k) % 26 + 26) % 26]; }); }
  function count26(t) { var a = new Array(26).fill(0); only(t).split('').forEach(function (c) { a[num26(c)]++; }); return a; }
  function per(a) { var s = sum(a) || 1; return a.map(function (v) { return 100 * v / s; }); }
  function tap(n, f, label) { n.style.cursor = 'pointer'; n.setAttribute('role', 'button'); n.setAttribute('tabindex', '0'); n.setAttribute('aria-label', label); n.addEventListener('click', f); n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); return n; }
  // tile with one letter
  function tile(svg, x, y, w, ch, bg, fg, op) { box(svg, x + 0.5, y + 0.5, w - 1, w - 1, bg, op === undefined ? 0.2 : op); if (ch && ch !== ' ') txt(svg, x + w / 2, y + w * 0.7, ch, { size: w * (w < 16 ? 0.8 : 0.58), fill: fg, weight: 600 }); }
  function wid(s) { return Math.max(300, s._w.clientWidth || s._q.clientWidth || 700); }
  // breaks a text into lines of at most n characters at blanks
  function wrapT(t, n) { var L = [], l = ''; t.split(' ').forEach(function (w) { if ((l + ' ' + w).trim().length > n) { L.push(l); l = w; } else l = (l + ' ' + w).trim(); }); if (l) L.push(l); return L; }
  // letter histogram: a in per cent, over reference b (outline)
  function letterBars(h, a, b, col) { var w = h.ax.X(1) - h.ax.X(0); a.forEach(function (v, i) { if (b) box(h.svg, h.ax.X(i) + 1, h.ax.Y(b[i]), w - 2, h.o.B - h.ax.Y(b[i]), h.c.muted, 0.18, h.c.muted); box(h.svg, h.ax.X(i) + w * 0.24, h.ax.Y(v), w * 0.52, h.o.B - h.ax.Y(v), col, 0.9); txt(h.svg, h.ax.X(i) + w / 2, h.o.B + 13, ABC[i], { size: Math.min(11, w * 0.9), fill: h.c.ink2 }); }); }
  // powers modulo m (m < 2^26)
  function powm(b, e, m) { var r = 1; b %= m; while (e > 0) { if (e & 1) r = r * b % m; b = b * b % m; e = Math.floor(e / 2); } return r; }
  function sup(n) { return String(n).split('').map(function (c) { return c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]; }).join(''); }
  // number given by its decimal logarithm as text
  function big10(l) { return l < 6 ? whole(Math.pow(10, l)) : (function () { var e = Math.floor(l), m = Math.pow(10, l - e); return (m < 1.05 ? '' : m.toFixed(1) + ' × ') + '10' + sup(e); })(); }
  // SHA-256 of an ASCII text, as 64 hex digits
  var SHK = [], SHH = []; (function () { var n = 2, f = function (x, p) { var r = Math.pow(x, p); return Math.floor((r - Math.floor(r)) * 4294967296) | 0; }; while (SHK.length < 64) { var ok = true; for (var d = 2; d * d <= n; d++) if (n % d === 0) ok = false; if (ok) { if (SHH.length < 8) SHH.push(f(n, 1 / 2)); SHK.push(f(n, 1 / 3)); } n++; } })();
  function sha(t) {
    var b = t.split('').map(function (c) { return c.charCodeAt(0) & 255; }), L = b.length * 8, H = SHH.slice(), i, k; b.push(128); while (b.length % 64 !== 56) b.push(0); for (i = 7; i >= 0; i--) b.push(i > 3 ? 0 : (L >>> (8 * i)) & 255); var R = function (x, n) { return (x >>> n) | (x << (32 - n)); };
    for (k = 0; k < b.length; k += 64) { var w = [], v = H.slice(); for (i = 0; i < 64; i++) { if (i < 16) w.push((b[k + 4 * i] << 24) | (b[k + 4 * i + 1] << 16) | (b[k + 4 * i + 2] << 8) | b[k + 4 * i + 3]); else { var x = w[i - 15], y = w[i - 2]; w.push((w[i - 16] + (R(x, 7) ^ R(x, 18) ^ (x >>> 3)) + w[i - 7] + (R(y, 17) ^ R(y, 19) ^ (y >>> 10))) | 0); } var t1 = (v[7] + (R(v[4], 6) ^ R(v[4], 11) ^ R(v[4], 25)) + ((v[4] & v[5]) ^ (~v[4] & v[6])) + SHK[i] + w[i]) | 0, t2 = ((R(v[0], 2) ^ R(v[0], 13) ^ R(v[0], 22)) + ((v[0] & v[1]) ^ (v[0] & v[2]) ^ (v[1] & v[2]))) | 0; v = [(t1 + t2) | 0, v[0], v[1], v[2], (v[3] + t1) | 0, v[4], v[5], v[6]]; } H = H.map(function (h, i) { return (h + v[i]) | 0; }); }
    return H.map(function (h) { return ('00000000' + (h >>> 0).toString(16)).slice(-8); }).join('');
  }
  /* Series map */
  var SER_PART = 3;
  var SER_SLUGS = ['letters-in-disguise', 'crack-a-cipher-yourself', 'the-cipher-nobody-could-read', 'the-machine-with-rotors', 'scrambled-by-computer', 'a-lock-that-anyone-can-close', 'the-fingerprint-of-a-file', 'passwords-and-people', 'through-the-side-door', 'after-the-quantum-computer'];
  var SER_PARTS = [
    ['Letters in Disguise', 'Caesar, a strip of leather and the number of keys.'],
    ['Crack a Cipher Yourself', 'How letters give themselves away.'],
    ['The Cipher Nobody Could Read', 'Keywords, their downfall, and the one perfect method.'],
    ['The Machine with Rotors', 'Enigma and the people who broke it.'],
    ['Scrambled by Computer', 'Bits, rounds and the cipher in your telephone.'],
    ['A Lock That Anyone Can Close', 'Public keys: a secret between strangers.'],
    ['The Fingerprint of a File', 'Hash functions, digital signatures and chains of blocks.'],
    ['Passwords and People', 'How they are stolen, guessed and protected.'],
    ['Through the Side Door', 'Why good codes fail all the same.'],
    ['After the Quantum Computer', 'New riddles, and proofs that give nothing away.']
  ];
  var SER_SHORT = ['Disguise', 'Cracking', 'Keywords', 'Enigma', 'Computers', 'Public keys', 'Fingerprints', 'Passwords', 'Side doors', 'The future'];
  var SER_GROUPS = [[0, '#d97706', 'Amber: pencil and paper (Parts 1–3).'], [3, '#dc2626', 'Red: machines (4–5).'], [5, '#2563eb', 'Blue: the age of networks (6–10).']];
  FIG['fig-ks-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Keywords', color: '#7c3aed' }, { name: 'Break-in', color: '#dc2626' }, { name: 'Perfection', color: '#16a34a' }];
  var EVENTS = [
    { year: '1553', icon: '🗝️', era: 0, sec: 1, title: 'Bellaso’s keyword', text: 'Every letter gets its own shift.' },
    { year: '1586', icon: '📚', era: 0, sec: 1, title: 'Vigenère’s book', text: 'Describes many ciphers and gets the name for one by somebody else.' },
    { year: '1854', icon: '🤫', era: 1, sec: 4, title: 'Babbage keeps silent', text: 'The indecipherable cipher is broken in secret.' },
    { year: '1863', icon: '🎖️', era: 1, sec: 4, title: 'Kasiski publishes', text: 'Repetitions reveal the length of the keyword.' },
    { year: '1917', icon: '🎞️', era: 2, sec: 6, title: 'The random tape', text: 'Gilbert Vernam mixes messages with a punched paper tape.' },
    { year: '1943', icon: '♻️', era: 1, sec: 6, title: 'Used twice', text: 'The United States begins to read Soviet messages with reused pads.' },
    { year: '1949', icon: '✅', era: 2, sec: 6, title: 'Proved perfect', text: 'Claude Shannon shows that the one-time pad gives nothing away.' }
  ];
  FIG['fig-ks3-timeline'] = function (figEl) {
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
  function vig(t, k, sg) { var i = 0; return t.toUpperCase().replace(/[A-Z]/g, function (c) { return ABC[(num26(c) + sg * num26(k[i++ % k.length]) + 26) % 26]; }); }
  /* Figure: key */
  FIG['fig-ks3-key'] = function (figEl) { mk(figEl, function (q) {
    var K = ['D', 'NO', 'LEMON', 'LIGHTHOUSE', 'THEQUICKBROWNFOXJUMPSOVER'];
    fig(q, 'ks3-key', { k: 2 }, [['p', 'k', ['D', 'NO', 'LEMON', 'LIGHTHOUSE', 'THEQUICKBROWN…']]], function (s, out) {
      var W = wid(s), n = W > 560 ? 25 : 17, cw = Math.min(25, (W - 64) / n), k = K[s.k], m = only('NEVER SEE THE SEVEN GREEN TREES').slice(0, n), c = vig(m, k, 1), h = canvas(s, 330, 'Encrypting with a keyword'), x0 = 54 + Math.max(0, (h.W - 64 - n * cw) / 2); [['key', 0], ['text', 1], ['secret', 2]].forEach(function (r) { txt(h.svg, x0 - 8, 6 + cw * 0.7 + r[1] * (cw + 6), r[0], { size: 12, fill: h.c.muted, anchor: 'end' }); }); for (var i = 0; i < n; i++) { var e = m[i] === 'E'; tile(h.svg, x0 + i * cw, 6, cw, k[i % k.length], PURPLE, h.c.ink, Math.floor(i / k.length) % 2 ? 0.16 : 0.38); tile(h.svg, x0 + i * cw, 12 + cw, cw, m[i], e ? RED : h.c.muted, h.c.ink, e ? 0.5 : 0.15); tile(h.svg, x0 + i * cw, 18 + 2 * cw, cw, c[i], e ? RED : AMBER, h.c.ink, e ? 0.5 : 0.25); } var a = per(count26(vig(SAMP, k, 1))), o = wide({ L: 54, R: h.W - 14, T: 112, B: 294 }, h.W, 720, 54), ob = { x0: 0, x1: 26, y0: 0, y1: 14, xt: [], yt: [0, 5, 10].map(function (v) { return [v, v + '%']; }), xl: '' }; for (var z in ob) o[z] = ob[z]; var hh = { svg: h.svg, fs: h.fs, c: h.c, o: o, ax: axes(h.svg, h.c, h.fs, o) }; letterBars(hh, a, null, AMBER); hline(h.svg, hh.ax, o, 100 / 26, h.c.muted); var fc = {}; for (i = 0; i < n; i++) if (m[i] === 'E') fc[c[i]] = 1; var nE = Object.keys(fc).length; say(out, 'The letter E (red) has ' + (nE === 1 ? 'always the <strong>same</strong> disguise' : '<strong>' + nE + ' different disguises</strong>') + ' here. Most frequent sign in a long text: ' + maxOf(a).toFixed(1) + '% (in plain English 12.7).<br>' + (k.length === 1 ? 'One letter as a key: that is Caesar’s cipher.' : k.length > 9 ? 'The mountains are worn away. Counting alone no longer helps.' : 'The mountains get flatter.'), 'Below: frequency of the secret letters in a text of ' + only(SAMP).length + ' letters. Dashed: pure chance.');
    });
  }); };

  /* Figure: length */
  FIG['fig-ks3-length'] = function (figEl) { mk(figEl, function (q) {
    var K = ['HARBOUR', 'STORM', 'NIGHTWATCH'];
    fig(q, 'ks3-length', { k: 0, n: 1, L: 540 }, [['p', 'k', ['Message A', 'Message B', 'Message C']], ['s', 'n', 'Assumed length', 1, 21, 1, ''], ['s', 'L', 'Letters intercepted', 60, 540, 20, '']], function (s, out) {
      var t = vig(only(SAMP), K[s.k], 1).slice(0, s.L), ic = function (n) { var S = 0; for (var a = 0; a < n; a++) { var c = new Array(26).fill(0), m = 0; for (var i = a; i < t.length; i += n) { c[num26(t[i])]++; m++; } if (m > 1) S += sum(c.map(function (v) { return v * (v - 1); })) / (m * (m - 1)); } return 100 * S / n; }, h = chart(s, 290, 'Share of equal pairs by assumed key length', { x0: 0.4, x1: 21.6, y0: 0, y1: 10, xt: [1, 5, 10, 15, 20].map(function (v) { return [v, v]; }), yt: [0, 2, 4, 6, 8].map(function (v) { return [v, v + '%']; }), xl: 'assumed length of the keyword' }), w = h.ax.X(1) - h.ax.X(0), R = K[s.k].length; for (var n = 1; n <= 21; n++) { var v = Math.min(10, ic(n)); box(h.svg, h.ax.X(n) - w * 0.38, h.ax.Y(v), w * 0.76, h.o.B - h.ax.Y(v), n === s.n ? RED : BLUE, n === s.n ? 0.95 : 0.55); } hline(h.svg, h.ax, h.o, 6.6, GREEN); hline(h.svg, h.ax, h.o, 3.85, h.c.muted); txt(h.svg, h.o.L + 6, h.ax.Y(6.6) - 6, 'as in real language', { size: h.fs(10.5), fill: GREEN, anchor: 'start', weight: 600 }); txt(h.svg, h.o.L + 6, h.ax.Y(8.9), 'two letters equal, in per cent of cases', { size: h.fs(10.5), fill: h.c.muted, anchor: 'start' }); say(out, 'With length ' + s.n + ': <strong>' + ic(s.n).toFixed(1) + '%</strong>. ' + (s.n === R ? '<strong>That is it.</strong> The keyword has ' + R + ' letters.' : s.n % R === 0 ? 'High too, but it is a multiple: the smallest peak counts.' : 'Like chance. Look for a tall bar.'), s.L < 200 ? 'With little text the bars tremble. Chance easily feigns a peak.' : 'The mixture of several shifts looks random. Only if all letters with the same shift are together does the language show.');
    });
  }); };

  /* Figure: column */
  FIG['fig-ks3-column'] = function (figEl) { mk(figEl, function (q) {
    var K = 'STORM';
    fig(q, 'ks3-column', { c: 0, k: 0, g: [0, 0, 0, 0, 0] }, [['p', 'c', ['1st letter', '2nd', '3rd', '4th', '5th']], ['s', 'k', 'Turn by', 0, 25, 1, function (v) { return v + ' (' + ABC[v] + ')'; }], ['a', ['Solve this one', 'Start again'], function (s, i) { if (i) { s.g = [0, 0, 0, 0, 0]; s.k = 0; } else { s.g[s.c] = num26(K[s.c]); s.k = s.g[s.c]; } var e = document.getElementById('ks3-column-k'); if (e) e.value = s.k; }]], function (s, out) {
      if (s.lc !== s.c) { if (s.lc !== undefined) { s.k = s.g[s.c]; var e = document.getElementById('ks3-column-k'); if (e) e.value = s.k; setVal(s._q, 'ks3-column-k', s.k + ' (' + ABC[s.k] + ')'); } s.lc = s.c; } s.g[s.c] = s.k; var pl = only(SAMP).slice(0, 545), t = vig(pl, K, 1), a = '', i; for (i = s.c; i < t.length; i += 5) a += t[i]; var f = per(count26(a)), b = f.map(function (_, i) { return f[(i + s.k) % 26]; }), h = canvas(s, 350, 'Turning one letter of the key'), o = wide({ L: 54, R: h.W - 14, T: 14, B: 180 }, h.W, 720, 54), ob = { x0: 0, x1: 26, y0: 0, y1: 21, xt: [], yt: [0, 5, 10, 15, 20].map(function (v) { return [v, v + '%']; }), xl: '' }; for (var z in ob) o[z] = ob[z]; var hh = { svg: h.svg, fs: h.fs, c: h.c, o: o, ax: axes(h.svg, h.c, h.fs, o) }; letterBars(hh, b, FQ, BLUE); var key1 = s.g.map(function (v) { return ABC[v]; }).join(''), d = vig(t, key1, -1), W = h.W, n = W > 560 ? 30 : 20, cw = Math.min(21, (W - 14) / n), x0 = (W - n * cw) / 2; for (i = 0; i < n * (W > 560 ? 5 : 5); i++) { var ok = s.g[i % 5] === num26(K[i % 5]), cur = i % 5 === s.c; tile(h.svg, x0 + (i % n) * cw, 212 + Math.floor(i / n) * (cw + 3), cw, d[i], cur ? AMBER : ok ? GREEN : h.c.muted, h.c.ink, cur ? 0.45 : 0.16); } var R = s.g.filter(function (v, i) { return v === num26(K[i]); }).length, match = 100 - sum(b.map(function (v, i) { return Math.abs(v - FQ[i]); })) / 2; say(out, 'Key so far: <strong>' + key1 + '</strong>. Agreement of this column with English: ' + Math.round(match) + '%.<br>' + (R === 5 ? '<strong>Solved.</strong> The keyword was STORM, and it took fewer than 130 attempts.' : s.g[s.c] === num26(K[s.c]) ? 'This letter is right. On to the next one.' : 'Slide until the blue bars fill the grey ones.'), 'Every fifth letter (amber) has the same shift: a small Caesar cipher of its own.');
    });
  }); };

  /* Figure: pad */
  FIG['fig-ks3-pad'] = function (figEl) { mk(figEl, function (q) {
    var N = 30, r = warm(21), K1 = [], K2 = [], A = [], B = [], i, j; for (j = 0; j < N; j++) { K1.push([]); K2.push([]); A.push([]); B.push([]); for (i = 0; i < N; i++) { K1[j].push(r() < 0.5 ? 1 : 0); K2[j].push(r() < 0.5 ? 1 : 0); var x = i - 14.5, y = j - 14.5, R = Math.hypot(x, y); A[j].push((Math.abs(R - 11.5) < 1.5 || (Math.hypot(x + 4.5, y + 4) < 1.8) || (Math.hypot(x - 4.5, y + 4) < 1.8) || (Math.abs(Math.hypot(x, y - 0.5) - 6.3) < 1 && y > 2.5)) ? 1 : 0); B[j].push((Math.abs(x) < 1.6 && y > -11 && y < 12) || (y > -11 && y < -2 && Math.abs(x) < (y + 11) * 1.15 && Math.abs(x) > (y + 11) * 1.15 - 3) || (y > 9 && y < 12 && Math.abs(x) < 7) ? 1 : 0); } }
    fig(q, 'ks3-pad', { k: 0, e: 0 }, [['p', 'k', ['Same key twice', 'A new key each time']], ['s', 'e', 'Share of key known', 0, 100, 5, '%']], function (s, out) {
      var W = wid(s), big = W >= 560, cs = big ? Math.min(6.4, (W - 50) / 3 / N) : Math.min(5.1, (W - 20) / 2 / N), h = canvas(s, big ? N * cs + 36 : 2 * (N * cs + 32), 'Two encrypted pictures and their sum'), k2 = s.k ? K2 : K1, P = [[(h.W - (big ? 3 : 2) * N * cs - (big ? 32 : 12)) / 2, 22]]; P.push([P[0][0] + N * cs + (big ? 16 : 12), 22]); P.push(big ? [P[1][0] + N * cs + 16, 22] : [(h.W - N * cs) / 2, 22 + N * cs + 30]); var kn = function (i, j) { return ((i * 7 + j * 13) % 20) * 5 < s.e; }, ink = '#1e293b', bg = '#f1f5f9'; pic(h.svg, P[0][0], P[0][1], N, N, cs, function (i, j) { var v = A[j][i] ^ K1[j][i]; if (kn(i, j)) v = A[j][i]; return v ? ink : bg; }); pic(h.svg, P[1][0], P[1][1], N, N, cs, function (i, j) { var v = B[j][i] ^ k2[j][i]; if (kn(i, j) && !s.k) v = B[j][i]; return v ? ink : bg; }); pic(h.svg, P[2][0], P[2][1], N, N, cs, function (i, j) { return (A[j][i] ^ K1[j][i] ^ B[j][i] ^ k2[j][i]) ? '#b91c1c' : '#fff7ed'; }); ['message 1, encrypted', 'message 2, encrypted', 'where do they differ?'].forEach(function (t, i) { txt(h.svg, P[i][0], P[i][1] - 7, t, { size: big ? 12 : 11, fill: h.c.muted, anchor: 'start' }); }); say(out, s.k ? 'Two keys: the comparison shows <strong>nothing but noise</strong>. Nobody will ever read this.' : '<strong>Both pictures shine through.</strong> Where the key was the same it cancels out, and what remains is face plus arrow.', (s.e ? 'Where the attacker knows points of the key, the picture appears' + (s.k ? ' in the first message only.' : ' in both messages.') : 'Each point is turned over or not according to a random digit of the key.'));
    });
  }); };

  FIG['fig-quiz-ks3'] = function (figEl) { quiz(figEl, [
    ['What does a keyword do?', 'Each letter is shifted by a different amount', 'It opens the letter', 'It makes the text shorter', 'It hides the spaces', 'So E no longer has just one disguise.'],
    ['Who really invented the Vigenère cipher?', 'Giovan Battista Bellaso', 'Blaise de Vigenère', 'Julius Caesar', 'Claude Shannon', 'In 1553.'],
    ['What reveals the length of the keyword?', 'Repetitions at regular distances', 'The first letter', 'The paper size', 'The number of spaces', 'Babbage and Kasiski noticed it.'],
    ['What is the index of coincidence?', 'How often two letters taken at random are equal', 'How often a code is broken', 'The number of keys', 'A page number', 'In English 6.6 per cent, in random text 3.8.'],
    ['What remains once the length is known?', 'Several simple Caesar ciphers', 'Nothing', 'An even harder puzzle', 'A one-time pad', 'One per letter of the key.'],
    ['Which method is provably perfect?', 'The one-time pad', 'The Caesar cipher', 'The Enigma', 'A long keyword', 'Shannon proved it in 1949.'],
    ['What are its conditions?', 'Key random, as long as the text, used once', 'Key short and easy to remember', 'Key known to everybody', 'Key made only of vowels', 'Each of the three is essential.'],
    ['What happens if a pad is used twice?', 'The key cancels out, and both messages shine through', 'Nothing', 'It becomes twice as safe', 'The text vanishes', 'That is how the Venona messages were read.'],
    ['Why is the pad used so rarely?', 'A key as long as everything to be said must be exchanged first', 'It is forbidden', 'It is too easy to break', 'It needs a quantum computer', 'Getting it across is the hard part.'],
    ['Why did Babbage not publish?', 'Presumably the state wanted to keep the advantage', 'The solution was wrong', 'Paper was too expensive', 'Nobody asked', 'In this trade one keeps quiet about success.']
  ]); };
})();
