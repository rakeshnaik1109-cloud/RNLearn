/* ==========================================================================
   RNLearn — Seeing Inside the Body: From X-Rays to MRI | Following the Sugar, Part 5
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
  var SER_PART = 5;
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
  var ERAS = [{ name: 'Antimatter', color: '#7c3aed' }, { name: 'Sugar', color: '#d97706' }, { name: 'Scanners', color: '#2563eb' }];
  var EVENTS = [
    { year: '1927', icon: '🍬', era: 1, sec: 4, title: 'Hungry tumours', text: 'Otto Warburg measures how much sugar tumours use.' },
    { year: '1932', icon: '☁️', era: 0, sec: 1, title: 'A trail the wrong way round', text: 'Carl Anderson sees a positron in a cloud chamber.' },
    { year: '1951', icon: '🧠', era: 0, sec: 1, title: 'Two crystals', text: 'In Boston brain tumours are located with two detectors for the first time.' },
    { year: '1973', icon: '⭕', era: 2, sec: 3, title: 'The ring', text: 'The first PET scanners are built.' },
    { year: '1976', icon: '✈️', era: 1, sec: 4, title: 'Sugar by jet', text: 'FDG is given to a person for the first time.' },
    { year: '2001', icon: '🤝', era: 2, sec: 7, title: 'PET and CT', text: 'Devices that can do both come into hospitals.' },
    { year: '2018', icon: '🧍', era: 2, sec: 6, title: 'The whole body', text: 'A scanner two metres long takes pictures of everything at once.' }
  ];
  FIG['fig-sb5-timeline'] = function (figEl) {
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
  /* Figure: pairs */
  FIG['fig-sb5-pairs'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'sb5-pairs', { n: 4, e: 15, sd: 1 }, [['s', 'n', 'Pairs', 0, 10, 1, function (v) { return [1, 5, 20, 50, 200, 500, 1500, 4000, 10000, 30000, 100000][v].toLocaleString('en'); }], ['s', 'e', 'False pairs', 0, 60, 5, '%'], ['a', ['Again'], function (s) { s.sd++; }]], function (s, out) {
      var N = [1, 5, 20, 50, 200, 500, 1500, 4000, 10000, 30000, 100000][s.n], r = warm(s.sd * 3), h = two(s, 290, 'Lines in the ring and calculated picture', null, null), o = h.A.o, R = Math.min((o.R - o.L) / 2, (o.B - o.T) / 2 + 14), cx = (o.L + o.R) / 2, cy = (o.T + o.B) / 2 + 8, sp = [[-0.25, -0.2, 0.06, 0.5], [0.3, 0.12, 0.05, 0.3], [0.02, 0.38, 0.03, 0.2]], n = 38, na = 30, nt = 38, S = [], i, j, hit = function () { var bad = r() < s.e / 100, x, y, a; if (bad) { a = r() * Math.PI; return [a, (r() * 2 - 1) * 0.75]; } var u = r(), k = u < 0.5 ? 0 : u < 0.8 ? 1 : 2; x = sp[k][0] + gauss(r) * sp[k][2]; y = sp[k][1] + gauss(r) * sp[k][2]; a = r() * Math.PI; return [a, x * Math.cos(a) + y * Math.sin(a) + gauss(r) * 0.02]; }; for (i = 0; i < na * nt; i++) S.push(0); for (i = 0; i < 48; i++) { var b = i / 48 * 2 * Math.PI; shape(h.svg, [[R, -0.055], [R, 0.055], [R + 11, 0.055], [R + 11, -0.055]].map(function (p) { return [cx + p[0] * Math.cos(b + p[1]), cy + p[0] * Math.sin(b + p[1])]; }), { fill: '#94a3b8' }); } var m = Math.min(N, 20000), w = Math.max(0.25, 1.6 - 0.22 * s.n); for (i = 0; i < m; i++) { var q1 = hit(), a = q1[0], t = q1[1]; if (i < 220) { var L = Math.sqrt(Math.max(0, 1 - t * t)); line(h.svg, cx + R * (t * Math.cos(a) - L * Math.sin(a)), cy + R * (t * Math.sin(a) + L * Math.cos(a)), cx + R * (t * Math.cos(a) + L * Math.sin(a)), cy + R * (t * Math.sin(a) - L * Math.cos(a)), AMBER, w); } var k = Math.min(nt - 1, Math.max(0, Math.floor((t + 1) / 2 * nt))); S[Math.floor(a / Math.PI * na) * nt + k]++; } if (N > m) for (i = 0; i < S.length; i++) { S[i] = S[i] * N / m + gauss(r) * 0; } var F = []; for (j = 0; j < na; j++) for (i = 0; i < nt; i++) { var z = S[j * nt + i] / 4; for (k = 0; k < nt; k++) if ((i - k) % 2) z -= S[j * nt + k] / (Math.PI * Math.PI * (i - k) * (i - k)); F.push(z); } var G1 = F.map(function (v, i) { var c = i % nt; return 0.5 * v + 0.25 * (c ? F[i - 1] : 0) + 0.25 * (c < nt - 1 ? F[i + 1] : 0); }), V = [], mx = 0; for (j = 0; j < n; j++) for (i = 0; i < n; i++) { var x = (i + 0.5) / n * 2 - 1, y = (j + 0.5) / n * 2 - 1; z = 0; if (x * x + y * y < 0.92) for (k = 0; k < na; k++) { var an = (k + 0.5) / na * Math.PI, tt = Math.floor((x * Math.cos(an) + y * Math.sin(an) + 1) / 2 * nt); z += G1[k * nt + Math.min(nt - 1, tt)]; } V.push(z); mx = Math.max(mx, z); } var p = h.B.o, c = Math.floor(Math.min((p.R - p.L) / n, (p.B - p.T + 20) / n) * 2) / 2, X0 = (p.L + p.R) / 2 - n * c / 2, Y0 = (p.T + p.B) / 2 + 8 - n * c / 2; pic(h.svg, X0, Y0, n, n, c, function (i, j) { return glow(V[j * n + i] / mx); }); say(out, '<strong>' + whole(N) + ' pair' + (N > 1 ? 's' : '') + '</strong>.' + (N > 220 ? ' On the left only 220 of them are drawn.' : '') + '<br>' + (s.n < 1 ? 'Somewhere on this line, but where?' : s.n < 4 ? 'The first crossings. But one cannot be sure of anything yet.' : s.n < 7 ? 'Spots begin to emerge from the noise. How many are there?' : s.e > 40 ? 'Many pairs, but the false ones lay a haze over it.' : '<strong>Three spots</strong> of different strength are clear to see.'), 'Left: ring of detectors with lines between pairs of flashes. Right: picture calculated from them. Real scans collect many millions.');
    });
  }); };

  /* Figure: sugar */
  FIG['fig-sb5-sugar'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'sb5-sugar', { t: 60, f: 6, m: [0] }, [['s', 't', 'Waiting time', 0, 120, 5, 'min'], ['s', 'f', 'Last meal', 0, 12, 1, function (v) { return v ? v + ' h ago' : 'just now'; }], ['t', 'm', ['Ran to the bus']]], function (s, out) {
      var nx = 30, ny = 72, c = Math.min(fit(s, nx, 4.5), 4.5), h = canvas(s, ny * c + 10, 'Body seen from the front with glowing organs'), g = 1 - Math.exp(-s.t / 35), w = Math.exp(-s.t / 30), ins = Math.exp(-s.f / 2.5), E = [[0, 5, 4, 5, 0, 1.15 * (1 - 0.45 * ins), 1], [1.5, 20, 2.6, 3, 0.4, 0.25 + 0.55 * ins, 1], [0, 46, 2.4, 2.2, 0, 1.6 * (1 - Math.exp(-s.t / 60)), 0], [3.4, 27.5, 4, 3, 0, 0.32, 1], [-4, 33, 1.5, 2.4, 0.2, 0.45, 1], [4, 33, 1.5, 2.4, -0.2, 0.45, 1], [-4.3, 19, 1.5, 1.5, 0, 1.05 * (1 - 0.65 * ins), 1], [3.2, 30, 1, 1, 0, 0.9 * (1 - 0.65 * ins), 1]], bodyp = [[0, 5, 4.6, 5.8], [0, 11, 2, 3], [0, 23, 8, 10.5], [0, 36, 7, 8], [0, 44, 7.5, 5], [-3.8, 56, 2.9, 14], [3.8, 56, 2.9, 14], [-9.6, 27, 1.7, 13], [9.6, 27, 1.7, 13]], r = warm(3), leg = (s.m[0] ? 0.75 : 0.06) + 0.45 * ins, V = function (i, j) { var x = i + 0.5 - nx / 2, y = j + 0.5, v = -1; bodyp.forEach(function (b, k) { if (Math.pow((x - b[0]) / b[2], 2) + Math.pow((y - b[1]) / b[3], 2) < 1) v = Math.max(v, 0.07 + 0.28 * w + (k > 4 ? leg * g * (k > 6 ? 0.5 : 1) : 0.25 * ins * g)); }); if (v < 0) return -1; E.forEach(function (e, k) { var X = x - e[0], Y = y - e[1], d = Math.pow(X / e[2], 2) + Math.pow(Y / e[3], 2); v += e[5] * (k === 2 ? 1 : g) * Math.exp(-d * 1.1) * (k === 1 ? (d > 0.25 ? 1 : 0.5) : 1); }); return v + 0.03 * gauss(r); }; var x0 = h.W > 520 ? h.W / 2 - nx * c - 30 : 20; pic(h.svg, x0, 4, nx, ny, c, function (i, j) { var v = V(i, j); return v < 0 ? h.c.surface : grey(1 - v * 0.95); }); var lx = x0 + nx * c + 14, L = [[5, 'brain'], [19, 'tumour in the lung', RED], [20.5 + 3, 'heart'], [30, 'small tumour', RED], [35, 'kidneys'], [46, 'bladder'], [58, 'leg muscles']]; L.forEach(function (l) { txt(h.svg, lx, 4 + l[0] * c + 4, l[1], { size: h.fs(11), fill: l[2] || h.c.ink2, anchor: 'start', weight: l[2] ? 700 : 400 }); }); var tb = 1.05 * (1 - 0.65 * ins) * g / (0.07 + 0.28 * w + 0.25 * ins * g); say(out, 'The tumour in the lung shines <strong>' + tb.toFixed(1) + ' times</strong> as brightly as its surroundings.<br>' + (s.t < 25 ? 'Too early: the sugar is still in the blood everywhere.' : s.f < 4 ? 'The stomach was full: insulin drives the sugar into muscles and heart, and the tumour fades.' : s.m[0] ? 'The legs have been working and glow. Next time sit still!' : '<strong>A good picture.</strong> Brain, kidneys and bladder always glow. One has to know that.'), 'Dark: much sugar. Simplified figure with invented values, seen from the front.');
    });
  }); };

  /* Figure: clock */
  FIG['fig-sb5-clock'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'sb5-clock', { i: 0, d: 60, a: 10 }, [['p', 'i', ['Fluorine-18', 'Carbon-11', 'Oxygen-15', 'Gallium-68']], ['s', 'd', 'Chemistry and journey', 0, 300, 5, 'min'], ['s', 'a', 'Made', 1, 100, 1, 'GBq']], function (s, out) {
      var T = [109.8, 20.4, 2.04, 67.7][s.i], f = function (t) { return s.a * 1000 * Math.pow(0.5, t / T); }, v = f(s.d), L = Math.log10, dose = [350, 500, 800, 150][s.i], n = Math.floor(v / dose), h = chart(s, 270, 'Activity against time', { x0: 0, x1: 300, y0: 0, y1: 5.1, yt: [[0, '1'], [1, '10'], [2, '100'], [3, '1,000'], [4, '10,000'], [5, '100,000']], xl: 'minutes', yl: 'MBq' }); box(h.g, h.ax.X(0), h.ax.Y(L(dose)), h.o.R - h.o.L, h.o.B - h.ax.Y(L(dose)), RED, 0.08); hline(h.svg, h.ax, h.o, L(dose), RED); txt(h.svg, h.o.R - 6, h.ax.Y(L(dose)) + 15, 'not enough for one patient', { size: h.fs(10), fill: RED, anchor: 'end' }); crv(h, function (t) { var y = L(f(t)); return y < 0 ? NaN : y; }, BLUE, 3, null, 500); mark(h, s.d, Math.max(0, L(v)), BLUE); say(out, 'After ' + s.d + ' minutes <strong>' + (v < 1 ? 'practically nothing' : whole(Number(v.toPrecision(2))) + ' MBq') + '</strong> is left: enough for <strong>' + n + '</strong> ' + (n === 1 ? 'patient' : 'patients') + '.<br>' + (s.i === 2 ? 'Two minutes of half-life: the accelerator must stand right next to the scanner.' : s.i === 1 ? 'Carbon-11 needs a cyclotron in the same building.' : s.i === 3 ? 'Gallium-68 is milked from a generator in the hospital and needs no accelerator.' : n > 5 ? 'Enough for a round trip to several hospitals.' : 'Shorten the way or make more.'), 'Logarithmic scale. Needed per patient: ' + dose + ' MBq (rounded).');
    });
  }); };

  /* Figure: tof */
  FIG['fig-sb5-tof'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'sb5-tof', { e: 400, x: 8 }, [['s', 'e', 'Error of the stopwatch', 10, 1500, 10, 'ps'], ['s', 'x', 'Place of the decay', -18, 18, 1, 'cm']], function (s, out) {
      var h = two(s, 260, 'Ring with decay and likely places', null, { x0: -25, x1: 25, y0: 0, y1: 1.1, xl: 'place along the line, cm', yt: [], yl: 'likelihood' }), o = h.A.o, R = Math.min((o.R - o.L) / 2 - 12, (o.B - o.T) / 2 + 4), cx = (o.L + o.R) / 2, cy = (o.T + o.B) / 2 + 6, u = R / 40, i; el('circle', { cx: cx, cy: cy, r: R + 5, fill: 'none', stroke: '#94a3b8', 'stroke-width': 10 }, h.svg); el('ellipse', { cx: cx, cy: cy, rx: 20 * u, ry: 14 * u, fill: '#fde68a', 'fill-opacity': 0.4, stroke: h.c.ink2 }, h.svg); var sg = s.e * 0.03 / 2 / 2.355, den = function (x) { return Math.exp(-Math.pow((x - s.x) / sg, 2) / 2); }; for (i = 0; i < 80; i++) { var x = -40 + i, v = Math.abs(x + 0.5) > 20 ? 0 : den(x + 0.5); line(h.svg, cx + x * u, cy, cx + (x + 1.05) * u, cy, v > 0.04 ? RED : h.c.muted, v > 0.04 ? 2 + 6 * v : 1.2); } dot(h.svg, cx + s.x * u, cy, 5, h.c.ink, '#fff'); dot(h.svg, cx - R, cy, 7, AMBER); dot(h.svg, cx + R, cy, 7, AMBER); crv(h.B, function (x) { return Math.abs(x) > 20 ? 0 : den(x); }, RED, 3, null, 600); box(h.B.g, h.B.ax.X(-20), h.B.o.T, h.B.ax.X(40) - h.B.ax.X(0), h.B.o.B - h.B.o.T, AMBER, 0.08); var dt = Math.abs(s.x) * 2 / 0.03, wd = s.e * 0.015; say(out, 'The flash on the ' + (s.x >= 0 ? 'right' : 'left') + ' comes <strong>' + Math.round(dt) + ' ps</strong> earlier. Uncertainty of the place: <strong>' + (wd < 10 ? wd.toFixed(1) : Math.round(wd)) + ' cm</strong>.<br>' + (s.e > 1200 ? 'Hardly better than not measuring the time at all.' : s.e > 300 ? 'The line has shrunk to a piece: fewer pairs are needed for the same picture.' : s.e > 30 ? 'As in the best scanners of today, or better.' : '<strong>So one would see each decay directly</strong>, without any calculation. That is the dream.'), '1 ps is a trillionth of a second. Light travels 0.3 millimetres in this time.');
    });
  }); };

  FIG['fig-quiz-sb5'] = function (figEl) { quiz(figEl, [
    ['What is a positron?', 'The antiparticle of the electron', 'A heavy proton', 'A light ray', 'A kind of sugar', 'The same mass, opposite charge.'],
    ['What happens when a positron meets an electron?', 'Both vanish, and two gamma rays fly off', 'They stick together for ever', 'Nothing', 'They become a proton', 'In opposite directions.'],
    ['How does a PET scanner find the place?', 'From pairs of simultaneous flashes', 'With a camera', 'By sound', 'With a magnet', 'Each pair gives a line.'],
    ['Why is sugar used?', 'Tumours consume a great deal of it', 'It tastes good', 'It glows by itself', 'It is white', 'The Warburg effect.'],
    ['What makes FDG gather in cells?', 'It gets stuck during digestion', 'It is sticky', 'It is heavy', 'It is magnetic', 'The cell takes it for sugar.'],
    ['Why should one fast before?', 'Otherwise muscles and heart take up the sugar', 'To be light', 'Against nausea', 'For the sake of the CT', 'Insulin drives sugar into the muscles.'],
    ['What is the half-life of fluorine-18?', '110 minutes', '110 days', '2 seconds', '5,730 years', 'The next day it is gone.'],
    ['Which organs always glow?', 'Brain and bladder', 'Hair and nails', 'Bones and teeth', 'None', 'The brain needs sugar, and the kidneys remove what is left.'],
    ['What does measuring the time of flight bring?', 'It narrows the place on the line', 'It warms the patient', 'It makes the scanner quieter', 'Nothing', 'Light needs 33 picoseconds per centimetre.'],
    ['Why is PET combined with CT?', 'PET shows function, CT anatomy', 'To save electricity', 'Because both are loud', 'For the colour', 'So one knows where the spot lies.']
  ]); };
})();
