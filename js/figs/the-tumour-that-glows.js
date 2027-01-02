/* ==========================================================================
   RNLearn — Light in Living Tissue: How Light Reads, Moves and Heals Life | The Tumour That Glows, Part 5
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
  // blood: molar extinction of haemoglobin with and without oxygen (per cm and mol/l, compiled values)
  var HB = [[400, 266232, 223296], [415, 524280, 340000], [430, 246072, 528600], [440, 102580, 413280], [450, 62816, 103292], [460, 44480, 23388], [470, 33209, 16156], [480, 26629, 14550], [490, 23684, 16684], [500, 20933, 20862], [510, 20035, 25773], [520, 24202, 31589], [530, 39956, 39036], [540, 53236, 46592], [550, 43016, 53412], [560, 32613, 53788], [570, 44496, 45072], [577, 55500, 39000], [590, 14400, 28324], [600, 3200, 14677], [610, 1506, 9444], [620, 942, 6509], [630, 610, 5149], [640, 442, 4345], [650, 368, 3750], [660, 320, 3227], [680, 277, 2407], [700, 290, 1794], [730, 390, 1102], [750, 518, 1405], [760, 586, 1549], [770, 650, 1312], [780, 710, 1075], [800, 816, 762], [820, 916, 694], [850, 1058, 691], [880, 1154, 727], [900, 1198, 762], [940, 1214, 693], [1000, 1024, 207]];
  var H2O = [[400, 0.00007], [500, 0.00025], [600, 0.0023], [650, 0.0034], [700, 0.006], [750, 0.026], [800, 0.02], [850, 0.043], [900, 0.068], [940, 0.27], [970, 0.45], [1000, 0.36], [1060, 0.13], [1100, 0.17], [1150, 1], [1200, 1.1], [1260, 0.9], [1300, 1.15], [1350, 3.5], [1400, 13], [1450, 29], [1500, 19], [1600, 7], [1700, 5]];
  function logI(T, x, k) { var i = 0; if (x <= T[0][0]) return T[0][k]; if (x >= T[T.length - 1][0]) return T[T.length - 1][k]; while (x > T[i + 1][0]) i++; var f = (x - T[i][0]) / (T[i + 1][0] - T[i][0]); return Math.exp(Math.log(T[i][k]) * (1 - f) + Math.log(T[i + 1][k]) * f); }
  // absorption per cm: whole blood with 150 g/l and oxygen share S, water, melanin grains
  function aBlood(l, S) { return 0.005356 * (S * logI(HB, l, 1) + (1 - S) * logI(HB, l, 2)); }
  function aWater(l) { return logI(H2O, l, 1); }
  function aMel(l) { return 1.7e12 * Math.pow(l, -3.48); }
  // tissues: scattering a·(λ/500)^−b per cm, blood share, oxygen share, water share
  var TIS = { skin: [46, 1.421, 0.01, 0.65, 0.65], brain: [24.2, 1.611, 0.04, 0.65, 0.75], breast: [16.8, 1.055, 0.01, 0.7, 0.3], soft: [18.9, 1.286, 0.03, 0.65, 0.7] };
  function sTis(t, l) { return TIS[t][0] * Math.pow(l / 500, -TIS[t][1]); }
  function aTis(t, l) { var q = TIS[t]; return q[2] * aBlood(l, q[3]) + q[4] * aWater(l); }
  function fade(a, s) { return Math.sqrt(3 * a * (a + s)); }
  // share of light that a deep layer throws back (a absorption, s reduced scattering)
  function back(a, s) { var w = s / (a + s), r = Math.sqrt(3 * (1 - w)); return w / (1 + 2 * (1 - w) + 5 / 3 * r); }
  function rgb(r, g, b) { var f = function (v) { return Math.round(255 * Math.pow(Math.max(0, Math.min(1, v)), 1 / 2.2)); }; return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; }
  function powS(lo, hi) { return function (v) { return Math.pow(10, lo + (hi - lo) * v / 100); }; }
  // light in a half-space (diffusion theory, one image source): k fading per cm, D, z0 and zi depth of source and image
  function half(a, s) { var D = 1 / (3 * (a + s)), z0 = 1 / s; return { k: Math.sqrt(a / D), D: D, z0: z0, zi: z0 + 4 * D * 2.95 }; }
  function inside(m, r, z) { var a = Math.sqrt(r * r + (z - m.z0) * (z - m.z0)), b = Math.sqrt(r * r + (z + m.zi) * (z + m.zi)); return (Math.exp(-m.k * a) / a - Math.exp(-m.k * b) / b) / (4 * Math.PI * m.D); }
  // light that leaves the surface at distance r from a source at depth d (default: lamp on the surface)
  function leaves(m, r, d) { var z = d || m.z0, y = z + m.zi - m.z0, a = Math.sqrt(r * r + z * z), b = Math.sqrt(r * r + y * y); return (z * (m.k + 1 / a) * Math.exp(-m.k * a) / (a * a) + y * (m.k + 1 / b) * Math.exp(-m.k * b) / (b * b)) / (4 * Math.PI); }
  function grey(v) { v = Math.round(255 * Math.max(0, Math.min(1, v))); return 'rgb(' + v + ',' + v + ',' + v + ')'; }
  /* Series map */
  var SER_PART = 5;
  var SER_SLUGS = ['why-milk-is-white', 'what-swallows-the-light', 'a-banana-through-the-head', 'unscrambling-light', 'the-tumour-that-glows', 'the-fingerprint-of-an-illness', 'a-needle-in-a-drop-of-blood', 'fingers-made-of-light', 'light-as-medicine', 'a-switch-for-nerves'];
  var SER_PARTS = [
    ['Why Milk Is White', 'Scattering: how light loses its way.'],
    ['What Swallows the Light', 'Blood, melanin, water and the window between them.'],
    ['A Banana Through the Head', 'Looking at a working brain with lamps.'],
    ['Unscrambling Light', 'Speckles, shaped waves and see-through skin.'],
    ['The Tumour That Glows', 'Fluorescence in the operating theatre.'],
    ['The Fingerprint of an Illness', 'Raman spectra, hot spots and honest tests.'],
    ['A Needle in a Drop of Blood', 'Biosensors and the smallest amount one can find.'],
    ['Fingers Made of Light', 'Optical tweezers and the steps of a molecule.'],
    ['Light as Medicine', 'Heat, chemistry and cutting with light.'],
    ['A Switch for Nerves', 'Optogenetics, from algae to a blind eye.']
  ];
  var SER_SHORT = ['Scattering', 'Absorption', 'Diffusion', 'Shaping', 'Glow', 'Raman', 'Sensors', 'Tweezers', 'Healing', 'Nerves'];
  var SER_GROUPS = [[0, '#d97706', 'Amber: how light travels through tissue (Parts 1–4).'], [4, '#7c3aed', 'Purple: how light reads the body (5–7).'], [7, '#0d9488', 'Teal: how light acts on it (8–10).']];
  FIG['fig-bt-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Finding the glow', color: '#2563eb' }, { name: 'Jellyfish and fireflies', color: '#16a34a' }, { name: 'In the operating theatre', color: '#db2777' }];
  var EVENTS = [
    { year: '1852', icon: '💎', era: 0, sec: 3, title: 'A new word', text: 'George Stokes studies a mineral that glows blue in ultraviolet light and coins the word fluorescence after the mineral fluorite.' },
    { year: '1947', icon: '🧠', era: 2, sec: 4, title: 'A first attempt', text: 'George Moore tries the dye fluorescein to tell tumours from healthy tissue.' },
    { year: '1959', icon: '🟢', era: 2, sec: 3, title: 'The dye from a photo laboratory', text: 'Indocyanine green, developed at Kodak, is approved for use in people.' },
    { year: '1962', icon: '🪼', era: 1, sec: 6, title: 'The light of the jellyfish', text: 'Osamu Shimomura and colleagues isolate a glowing protein and notice a second, green one.' },
    { year: '1994', icon: '🪱', era: 1, sec: 6, title: 'A gene that glows', text: 'Martin Chalfie and colleagues make cells of other living things glow green.' },
    { year: '2006', icon: '🔵', era: 2, sec: 1, title: 'The blue lamp', text: 'A trial in 17 German hospitals shows that more of the tumour is removed with 5-ALA.' },
    { year: '2021', icon: '🎣', era: 2, sec: 5, title: 'A dye with a hook', text: 'In the United States a dye is approved that is caught by ovarian cancer cells.' }
  ];
  FIG['fig-bt5-timeline'] = function (figEl) {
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
  /* Figure: filter */
  FIG['fig-bt5-filter'] = function (figEl) { mk(figEl, function (q) {
    var K = [['5-ALA (pink)', 405, 635, 14, 700, 24, 1, 0.5], ['Fluorescein (green)', 490, 521, 16, 560, 26, 0.45, 1], ['Indocyanine green', 790, 822, 18, 860, 28, 0.004, 0.6]], f = function (l, m, a, b) { var s = l < m ? a : b; return Math.exp(-Math.pow((l - m) / s, 2) / 2); };
    fig(q, 'bt5-filter', { k: 0, c: 560, d: 0 }, [['p', 'k', K.map(function (k) { return k[0]; })], ['s', 'c', 'Filter lets through from', 400, 900, 5, 'nm'], ['s', 'd', 'Depth of the tumour', 0, 6, 0.25, 'mm']], function (s, out) {
      if (s._k !== undefined && s._k !== s.k) { s.c = [560, 510, 815][s.k]; setR(s._q, 'bt5-filter-c', s.c); setVal(s._q, 'bt5-filter-c', s.c + ' nm'); } s._k = s.k;
      var k = K[s.k], at = function (l) { return Math.exp(-s.d / 10 * fade(0.01 * aBlood(l, 0.65) + 0.7 * aWater(l), sTis('soft', l))); }, em = function (l) { return k[7] * (f(l, k[2], k[3], 26) + (s.k === 0 ? 0.25 * f(l, 704, 12, 18) : 0.25 * f(l, k[4], 20, 32))) * at(k[1]) * at(l); }, lamp = function (l) { return 300 * f(l, k[1], 9, 9) + 0.02 * Math.exp(-Math.abs(l - k[1]) / 25); }, auto = function (l) { return l < k[1] + 5 ? 0 : 0.25 * k[6] * f(l, k[1] + 95, 45, 85); }, S = 0, L = 0, A = 0, l;
      for (l = s.c; l < 1000; l += 2) { S += em(l); L += lamp(l); A += auto(l); }
      var h = chart(s, 290, 'Lamp, glow and background by colour', { x0: 380, x1: 920, y0: 0, y1: 1.15, yt: [], xt: [400, 500, 600, 700, 800, 900].map(function (v) { return [v, v]; }), xl: 'wavelength, nm', yl: 'brightness' }); box(h.g, h.ax.X(380), h.o.T, h.ax.X(s.c) - h.ax.X(380), h.o.B - h.o.T, h.c.ink, 0.1); vline(h.svg, h.ax, h.o, s.c, h.c.ink); txt(h.svg, h.ax.X(s.c) + (s.c > 700 ? -6 : 6), h.o.T + 12, s.c > 700 ? 'blocked' : 'let through', { size: h.fs(10.5), fill: h.c.ink2, anchor: s.c > 700 ? 'end' : 'start' }); for (l = 400; l < 700; l += 10) box(h.svg, h.ax.X(l), h.o.B - 5, h.ax.X(l + 10) - h.ax.X(l) + 0.5, 5, wcol(l + 5));
      crv(h, function (x) { return Math.min(1, lamp(x)); }, BLUE, 2.4, null, 500); crv(h, auto, '#65a30d', 2.4, null, 400); crv(h, em, '#db2777', 3.2, null, 400); vleg(h.svg, [[BLUE, 'lamp (cut off at the top)'], ['#db2777', 'glow of the dye'], ['#65a30d', 'glow of the body']], s.k === 2 ? h.o.L + 14 : h.o.R - 158, h.o.T + 32, h.fs, h.c.ink2);
      var r = S / (L + A + 0.02);
      say(out, 'Glow against background: <strong>' + (r > 100 ? 'more than 100' : p2(r)) + ' to 1</strong>.<br>' + (S < 0.25 * k[7] ? (s.c > k[2] ? 'The filter cuts away the glow as well.' : 'Hardly any glow comes out of this depth.') : L > S ? 'The lamp drowns everything. Move the filter to the right.' : A > S * 0.3 ? 'The greenish glow of the body disturbs.' : 'A clear picture.'), ['Blue light does not get deep, so only the surface glows.', 'Lamp and glow lie close together, which makes it hard for the filter.', 'In the infrared the body itself hardly glows, and light gets deeper.'][s.k] + ' Simplified curves.');
    });
  }); };

  /* Figure: cut */
  FIG['fig-bt5-cut'] = function (figEl) { mk(figEl, function (q) {
    var nx = 46, ny = 28, D = [], G0 = [], r0 = warm(12); for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) { var b = Math.exp(-(Math.pow((i - 19) / 7.5, 2) + Math.pow((j - 14) / 6, 2))), arm = [[19, 14, 40, 6], [19, 14, 35, 24], [19, 14, 5, 5]].reduce(function (m, a) { var dx = a[2] - a[0], dy = a[3] - a[1], t = Math.max(0, Math.min(1, ((i - a[0]) * dx + (j - a[1]) * dy) / (dx * dx + dy * dy))), d = Math.hypot(i - a[0] - t * dx, j - a[1] - t * dy + 1.6 * Math.sin(t * 9)); return Math.max(m, 0.55 * (1 - 0.35 * t) * Math.exp(-d * d / 2.6)); }, 0), v = Math.min(1, Math.max(b * 1.15, arm)); D.push(v); G0.push(Math.max(0, v + 0.09 * gauss(r0) + (Math.hypot(i - 36, j - 14) < 2.5 ? 0.22 : 0))); }
    fig(q, 'bt5-cut', { b: 0, t: 55, x: [0] }, [['p', 'b', ['White lamp', 'Blue lamp']], ['s', 't', 'Cut out what looks', 5, 95, 5, function (v) { return v < 25 ? 'faintly suspicious' : v < 50 ? 'suspicious' : v < 75 ? 'clearly ill' : 'certainly ill'; }], ['t', 'x', ['Show the truth']]], function (s, out) {
      var c = fit(s, nx, 15), h = canvas(s, ny * c + 8, 'Operating field'), x0 = (h.W - nx * c) / 2, seen = function (k) { return s.b ? G0[k] : Math.max(0, (D[k] - 0.55) * 2); }, left = 0, good = 0, tot = 0, cut = [], k; for (k = 0; k < nx * ny; k++) { cut[k] = seen(k) * 100 >= s.t; var ill = D[k] > 0.22; if (ill) { tot++; if (!cut[k]) left++; } else if (cut[k]) good++; }
      pic(h.svg, x0, 4, nx, ny, c, function (i, j) { var k = j * nx + i, v = seen(k); return s.b ? rgbmix([28, 24, 70], [255, 92, 190], Math.min(1, v * 1.25)) : rgbmix([226, 178, 168], [190, 122, 122], Math.min(1, v)); }); for (k = 0; k < nx * ny; k++) { var X = x0 + (k % nx) * c, Y = 4 + Math.floor(k / nx) * c, e = '#facc15'; if (cut[k]) { if (k % nx === 0 || !cut[k - 1]) line(h.svg, X, Y, X, Y + c, e, 2); if (k % nx === nx - 1 || !cut[k + 1]) line(h.svg, X + c, Y, X + c, Y + c, e, 2); if (k < nx || !cut[k - nx]) line(h.svg, X, Y, X + c, Y, e, 2); if (k >= nx * (ny - 1) || !cut[k + nx]) line(h.svg, X, Y + c, X + c, Y + c, e, 2); } if (s.x[0] && D[k] > 0.22 && !cut[k]) dot(h.svg, X + c / 2, Y + c / 2, c * 0.3, '#22d3ee'); }
      say(out, 'Removed: <strong>' + Math.round(100 * (1 - left / tot)) + '%</strong> of the tumour and <strong>' + good + '</strong> healthy fields.<br>' + (left / tot < 0.15 ? (good > 90 ? 'Nothing left behind, but much healthy brain is gone.' : 'Very good.') : left / tot < 0.3 ? 'Some remains. Would you cut more?' : s.b ? 'You cut too timidly: branches stay behind.' : 'In white light the branches stay invisible, whatever you set.'), 'Yellow line: what is cut out. ' + (s.x[0] ? 'Turquoise dots: tumour left behind.' : 'Press the button to see what was left behind.') + ' Invented example. On the right a spot of inflammation glows too.');
    });
  }); };

  /* Figure: wait */
  FIG['fig-bt5-wait'] = function (figEl) { mk(figEl, function (q) {
    var K = [['Free dye', 0.3, 1, 0.5, 2], ['Dye with a small hook', 1.2, 0.6, 1, 16], ['Dye on an antibody', 30, 14, 2.2, 90]];
    fig(q, 'bt5-wait', { k: 1, t: 2 }, [['p', 'k', K.map(function (k) { return k[0]; })], ['s', 't', 'Operation after', 1, 120, 1, 'h']], function (s, out) {
      var k = K[s.k], lb = Math.LN2 / k[1], lt = Math.LN2 / k[4], up = Math.LN2 / k[2], tb = function (t) { return Math.exp(-lb * t) + 0.01; }, tt = function (t) { return k[3] * up / (up - lt) * (Math.exp(-lt * t) - Math.exp(-up * t)) + 0.35 * tb(t); }, h = two(s, 280, 'Dye in tumour and surroundings, and their ratio', { x0: 0, x1: 120, y0: -2.2, y1: 0.5, yt: [[0, '100%'], [-1, '10%'], [-2, '1%']], xt: [0, 24, 48, 72, 96, 120].map(function (v) { return [v, v]; }), xl: 'hours after the injection', yl: 'dye' }, { x0: 0, x1: 120, y0: -0.6, y1: 2, yt: [[0, '1'], [1, '10'], [2, '100']], xt: [0, 24, 48, 72, 96, 120].map(function (v) { return [v, v]; }), xl: 'hours', yl: 'tumour : surroundings' }), lg = Math.log10, ra = function (t) { return tt(t) / tb(t); };
      box(h.A.g, h.A.o.L, h.A.ax.Y(-1), h.A.o.R - h.A.o.L, h.A.o.B - h.A.ax.Y(-1), h.c.muted, 0.13); txt(h.svg, h.A.o.R - 4, h.A.ax.Y(-1) + 14, 'too faint', { size: h.fs(10), fill: h.c.muted, anchor: 'end' }); crv(h.A, function (t) { return lg(tb(t)); }, BLUE, 2.6); crv(h.A, function (t) { return t ? lg(Math.max(1e-4, tt(t))) : -3; }, '#db2777', 3); vline(h.svg, h.A.ax, h.A.o, s.t, h.c.ink); vleg(h.svg, [['#db2777', 'tumour'], [BLUE, 'surroundings']], h.A.o.R - 100, h.A.o.T + 8, h.fs, h.c.ink2);
      hline(h.svg, h.B.ax, h.B.o, lg(2), h.c.muted); crv(h.B, function (t) { return lg(ra(t)); }, TEAL, 3); mark(h.B, s.t, lg(ra(s.t)), RED); var v = tt(s.t), a = ra(s.t);
      say(out, 'After ' + s.t + ' hours the tumour glows <strong>' + num(a, 1) + ' times</strong> as strongly as its surroundings, with ' + (v < 0.001 ? 'less than 0.1' : p2(100 * v)) + '% of the original dye.<br>' + (v < 0.1 ? 'Too late: the contrast may be good, but the glow is too faint for the camera.' : a < 2 ? 'Too early: everything glows.' : 'A good moment.'), s.k === 0 ? 'Without a hook the dye does not stay anywhere for long.' : s.k === 1 ? 'Small molecules leave the blood fast. One can operate on the same day.' : 'Antibodies circulate for days but stick well.');
    });
  }); };

  /* Figure: glow */
  FIG['fig-bt5-glow'] = function (figEl) { mk(figEl, function (q) {
    var CL = [[540, 'Green'], [620, 'Red'], [720, 'Near infrared']], N = powS(2, 7);
    fig(q, 'bt5-glow', { c: 1, d: 5, v: 60 }, [['p', 'c', CL.map(function (c) { return c[1]; })], ['s', 'd', 'Depth', 1, 25, 1, 'mm'], ['s', 'v', 'Cells', 0, 100, 1, function (v) { return v > 79 ? p2(N(v) / 1e6) + ' million' : whole(Number(N(v).toPrecision(2))); }]], function (s, out) {
      var l = CL[s.c][0], m = half(aTis('soft', l), sTis('soft', l)), n = N(s.v) * 100, J = function (x) { return n * leaves(m, Math.abs(x) / 10, s.d / 10); }, j0 = J(0), w = 0.1; while (J(w) > j0 / 2 && w < 100) w += 0.1; w *= 2; var bg = 1000, h = two(s, 280, 'A source in the body and the glow on the skin', null, { x0: -25, x1: 25, y0: 0, y1: 1.1, yt: [[0, '0'], [1, 'max']], xl: 'place on the skin, mm', yl: 'glow' }), o = h.A.o, x = o.L - 30, W = o.R - x, sc = W / 50, top = o.T + 46, g = clipG(h.svg, x, o.T, W, o.B + 30 - o.T);
      box(g, x, top, W, 300, '#e7b9a0'); for (var i = -25; i < 25; i++) { var v = J(i + 0.5) / j0 * Math.min(1, Math.pow(j0 / bg, 0.25) * 0.5); box(g, x + (i + 25) * sc, top - 16, sc + 0.5, 16, wcol(Math.min(l, 690)), Math.min(1, v)); } txt(h.svg, x + 4, top - 24, 'on the skin', { size: h.fs(10.5), fill: h.c.ink2, anchor: 'start' }); var yy = top + s.d * sc; [14, 9, 5].forEach(function (r, i) { dot(g, x + W / 2, yy, r, wcol(Math.min(l, 690))).setAttribute('fill-opacity', [0.25, 0.5, 1][i]); });
      crv(h.B, function (x) { return J(x) / j0; }, '#db2777', 3); line(h.svg, h.B.ax.X(-w / 2), h.B.ax.Y(0.5), h.B.ax.X(w / 2), h.B.ax.Y(0.5), h.c.ink2, 1.5, '4 3'); txt(h.svg, h.B.ax.X(0), h.B.ax.Y(0.5) - 7, num(w, 0) + ' mm', { size: h.fs(11), fill: h.c.ink2 });
      say(out, 'At the surface <strong>' + (j0 < 1 ? 'less than one photon' : whole(Number(j0.toPrecision(2))) + ' photons') + '</strong> per second and square centimetre arrive. The spot is ' + num(w, 0) + ' mm wide.<br>' + (j0 > 3 * bg ? 'Easy to see for a sensitive camera.' : j0 > bg / 3 ? 'Just at the limit.' : 'Too faint. Take more cells, a redder light or less depth.'), 'Assumption: 100 photons per cell and second. The limit of the camera is set at 1,000. The width is ' + num(w / s.d, 1) + ' times the depth.');
    });
  }); };

  FIG['fig-quiz-bt5'] = function (figEl) { quiz(figEl, [
    ['What does the patient drink before the operation?', 'A substance from which tumour cells make a glowing pigment', 'Radioactive sugar', 'Blue ink', 'Milk', '5-ALA is a building block of the blood pigment.'],
    ['What did the German trial show?', 'The tumour was completely removed in 65% instead of 36%', 'All patients were cured', 'There was no difference', 'Blue light does harm', 'And it took longer to grow back.'],
    ['What colour is the glow of a dye?', 'Redder than the light of the lamp', 'Bluer than the light of the lamp', 'Exactly the same', 'Always green', 'Some of the energy becomes heat.'],
    ['Why does one need a filter?', 'The lamp is far brighter than the glow', 'For protection against dust', 'To save electricity', 'For a nice colour', 'Without it one sees only the lamp.'],
    ['What is the advantage of infrared dyes?', 'The body itself hardly glows there', 'They taste better', 'They are heavier', 'One sees them with the naked eye', 'And light gets deeper.'],
    ['Why does one wait after the injection?', 'Until the healthy tissue has washed out the dye', 'So that the patient sleeps', 'Until it gets dark', 'So that the dye dries', 'At first everything glows.'],
    ['Which takes longest to leave the blood?', 'A dye on an antibody', 'A free dye', 'A dye with a small hook', 'All the same', 'Antibodies circulate for days.'],
    ['How wide is the spot on the skin?', 'About as wide as the source is deep', 'Always one millimetre', 'As wide as the mouse', 'Infinitely wide', 'So one can estimate the depth.'],
    ['What is special about the light of fireflies?', 'It needs no lamp, so there is no background', 'It is the brightest light', 'It is invisible', 'It is hot', 'It comes from a chemical reaction.'],
    ['Where is glowing most useful in medicine?', 'Where the body is open or can be reached with a tube', 'Deep in the thigh', 'In the bones', 'Nowhere', 'After a few centimetres the glow is lost.']
  ]); };
})();
