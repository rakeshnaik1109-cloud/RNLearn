/* ==========================================================================
   RNLearn — Games and Strategy: The Mathematics of Dealing with Others | No Perfect Vote, Part 9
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
  var SER_PART = 9;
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
  var ERAS = [{ name: 'Enlightenment', color: '#2563eb' }, { name: 'Theorems', color: '#0d9488' }, { name: 'Practice', color: '#d97706' }];
  var EVENTS = [
    { year: '1299', icon: '📖', era: 0, sec: 3, title: 'Ramon Llull', text: 'The Majorcan scholar describes elections by duels, long before Condorcet.' },
    { year: '1770', icon: '🔢', era: 0, sec: 3, title: 'Points', text: 'Borda explains to the academy in Paris why the most votes can elect the wrong person.' },
    { year: '1785', icon: '🔄', era: 0, sec: 4, title: 'The circle', text: 'Condorcet finds that majorities can contradict one another.' },
    { year: '1951', icon: '🚫', era: 1, sec: 5, title: 'Arrow’s theorem', text: 'No ranking rule fulfils a few harmless wishes.' },
    { year: '1973', icon: '🎭', era: 1, sec: 6, title: 'Tactics everywhere', text: 'Gibbard proves that no rule always rewards honesty.' },
    { year: '2009', icon: '🗳️', era: 2, sec: 3, title: 'Burlington', text: 'The winner of all duels is thrown out before the last round.' }
  ];
  FIG['fig-gs9-timeline'] = function (figEl) {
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
  // G = [[size, order]]; candidates are numbers 0 … m − 1
  function duelV(G, a, b) { return sum(G.map(function (g) { return g[1].indexOf(a) < g[1].indexOf(b) ? g[0] : 0; })); }
  function top1(G, S) { return S.map(function (s) { return sum(G.map(function (g) { return g[1].filter(function (x) { return S.indexOf(x) >= 0; })[0] === s ? g[0] : 0; })); }); }
  function allC(m) { var a = [], i; for (i = 0; i < m; i++) a.push(i); return a; }
  function wPlu(G, m) { var t = top1(G, allC(m)); return t.indexOf(maxOf(t)); }
  function wRun(G, m) { var t = top1(G, allC(m)), a = t.indexOf(maxOf(t)), u = t.slice(); u[a] = -1; var b = u.indexOf(maxOf(u)); return duelV(G, a, b) >= duelV(G, b, a) ? a : b; }
  function wIrv(G, m) { var S = allC(m); while (S.length > 1) { var t = top1(G, S); S.splice(t.lastIndexOf(Math.min.apply(null, t)), 1); } return S[0]; }
  function borda(G, m) { return allC(m).map(function (c) { return sum(G.map(function (g) { return g[0] * (m - 1 - g[1].indexOf(c)); })); }); }
  function wBor(G, m) { var t = borda(G, m); return t.indexOf(maxOf(t)); }
  function wCon(G, m) { for (var a = 0; a < m; a++) { for (var b = 0, k = 1; b < m; b++) if (b !== a && duelV(G, a, b) <= duelV(G, b, a)) k = 0; if (k) return a; } return -1; }
  var CC = [RED, BLUE, GREEN, AMBER, PURPLE], AB = 'ABCDE';

  /* Figure: five */
  FIG['fig-gs9-five'] = function (figEl) { mk(figEl, function (q) {
    var O = [[0, 3, 4, 2, 1], [1, 4, 3, 2, 0], [2, 1, 4, 3, 0], [3, 2, 4, 1, 0], [4, 1, 3, 2, 0], [4, 2, 3, 1, 0]], Z0 = [18, 12, 10, 9, 4, 2], Z = Z0.slice(), w = div('', q), ctr = div('fig-controls', q); Z.forEach(function (z, i) { sld(ctr, 'gs9-z' + i, 'Group ' + (i + 1), 0, 30, 1, z, '', function (v) { Z[i] = v; draw(); }); }); acts(ctr, ['Back to the start'], function () { Z = Z0.slice(); Z.forEach(function (v, i) { setR(ctr, 'gs9-z' + i, v); }); draw(); }); var out = readout(q);
    function draw() {
      var G = O.map(function (o, i) { return [Z[i], o]; }), n = sum(Z), c = C(), big = (w.clientWidth || q.clientWidth) >= 560, S = newSVG(w, q, big ? 230 : 400, 'Ballots and winners'), svg = S.svg, fs = S.fs, W1 = big ? S.W * 0.52 : S.W - 16, cw = W1 / 6, i, j; for (i = 0; i < 6; i++) { txt(svg, 8 + cw * (i + 0.5), 18, plural(Z[i], 'voter'), { size: fs(cw < 60 ? 8.5 : 10), fill: c.ink2, weight: 600 }); for (j = 0; j < 5; j++) { box(svg, 8 + cw * i + 3, 28 + 36 * j, cw - 6, 32, CC[O[i][j]], Z[i] ? 0.85 - 0.12 * j : 0.12); txt(svg, 8 + cw * (i + 0.5), 49 + 36 * j, AB[O[i][j]], { size: fs(13), fill: Z[i] ? '#fff' : c.muted, weight: 700 }); } } txt(svg, 8 + W1 / 2, 222, 'first choice at the top, last at the bottom', { size: fs(9.5), fill: c.muted });
      var W = [['Most first places', wPlu(G, 5)], ['Run-off of two', wRun(G, 5)], ['Instant run-off', wIrv(G, 5)], ['Points (Borda)', wBor(G, 5)], ['One against one', wCon(G, 5)]], x0 = big ? W1 + 40 : 14, y0 = big ? 22 : 240, W2 = S.W - x0 - 14; W.forEach(function (z, i) { var y = y0 + (big ? 37 : 31) * i, h = big ? 31 : 27; box(svg, x0, y, W2, h, c.muted, 0.08, c.border); txt(svg, x0 + 12, y + h / 2 + 4, z[0], { size: fs(11.5), fill: c.ink, anchor: 'start' }); if (n) { if (z[1] >= 0) box(svg, x0 + W2 - 46, y + 2, 42, h - 4, CC[z[1]], 0.9); txt(svg, x0 + W2 - 25, y + h / 2 + 5, z[1] < 0 ? 'none' : AB[z[1]], { size: fs(z[1] < 0 ? 10 : 13), fill: z[1] < 0 ? c.ink2 : '#fff', weight: 700 }); } });
      var D = {}, k = 0; W.forEach(function (z) { if (z[1] >= 0 && !D[z[1]]) { D[z[1]] = 1; k++; } }); var p = W[0][1], l = sum(G.map(function (g) { return g[1][4] === p ? g[0] : 0; })); out.innerHTML = n ? '<strong>' + plural(k, 'different winner') + '</strong> from the same ' + n + ' ballots.<br>' + AB[p] + ' has most first places, but ' + l + ' of ' + n + ' put ' + AB[p] + ' last.' + (W[4][1] < 0 ? ' Nobody wins all duels.' : ' ' + AB[W[4][1]] + ' would beat each of the others alone.') + NOTE + 'A well-known textbook example with 55 voters. Points: 4, 3, 2, 1, 0. In the case of a tie the figure prefers the letter that comes first.</span>' : 'Nobody has voted.';
    }
    live(draw);
  }); };

  /* Figure: circle */
  FIG['fig-gs9-circle'] = function (figEl) { mk(figEl, function (q) {
    var O = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [1, 0, 2], [2, 1, 0]], N = ['Comedy', 'Thriller', 'Drama'], Z = [4, 3, 4, 1, 1, 0], sd = 1, w = div('', q), ctr = div('fig-controls', q); Z.forEach(function (z, i) { sld(ctr, 'gs9-c' + i, O[i].map(function (k) { return N[k][0]; }).join(' › '), 0, 12, 1, z, '', function (v) { Z[i] = v; draw(); }); }); acts(ctr, ['Shuffle'], function () { var r = warm(sd++ * 31); Z = Z.map(function () { return Math.floor(9 * r()); }); Z.forEach(function (v, i) { setR(ctr, 'gs9-c' + i, v); }); draw(); }); var out = readout(q), pr = null;
    function share() { if (pr === null) { var r = warm(8), n = 0, t, i; for (t = 0; t < 4000; t++) { var G = O.map(function (o) { return [0, o]; }); for (i = 0; i < 101; i++) G[Math.floor(6 * r())][0]++; if (wCon(G, 3) < 0) n++; } pr = n / 4000; } return pr; }
    function draw() {
      var G = O.map(function (o, i) { return [Z[i], o]; }), n = sum(Z), c = C(), S = newSVG(w, q, 270, 'Duels between three films'), svg = S.svg, fs = S.fs, cx = S.W / 2, P = [[cx, 42], [cx + 120, 222], [cx - 120, 222]], E = [[0, 1], [1, 2], [2, 0]], win = 0, tie = 0; E.forEach(function (e) { var a = duelV(G, e[0], e[1]), b = duelV(G, e[1], e[0]), f = a >= b ? e[0] : e[1], t = a >= b ? e[1] : e[0], dx = P[t][0] - P[f][0], dy = P[t][1] - P[f][1], L = Math.hypot(dx, dy), u = [dx / L, dy / L], cir; if (a === b) { tie = 1; line(svg, P[f][0] + 38 * u[0], P[f][1] + 38 * u[1], P[t][0] - 40 * u[0], P[t][1] - 40 * u[1], c.muted, 2, '5 4'); } else { arrow(svg, P[f][0] + 38 * u[0], P[f][1] + 38 * u[1], P[t][0] - 42 * u[0], P[t][1] - 42 * u[1], CC[f], 3.5, 15); win += a > b ? 1 : -1; } var mx = (P[f][0] + P[t][0]) / 2, my = (P[f][1] + P[t][1]) / 2, ox = (mx - cx) * 0.55, oy = my > 200 ? 24 : 0; txt(svg, mx + ox, my + oy, Math.max(a, b) + ' : ' + Math.min(a, b), { size: fs(12), fill: c.ink, weight: 700 }); }); N.forEach(function (m, i) { dot(svg, P[i][0], P[i][1], 33, CC[i], c.surface); txt(svg, P[i][0], P[i][1] + 4, m, { size: fs(11), fill: '#fff', weight: 700 }); });
      var k = wCon(G, 3); out.innerHTML = (Math.abs(win) === 3 && !tie ? '<strong>A circle!</strong> Whatever is chosen, a majority would prefer something else.' : k >= 0 ? '<strong>' + N[k] + '</strong> beats both others.' : 'There is a tie: nobody beats both others.') + ' ' + plural(n, 'voter') + '.<br>If all orders were equally likely, it would happen in about ' + pct(share(), 0) + ' of votes with 101 people.' + NOTE + 'Arrows point from the winner to the loser. C › T › D means: comedy before thriller before drama.</span>';
    }
    live(draw);
  }); };

  /* Figure: spoil */
  FIG['fig-gs9-spoil'] = function (figEl) { mk(figEl, function (q) {
    var X = [40, 62, 28], on = [1], sp = 0, w = div('', q), ctr = div('fig-controls', q); ['A stands at', 'B stands at', 'C stands at'].forEach(function (n, i) { sld(ctr, 'gs9-s' + i, n, 0, 100, 1, X[i], '', function (v) { X[i] = v; draw(); }); }); toggles(ctr, ['C takes part'], on, function () { draw(); }); var out = readout(q); function dens(x) { return Math.exp(-Math.pow((x - 48) / 22, 2) / 2); }
    function shares(S) { var v = S.map(function () { return 0; }), t = 0, x; for (x = 0.25; x < 100; x += 0.5) { var d = S.map(function (s) { return Math.abs(X[s] - x); }), m = Math.min.apply(null, d), f = dens(x), k = d.filter(function (z) { return z < m + 1e-9; }).length; d.forEach(function (z, i) { if (z < m + 1e-9) v[i] += f / k; }); t += f; } return v.map(function (z) { return z / t; }); }
    function draw() {
      var S0 = on[0] ? [0, 1, 2] : [0, 1], v = shares(S0), k = S0[v.indexOf(maxOf(v))], v2 = shares([0, 1]), k2 = v2[0] >= v2[1] ? 0 : 1, c = C(), S = newSVG(w, q, 240, 'Voters on a line and three candidates'), svg = S.svg, fs = S.fs, W0 = Math.min(S.W - 24, 720), x0 = (S.W - W0) / 2, XX = function (x) { return x0 + W0 * x / 100; }, x, st = W0 / 100; for (x = 0; x < 100; x++) { var d = S0.map(function (s) { return Math.abs(X[s] - x - 0.5); }), j = S0[d.indexOf(Math.min.apply(null, d))], h = 105 * dens(x + 0.5); box(svg, XX(x), 130 - h, st + 0.4, h, CC[j], 0.35); } line(svg, x0, 130, x0 + W0, 130, c.ink2, 1.5); txt(svg, x0, 178, 'left', { size: fs(10.5), fill: c.muted, anchor: 'start' }); txt(svg, x0 + W0, 178, 'right', { size: fs(10.5), fill: c.muted, anchor: 'end' }); S0.forEach(function (s, i) { dot(svg, XX(X[s]), 130, 13, CC[s], c.surface); txt(svg, XX(X[s]), 135, AB[s], { size: fs(12), fill: '#fff', weight: 700 }); txt(svg, XX(X[s]), 158, pct(v[i], 0), { size: fs(11), fill: CC[s], weight: 700 }); }); var a = x0; S0.map(function (s, i) { return [X[s], s, v[i]]; }).sort(function (p, q) { return p[0] - q[0]; }).forEach(function (z) { box(svg, a, 196, W0 * z[2], 24, CC[z[1]], 0.8); if (z[2] > 0.06) txt(svg, a + W0 * z[2] / 2, 213, AB[z[1]] + (z[1] === k ? ' wins' : ''), { size: fs(11), fill: '#fff', weight: 700 }); a += W0 * z[2]; });
      out.innerHTML = 'Most votes: <strong>' + AB[k] + '</strong> with ' + pct(maxOf(v), 0) + '. Without C, ' + AB[k2] + ' would win with ' + pct(maxOf(v2), 0) + '.<br>' + (!on[0] ? 'Now let C join in.' : k === 2 ? 'C wins outright.' : k !== k2 ? '<strong>C is a spoiler:</strong> C cannot win but decides who does.' : 'C changes nothing here.') + (on[0] ? ' In an instant run-off ' + irv(S0, v) + ' would win.' : '') + NOTE + 'Everyone votes for the candidate nearest to them. The hill shows how many voters stand where.</span>';
    }
    function irv(S0, v) { var o = S0.slice(); o.splice(v.indexOf(Math.min.apply(null, v)), 1); var u = shares(o); return AB[u[0] >= u[1] ? o[0] : o[1]]; }
    live(draw);
  }); };

  /* Figure: tactic */
  FIG['fig-gs9-tactic'] = function (figEl) { mk(figEl, function (q) {
    var ru = 0, k = 0, P = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Most first places', 'Points', 'Instant run-off'], function (i) { ru = i; k = SC[i][2]; set(i); s2(k); draw(); }), s2 = buttons(ctr, P.map(function (p) { return p.map(function (x) { return AB[x]; }).join(' '); }), function (i) { k = i; s2(i); draw(); });
    // each scene: other voters, your group (size, true order), index of the true order
    var SC = [[[[40, [0, 1, 2]], [35, [1, 2, 0]]], [25, 5], 5], [[[45, [1, 0, 2]], [15, [2, 1, 0]]], [40, 0], 0], [[[40, [2, 1, 0]], [28, [1, 2, 0]]], [32, 0], 0]], WN = [wPlu, wBor, wIrv]; set(0); k = 5; s2(5); var out = readout(q);
    function draw() {
      var s = SC[ru], tr = P[s[1][1]], G = s[0].concat([[s[1][0], P[k]]]), H = s[0].concat([[s[1][0], tr]]), a = WN[ru](G, 3), h = WN[ru](H, 3), pts = ru === 1 ? borda(G, 3) : top1(G, [0, 1, 2]), c = C(), S = newSVG(w, q, 230, 'Ballots of three groups and the result'), svg = S.svg, fs = S.fs, W0 = Math.min(S.W - 16, 640), x0 = (S.W - W0) / 2, W1 = W0 * 0.46, cw = W1 / 3, i, j; G.forEach(function (g, i) { var u = i === 2; txt(svg, x0 + cw * (i + 0.5), 18, u ? 'You: ' + g[0] : g[0] + '', { size: fs(11), fill: u ? BLUE : c.ink2, weight: 700 }); for (j = 0; j < 3; j++) { box(svg, x0 + cw * i + 4, 28 + 44 * j, cw - 8, 38, CC[g[1][j]], 0.85 - 0.2 * j, u ? c.ink : null); txt(svg, x0 + cw * (i + 0.5), 53 + 44 * j, AB[g[1][j]], { size: fs(14), fill: '#fff', weight: 700 }); } }); txt(svg, x0 + W1 / 2, 180, 'your true order: ' + tr.map(function (x) { return AB[x]; }).join(' › '), { size: fs(11), fill: c.ink, weight: 600 });
      var X = x0 + W1 + 44, W2 = W0 - W1 - 90, m = maxOf(pts); pts.forEach(function (v, i) { var y = 34 + 44 * i; txt(svg, X - 10, y + 20, AB[i], { size: fs(13), fill: CC[i], weight: 700, anchor: 'end' }); box(svg, X, y, W2 * v / m, 28, CC[i], i === a ? 0.9 : 0.4); txt(svg, X + W2 * v / m + 5, y + 19, v, { size: fs(11), fill: c.ink, anchor: 'start', weight: i === a ? 700 : 400 }); }); txt(svg, X + W2 / 2, 180, ru === 1 ? 'points' : ru ? 'first places, round 1' : 'first places', { size: fs(10), fill: c.muted }); txt(svg, S.W / 2, 214, AB[a] + ' wins', { size: fs(15), fill: CC[a], weight: 700 });
      var pa = tr.indexOf(a), ph = tr.indexOf(h); out.innerHTML = 'Honestly voted, <strong>' + AB[h] + '</strong> would win, your ' + ['first', 'second', 'last'][ph] + ' choice. Now <strong>' + AB[a] + '</strong> wins, your ' + ['first', 'second', 'last'][pa] + ' choice.<br>' + (k === s[1][1] ? 'You are voting honestly. Try another order.' : pa < ph ? '<strong>The lie has paid off.</strong>' : pa > ph ? 'That backfired.' : 'The lie changes nothing.') + NOTE + 'Your whole group votes the same way, and the others vote honestly. If they noticed, they could reply in kind.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-gs9'] = function (figEl) { quiz(figEl, [
    ['When can the voting rule change the winner?', 'With three or more candidates', 'With two candidates', 'Never', 'Only in small groups', 'With two all reasonable rules agree.'],
    ['What is a Condorcet winner?', 'Someone who beats each of the others one against one', 'Whoever has most first places', 'Whoever has most points', 'Whoever wins the run-off', 'There may be none.'],
    ['What is the Borda count?', 'Points for each place on the ballot', 'A run-off', 'A duel', 'A lottery', 'It rewards those who are well placed with many.'],
    ['What happened in Burlington in 2009?', 'The winner of all duels was thrown out early', 'Nobody voted', 'There was a tie', 'The points were miscounted', 'Too few had put that candidate first.'],
    ['What is Condorcet’s paradox?', 'Majorities can go round in a circle', 'Nobody votes', 'The last wins', 'Two votes cancel out', 'A beats B, B beats C and C beats A.'],
    ['Who can then decide the result?', 'Whoever sets the order of the votes', 'The oldest', 'The first voter', 'Nobody', 'With votes in pairs the agenda is power.'],
    ['What does Arrow’s theorem say?', 'No ranking rule meets all of a few reasonable wishes', 'Democracy is impossible', 'Points are best', 'A dictator is needed', 'One must choose a flaw.'],
    ['What is a spoiler?', 'A candidate without a chance who changes who wins', 'Whoever comes second', 'A voter who stays at home', 'An invalid ballot', 'By taking votes from somebody similar.'],
    ['What did Gibbard prove?', 'Every rule with three possible winners sometimes rewards tactics, except a dictatorship', 'Tactics never pay', 'Points prevent tactics', 'Honest voters always lose', 'Satterthwaite found the same independently.'],
    ['What is the best conclusion?', 'Choose the rule beforehand and know its flaws', 'Do not vote', 'Change the rule after each election', 'Draw lots always', 'Not all systems are equally bad.']
  ]); };
})();
