/* ==========================================================================
   RNLearn — Games and Strategy: The Mathematics of Dealing with Others | Bluffing and Penalty Kicks, Part 4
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
  var SER_PART = 4;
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
  var ERAS = [{ name: 'Theory', color: '#2563eb' }, { name: 'Machines', color: '#d97706' }, { name: 'On the pitch', color: '#16a34a' }];
  var EVENTS = [
    { year: '1713', icon: '✉️', era: 0, sec: 1, title: 'A letter about cards', text: 'James Waldegrave finds the first mixed strategy, for a card game called le Her.' },
    { year: '1921', icon: '🎲', era: 0, sec: 1, title: 'Borel', text: 'Émile Borel studies games in which one should mix.' },
    { year: '1928', icon: '📐', era: 0, sec: 1, title: 'The theorem', text: 'John von Neumann proves that there is always a best pair of mixtures.' },
    { year: '1944', icon: '🃏', era: 0, sec: 5, title: 'Poker in the book', text: 'Von Neumann and Morgenstern explain why bluffing is rational.' },
    { year: '2003', icon: '⚽', era: 2, sec: 4, title: '1,417 penalties', text: 'Professionals mix nearly as the theory demands.' },
    { year: '2015', icon: '🤖', era: 1, sec: 5, title: 'A game of poker solved', text: 'A program for two players that is as good as unbeatable.' }
  ];
  FIG['fig-gs4-timeline'] = function (figEl) {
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
  /* Figure: shoot */
  FIG['fig-gs4-shoot'] = function (figEl) { mk(figEl, function (q) {
    var H = [], K = [], G = [], r = warm(Math.floor(performance.now()) % 9973), w = div('', q), ctr = div('fig-controls', q), NM = ['left', 'in the middle', 'right']; acts(ctr, ['◀ Left', 'Middle', 'Right ▶'], function (i) { shot(i); draw(); }); acts(ctr, ['Chance shoots 10', 'New game'], function (i) { if (i) { H = []; K = []; G = []; } else for (var k = 0; k < 10; k++) shot(r() < 0.4 ? 0 : r() < 1 / 3 ? 1 : 2); draw(); }); var out = readout(q), CUT = [0.4, 0.8, 0.4];
    // the keeper counts what followed the last two shots before, together with the plain frequencies
    function guess() { var n = H.length, f = [1, 0.5, 1], g, i; H.forEach(function (h) { f[h] += 0.35; }); for (i = 1; i < n; i++) if (H[i - 1] === H[n - 1]) f[H[i]] += 1; for (i = 2; i < n; i++) if (H[i - 1] === H[n - 1] && H[i - 2] === H[n - 2]) f[H[i]] += 2; g = f.map(function (v, j) { return v * CUT[j] * (1 + 0.12 * r()); }); return g.indexOf(maxOf(g)); }
    function shot(s) { var k = guess(), p = s === k ? 0.95 - CUT[s] : 0.95; H.push(s); K.push(k); G.push(r() < p ? 1 : 0); }
    function draw() {
      var c = C(), S = newSVG(w, q, 250, 'A football goal and the record of shots'), svg = S.svg, fs = S.fs, W0 = Math.min(360, S.W - 40), x0 = (S.W - W0) / 2, n = H.length, i; for (i = 0; i <= 12; i++) line(svg, x0 + W0 * i / 12, 20, x0 + W0 * i / 12, 130, c.border, 1); for (i = 0; i <= 4; i++) line(svg, x0, 20 + i * 27, x0 + W0, 20 + i * 27, c.border, 1); polyline(svg, [[x0, 132], [x0, 18], [x0 + W0, 18], [x0 + W0, 132]], { stroke: c.ink2, 'stroke-width': 6 }); line(svg, x0 - 30, 134, x0 + W0 + 30, 134, GREEN, 3); var P = [0.17, 0.5, 0.83], k = n ? K[n - 1] : 1, kx = x0 + W0 * P[k], g = el('g', { transform: 'translate(' + kx + ',88) rotate(' + [-62, 0, 62][k] + ')' }, svg); el('rect', { x: -11, y: -16, width: 22, height: 40, rx: 7, fill: AMBER }, g); el('circle', { cx: 0, cy: -26, r: 9, fill: '#e7c9a9', stroke: c.ink2 }, g); line(g, -8, -10, -22, -34, AMBER, 6); line(g, 8, -10, 22, -34, AMBER, 6); line(g, -5, 24, -7, 42, c.ink2, 6); line(g, 5, 24, 7, 42, c.ink2, 6);
      if (n) { var bx = x0 + W0 * P[H[n - 1]], gl = G[n - 1]; el('circle', { cx: bx, cy: gl ? 46 : 60, r: 10, fill: '#fff', stroke: c.ink, 'stroke-width': 2 }, svg); line(svg, x0 + W0 / 2, 176, bx, gl ? 56 : 70, gl ? GREEN : RED, 1.5, '5 4'); } else el('circle', { cx: x0 + W0 / 2, cy: 168, r: 10, fill: '#fff', stroke: c.ink, 'stroke-width': 2 }, svg); var m = Math.min(n, 30), d = Math.min(20, (S.W - 40) / 30), xs = (S.W - 30 * d) / 2; for (i = 0; i < m; i++) { var j = n - m + i; box(svg, xs + d * i + 1, 196, d - 2, 24, G[j] ? GREEN : RED, 0.75); txt(svg, xs + d * (i + 0.5), 213, 'LMR'[H[j]], { size: Math.min(fs(10), d * 0.75), fill: '#fff', weight: 700 }); } txt(svg, S.W / 2, 240, n ? 'last shots: green in, red saved or missed' : 'choose a corner', { size: fs(10), fill: c.muted });
      var s = sum(G), hit = 0; for (i = 0; i < n; i++) if (H[i] === K[i]) hit++; out.innerHTML = n ? (G[n - 1] ? '<strong>Goal!</strong>' : '<strong>No goal.</strong>') + ' ' + s + ' of ' + n + ' in: <strong>' + Math.round(100 * s / n) + '%</strong>. The keeper guessed your corner ' + hit + ' times (' + Math.round(100 * hit / n) + '%).<br>' + (n < 20 ? 'The keeper is still learning.' : s / n > 0.84 ? 'Better than the perfect mixture. Luck, or you are reading the keeper.' : s / n > 0.72 ? 'Close to the perfect mixture (79%).' : 'The keeper has found your pattern. Let chance shoot.') : 'The keeper does not know you yet.<br>The perfect mixture brings 79%.'; out.innerHTML += NOTE + 'Invented rates: 95% go in if the keeper is elsewhere. With the right guess it is 55% at the sides and 15% in the middle. The keeper bets on your habits.</span>';
    }
    live(draw);
  }); };

  /* Figure: mix */
  FIG['fig-gs4-mix'] = function (figEl) { mk(figEl, function (q) {
    var A = [58, 95, 93, 70], p = 60, w = div('', q), ctr = div('fig-controls', q), I = ['ll', 'lr', 'rl', 'rr']; sld(ctr, 'gs4-p', 'You shoot left', 0, 100, 1, p, '%', function (v) { p = v; draw(); }); ['Left, keeper left', 'Left, keeper right', 'Right, keeper left', 'Right, keeper right'].forEach(function (n, i) { sld(ctr, 'gs4-' + I[i], n, 20, 100, 1, A[i], '%', function (v) { A[i] = v; draw(); }); }); var out = readout(q);
    function draw() {
      var f = function (x) { return A[0] * x + A[2] * (1 - x); }, g = function (x) { return A[1] * x + A[3] * (1 - x); }, m = function (x) { return Math.min(f(x), g(x)); }, best = 0, i; for (i = 0; i <= 1000; i++) if (m(i / 1000) > m(best) + 1e-9) best = i / 1000; var c = C(), S = newSVG(w, q, 260, 'Scoring rate against share of shots to the left'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 210, x0: 0, x1: 1, y0: 20, y1: 100, xl: 'share of your shots to the left', yl: 'goals, %' }, S.W, 700, 50), ax = axes(svg, c, fs, ext(o, { xt: [0, 0.25, 0.5, 0.75, 1].map(function (v) { return [v, 100 * v + '%']; }), yt: niceTicks(20, 100, 4) })), P = []; for (i = 0; i <= 100; i++) P.push([ax.X(i / 100), ax.Y(m(i / 100))]); shape(svg, P.concat([[o.R, o.B], [o.L, o.B]]), { fill: GREEN, 'fill-opacity': 0.12 }); poly(svg, [[0, f(0)], [1, f(1)]], ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.4 }); poly(svg, [[0, g(0)], [1, g(1)]], ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.4 }); vline(svg, ax, o, best, GREEN); dot(svg, ax.X(best), ax.Y(m(best)), 7, GREEN, c.surface); dot(svg, ax.X(p / 100), ax.Y(m(p / 100)), 7, AMBER, c.surface); vleg(svg, [[BLUE, 'keeper dives left'], [RED, 'keeper dives right']], o.L + 12, o.B - 26, fs, c.ink2);
      var u = p / 100; out.innerHTML = 'With ' + p + '% to the left a clever keeper dives <strong>' + (Math.abs(f(u) - g(u)) < 1 ? 'either way' : f(u) < g(u) ? 'left' : 'right') + '</strong>, and you score <strong>' + m(u).toFixed(1) + '%</strong>.<br>Best is <strong>' + (100 * best).toFixed(0) + '%</strong> to the left: ' + m(best).toFixed(1) + '% goals. ' + (best > 0.005 && best < 0.995 ? 'There the keeper’s choice no longer matters.' : 'Here one side is always better: no mixture needed.') + NOTE + 'Left is the weaker side of the kicker here. The first values are rounded from the study by Palacios-Huerta.</span>';
    }
    live(draw);
  }); };

  /* Figure: bluff */
  FIG['fig-gs4-bluff'] = function (figEl) { mk(figEl, function (q) {
    var B = 100, b = 20, k = 60, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs4-B', 'Your bet', 25, 300, 25, B, '% of the pot', function (v) { B = v; draw(); }); sld(ctr, 'gs4-b', 'Bluffs among your bets', 0, 80, 1, b, '%', function (v) { b = v; draw(); }); sld(ctr, 'gs4-k', 'The other calls', 0, 100, 1, k, '%', function (v) { k = v; draw(); }); var out = readout(q);
    // value for the bettor per bet, pot = 1: strong hands win, bluffs lose if called
    function ev(b, k) { var s = B / 100; return (1 - b) * (1 + k * s) + b * ((1 - k) * 1 - k * s); }
    function draw() {
      var s = B / 100, bs = s / (1 + 2 * s), ks = 1 / (1 + s), c = C(), S = newSVG(w, q, 260, 'Your gain against the share of bluffs'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 210, x0: 0, x1: 0.8, y0: -0.5, y1: Math.max(2, 1.1 * (1 + s)), xl: 'share of bluffs among your bets', yl: 'your average gain (pot = 1)' }, S.W, 700, 50), ax = axes(svg, c, fs, ext(o, { xt: [0, 0.2, 0.4, 0.6, 0.8].map(function (v) { return [v, Math.round(100 * v) + '%']; }), yt: niceTicks(0, Math.max(2, 1.1 * (1 + s)), 4) })), g = clipO(svg, o), i, P = []; poly(g, [[0, ev(0, 0)], [0.8, ev(0.8, 0)]], ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2 }); poly(g, [[0, ev(0, 1)], [0.8, ev(0.8, 1)]], ax.X, ax.Y, { stroke: RED, 'stroke-width': 2 }); poly(g, [[0, ev(0, k / 100)], [0.8, ev(0.8, k / 100)]], ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 2, 'stroke-dasharray': '6 4' }); vline(svg, ax, o, bs, GREEN); dot(svg, ax.X(bs), ax.Y(ev(bs, 1)), 6, GREEN, c.surface); dot(g, ax.X(b / 100), ax.Y(ev(b / 100, k / 100)), 7, AMBER, c.surface); vleg(svg, [[BLUE, 'always folds'], [RED, 'always calls'], [AMBER, 'as chosen', '6 4']], o.R - 110, o.T + 8, fs, c.ink2);
      out.innerHTML = 'You gain <strong>' + ev(b / 100, k / 100).toFixed(2) + ' pots</strong> per bet on average. A clever opponent would now <strong>' + (Math.abs(b / 100 - bs) < 0.008 ? 'not care' : b / 100 < bs ? 'always fold' : 'always call') + '</strong>, and leave you ' + Math.min(ev(b / 100, 0), ev(b / 100, 1)).toFixed(2) + '.<br>For this bet, <strong>' + Math.round(100 * bs) + '%</strong> bluffs are right, and ' + Math.round(100 * ks) + '% calls by the other.' + NOTE + 'Simplified: you either have the best hand or nothing, and the other can only beat a bluff. Green: here it makes no difference what the other does.</span>';
    }
    live(draw);
  }); };

  /* Figure: fare */
  FIG['fig-gs4-fare'] = function (figEl) { mk(figEl, function (q) {
    var F = 60, C0 = 2, to = [0], w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs4-F', 'Fine', 10, 200, 5, F, '€', function (v) { F = v; draw(); }); sld(ctr, 'gs4-C', 'A check costs', 1, 10, 0.5, C0, '€ per person', function (v) { C0 = v; draw(); }); toggles(ctr, ['Fine goes to the company'], to, function () { draw(); }); var out = readout(q), T = 3, HA = 20;
    // a check brings back the fine, or, if the fine goes to the state, a fixed value to the company
    function eq() { return [Math.min(1, C0 / (to[0] ? F : HA)), Math.min(1, T / F)]; }
    function draw() {
      var c = C(), big = (w.clientWidth || q.clientWidth) >= 560, S = newSVG(w, q, 270, 'Dodgers and checks over time'), svg = S.svg, fs = S.fs, e = eq(), o = wide({ L: 50, R: S.W - 14, T: 18, B: 220, x0: 0, x1: 0.32, y0: 0, y1: 0.6, xl: 'passengers checked', yl: 'passengers without a ticket' }, S.W, 640, 50), ax = axes(svg, c, fs, ext(o, { xt: [0, 0.1, 0.2, 0.3].map(function (v) { return [v, Math.round(100 * v) + '%']; }), yt: [0, 0.2, 0.4, 0.6].map(function (v) { return [v, Math.round(100 * v) + '%']; }) })), g = clipO(svg, o), i, j; for (i = 0; i < (big ? 14 : 8); i++) for (j = 0; j < 9; j++) { var x = 0.32 * (i + 0.5) / (big ? 14 : 8), y = 0.6 * (j + 0.5) / 9, dx = y > e[0] ? 1 : -1, dy = x > e[1] ? -1 : 1, X = ax.X(x), Y = ax.Y(y); arrow(g, X - 5 * dx, Y + 5 * dy, X + 5 * dx, Y - 5 * dy, c.muted, 1); } vline(svg, ax, o, e[1], BLUE); hline(svg, ax, o, e[0], RED); dot(svg, ax.X(e[1]), ax.Y(Math.min(0.6, e[0])), 8, GREEN, c.surface);
      out.innerHTML = 'In balance <strong>' + pct(e[0], 0) + '</strong> ride without a ticket and <strong>' + pct(e[1], 1) + '</strong> are checked.<br>' + (to[0] ? 'The company earns from the fine. So a higher fine lowers both numbers.' : 'The fine goes to the state. Change it: only the number of checks moves. The dodgers depend on what a check costs.') + NOTE + 'Ticket €3. If the fine does not go to the company, a dodger who is caught is worth €20 to it in some other way. Arrows: in which direction both sides change.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-gs4'] = function (figEl) { quiz(figEl, [
    ['Why does the penalty have no balance point with fixed moves?', 'Whatever one always does, the other can adapt to it', 'The goal is too large', 'Keepers do not think', 'It has several', 'One runs round in circles.'],
    ['What is a mixed strategy?', 'Choosing by chance with fixed proportions', 'Changing the plan each time', 'Playing two games', 'Copying the other', 'The proportions are planned, the single move is not.'],
    ['What did von Neumann prove in 1928?', 'Every finite zero-sum game of two has a best pair of mixtures', 'Bluffing never pays', 'Chess is a draw', 'Chance is always best', 'It was the beginning of game theory.'],
    ['How do you find the best mixture?', 'Make the opponent indifferent', 'Use your best shot most', 'Always mix half and half', 'Copy the opponent', 'It is where the two lines cross.'],
    ['May the opponent know your mixture?', 'Yes, only the next move must be secret', 'No, never', 'Only half of it', 'Only in football', 'A perfect mixture cannot be exploited.'],
    ['What did the study of 1,417 penalties show?', 'Professionals come close to the best mixture', 'Players always shoot right', 'Keepers never move', 'Penalties are pure luck', 'And they score equally often on both sides.'],
    ['How often may you bluff if you bet the size of the pot?', 'One bet in three', 'Never', 'Always', 'One in ten', 'The other pays 1 to win 2.'],
    ['What happens to bluffing when the bet is larger?', 'One may bluff more often', 'One must bluff less', 'Nothing', 'Bluffing becomes forbidden', 'The other pays more for the same information.'],
    ['What does a higher fine do in the inspector’s game if it goes to the state?', 'Fewer checks, just as many dodgers', 'No dodgers', 'More checks', 'Cheaper tickets', 'Dodgers depend on what a check costs the company.'],
    ['What are people bad at?', 'Behaving randomly', 'Finding patterns', 'Counting to ten', 'Copying others', 'They change too often and avoid long runs.']
  ]); };
})();
