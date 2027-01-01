/* ==========================================================================
   RNLearn — How Structures Stand | Triangles Build Bridges, Part 5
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
  var SER_PART = 5;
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
  var ERAS = [{ name: 'Wood', color: '#d97706' }, { name: 'Iron and steel', color: '#6b7280' }, { name: 'Calculation', color: '#2563eb' }];
  var EVENTS = [
    { year: '1570', icon: '📖', era: 0, sec: 1, title: 'Palladio’s trusses', text: 'Four drawings of wooden bridges appear in print.' },
    { year: '1758', icon: '🪵', era: 0, sec: 3, title: 'Carpenters', text: 'The Grubenmann brothers build covered bridges in Switzerland with spans of almost 60 metres.' },
    { year: '1844', icon: '🚂', era: 1, sec: 4, title: 'Pratt’s patent', text: 'Long bars are pulled, short ones pushed.' },
    { year: '1847', icon: '🧮', era: 2, sec: 4, title: 'Whipple’s book', text: 'Now one can calculate every bar.' },
    { year: '1890', icon: '🌉', era: 1, sec: 7, title: 'The Forth Bridge', text: 'In Scotland trains cross 521 metres on steel tubes.' },
    { year: '1907', icon: '⚠️', era: 1, sec: 7, title: 'Quebec', text: 'The largest bridge in the world falls during construction.' },
    { year: '1956', icon: '💻', era: 2, sec: 6, title: 'The computer', text: 'Engineers in the aircraft industry publish what becomes the finite element method.' }
  ];
  FIG['fig-hs5-timeline'] = function (figEl) {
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
  /* Figure: square */
  FIG['fig-hs5-square'] = function (figEl) { mk(figEl, function (q) {
    var T = ['Square', 'Triangle', 'With a diagonal', 'With a board'];
    fig(q, 'hs5-square', { t: 0, p: 30 }, [['p', 't', T], ['s', 'p', 'Push', 0, 100, 1, '%']], function (s, out) {
      var W = wid(s), h = canvas(s, 300, 'Hinged frame being pushed'), a = Math.min(190, W * 0.5), x0 = W / 2 - a / 2 - 10, yb = 268, soft = s.t === 0, th = soft ? s.p / 100 * 1.25 : s.p / 100 * 0.012, A = [x0, yb], B = [x0 + a, yb], D = [x0 + a * Math.sin(th), yb - a * Math.cos(th)], E = [D[0] + a, D[1]], top = s.t === 1 ? [x0 + a / 2 + s.p / 100 * 2, yb - a * 0.866] : D, bars = s.t === 1 ? [[A, B], [B, top], [top, A]] : [[A, B], [B, E], [E, D], [D, A]]; if (s.t === 3) shape(h.svg, [A, B, E, D], { fill: '#d6a25e', 'fill-opacity': 0.7 }); if (s.t === 2) { line(h.svg, B[0], B[1], D[0], D[1], BLUE, 9); } bars.forEach(function (b, i) { line(h.svg, b[0][0], b[0][1], b[1][0], b[1][1], s.t === 1 && i === 2 ? RED : s.t === 1 && i === 1 ? BLUE : h.c.ink2, 9); }); (s.t === 1 ? [A, B, top] : [A, B, E, D]).forEach(function (p) { dot(h.svg, p[0], p[1], 7, AMBER, h.c.ink); }); ground(h.svg, 10, W - 10, yb + 10, h.c.muted); if (s.p) arrow(h.svg, top[0] - 24 - s.p * 0.5, top[1], top[0] - 10, top[1], RED, 5, 12); say(out, ['<strong>It folds.</strong> No bar gets longer or shorter, so nothing resists. Lean: ' + Math.round(deg(th)) + '°.', '<strong>Rigid.</strong> To move the corner one would have to stretch one bar (red) and squeeze the other (blue).', '<strong>Rigid.</strong> The diagonal (here squeezed) makes two triangles of the square.', '<strong>Rigid.</strong> The board acts like many diagonals side by side. That is how the back of a cupboard works.'][s.t], 'All joints are freely movable hinges.');
    });
  }); };

  /* Figure: truss */
  FIG['fig-hs5-truss'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'hs5-truss', { t: 0, x: 3 }, [['p', 't', ['Pratt', 'Howe', 'Warren']], ['s', 'x', 'Lorry', 0, 8, 0.1, '']], function (s, out) {
      var n = 8, N = [], B = [], i, P = []; for (i = 0; i <= n; i++) N.push([i, 0]); if (s.t < 2) { for (i = 1; i < n; i++) N.push([i, 1]); for (i = 0; i < n; i++) B.push([i, i + 1]); var t = function (i) { return n + i; }; for (i = 1; i < n - 1; i++) B.push([t(i), t(i + 1)]); B.push([0, t(1)], [n, t(n - 1)]); for (i = 1; i < n; i++) B.push([i, t(i)]); for (i = 1; i < n - 1; i++) { var l = i < n / 2; if (s.t === 0) B.push(l ? [t(i), i + 1] : [i, t(i + 1)]); else B.push(l ? [i, t(i + 1)] : [t(i), i + 1]); } } else { for (i = 0; i < n; i++) N.push([i + 0.5, 1]); for (i = 0; i < n; i++) B.push([i, i + 1], [i, n + 1 + i], [n + 1 + i, i + 1]); for (i = 0; i < n - 1; i++) B.push([n + 1 + i, n + 2 + i]); } N.forEach(function () { P.push([0, 0]); }); var k = Math.min(n - 1, Math.floor(s.x)), u = s.x - k; P[k][1] -= 40 * (1 - u); P[k + 1][1] -= 40 * u; setVal(s._q, 'hs5-truss-x', Math.round(s.x / n * 100) + '% across'); var R = truss(N, B, P, [0, 1, 2 * n + 1]), W = wid(s), h = canvas(s, 260, 'Truss bridge with forces'), z = Math.min((W - 40) / n, 110), ht = Math.min(z, 84) * (W < 560 ? 1.7 : 1), x0 = W / 2 - n * z / 2, yb = 196, X = function (p) { return [x0 + p[0] * z, yb - p[1] * ht]; }, mx = 0, mi = 0; if (W < 560) ht = 62; B.forEach(function (b, i) { var f = R.F[i], a = X(N[b[0]]), c = X(N[b[1]]); line(h.svg, a[0], a[1], c[0], c[1], Math.abs(f) < 0.3 ? h.c.faint : f > 0 ? RED : BLUE, 2 + Math.min(11, Math.abs(f) / 5)); if (Math.abs(f) > mx) { mx = Math.abs(f); mi = i; } }); N.forEach(function (p) { var a = X(p); dot(h.svg, a[0], a[1], 3.5, h.c.ink); }); foot(h.svg, x0, yb + 3, h.c.ink2); foot(h.svg, x0 + n * z, yb + 3, h.c.ink2); var lx = x0 + s.x * z; box(h.svg, lx - 20, yb - 27, 27, 19, AMBER, 1, h.c.ink); box(h.svg, lx + 8, yb - 21, 13, 13, AMBER, 1, h.c.ink); dot(h.svg, lx - 12, yb - 6, 4.5, h.c.ink); dot(h.svg, lx + 13, yb - 6, 4.5, h.c.ink); txt(h.svg, x0, 20, '■ pulled', { size: 12.5, fill: RED, anchor: 'start', weight: 600 }); txt(h.svg, x0 + 76, 20, '■ pushed', { size: 12.5, fill: BLUE, anchor: 'start', weight: 600 }); var lp = 0; B.forEach(function (b, i) { var dx = Math.abs(N[b[0]][0] - N[b[1]][0]), dy = Math.abs(N[b[0]][1] - N[b[1]][1]); if (dx && dy) lp = Math.max(lp, -R.F[i]); }); say(out, mx < 0.5 ? 'The lorry stands over the support: the bridge hardly notices it.' : 'Greatest force: <strong>' + Math.round(mx) + ' t</strong> of ' + (R.F[mi] > 0 ? 'pull' : 'push') + ' from a lorry of 40 t.<br>' + ['Pratt: the inner slanting bars are mostly pulled. Only the two at the ends are always pushed.', 'Howe: the slanting bars are mostly pushed, the upright ones pulled.', 'Warren: no upright bars. The slanting ones take turns.'][s.t], 'Exactly calculated for hinged joints, without the bridge’s own weight. Thickness of line = force.');
    });
  }); };

  /* Figure: build */
  FIG['fig-hs5-build'] = function (figEl) { mk(figEl, function (q) {
    var N = [], i, K = function (a, b) { return Math.min(a, b) + '-' + Math.max(a, b); }; for (i = 0; i < 7; i++) N.push([i, 0]); for (i = 0; i < 7; i++) N.push([i, 1]); for (i = 1; i < 6; i++) N.push([i, -1]);
    var PRE = [[], [[1, 8], [2, 9], [3, 10], [4, 11], [5, 12], [8, 9], [9, 10], [10, 11], [11, 12], [0, 7], [7, 8], [6, 13], [12, 13]], [[1, 8], [2, 9], [3, 10], [4, 11], [5, 12], [8, 9], [9, 10], [10, 11], [11, 12], [0, 8], [6, 12], [8, 2], [9, 3], [11, 3], [12, 4]], [[0, 14], [14, 15], [15, 16], [16, 17], [17, 18], [18, 6], [1, 14], [2, 15], [3, 16], [4, 17], [5, 18], [14, 2], [15, 3], [17, 3], [18, 4]]], set = function (L) { var o = {}; L.forEach(function (b) { o[K(b[0], b[1])] = 1; }); return o; }, put = function (s, v) { s.p = v; var e = document.getElementById('hs5-build-p'); if (e) e.value = v; setVal(s._q, 'hs5-build-p', v + ' t'); };
    function bars(s) { var B = [], k; for (k = 0; k < 6; k++) B.push([k, k + 1]); for (k in s.b) if (s.b[k]) B.push(k.split('-').map(Number)); return B; }
    function calc(B) { var on = {}, mp = {}, M = [], P = [], fix = []; B.forEach(function (b) { on[b[0]] = on[b[1]] = 1; }); for (var i = 0; i < N.length; i++) if (on[i]) { mp[i] = M.length; M.push(N[i]); P.push([0, i > 0 && i < 6 ? -0.2 : 0]); } fix.push(2 * mp[0], 2 * mp[0] + 1, 2 * mp[6] + 1); var R = truss(M, B.map(function (b) { return [mp[b[0]], mp[b[1]]]; }), P, fix); R.mp = mp; return R; }
    function cap(f, L) { return f > 0 ? 20 : Math.min(20, 20 / (L * L)); }
    function crit(R) { if (!R.ok) return [0, -1]; var m = 1e9, k = -1; R.F.forEach(function (f, i) { if (Math.abs(f) > 1e-5) { var c = cap(f, R.L[i]) / Math.abs(f); if (c < m) { m = c; k = i; } } }); return [m, k]; }
    fig(q, 'hs5-build', { b: set(PRE[2]), sel: -1, p: 8, msg: '' }, [['a', ['Load until it fails', 'Empty', 'Without slanting bars', 'With triangles', 'Below the road'], function (s, i) { s.msg = ''; s.sel = -1; if (i) { s.b = set(PRE[i - 1]); put(s, 8); } else { var c = crit(calc(bars(s)))[0]; put(s, Math.max(1, Math.min(60, Math.floor(c) + 1))); } }], ['s', 'p', 'Load on the road', 0, 60, 1, 't']], function (s, out) {
      var W = wid(s), z = Math.min((W - 44) / 6, 96), H = 24 + 3 * z, h = canvas(s, H, 'Bridge to build yourself'), x0 = W / 2 - 3 * z, y0 = 24 + 1.25 * z, B = bars(s), R = calc(B), c = crit(R), dead = [], cur = B.slice(), ok = R.ok, r = R, g = 0; if (s.p === 0) ok = true; else while (ok && g++ < 30) { var k = crit(r); if (k[0] >= s.p || k[1] < 0) break; dead.push(cur[k[1]]); cur = cur.filter(function (_, i) { return i !== k[1]; }); var usd = {}; cur.forEach(function (b) { usd[b[0]] = usd[b[1]] = 1; }); for (i = 0; i < 7; i++) if (!usd[i]) ok = false; if (!ok) break; r = calc(cur); ok = r.ok; } var sc = s.p * 0.0011, used0 = {}, pos = function (i) { if (!used0.z) { used0.z = 1; B.forEach(function (b) { used0[b[0]] = used0[b[1]] = 1; }); } var p = N[i], dx = 0, dy = 0; if (!ok && used0[i]) { dy = -0.85 * Math.max(0, 1 - Math.pow((p[0] - 3) / 3, 2)) * (p[1] < 0 ? 0.45 : 1); dx = p[1] * 0.25; } else if (ok && r.mp[i] !== undefined && s.p) { dx = r.U[2 * r.mp[i]] * sc; dy = r.U[2 * r.mp[i] + 1] * sc; } return [x0 + (p[0] + dx) * z, y0 - (p[1] + dy) * z]; }; box(h.svg, 0, y0 + 5, x0 + 5, H - y0 - 5, '#a8a29e', 0.45); box(h.svg, x0 + 6 * z - 5, y0 + 5, W - x0 - 6 * z + 5, H - y0 - 5, '#a8a29e', 0.45); box(h.svg, x0 + 5, y0 + 1.35 * z, 6 * z - 10, H - y0 - 1.35 * z, BLUE, 0.25);
      var tot = 0; B.forEach(function (b, i) { if (i > 5) tot += R.L[i]; }); cur.forEach(function (b, i) { var a = pos(b[0]), d = pos(b[1]), f = ok && s.p ? r.F[i] * s.p : 0, L = r.L ? Math.hypot(N[b[0]][0] - N[b[1]][0], N[b[0]][1] - N[b[1]][1]) : 1, u = Math.abs(f) / cap(f, L), road = Math.abs(b[0] - b[1]) === 1 && b[0] < 7 && b[1] < 7 && N[b[0]][1] === 0; var ln = line(h.svg, a[0], a[1], d[0], d[1], !ok ? h.c.muted : Math.abs(f) < 0.05 ? h.c.faint : f > 0 ? rgbmix([252, 165, 165], [185, 28, 28], Math.min(1, u)) : rgbmix([147, 197, 253], [29, 78, 216], Math.min(1, u)), road ? 8 : 3 + 4 * Math.min(1, u)); if (!road) { ln.style.cursor = 'pointer'; ln.addEventListener('click', function () { s.b[K(b[0], b[1])] = 0; s.msg = ''; s._run(); }); } }); dead.forEach(function (b, i) { var a = pos(b[0]), d = pos(b[1]), m = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2]; line(h.svg, a[0], a[1], a[0] + (m[0] - a[0]) * 0.8, a[1] + (m[1] - a[1]) * 0.8 + 8, '#111827', i ? 3 : 5); line(h.svg, d[0], d[1], d[0] + (m[0] - d[0]) * 0.8, d[1] + (m[1] - d[1]) * 0.8 + 8, '#111827', i ? 3 : 5); if (!i) txt(h.svg, m[0], m[1] - 6, '✗', { size: 24, fill: RED, weight: 700 }); });
      N.forEach(function (p, i) { var a = pos(i), e = el('g', {}, h.svg); dot(e, a[0], a[1], Math.min(20, z * 0.36), 'rgba(0,0,0,0.001)'); dot(e, a[0], a[1], s.sel === i ? 9 : 5.5, s.sel === i ? AMBER : p[1] === 0 ? h.c.ink : h.c.surface, h.c.ink2); tap(e, function () { s.msg = ''; if (s.sel < 0) s.sel = i; else if (s.sel === i) s.sel = -1; else { var q0 = N[s.sel], L = Math.hypot(q0[0] - p[0], q0[1] - p[1]), k = K(s.sel, i); if (q0[1] === 0 && p[1] === 0 && L < 1.01) s.msg = 'That is the road itself. '; else if (L > 2.3) s.msg = 'Too long: bars come only up to 2.2 fields. '; else s.b[k] = s.b[k] ? 0 : 1; s.sel = -1; } s._run(); }, 'Point ' + (i + 1)); }); for (i = 1; i < 6; i++) if (s.p) { var a = pos(i); arrow(h.svg, a[0], a[1] - 30, a[0], a[1] - 9, AMBER, 3, 8); } var miss = R.ok ? 0 : 1, cf = Math.floor(c[0]); say(out, (s.msg ? '<strong>' + s.msg + '</strong>' : '') + (miss ? '<strong>It folds up at once.</strong> Somewhere there is a field without a triangle.' : ok ? '<strong>It holds ' + s.p + ' tonnes.</strong> ' + (dead.length ? 'But ' + plural(dead.length, 'bar') + ' failed already.' : 'The hardest-working bar (strongest colour) gives way at ' + c[0].toFixed(0) + ' t.') : '<strong>It broke at ' + cf + ' tonnes.</strong> The first bar to go (✗) was ' + (R.F[c[1]] > 0 ? 'pulled apart.' : 'pushed and buckled.')) + '<br>Bars used: ' + tot.toFixed(1) + ' fields long' + (miss || !tot ? '.' : ', so <strong>' + (c[0] / tot).toFixed(2) + ' t per field</strong> of bar. Can you do better?') + (s.sel >= 0 ? ' <strong>Now tap the second point.</strong>' : ''), 'Red: pulled, blue: pushed. Every bar bears 20 t of pull, but when pushed only 20 t divided by its length squared. The load is spread over the five inner points.');
    });
  }); };

  /* Figure: height */
  FIG['fig-hs5-height'] = function (figEl) { mk(figEl, function (q) {
    function need(r) { var n = 10, hh = r * n, N = [], B = [], P = [], i, t = function (i) { return n + i; }; for (i = 0; i <= n; i++) { N.push([i, 0]); P.push([0, i > 0 && i < n ? -1 : 0]); } for (i = 1; i < n; i++) { N.push([i, hh]); P.push([0, 0]); } for (i = 0; i < n; i++) B.push([i, i + 1]); for (i = 1; i < n - 1; i++) B.push([t(i), t(i + 1)]); B.push([0, t(1)], [n, t(n - 1)]); for (i = 1; i < n; i++) B.push([i, t(i)]); for (i = 1; i < n - 1; i++) B.push(i < n / 2 ? [t(i), i + 1] : [i, t(i + 1)]); var R = truss(N, B, P, [0, 1, 2 * n + 1]), ch = 0, di = 0; B.forEach(function (b, i) { var f = R.F[i], L = R.L[i], v = f > 0 ? f * L : -f * L + 5 * Math.sqrt(Math.max(0, -f)) * L * L, c = N[b[0]][1] === N[b[1]][1]; if (c) ch += v; else di += v; }); return [ch, di]; }
    var T = []; for (var k = 0; k <= 60; k++) { var x = 0.03 + k * 0.0045; T.push([x].concat(need(x))); }
    fig(q, 'hs5-height', { r: 5 }, [['s', 'r', 'Height', 3, 30, 0.5, '% of span']], function (s, out) {
      var best = T[0]; T.forEach(function (t) { if (t[1] + t[2] < best[1] + best[2]) best = t; }); var m = best[1] + best[2], h = chart(s, 270, 'Steel needed against height of the truss', { x0: 3, x1: 30, y0: 0, y1: 2.6, xt: [5, 10, 15, 20, 25, 30].map(function (v) { return [v, v + '%']; }), yt: [[0, '0'], [1, 'least'], [2, 'double']], xl: 'height as a share of the span', yl: 'steel needed' }), Y = need(s.r / 100), v = (Y[0] + Y[1]) / m; [[1, AMBER], [2, BLUE]].forEach(function (a) { pts(h, T.map(function (t) { return [t[0] * 100, t[a[0]] / m]; }), a[1], 2, '5 4'); }); pts(h, T.map(function (t) { return [t[0] * 100, (t[1] + t[2]) / m]; }), RED, 3.2); mark(h, s.r, Math.min(2.6, v), RED); key(h, [[RED, 'altogether'], [AMBER, 'strips above and below', '5 4'], [BLUE, 'uprights and diagonals', '5 4']], (h.o.R - h.o.L) * 0.42, 2); var w = Math.min(240, (h.o.R - h.o.L) * 0.5); say(out, 'Height ' + s.r + '% of the span, or 1 : ' + (100 / s.r).toFixed(1) + '. It needs <strong>' + v.toFixed(2) + ' times</strong> the least amount of steel.<br>' + (Math.abs(s.r / 100 - best[0]) < 0.02 ? '<strong>That is about the best height.</strong>' : s.r / 100 < best[0] ? 'Too low: the strips have to become very thick.' : 'Too high: long bars that buckle easily.'), 'Calculated for a truss with ten fields, with an allowance for buckling in pushed bars. The optimum is flat: a little to one side costs hardly anything.');
    });
  }); };

  FIG['fig-quiz-hs5'] = function (figEl) { quiz(figEl, [
    ['Which shape made of hinged bars is rigid?', 'The triangle', 'The square', 'The pentagon', 'The circle', 'Three lengths leave only one possibility.'],
    ['What is a truss?', 'A frame made of triangles', 'A kind of concrete', 'A rope bridge', 'A solid beam', 'Every bar is only pushed or only pulled.'],
    ['Which strip of a simple truss bridge is pulled?', 'The lower one', 'The upper one', 'Both', 'Neither', 'As in every beam on two supports.'],
    ['Where do the diagonals work hardest?', 'Near the ends', 'In the middle', 'Everywhere equally', 'Nowhere', 'There they pass the load on to the supports.'],
    ['What was Pratt’s idea?', 'Long bars pulled, short ones pushed', 'Only round bars', 'Bridges without bars', 'Everything of wood', 'Because long pushed bars buckle.'],
    ['How many bars does a flat frame with n joints need at least?', '2n − 3', 'n', 'n²', '3n + 2', 'With fewer it can move.'],
    ['Which bar should one strengthen first?', 'The one that fails first', 'The longest', 'The prettiest', 'All of them equally', 'Elsewhere it is mere weight.'],
    ['What is roughly the best height of a truss bridge?', 'One eighth to one tenth of the span', 'Half the span', 'A hundredth', 'As high as possible', 'Then strips and diagonals are in balance.'],
    ['Why did the Quebec bridge collapse in 1907?', 'Pushed bars buckled under too great a weight', 'An earthquake', 'A ship', 'Ice', 'The weight of the bridge had been underestimated.'],
    ['What can stiffen a square besides a diagonal?', 'A board or rigid corners', 'Paint', 'A longer bar', 'Oil', 'The back of a cupboard does exactly this.']
  ]); };
})();
