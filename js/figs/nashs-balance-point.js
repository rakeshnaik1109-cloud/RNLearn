/* ==========================================================================
   RNLearn — Games and Strategy: The Mathematics of Dealing with Others | Nash’s Balance Point, Part 3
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
  var SER_PART = 3;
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
  var ERAS = [{ name: 'Forerunners', color: '#2563eb' }, { name: 'Nash', color: '#d97706' }, { name: 'Consequences', color: '#dc2626' }];
  var EVENTS = [
    { year: '1838', icon: '⚗️', era: 0, sec: 1, title: 'Two springs', text: 'Antoine Augustin Cournot calculates the balance between two sellers of mineral water.' },
    { year: '1929', icon: '🍦', era: 0, sec: 3, title: 'Sellers on a line', text: 'Harold Hotelling explains why rivals move together.' },
    { year: '1950', icon: '📄', era: 1, sec: 1, title: 'One page', text: 'John Nash proves that every finite game has a balance point.' },
    { year: '1960', icon: '🕛', era: 1, sec: 6, title: 'At noon at the station', text: 'Thomas Schelling asks how people agree without talking.' },
    { year: '1967', icon: '🚗', era: 2, sec: 6, title: 'Sweden changes sides', text: 'In one night all traffic moves from left to right.' },
    { year: '1968', icon: '🛣️', era: 2, sec: 4, title: 'The bad new road', text: 'Dietrich Braess finds his paradox.' },
    { year: '1995', icon: '🎯', era: 2, sec: 5, title: 'Two thirds', text: 'Rosemarie Nagel measures how far people think.' }
  ];
  FIG['fig-gs3-timeline'] = function (figEl) {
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
  /* Figure: beach */
  FIG['fig-gs3-beach'] = function (figEl) { mk(figEl, function (q) {
    var n = 2, P = [0.25, 0.75], H = [P.slice()], w = div('', q), ctr = div('fig-controls', q), st = [[0.25, 0.75], [0.2, 0.5, 0.8], [0.15, 0.4, 0.6, 0.85]], set = buttons(ctr, ['2 sellers', '3', '4'], function (i) { n = i + 2; set(i); P = st[i].slice(); H = [P.slice()]; draw(); }); set(0); acts(ctr, ['One moves', 'Many moves', 'Back to start'], function (i) { if (i === 2) { P = st[n - 2].slice(); H = [P.slice()]; } else for (var k = 0; k < (i ? 40 : 1); k++) step(); draw(); }); var out = readout(q), turn = 0;
    function share(P, i) { var L = 0, R = 1, tie = 0; P.forEach(function (p, j) { if (j === i) return; if (Math.abs(p - P[i]) < 1e-9) tie++; else if (p < P[i]) L = Math.max(L, (p + P[i]) / 2); else R = Math.min(R, (p + P[i]) / 2); }); return (R - L) / (tie + 1); }
    function step() { var i = turn % n; turn++; var b = share(P, i) + 1e-6, x = P[i]; for (var k = 0; k <= 100; k++) { var Q = P.slice(); Q[i] = k / 100; var s = share(Q, i); if (s > b + 1e-6 || (s > b - 2e-6 && Math.abs(k / 100 - P[i]) < Math.abs(x - P[i]) && s >= b)) { if (s > b + 1e-6) { b = s; x = k / 100; } } } P[i] = x; H.push(P.slice()); if (H.length > 60) H.shift(); }
    function draw() {
      var c = C(), S = newSVG(w, q, H.length > 1 ? 280 : 112, 'Sellers on a beach'), svg = S.svg, fs = S.fs, W0 = Math.min(S.W - 28, 760), x0 = (S.W - W0) / 2, X = function (v) { return x0 + W0 * v; }, COL = [BLUE, RED, GREEN, PURPLE], i, Z = P.map(function (p, i) { return [p, i]; }).sort(function (a, b) { return a[0] - b[0]; }); box(svg, x0, 14, W0, 30, '#7cc4e8', 0.55); box(svg, x0, 44, W0, 46, '#f1dca7', 0.8); for (i = 0; i < 100; i++) { var v = (i + 0.5) / 100, d = P.map(function (p) { return Math.abs(p - v); }), m = Math.min.apply(null, d), k = d.indexOf(m); dot(svg, X(v), 78 + (i % 3) * 4 - 4, 2.4, COL[k]); } P.forEach(function (p, i) { var off = Z.filter(function (z) { return Math.abs(z[0] - p) < 0.015 && z[1] < i; }).length; box(svg, X(p) - 8, 48 - off * 15, 16, 13, COL[i], 1, c.surface); txt(svg, X(p), 44 - off * 15 + 14, String(i + 1), { size: fs(9.5), fill: '#fff', weight: 700 }); });
      if (H.length > 1) txt(svg, x0, 118, 'the last moves', { size: fs(10), fill: c.muted, anchor: 'start' }); var y0 = 128, dy = Math.min(6, 140 / Math.max(1, H.length)); P.forEach(function (_, i) { polyline(svg, H.map(function (h, t) { return [X(h[i]), y0 + dy * t]; }), { stroke: COL[i], 'stroke-width': 2 }); }); var walk = 0; for (i = 0; i < 1000; i++) walk += Math.min.apply(null, P.map(function (p) { return Math.abs(p - (i + 0.5) / 1000); })) / 1000;
      var rest = P.every(function (p, i) { var b = share(P, i); for (var k = 0; k <= 100; k++) { var Q = P.slice(); Q[i] = k / 100; if (share(Q, i) > b + 0.011) return false; } return true; }); out.innerHTML = 'Shares: ' + P.map(function (p, i) { return (i + 1) + ': <strong>' + Math.round(100 * share(P, i)) + '%</strong>'; }).join(', ') + '. Average walk: ' + Math.round(1000 * walk) + ' m.<br>' + (rest ? '<strong>Balance:</strong> hardly anyone can gain by moving.' : 'Someone can still gain by moving.') + (n === 3 && H.length > 8 ? ' With three it never comes to rest.' : '') + NOTE + 'Beach of 1 km. People go to the nearest cart. In each move one seller goes to the place that is best at the moment.</span>';
    }
    live(draw);
  }); };

  /* Figure: roads */
  FIG['fig-gs3-roads'] = function (figEl) { mk(figEl, function (q) {
    var n = 40, op = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Shortcut closed', 'Shortcut open'], function (i) { op = i; set(i); draw(); }); set(0); sld(ctr, 'gs3-n', 'Cars', 10, 100, 1, n, '', function (v) { n = v; draw(); }); var out = readout(q);
    // flows in hundreds: z cars use the shortcut, the rest split evenly over the two outer routes
    function flow(n, op) { if (!op || n / 2 >= 45) return [n / 2, 0, n / 2 + 45]; var a = Math.min(n, 45), z = 2 * a - n; return [(n - z) / 2, z, z >= n ? 2 * n : a + 45]; }
    function draw() {
      setVal(ctr, 'gs3-n', whole(n * 100)); var F = flow(n, op), out0 = F[0], z = F[1], a = out0 + z, c = C(), S = newSVG(w, q, 260, 'A network of four roads'), svg = S.svg, fs = S.fs, W0 = Math.min(S.W - 40, 640), x0 = (S.W - W0) / 2, A = [x0 + 14, 130], B = [x0 + W0 - 14, 130], U = [x0 + W0 / 2, 40], D = [x0 + W0 / 2, 220], th = function (v) { return 2 + v * 0.16; }, seg = function (p, r, v, col, l, dx, dy) { line(svg, p[0], p[1], r[0], r[1], col, th(v)); txt(svg, (p[0] + r[0]) / 2 + dx, (p[1] + r[1]) / 2 + dy, l, { size: fs(11), fill: c.ink, weight: 600 }); }; seg(A, U, a, RED, Math.round(a) + ' min', -26, -14); seg(U, B, out0, BLUE, '45 min', 26, -14); seg(A, D, out0, BLUE, '45 min', -26, 24); seg(D, B, a, RED, Math.round(a) + ' min', 26, 24); if (op) { line(svg, U[0], U[1], D[0], D[1], GREEN, th(z)); arrow(svg, U[0], 110, U[0], 150, c.surface, 1.5); txt(svg, U[0] + 14, 134, '0 min', { size: fs(11), fill: GREEN, anchor: 'start', weight: 700 }); } [[A, 'Start'], [B, 'Finish'], [U, ''], [D, '']].forEach(function (p) { dot(svg, p[0][0], p[0][1], p[1] ? 11 : 7, c.ink2, c.surface); if (p[1]) txt(svg, p[0][0] + (p[1] === 'Start' ? -8 : 8), p[0][1] - 20, p[1], { size: fs(11), fill: c.ink2, anchor: p[1] === 'Start' ? 'start' : 'end' }); });
      var t0 = flow(n, 0)[2], t1 = flow(n, 1)[2]; out.innerHTML = 'Everyone needs <strong>' + Math.round(F[2]) + ' minutes</strong>. ' + (op ? Math.round(100 * z / n) + '% use the shortcut.' : 'Half take each route.') + '<br>' + (op ? t1 > t0 + 0.5 ? '<strong>The new road costs everyone ' + Math.round(t1 - t0) + ' minutes.</strong> And nobody can improve alone.' : t1 < t0 - 0.5 ? 'With this little or this much traffic the shortcut helps: ' + Math.round(t0 - t1) + ' minutes saved.' : 'The shortcut changes nothing.' : 'Now open the shortcut.') + NOTE + 'Red: narrow roads that take one minute per 100 cars. Blue: wide roads, always 45 minutes. The thickness shows the traffic.</span>';
    }
    live(draw);
  }); };

  /* Figure: guess */
  FIG['fig-gs3-guess'] = function (figEl) { mk(figEl, function (q) {
    var g = 33, k = 1, sd = 1, w = div('', q), ctr = div('fig-controls', q), W = [['First-timers', [0.35, 0.4, 0.2, 0.05]], ['Students', [0.15, 0.4, 0.33, 0.12]], ['Experts', [0.03, 0.15, 0.32, 0.5]]], set = buttons(ctr, W.map(function (z) { return z[0]; }), function (i) { k = i; set(i); draw(); }); set(1); sld(ctr, 'gs3-g', 'Your number', 0, 100, 1, g, '', function (v) { g = v; draw(); }); acts(ctr, ['Other people'], function () { sd++; draw(); }); var out = readout(q);
    function draw() {
      var r = warm(sd * 10 + k), A = [], i; for (i = 0; i < 200; i++) { var u = r(), l = 0, p = W[k][1]; while (l < 3 && u > p[l]) u -= p[l++]; var v = l === 0 ? 100 * r() : l === 1 ? 33.3 + 3 * gauss(r) : l === 2 ? 22.2 + 3 * gauss(r) : Math.abs(6 * gauss(r)) + (r() < 0.4 ? 10 : 0); A.push(Math.max(0, Math.min(100, Math.round(v)))); } var m = sum(A) / 200, tg = m * 2 / 3, bt = A.filter(function (v) { return Math.abs(v - tg) < Math.abs(g - tg); }).length, c = C(), S = newSVG(w, q, 240, 'Numbers chosen by 200 people'), svg = S.svg, fs = S.fs, h = hist(A.map(function (v) { return v + 0.5; }), 0, 102, 51), mx = maxOf(h), o = wide({ L: 44, R: S.W - 14, T: 22, B: 190, x0: 0, x1: 102, y0: 0, y1: mx * 1.1, xl: 'chosen number', yl: 'people' }, S.W, 760, 44), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 100, 5), yt: niceTicks(0, mx, 4) })); bars(svg, ax, h, 0, 102, 1, BLUE, 0.6); vline(svg, ax, o, m, c.ink2); vline(svg, ax, o, tg, GREEN); txt(svg, ax.X(tg), 14, 'two thirds', { size: fs(10), fill: GREEN, weight: 700, anchor: 'end' }); txt(svg, ax.X(m), 14, 'average', { size: fs(10), fill: c.ink2, anchor: 'start' }); shape(svg, [[ax.X(g), o.B - 2], [ax.X(g) - 7, o.B - 15], [ax.X(g) + 7, o.B - 15]], { fill: RED, stroke: c.surface });
      out.innerHTML = 'Average ' + m.toFixed(1) + ', two thirds: <strong>' + tg.toFixed(1) + '</strong>. ' + (bt === 0 ? '<strong>You win!</strong>' : bt === 1 ? 'One person is closer than you.' : bt + ' people are closer than you.') + '<br>' + (g < tg - 6 ? 'You thought too far.' : g > tg + 6 ? 'You did not think far enough.' : 'You judged the others well.') + NOTE + 'Invented crowds with some who choose at random, some who think one step (33), two steps (22) or further. The mixture for students resembles Nagel’s results.</span>';
    }
    live(draw);
  }); };

  /* Figure: tip */
  FIG['fig-gs3-tip'] = function (figEl) { mk(figEl, function (q) {
    var s = 30, a = 30, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs3-s', 'Start with the new habit', 0, 100, 1, s, '%', function (v) { s = v; draw(); }); sld(ctr, 'gs3-a', 'Value of the new', 10, 60, 1, a, '', function (v) { a = v; draw(); }); var out = readout(q);
    function path(p) { var P = [p], k, A = a / 10, B = 2; for (k = 0; k < 40; k++) { var f = A * p, g = B * (1 - p), d = 1 / (1 + Math.exp(-6 * (f - g))); p = p + 0.18 * (d - p); P.push(p); } return P; }
    function draw() {
      setVal(ctr, 'gs3-a', (a / 10).toFixed(1) + ' (old: 2)'); var c = C(), S = newSVG(w, q, 250, 'Share of people with the new habit over time'), svg = S.svg, fs = S.fs, tp = 2 / (2 + a / 10), o = wide({ L: 50, R: S.W - 14, T: 14, B: 200, x0: 0, x1: 40, y0: 0, y1: 1, xl: 'time', yl: 'share with the new habit' }, S.W, 700, 50), ax = axes(svg, c, fs, ext(o, { xt: [], yt: [0, 0.25, 0.5, 0.75, 1].map(function (v) { return [v, 100 * v + '%']; }) })), k; for (k = 0; k <= 10; k++) poly(svg, path(k / 10).map(function (v, i) { return [i, v]; }), ax.X, ax.Y, { stroke: c.muted, 'stroke-width': 1, 'stroke-opacity': 0.6 }); hline(svg, ax, o, tp, AMBER); txt(svg, o.R - 4, ax.Y(tp) - 6, 'tipping point', { size: fs(10), fill: AMBER, anchor: 'end', weight: 700 }); var P = path(s / 100), e = P[40]; poly(svg, P.map(function (v, i) { return [i, v]; }), ax.X, ax.Y, { stroke: e > 0.5 ? GREEN : RED, 'stroke-width': 3 }); dot(svg, ax.X(0), ax.Y(s / 100), 6, BLUE, c.surface);
      out.innerHTML = 'The tipping point is at <strong>' + Math.round(100 * tp) + '%</strong>. ' + (e > 0.5 ? '<strong>The new habit wins.</strong>' : '<strong>The old habit wins</strong>' + (a > 20 ? ', though the new one is better for all.' : '.')) + '<br>' + (e < 0.5 && a > 20 ? 'Persuading a few is not enough. It takes ' + Math.max(1, Math.round(100 * tp) - s + 1) + '% more at once.' : a > 45 ? 'The better the new, the fewer have to begin.' : 'Both ends are stable, the middle is not.') + NOTE + 'Each person gains only from meeting people with the same habit, and now and then changes to what pays more. Grey: other starting points.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-gs3'] = function (figEl) { quiz(figEl, [
    ['What is a Nash equilibrium?', 'A state in which nobody can gain by changing alone', 'The best result for all', 'A draw', 'The end of a game', 'It holds, but it need not be good.'],
    ['What did Nash prove?', 'Every finite game has one, if dice are allowed', 'Every game has exactly one', 'Equilibria are always fair', 'People are rational', 'The paper was barely a page long.'],
    ['Where do two ice-cream sellers end up?', 'Side by side in the middle', 'At the two ends', 'At a quarter and three quarters', 'They keep changing', 'Although people then have to walk further.'],
    ['What happens with three sellers?', 'They never come to rest', 'All stand in the middle', 'One gives up', 'They share evenly', 'The one in the middle is always squeezed.'],
    ['What is Braess’s paradox?', 'A new road can make everyone slower', 'Roads are never empty', 'More cars drive faster', 'Shortcuts are always longer', 'The equilibrium moves to a worse place.'],
    ['What is the equilibrium of “two thirds of the average”?', '0', '33', '50', '22', 'But whoever says 0 usually loses.'],
    ['How far do most people think?', 'One or two steps', 'To the end', 'Ten steps', 'Not at all', 'Nagel found peaks at 33 and 22.'],
    ['Why do many go to Grand Central at noon?', 'Because everybody knows that everybody thinks of it', 'It is the cheapest place', 'It is a rule', 'Schelling told them', 'Nothing in the payoffs favours it.'],
    ['What decides between two stable habits?', 'Where one starts from', 'Always the better one', 'The law of large numbers', 'Pure logic', 'Beyond the tipping point it runs by itself.'],
    ['What is a limit of Nash’s idea?', 'It does not say how to get there', 'It only applies to two players', 'It only applies to board games', 'It was refuted', 'In large games even computers can hardly find it.']
  ]); };
})();
