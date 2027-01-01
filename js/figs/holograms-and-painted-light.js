/* ==========================================================================
   RNLearn — Metamaterials and Flat Optics: Designing How Waves Behave | Holograms and Painted Light, Part 8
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
    out = readout(q); live(run);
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
  /* Series map */
  var SER_PART = 8;
  var SER_SLUGS = ['atoms-you-can-design', 'bending-the-wrong-way', 'the-perfect-lens', 'the-art-of-hiding', 'a-skin-that-steers-light', 'build-a-flat-lens', 'the-trouble-with-colour', 'holograms-and-painted-light', 'let-the-computer-draw', 'sound-heat-and-earthquakes'];
  var SER_PARTS = [
    ['Atoms You Can Design', 'When structure becomes a material.'],
    ['Bending the Wrong Way', 'Negative refraction, from idea to wedge.'],
    ['The Perfect Lens', 'Rescuing the details that never arrive.'],
    ['The Art of Hiding', 'Cloaks, and what limits them.'],
    ['A Skin That Steers Light', 'Metasurfaces and the new law of refraction.'],
    ['Build a Flat Lens', 'Pillar by pillar to a sharp focus.'],
    ['The Trouble with Colour', 'Why flat lenses see rainbows, and what helps.'],
    ['Holograms and Painted Light', 'Pictures, polarisation and colours without dye.'],
    ['Let the Computer Draw', 'Inverse design and its odd shapes.'],
    ['Sound, Heat and Earthquakes', 'The same tricks for every kind of wave.']
  ];
  var SER_SHORT = ['Atoms', 'Negative', 'Superlens', 'Cloaks', 'Surfaces', 'Flat lens', 'Colour', 'Holograms', 'Inverse', 'Beyond'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: designed materials (Parts 1–4).'], [4, '#d97706', 'Amber: flat optics (5–8).'], [8, '#0d9488', 'Teal: new methods and other waves (9–10).']];
  FIG['fig-mm-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Nature', color: '#16a34a' }, { name: 'Holograms', color: '#2563eb' }, { name: 'Pillars', color: '#d97706' }];
  var EVENTS = [
    { year: '1665', icon: '🦚', era: 0, sec: 5, title: 'Peacock feathers', text: 'Robert Hooke suspects that their colours come from structure.' },
    { year: '1947', icon: '🎾', era: 1, sec: 1, title: 'Gabor', text: 'Record the whole wave and not just its brightness.' },
    { year: '1962', icon: '👁️', era: 0, sec: 6, title: 'The moth’s eye', text: 'Carl Gustaf Bernhard describes the tiny cones and what they are for.' },
    { year: '1964', icon: '🚂', era: 1, sec: 1, title: 'With the laser', text: 'Emmett Leith and Juris Upatnieks show three-dimensional pictures.' },
    { year: '1972', icon: '🔁', era: 1, sec: 3, title: 'Back and forth', text: 'Gerchberg and Saxton find phase from brightness.' },
    { year: '2012', icon: '🖨️', era: 2, sec: 5, title: '100,000 dots per inch', text: 'Colour printing at the limit of light.' },
    { year: '2015', icon: '🎭', era: 2, sec: 4, title: 'Two in one', text: 'Oval silicon pillars control phase and polarisation.' }
  ];
  FIG['fig-mm8-timeline'] = function (figEl) {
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
  var HN = 32, HC = [], HS = []; for (var h0 = 0; h0 < HN; h0++) { HC.push(Math.cos(2 * Math.PI * h0 / HN)); HS.push(Math.sin(2 * Math.PI * h0 / HN)); }
  function dft(a, b, sg) { var N = HN, pass = function (a, b) { var A = new Float64Array(N * N), B = new Float64Array(N * N), i, k, j; for (i = 0; i < N; i++) for (k = 0; k < N; k++) { var r = 0, m = 0; for (j = 0; j < N; j++) { var t = (k * j) % N, c = HC[t], s = sg * HS[t], x = a[i * N + j], y = b[i * N + j]; r += x * c - y * s; m += x * s + y * c; } A[k * N + i] = r / Math.sqrt(N); B[k * N + i] = m / Math.sqrt(N); } return [A, B]; }; var p = pass(a, b); return pass(p[0], p[1]); }
  var SHAPES = [function (x, y) { x *= 1.25; y = y * 1.25 + 0.15; var a = x * x + y * y - 0.42; return a * a * a - x * x * y * y * y * 0.9 < 0 ? 1 : 0; }, function (x, y) { var r = Math.hypot(x, y), a = Math.atan2(x, y), s = 0.72 * (0.62 + 0.38 * Math.cos(5 * a)); return r < s ? 1 : 0; }, function (x, y) { var r = Math.hypot(x, y); return (r < 0.78 && r > 0.6) || (Math.hypot(Math.abs(x) - 0.27, y - 0.24) < 0.11) || (r < 0.48 && r > 0.34 && y < -0.12) ? 1 : 0; }];
  function target(k) { var T = [], i, j, s = 0; for (j = 0; j < HN; j++) for (i = 0; i < HN; i++) { var v = Math.sqrt(SHAPES[k]((i + 0.5) / HN * 2 - 1, 1 - (j + 0.5) / HN * 2)); T.push(v); s += v * v; } return T.map(function (v) { return v * HN / Math.sqrt(s); }); }
  function gsRun(k, n, sd) { var T = target(k), r = warm(sd), ph = [], i, t, out = [], N2 = HN * HN; for (i = 0; i < N2; i++) ph.push(2 * Math.PI * r()); for (t = 0; t <= n; t++) { var f = dft(ph.map(Math.cos), ph.map(Math.sin), -1), I = new Float64Array(N2), ok = 0; for (i = 0; i < N2; i++) { I[i] = f[0][i] * f[0][i] + f[1][i] * f[1][i]; if (T[i] > 0) ok += I[i]; } out.push({ ph: ph, I: I, e: ok / N2 }); if (t === n) break; for (i = 0; i < N2; i++) { var m = Math.sqrt(I[i]) || 1e-9; f[0][i] *= T[i] / m; f[1][i] *= T[i] / m; } var g = dft(f[0], f[1], 1); ph = []; for (i = 0; i < N2; i++) ph.push(Math.atan2(g[1][i], g[0][i])); } return out; }
  function holo(h, p, H, I, mx) { var o = p.o, c = Math.floor(Math.min(o.R - o.L + 20, o.B - o.T + 34) / HN * 2) / 2, x0 = (o.L + o.R) / 2 - HN * c / 2 - 8, y0 = o.T - 8; pic(h.svg, x0, y0, HN, HN, c, H ? function (i, j) { return hsv(H[j * HN + i] / (2 * Math.PI)); } : function (i, j) { return glow(Math.pow(I[j * HN + i] / mx, 0.6)); }); return [x0, y0, HN * c]; }
  /* Figure: gs */
  FIG['fig-mm8-gs'] = function (figEl) { mk(figEl, function (q) {
    var RUN = {};
    fig(q, 'mm8-gs', { k: 0, n: 0, sd: 1 }, [['p', 'k', ['Heart', 'Star', 'Face']], ['s', 'n', 'Rounds', 0, 30, 1, ''], ['a', ['New guess'], function (s) { s.sd++; }]], function (s, out) {
      var id = s.k + '-' + s.sd; if (!RUN[id]) RUN[id] = gsRun(s.k, 30, s.sd * 17 + s.k); var r = RUN[id][s.n], h = two(s, 290, 'Phase of the surface and picture on the wall', null, null), T = target(s.k), on = T.filter(function (v) { return v > 0; }).length, a = holo(h, h.A, r.ph), b = holo(h, h.B, null, r.I, HN * HN / on * 1.9); txt(h.svg, a[0] + a[2] / 2, a[1] + a[2] + 18, 'phase of the pillars', { size: h.fs(10.5), fill: h.c.muted }); txt(h.svg, b[0] + b[2] / 2, b[1] + b[2] + 18, 'picture on the wall', { size: h.fs(10.5), fill: h.c.muted });
      say(out, '<strong>' + Math.round(100 * r.e) + '%</strong> of the light falls on the wanted picture.<br>' + (s.n === 0 ? 'A random pattern gives random speckle. Now start the rounds.' : s.n < 4 ? 'After only a few rounds the shape can be recognised.' : 'From here on it gets better only slowly. The grain remains because only the phase may be changed.'), '32 × 32 pillars. Real holograms have millions and are much finer.');
    });
  }); };

  /* Figure: faces */
  FIG['fig-mm8-faces'] = function (figEl) { mk(figEl, function (q) {
    var R = null;
    fig(q, 'mm8-faces', { a: 25 }, [['s', 'a', 'Angle of the filter', 0, 90, 1, '°']], function (s, out) {
      if (!R) R = [gsRun(0, 25, 5), gsRun(1, 25, 9)].map(function (r) { return r[25]; }); var h = two(s, 290, 'Oval pillars and the mixed picture', null, null), c = Math.pow(Math.cos(rad(s.a)), 2), I = [], i, j; for (i = 0; i < HN * HN; i++) I.push(c * R[0].I[i] + (1 - c) * R[1].I[i]); var b = holo(h, h.B, null, I, 7), o = h.A.o, n = 9, u = Math.min(o.R - o.L + 20, o.B - o.T + 34) / n, x0 = (o.L + o.R) / 2 - n * u / 2 - 8, y0 = o.T - 8, w = function (p) { return 0.25 + 0.6 * (((p / (2 * Math.PI)) % 1 + 1) % 1); }; for (j = 0; j < n; j++) for (i = 0; i < n; i++) { var k = (j + 11) * HN + i + 11, W = u * w(R[0].ph[k]), H = u * w(R[1].ph[k]); el('ellipse', { cx: x0 + (i + 0.5) * u, cy: y0 + (j + 0.5) * u, rx: W / 2, ry: H / 2, fill: BLUE, 'fill-opacity': 0.7 }, h.svg); } var cx = x0 + n * u / 2, cy = y0 + n * u / 2, l = n * u * 0.42, a = rad(s.a); arrow(h.svg, cx, cy, cx + l * Math.cos(a), cy - l * Math.sin(a), RED, 4, 14); arrow(h.svg, cx, cy, cx - l * Math.cos(a), cy + l * Math.sin(a), RED, 4, 14); txt(h.svg, cx, y0 + n * u + 18, 'part of the surface, direction of the light', { size: h.fs(10), fill: h.c.muted }); txt(h.svg, b[0] + b[2] / 2, b[1] + b[2] + 18, 'picture on the wall', { size: h.fs(10.5), fill: h.c.muted });
      say(out, 'Heart <strong>' + Math.round(100 * c) + '%</strong>, star <strong>' + Math.round(100 * (1 - c)) + '%</strong>.<br>' + (s.a < 8 ? 'Only the widths of the pillars count.' : s.a > 82 ? 'Only their heights in the drawing count.' : 'Light at an angle consists of both parts.'), 'Width and length of each oval pillar come from two separate holograms.');
    });
  }); };

  /* Figure: dye */
  FIG['fig-mm8-dye'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'mm8-dye', { p: 300, w: 40 }, [['s', 'p', 'Spacing of the pillars', 220, 440, 2, 'nm'], ['s', 'w', 'Width of the resonance', 15, 150, 5, 'nm']], function (s, out) {
      var n = 1.68, l0 = n * s.p, S = function (l, p) { var d = (l - n * p) / (s.w / 2), d2 = (l - n * p * 0.5 - 40) / 30; return 0.05 + 0.85 / (1 + d * d); }, colr = function (p) { var r = 0, g = 0, b = 0, l, nr = 0, ng = 0, nb = 0; for (l = 400; l <= 700; l += 5) { var R = Math.exp(-Math.pow((l - 605) / 42, 2)), G1 = Math.exp(-Math.pow((l - 545) / 42, 2)), B = Math.exp(-Math.pow((l - 450) / 30, 2)), v = S(l, p); r += v * R; g += v * G1; b += v * B; nr += R; ng += G1; nb += B; } var m = Math.max(r / nr, g / ng, b / nb, 0.25), f = function (x) { return Math.round(255 * Math.pow(Math.max(0, x / m * 1.15 - 0.15), 0.6)); }; return 'rgb(' + f(r / nr) + ',' + f(g / ng) + ',' + f(b / nb) + ')'; }, h = two(s, 280, 'Colour field and spectrum', null, { x0: 400, x1: 750, y0: 0, y1: 1, xt: [400, 500, 600, 700].map(function (v) { return [v, v]; }), yt: [0, 0.5, 1].map(function (v) { return [v, 100 * v + '%']; }), xl: 'wavelength, nm', yl: 'reflected' }), o = h.A.o, W = o.R - o.L + 20, x0 = o.L - 30, i; box(h.svg, x0, o.T - 6, W, 96, colr(s.p), 1); var sc = 0.11; for (i = 0; i * s.p * sc < W - 14; i++) { box(h.svg, x0 + 8 + i * s.p * sc - 6, o.T + 128, 12, 34, BLUE, 0.7); } line(h.svg, x0, o.T + 163, x0 + W, o.T + 163, h.c.ink2, 2); for (i = 0; i < 12; i++) { var p = 220 + 220 * (i + 0.5) / 12; box(h.svg, x0 + W * i / 12, o.T + 180, W / 12 + 0.5, 22, colr(p), 1); } var mx = x0 + W * (s.p - 220) / 220; line(h.svg, mx, o.T + 176, mx, o.T + 206, h.c.ink, 3); txt(h.svg, x0 + W / 2, o.T + 224, 'all spacings from 220 to 440 nm', { size: h.fs(10), fill: h.c.muted });
      for (i = 400; i < 700; i += 6) box(h.B.g, h.B.ax.X(i), h.B.ax.Y(S(i, s.p)), h.B.ax.X(i + 6) - h.B.ax.X(i) + 0.3, h.B.ax.Y(0) - h.B.ax.Y(S(i, s.p)), wcol(i), 0.75); crv(h.B, function (l) { return S(l, s.p); }, h.c.ink, 2); var nm = l0 < 490 ? 'blue' : l0 < 510 ? 'blue-green' : l0 < 570 ? 'green' : l0 < 590 ? 'yellow' : l0 < 620 ? 'orange' : l0 < 700 ? 'red' : null;
      say(out, 'Spacing ' + s.p + ' nm: mostly <strong>' + Math.round(l0) + ' nm</strong> is thrown back' + (nm ? ', ' + nm + '.' : ', which the eye can no longer see.') + '<br>' + (s.w > 90 ? 'A broad resonance gives pale, bright colours.' : s.w < 30 ? 'A narrow resonance gives pure colours, but darker ones.' : 'That is ' + whole(25.4e6 / s.p) + ' dots per inch, if each pillar were a dot.'), 'Simple model: the resonance lies at 1.68 times the spacing. In reality height and width of the pillars have an influence too.');
    });
  }); };

  /* Figure: moth */
  FIG['fig-mm8-moth'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'mm8-moth', { H: 200 }, [['s', 'H', 'Height of the cones', 0, 600, 10, 'nm']], function (s, out) {
      var n = 24, L = [], i, nn = function (u) { var w = u * u * (3 - 2 * u); return Math.sqrt(1 + (1.52 * 1.52 - 1) * w); }; for (i = 0; i < n; i++) L.push([nn((i + 0.5) / n), s.H / n]); var M = function (l) { return s.H ? 100 * stackR(L, l, 1.52) : 100 * Math.pow(0.52 / 2.52, 2); }, h = two(s, 270, 'Cones and the reflection of the surface', null, { x0: 400, x1: 1000, y0: 0, y1: 5, xt: [400, 600, 800, 1000].map(function (v) { return [v, v]; }), yt: [0, 1, 2, 3, 4, 5].map(function (v) { return [v, v + '%']; }), xl: 'wavelength, nm', yl: 'reflected' }), o = h.A.o, x0 = o.L - 30, W = o.R - x0, yb = o.B - 10, sc = 0.28, hh = s.H * sc, p = W / 9; box(h.svg, x0, yb, W, 44, BLUE, 0.35); for (i = 0; i < 9; i++) el('path', { d: 'M' + (x0 + i * p) + ' ' + yb + 'C' + (x0 + (i + 0.3) * p) + ' ' + yb + ' ' + (x0 + (i + 0.4) * p) + ' ' + (yb - hh) + ' ' + (x0 + (i + 0.5) * p) + ' ' + (yb - hh) + 'S' + (x0 + (i + 0.7) * p) + ' ' + yb + ' ' + (x0 + (i + 1) * p) + ' ' + yb + 'Z', fill: BLUE, 'fill-opacity': 0.35 }, h.svg); arrow(h.svg, x0 + W * 0.3, o.T, x0 + W * 0.42, o.T + 46, AMBER, 4, 13); var r0 = M(550) / 4.26; if (r0 > 0.02) arrow(h.svg, x0 + W * 0.46, o.T + 46, x0 + W * 0.58, o.T, AMBER, Math.max(0.6, 4 * r0), 7 + 5 * r0);
      crv(h.B, function () { return 4.26; }, h.c.muted, 1.6, '3 3'); crv(h.B, function (l) { return 100 * stackR([[1.38, 100]], l, 1.52); }, BLUE, 2, '5 4'); crv(h.B, M, RED, 3); key(h.B, [[h.c.muted, 'bare glass', '3 3'], [BLUE, 'one ordinary coating', '5 4'], [RED, 'cones']], (h.B.o.R - h.B.o.L) * 0.3, 44); var a = 0; for (i = 400; i <= 700; i += 10) a += M(i) / 31; say(out, 'In the visible range <strong>' + a.toFixed(a < 0.1 ? 2 : 1) + '%</strong> is reflected on average.<br>' + (s.H < 60 ? 'To light such low cones are still a sharp boundary.' : a < 0.3 ? '<strong>The reflection has vanished</strong>, for all colours at once.' : 'The transition is getting gentle, for short waves first.'), 'The cones are calculated as 24 thin layers with a rising index, light coming straight down.');
    });
  }); };

  FIG['fig-quiz-mm8'] = function (figEl) { quiz(figEl, [
    ['What does a hologram store?', 'How the wave swings, its phase', 'Only the brightness', 'The colour', 'A list of points', 'From that the light can rebuild the picture.'],
    ['What may pillars change in the hologram?', 'The phase but not the brightness', 'Only the brightness', 'Everything', 'Nothing', 'This condition makes the calculation difficult.'],
    ['How does the Gerchberg–Saxton algorithm work?', 'It calculates back and forth and corrects the brightness each time', 'It tries all patterns', 'It asks a person', 'It copies the picture', 'The phase is always kept.'],
    ['How can one surface carry two pictures?', 'With oval pillars and two polarisations', 'With two layers of paint', 'With a switch', 'It cannot', 'Each width sets one of two phases.'],
    ['What do you see if the filter stands at 45°?', 'Both pictures equally', 'Only the first', 'Nothing', 'Only the second', 'cos² 45° = ½.'],
    ['Where does the blue of the morpho butterfly come from?', 'From fine ribs', 'From a dye', 'From its food', 'From the sky', 'Structure instead of pigment.'],
    ['What sets the colour of a row of pillars?', 'Mainly the spacing', 'The temperature', 'The weight', 'The time of day', 'The larger the spacing, the redder.'],
    ['Why do structural colours not fade?', 'There is no dye that could decay', 'They are painted thickly', 'They are kept in the dark', 'They do fade', 'The structure remains as it is.'],
    ['What do the cones of the moth’s eye do?', 'They make the transition from air to eye gradual', 'They collect dust', 'They colour the eye', 'They keep it warm', 'No boundary, no reflection.'],
    ['What is the drawback of a single ordinary coating?', 'It is perfect only for one colour', 'It is too thick', 'It is black', 'It falls off', 'It works by interference.']
  ]); };
})();
