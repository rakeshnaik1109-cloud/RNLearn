/* ==========================================================================
   RNLearn — Money, Risk and Time: The Mathematics of Finance | When Everyone Runs, Part 9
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

  /* Finance series helpers */
  function box(svg, x, y, w, h, col, op, st) { return el('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), fill: col, 'fill-opacity': op === undefined ? 1 : op, stroke: st || 'none' }, svg); }
  function line(svg, x1, y1, x2, y2, col, w, da) { return el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': w || 1.5, 'stroke-dasharray': da || 'none' }, svg); }
  function shape(svg, P, attrs) { var a = { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') }; for (var k in attrs) a[k] = attrs[k]; return el('polygon', a, svg); }
  function clipO(svg, o) { return clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); }
  function lg(v) { return Math.log(v) / Math.LN10; }
  function maxOf(a) { var m = -Infinity, i; for (i = 0; i < a.length; i++) if (a[i] > m) m = a[i]; return m; }
  function minOf(a) { var m = Infinity, i; for (i = 0; i < a.length; i++) if (a[i] < m) m = a[i]; return m; }
  function median(a) { var b = Array.from(a).sort(function (x, y) { return x - y; }), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; }
  // money in euros: whole above 100, cents below; millions and more in words
  function eur(v) { var a = Math.abs(v), s = v < 0 ? '−' : ''; if (a >= 1e12) return s + '€' + sci(a, 2); if (a >= 1e9) return s + '€' + p2(a / 1e9) + ' billion'; if (a >= 1e6) return s + '€' + p2(a / 1e6) + ' million'; return s + '€' + (a >= 100 ? Math.round(a).toLocaleString('en-GB') : a.toFixed(2)); }
  // short labels for money on an axis
  function mTicks(a, b, n) { return niceTicks(a, b, n).map(function (t) { var v = t[0], w = Math.abs(v), f = function (x) { return String(Number(x.toPrecision(4))).replace('-', '−'); }; return [v, w >= 1e6 ? f(v / 1e6) + 'm' : w >= 1e4 ? f(v / 1e3) + 'k' : f(v)]; }); }
  // a row of buttons that can each be on or off
  function toggles(ctr, names, on, cb) { var row = div('', ctr); row.style.cssText = ROW_CSS; return names.map(function (n, i) { var b = btn(n, row); b.classList.toggle('active', !!on[i]); b.addEventListener('click', function () { on[i] = on[i] ? 0 : 1; b.classList.toggle('active', !!on[i]); cb(); }); return b; }); }
  // a row of plain buttons
  function acts(ctr, names, cb) { var row = div('', ctr); row.style.cssText = ROW_CSS; return names.map(function (n, i) { var b = btn(n, row); b.addEventListener('click', function () { cb(i); }); return b; }); }
  /* Series map */
  var SER_PART = 9;
  var SER_SLUGS = ['money-now-or-later', 'the-true-cost-of-a-loan', 'lending-to-a-government', 'what-is-a-company-worth', 'the-drunkards-walk-of-prices', 'eggs-in-many-baskets', 'how-much-to-bet', 'the-right-to-buy', 'when-everyone-runs', 'can-you-beat-the-market'];
  var SER_PARTS = [
    ['Money Now or Money Later', 'Interest, compounding, and what a future payment is worth today.'],
    ['The True Cost of a Loan', 'Instalments, and why the first years are mostly interest.'],
    ['Lending to a Government', 'Bonds, and why their price falls when interest rates rise.'],
    ['What Is a Company Worth?', 'Shares, dividends, and the difference between price and value.'],
    ['The Drunkard’s Walk of Prices', 'Random walks, a forgotten thesis and wild days.'],
    ['Don’t Put All Your Eggs in One Basket', 'What spreading can do against risk, and what it cannot.'],
    ['How Much to Bet', 'Why even a good bet can ruin you.'],
    ['The Right to Buy', 'Options, hedging, and a formula from the physics of heat.'],
    ['When Everyone Runs', 'Bank runs, borrowed money, bubbles and crashes.'],
    ['Can You Beat the Market?', 'Luck, skill, fees and tests that fool their makers.']
  ];
  var SER_SHORT = ['Time', 'Loans', 'Bonds', 'Shares', 'Walks', 'Baskets', 'Bets', 'Options', 'Runs', 'Luck'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: money and time (Parts 1–2).'], [2, '#0d9488', 'Teal: lending and owning (3–4).'], [4, '#d97706', 'Amber: chance (5–8).'], [8, '#b91c1c', 'Red: people in crowds (9–10).']];
  FIG['fig-fn-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Bubbles', color: '#d97706' }, { name: 'Runs', color: '#dc2626' }, { name: 'Understanding and rules', color: '#2563eb' }];
  var EVENTS = [
    { year: '1637', icon: '🌷', era: 0, sec: 6, title: 'Tulips', text: 'In February the trade in tulip bulbs collapses in the Netherlands. The ruin was invented later.' },
    { year: '1720', icon: '🍎', era: 0, sec: 6, title: 'Newton speculates', text: 'Isaac Newton loses a fortune with shares of the South Sea Company.' },
    { year: '1866', icon: '🏦', era: 1, sec: 1, title: 'Overend, Gurney & Co.', text: 'The collapse of a large London house sets off a run on many banks.' },
    { year: '1873', icon: '🚒', era: 2, sec: 7, title: 'Lend freely', text: 'Walter Bagehot describes how a central bank should fight a panic.' },
    { year: '1933', icon: '🛡️', era: 2, sec: 7, title: 'Guaranteed', text: 'After thousands of bank failures the United States introduces insurance of deposits.' },
    { year: '1983', icon: '⚖️', era: 2, sec: 3, title: 'Two states of balance', text: 'Diamond and Dybvig explain why a healthy bank can collapse.' },
    { year: '2007', icon: '🧍', era: 1, sec: 1, title: 'Northern Rock', text: 'People stand in line in front of a British bank. A year later the crisis reaches the whole world.' },
    { year: '2023', icon: '📱', era: 1, sec: 7, title: 'A run by telephone', text: 'At Silicon Valley Bank customers ask for 42 billion dollars on one day.' }
  ];
  FIG['fig-fn9-timeline'] = function (figEl) {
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
  /* Figure: run */
  FIG['fig-fn9-run'] = function (figEl) { mk(figEl, function (q) {
    var ru = 10, ca = 20, on = [0, 0], seed = 3, st, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn9-r', 'Strength of the rumour', 2, 40, 2, ru, '%', function (v) { ru = v; reset(); draw(); }); sld(ctr, 'fn9-c', 'Cash in the bank', 5, 60, 5, ca, ' of 100', function (v) { ca = v; reset(); draw(); }); toggles(ctr, ['State guarantees deposits', 'Central bank lends'], on, function () { draw(); }); acts(ctr, ['Next hour', 'To the end', 'Start again'], function (i) { if (i === 2) { seed++; reset(); } else { var n = i ? 40 : 1; while (n--) step(); } draw(); }); var out = readout(q);
    function reset() { var r = warm(seed), T = [], i; for (i = 0; i < 100; i++) T.push((i + 0.5) / 100); for (i = 99; i > 0; i--) { var j = Math.floor(r() * (i + 1)), z = T[i]; T[i] = T[j]; T[j] = z; } st = { T: T, s: new Array(100).fill(0), x: 0, cash: ca, loans: 100 - ca, cb: 0, h: 0, bust: 0, still: 0, sold: 0 }; }
    // a guarantee calms the rumour; without help fear jumps as soon as half of the cash has gone
    function step() {
      if (st.bust || st.still) return; st.h++; var a = on[0] ? 0.15 : on[1] ? 0.5 : st.cash < ca / 2 ? 1.7 : 0.6, sig = ru / 100 * (on[0] ? 0.4 : 1) + a * st.x / 100, go = [], i; for (i = 0; i < 100; i++) if (!st.s[i] && st.T[i] < sig) go.push(i); go.sort(function (p, r) { return st.T[p] - st.T[r]; }); go = go.slice(0, 20); if (!go.length) { st.still = 1; return; }
      go.forEach(function (i) { if (st.bust) return; if (st.cash < 1) { if (on[1] && st.cb + 1 <= st.loans) { st.cb++; st.cash++; } else { var need = (1 - st.cash) / 0.6, fr = st.loans - st.cb; if (need > fr + 1e-9) { st.bust = 1; return; } st.loans -= need; st.sold += need; st.cash = 1; } } st.cash -= 1; st.s[i] = 1; st.x++; });
    }
    function draw() {
      var c = C(), S = newSVG(w, q, 290, 'One hundred savers and the bank’s money'), svg = S.svg, fs = S.fs, W = Math.min(S.W, 720), x0 = (S.W - W) / 2, d = Math.min(25, W * 0.52 / 10), gx = x0 + 10, i; for (i = 0; i < 100; i++) dot(svg, gx + (i % 10 + 0.5) * d, 22 + (Math.floor(i / 10) + 0.5) * 24, Math.min(d, 24) * 0.38, st.s[i] ? AMBER : st.bust ? RED : TEAL, 'none'); [['has the money', AMBER], [st.bust ? 'too late' : 'stays calm', st.bust ? RED : TEAL]].forEach(function (p, i) { dot(svg, gx + 8 + i * Math.min(130, W * 0.33), 278, 5, p[1], 'none'); txt(svg, gx + 18 + i * Math.min(130, W * 0.33), 282, p[0], { size: fs(9.5), fill: c.ink2, anchor: 'start' }); });
      var bx = x0 + W * 0.7, bw = Math.min(76, W * 0.2), y = function (v) { return 262 - v * 2.3; }, cash = Math.max(0, st.cash), h = 0; [[st.loans, BLUE, 'loans'], [cash, GREEN, 'cash']].forEach(function (p) { if (p[0] > 0.4) { box(svg, bx, y(h + p[0]), bw, y(h) - y(h + p[0]), p[1], 0.7); if (p[0] > 5) txt(svg, bx + bw / 2, (y(h) + y(h + p[0])) / 2 + 4, p[2] + ' ' + Math.round(p[0]), { size: fs(9.5), fill: '#fff', weight: 700 }); } h += p[0]; }); line(svg, bx - 10, 262, bx + bw + 10, 262, c.muted, 1.2); var ow = 100 - st.x + st.cb; line(svg, bx - 14, y(ow), bx + bw + 14, y(ow), RED, 2, '5 3'); txt(svg, bx + bw / 2, y(ow) - 6, 'owed ' + ow, { size: fs(9.5), fill: RED, weight: 700 }); txt(svg, bx + bw / 2, 282, 'the bank', { size: fs(9.5), fill: c.ink2 });
      var gap = ow - st.loans - cash; out.innerHTML = 'Hour ' + st.h + '. <strong>' + st.x + '</strong> of 100 have fetched their money. ' + (st.bust ? '<strong>The bank has collapsed.</strong><br>' + (100 - st.x) + ' savers came too late. For the loans sold in a hurry the bank got only 60%.' : st.still ? '<strong>It is quiet again.</strong><br>' + (gap > 0.5 ? 'But the emergency sales have cost ' + Math.round(gap) + '. The bank is damaged.' : 'The bank has survived' + (st.cb ? ' with ' + st.cb + ' borrowed from the central bank' : '') + '.') : st.h ? '<br>' + (st.sold ? 'The bank is selling loans at 60% of their value.' : st.cash < ca / 2 ? 'The cash is running short. People notice.' : 'The queue is growing.') : '<br>A rumour is going round. Press “Next hour”.') + NOTE + 'Each saver goes as soon as fear exceeds a personal limit. Fear grows with the queue, and faster when cash runs short. Everyone has deposited 1.</span>';
    }
    reset(); step(); live(draw);
  }); };

  /* Figure: lever */
  FIG['fig-fn9-lever'] = function (figEl) { mk(figEl, function (q) {
    var L = 10, p = -5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn9-L', 'Assets for each own euro', 1, 40, 1, L, ' €', function (v) { L = v; draw(); }); sld(ctr, 'fn9-p', 'Change of the price', -20, 20, 0.5, p, '%', function (v) { p = v; draw(); }); var out = readout(q);
    function draw() {
      var own = 100 / L, debt = 100 - own, A = 100 + p, o2 = A - debt, c = C(), S = newSVG(w, q, 300, 'Assets, debts and own money before and after a change of price'), svg = S.svg, fs = S.fs, W = Math.min(S.W, 700), x0 = (S.W - W) / 2, y = function (v) { return 262 - v * 1.95; }, bw = Math.min(100, W * 0.17), gx = function (i) { return x0 + W * (i < 2 ? 0.06 + i * 0.19 : 0.57 + (i - 2) * 0.19); };
      var tower = function (k, a, d, o, t) { box(svg, gx(k), y(a), bw, y(0) - y(a), TEAL, 0.6); txt(svg, gx(k) + bw / 2, y(a / 2) + 4, 'assets', { size: fs(9.5), fill: '#fff', weight: 700 }); txt(svg, gx(k) + bw / 2, y(a) - 6, a.toFixed(a % 1 ? 1 : 0), { size: fs(10), fill: c.ink2 }); box(svg, gx(k + 1), y(d), bw, y(0) - y(d), RED, 0.55); if (d > 10) txt(svg, gx(k + 1) + bw / 2, y(d / 2) + 4, 'debt', { size: fs(9.5), fill: '#fff', weight: 700 }); if (o > 0) box(svg, gx(k + 1), y(d + o), bw, y(d) - y(d + o), GREEN, 0.9); else line(svg, gx(k), y(d), gx(k + 1) + bw, y(d), RED, 1.4, '4 3'); txt(svg, gx(k + 1) + bw / 2, y(Math.max(d, d + o)) - 6, 'own ' + o.toFixed(1).replace('-', '−'), { size: fs(10), fill: o > 0 ? GREEN : RED, weight: 700 }); txt(svg, gx(k) + (gx(k + 1) + bw - gx(k)) / 2, 282, t, { size: fs(10.5), fill: c.ink, weight: 700 }); };
      line(svg, x0, 262, x0 + W, 262, c.muted, 1.2); tower(0, 100, debt, own, 'before'); tower(2, A, debt, o2, 'after'); var r = 100 * (o2 / own - 1);
      out.innerHTML = 'The price changes by ' + String(p).replace('-', '−') + '%. Your own money: ' + (o2 <= 1e-9 ? '<strong>all gone</strong>' + (o2 < -0.01 ? ', and ' + (-o2).toFixed(1) + ' of debt remains unpaid' : '') : '<strong>' + (r > 0 ? '+' : '') + r.toFixed(0).replace('-', '−') + '%</strong>') + '.<br>' + (L > 1 ? 'A fall of ' + (100 / L).toFixed(1) + '% is the end.' : 'Without debts only a fall to zero ruins you.') + NOTE + 'Interest on the debts is left out. It makes the matter worse.</span>';
    }
    live(draw);
  }); };

  /* Figure: spiral */
  FIG['fig-fn9-spiral'] = function (figEl) { mk(figEl, function (q) {
    var L = 12, s = 2, th = 6, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn9-sL', 'Assets for each own euro', 2, 30, 1, L, ' €', function (v) { L = v; draw(); }); sld(ctr, 'fn9-ss', 'First shock', 0.5, 6, 0.5, s, '%', function (v) { s = v; draw(); }); sld(ctr, 'fn9-st', 'Thinness of the market', 1, 12, 1, th, '', function (v) { th = v; draw(); }); var out = readout(q);
    function draw() {
      var k = 0.01 * th * (L - 1), F = [0], f = s, tot = 0, R = 20, i, lim = 100 / L, broke = 0; for (i = 1; i <= R; i++) { tot = Math.min(100, tot + f); F.push(tot); if (!broke && tot >= lim) broke = i; f *= k; if (broke && i >= broke + 1) { while (F.length <= R) F.push(tot); break; } }
      var top = Math.max(lim * 1.25, Math.min(100, maxOf(F) * 1.12), 5), c = C(), S = newSVG(w, q, 290, 'Total fall of the price round by round'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 242, x0: 0.4, x1: R + 0.6, y0: 0, y1: top, xl: 'round of sales', yl: 'total fall, %' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(1, R, 5), yt: niceTicks(0, top, 5) })), bw = (o.R - o.L) / (R + 0.2); for (i = 1; i <= R; i++) { if (broke && i > broke + 1) break; box(svg, ax.X(i) - bw * 0.4, ax.Y(F[i]), bw * 0.8, o.B - ax.Y(F[i]), broke && i >= broke ? RED : BLUE, 0.7); box(svg, ax.X(i) - bw * 0.4, ax.Y(Math.min(F[i], s)), bw * 0.8, o.B - ax.Y(Math.min(F[i], s)), AMBER, 0.95); } line(svg, o.L, ax.Y(lim), o.R, ax.Y(lim), RED, 1.8, '6 4'); txt(svg, o.R - 4, ax.Y(lim) - 6, 'own money used up', { size: fs(10), fill: RED, weight: 700, anchor: 'end' });
      out.innerHTML = 'Each round is <strong>' + p2(k) + ' times</strong> as large as the one before. ' + (broke ? 'In round ' + broke + ' the funds are <strong>bankrupt</strong>.' : 'The fall comes to a stop at <strong>' + (s / (1 - k)).toFixed(1) + '%</strong>.') + '<br>' + (k >= 1 ? 'Beyond 1 there is no stopping. Even the smallest shock is enough.' : 'The shock of ' + s + '% is magnified ' + (1 / (1 - k)).toFixed(1) + ' times' + (broke ? ', more than the funds can bear.' : '.')) + NOTE + 'Orange: the first shock. All funds own the same and sell until their debts match their own money again.</span>';
    }
    live(draw);
  }); };

  /* Figure: bubble */
  FIG['fig-fn9-bubble'] = function (figEl) { mk(figEl, function (q) {
    var a = 90, seed = 4, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn9-a', 'Imitators', 0, 100, 5, a, '% of traders', function (v) { a = v; draw(); }); acts(ctr, ['New market'], function () { seed++; draw(); }); var out = readout(q);
    function draw() {
      var r = warm(seed), A = a / 100, N = 400, x = 0, v = 0, y = 0, P = [], V = [], i; for (i = 0; i < N; i++) { y += 0.006 * gauss(r); v = 0.13 * Math.tanh(1.12 * A * v / 0.13) - (1 - A) * 0.16 * (x - y) - 0.012 * Math.pow(x - y, 3) + 0.012 * gauss(r); x += v; P.push([i / 4, 100 * Math.exp(x)]); V.push([i / 4, 100 * Math.exp(y)]); }
      var hi = Math.min(900, Math.max(170, maxOf(P.map(function (p) { return p[1]; })) * 1.12)), c = C(), S = newSVG(w, q, 300, 'Price and value in a market with imitators'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 252, x0: 0, x1: 100, y0: 0, y1: hi, xl: 'months', yl: 'price' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 100, 5), yt: niceTicks(0, hi, 5) })), g = clipO(svg, o); poly(g, V, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.4 }); poly(g, P, ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.8 }); vleg(svg, [[RED, 'price'], [BLUE, 'value']], o.L + 12, o.T + 6, fs, c.ink2);
      var Q = P.map(function (p, i) { return p[1] / V[i][1]; }), m = maxOf(Q), n = minOf(Q), dd = 0, pk = 0; P.forEach(function (p) { pk = Math.max(pk, p[1]); dd = Math.max(dd, 1 - p[1] / pk); }); out.innerHTML = 'At the peak the price is <strong>' + m.toFixed(1) + ' times</strong> the value, at the lowest point ' + n.toFixed(1) + ' times. The deepest crash takes away <strong>' + Math.round(100 * dd) + '%</strong>.<br>' + (m > 1.8 ? 'The value has hardly changed. The market makes the storm by itself.' : m > 1.35 ? 'The price overshoots, but it finds its way back.' : 'The price stays close to the value.') + NOTE + 'Imitators buy what rose yesterday. The others buy what is cheap. Both receive small random news.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-fn9'] = function (figEl) { quiz(figEl, [
    ['Why can a healthy bank collapse?', 'Its money is lent out for a long time and is asked for all at once', 'Because it has too much cash', 'Because nobody owes it anything', 'Healthy banks cannot collapse', 'In a hurry the loans bring only part of their value.'],
    ['Why can it be sensible to join the queue?', 'The last ones may get nothing', 'There are presents', 'The bank wants it', 'It is never sensible', 'That is why the run confirms itself.'],
    ['How does a believable guarantee of deposits work?', 'It removes the reason to run', 'It forbids withdrawals', 'It raises the interest', 'It makes loans dearer', 'If all believe it, it hardly ever has to be paid.'],
    ['You own 20 euros of assets for each own euro. What fall ruins you?', '5%', '20%', '50%', '1%', '1 divided by 20.'],
    ['What does borrowed money do to gains and losses?', 'It multiplies both', 'It multiplies only gains', 'It reduces both', 'Nothing', 'That is why it looks like skill in good years.'],
    ['When does a spiral of sales not stop by itself?', 'When each round is larger than the one before', 'When prices are high', 'When it is winter', 'When there are many buyers', 'The factor between the rounds is then above 1.'],
    ['What did Anne Goldgar find about the tulip mania?', 'No sign of ruined people', 'Thousands of suicides', 'That tulips did not exist', 'That it lasted 50 years', 'The tales of misery came from pamphlets.'],
    ['What happened in the laboratory of Vernon Smith?', 'Bubbles arose although the value was known', 'Prices always equalled the value', 'Nobody wanted to trade', 'All became rich', 'In 14 of 22 experiments.'],
    ['What was Bagehot’s advice for a panic?', 'Lend freely against good security at a high rate', 'Close all banks', 'Lower all prices', 'Do nothing', 'It is still the rule of central banks.'],
    ['What is the side effect of rescues?', 'People take greater risks', 'Prices fall', 'Money disappears', 'There is none', 'Whoever expects the fire brigade is careless with matches.']
  ]); };
})();
