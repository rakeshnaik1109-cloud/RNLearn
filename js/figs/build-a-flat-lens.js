/* ==========================================================================
   RNLearn — Metamaterials and Flat Optics: Designing How Waves Behave | Build a Flat Lens, Part 6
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
  var SER_PART = 6;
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
  var ERAS = [{ name: 'Rings', color: '#64748b' }, { name: 'Pillars', color: '#2563eb' }, { name: 'Products', color: '#d97706' }];
  var EVENTS = [
    { year: '1871', icon: '⭕', era: 0, sec: 1, title: 'Zone plate', text: 'Lord Rayleigh makes a pattern of rings that focuses light.' },
    { year: '1898', icon: '💍', era: 0, sec: 1, title: 'Wood', text: 'Instead of blocking every second ring, he lets it pass half a cycle later.' },
    { year: '1998', icon: '🏛️', era: 1, sec: 1, title: 'Lalanne', text: 'Pillars of titanium dioxide act as prism and lens.' },
    { year: '2012', icon: '🔍', era: 1, sec: 6, title: 'The first metalens', text: 'Gold antennas at Harvard focus infrared light, with low efficiency.' },
    { year: '2016', icon: '✨', era: 1, sec: 6, title: 'Visible light', text: 'NA 0.8 with pillars of titanium dioxide.' },
    { year: '2022', icon: '📱', era: 2, sec: 7, title: 'In the pocket', text: 'Metasurfaces reach mobile telephones, for measuring distance.' },
    { year: '2024', icon: '🔭', era: 2, sec: 5, title: 'Ten centimetres', text: 'A flat lens photographs the Moon.' }
  ];
  FIG['fig-mm6-timeline'] = function (figEl) {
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
  /* Figure: build */
  FIG['fig-mm6-build'] = function (figEl) { mk(figEl, function (q) {
    var N = 11, P = []; for (var i0 = 0; i0 < N; i0++) P.push(0); var need = function (i) { var x = (i - 5) * 1.6, d = Math.sqrt(x * x + 400) - 20; return 360 * d / 0.6; }; // place in µm, f = 20 µm, λ = 0.6 µm
    function best(i) { return ((Math.round(need(i) / 45) % 8) + 8) % 8; }
    fig(q, 'mm6-build', { k: 1, z: 0 }, [['s', 'k', 'Place', 1, 11, 1, ''], ['a', ['Thinner pillar', 'Thicker pillar'], function (s, i) { P[s.k - 1] = (P[s.k - 1] + (i ? 1 : 7)) % 8; }], ['a', ['All alike', 'Show solution'], function (s, i) { for (var j = 0; j < N; j++) P[j] = i ? (16 - best(j)) % 8 : 0; }]], function (s, out) {
      // phase at the focus: pillar delay must cancel the detour: φ_pillar + detour = constant
      var h = two(s, 300, 'Eleven pillars and the sum of their arrows', null, null), o = h.A.o, W = o.R - o.L + 34, x0 = o.L - 36, dx = W / N, yb = 190, i, X = function (i) { return x0 + dx * (i + 0.5); }, fx = X(5), fy = 20, x = 0, y = 0, A = [[0, 0]]; for (i = 0; i < N; i++) { var a = rad(need(i) + P[i] * 45), sel = i === s.k - 1, hh = 62, ww = dx * (0.22 + 0.075 * P[i]); line(h.svg, X(i), yb - hh, fx, fy, sel ? AMBER : h.c.border, sel ? 2 : 1); box(h.svg, X(i) - ww / 2, yb - hh, ww, hh, sel ? AMBER : BLUE, 0.7); txt(h.svg, X(i), yb + 26, P[i] * 45 + '°', { size: h.fs(W < 320 ? 8 : 9.5), fill: sel ? AMBER : h.c.ink2, weight: sel ? 700 : 400 }); x += Math.cos(a); y += Math.sin(a); A.push([x, y]); } box(h.svg, x0, yb, W, 10, BLUE, 0.3); var I = (x * x + y * y) / N / N; el('circle', { cx: fx, cy: fy, r: 4 + 12 * I, fill: RED, 'fill-opacity': 0.25 + 0.75 * I }, h.svg); txt(h.svg, x0 + W / 2, yb + 48, 'light from below, focus at the top', { size: h.fs(10), fill: h.c.muted });
      var b = h.B.o, sc = Math.min(b.R - b.L + 20, b.B - b.T + 16) / 11.5, mx = 0, Mx = 0, my = 0, My = 0; A.forEach(function (p) { mx = Math.min(mx, p[0]); Mx = Math.max(Mx, p[0]); my = Math.min(my, p[1]); My = Math.max(My, p[1]); }); var cx = (b.L + b.R) / 2 - sc * (mx + Mx) / 2, cy = (b.T + b.B) / 2 + 8 + sc * (my + My) / 2; for (i = 0; i < N; i++) arrow(h.svg, cx + sc * A[i][0], cy - sc * A[i][1], cx + sc * A[i + 1][0], cy - sc * A[i + 1][1], i === s.k - 1 ? AMBER : BLUE, 3, 9); if (I > 0.005) line(h.svg, cx, cy, cx + sc * x, cy - sc * y, RED, 2, '5 4');
      say(out, 'Brightness at the focus: <strong>' + Math.round(100 * I) + '%</strong> of what is possible.<br>' + (I > 0.93 ? '<strong>Your lens is finished.</strong> The rest is lost to the steps of 45°.' : 'Place ' + s.k + ' is chosen (amber). Its arrow should point in the same direction as the others.'), 'Left: pillars with their delay. Right: the arrows of all pillars laid end to end, dashed the sum. Focal length 20 µm, light of 600 nm, a place every 1.6 µm.');
    });
  }); };

  /* Figure: beam */
  FIG['fig-mm6-beam'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'mm6-beam', { D: 24, f: 20, l: 60 }, [['s', 'D', 'Width of the lens', 6, 36, 1, 'µm'], ['s', 'f', 'Focal length', 8, 40, 1, 'µm'], ['s', 'l', 'Wavelength', 40, 150, 5, function (v) { return v * 10 + ' nm'; }]], function (s, out) {
      var nx = 84, ny = 44, c = fit(s, nx, 8), h = canvas(s, ny * c + 30, 'Brightness behind a flat lens'), x0 = (h.W - nx * c) / 2 + 3, y0 = 6, lam = s.l / 100, k = 2 * Math.PI / lam, Z = 48, H = 40, n = Math.round(s.D / (lam * 0.45)), i, E = [], m = 0; n = Math.min(n, 60); var p = s.D / n; for (i = 0; i < n; i++) { var x = (i - (n - 1) / 2) * p; E.push([x, -k * (Math.sqrt(x * x + s.f * s.f) - s.f)]); } var V = [], hh = ny / 2; for (var j = 0; j < hh; j++) for (i = 0; i < nx; i++) { var z = (i + 0.7) / nx * Z, I = 0; for (var u0 = 0; u0 < 2; u0++) { var y = (j + 0.1 + 0.5 * u0) / ny * H, re = 0, im = 0; for (var t = 0; t < n; t++) { var dy = y - E[t][0], r = Math.sqrt(z * z + dy * dy), a = k * r + E[t][1], g = z / r / Math.sqrt(r); re += g * Math.cos(a); im += g * Math.sin(a); } I = Math.max(I, re * re + im * im); } V.push(I); if (i > 4 && I > m) m = I; } pic(h.svg, x0, y0, nx, ny, c, function (i, j) { var jj = j < hh ? hh - 1 - j : j - hh; return glow(Math.pow(V[jj * nx + i] / m, 0.5)); }); var u = ny * c / H, v = nx * c / Z, yc = y0 + ny * c / 2; box(h.svg, x0 - 6, yc - s.D / 2 * u, 6, s.D * u, BLUE, 1); line(h.svg, x0 + s.f * v, y0 + ny * c, x0 + s.f * v, y0 + ny * c + 8, h.c.ink, 2); txt(h.svg, x0 + s.f * v, y0 + ny * c + 20, 'f = ' + s.f + ' µm', { size: h.fs(10), fill: h.c.ink2 }); var NA = Math.sin(Math.atan(s.D / 2 / s.f));
      say(out, 'NA = <strong>' + NA.toFixed(2) + '</strong>, spot about <strong>' + (lam / 2 / NA).toFixed(2) + ' µm</strong> wide, sharp over a depth of about ' + (lam / NA / NA).toFixed(1) + ' µm.<br>' + (NA > 0.6 ? 'Steep light, small spot, little depth.' : NA < 0.3 ? 'Flat light, a long and thick waist.' : 'Make the lens wider or the focal length shorter for a smaller spot.'), 'Sum of the waves from ' + n + ' pillars (blue line on the left), in two dimensions. Brightness is shown compressed.');
    });
  }); };

  /* Figure: rings */
  FIG['fig-mm6-rings'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'mm6-rings', { D: 20, f: 20 }, [['s', 'D', 'Diameter', 5, 60, 1, 'µm'], ['s', 'f', 'Focal length', 5, 60, 1, 'µm']], function (s, out) {
      var n = 56, h = two(s, 290, 'Phase of a lens from above and along a line', null, { x0: 0, x1: s.D / 2, y0: 0, y1: 360, yt: [0, 90, 180, 270, 360].map(function (v) { return [v, v + '°']; }), xl: 'distance from the middle, µm', yl: 'delay' }), o = h.A.o, L = Math.min(o.R - o.L + 20, o.B - o.T + 30), c = Math.floor(L / n * 2) / 2, x0 = (o.L + o.R) / 2 - n * c / 2 - 8, y0 = o.T - 6, lam = 0.55, ph = function (r) { var v = -360 * (Math.sqrt(r * r + s.f * s.f) - s.f) / lam; return ((v % 360) + 360) % 360; }; pic(h.svg, x0, y0, n, n, c, function (i, j) { var x = (i + 0.5 - n / 2) / n * s.D, y = (j + 0.5 - n / 2) / n * s.D, r = Math.hypot(x, y); return r > s.D / 2 ? h.c.surface : hsv(ph(r) / 360); }); var R = s.D / 2, tot = (Math.sqrt(R * R + s.f * s.f) - s.f) / lam, NA = Math.sin(Math.atan(R / s.f)), P = [], i, last = null; for (i = 0; i <= 2400; i++) { var r = R * i / 2400, v = ph(r); if (last !== null && v > last + 180) { pts(h.B, P, PURPLE, 1.8); P = []; } P.push([r, v]); last = v; } pts(h.B, P, PURPLE, 1.8);
      var out1 = lam / NA, pit = 0.25, num1 = Math.PI * R * R / pit / pit; say(out, '<strong>' + tot.toFixed(1) + ' rings</strong>. The outermost is ' + out1.toFixed(2) + ' µm wide and has room for ' + (out1 / pit).toFixed(1) + ' pillars.<br>This tiny lens needs ' + whole(num1) + ' pillars. One of 1 cm of the same spacing would need ' + (Math.PI * 25e6 / 0.0625 / 1e9).toFixed(1) + ' billion.', 'Light of 550 nm, one pillar every 0.25 µm. Colour: phase. If the rings get narrower than the picture can show, patterns appear that are not really there.');
    });
  }); };

  /* Figure: stars */
  FIG['fig-mm6-stars'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'mm6-stars', { N: 50, l: 550, d: 60 }, [['s', 'N', 'Numerical aperture', 10, 95, 1, function (v) { return (v / 100).toFixed(2); }], ['s', 'l', 'Wavelength', 400, 700, 10, 'nm'], ['s', 'd', 'Distance of the points', 10, 200, 2, function (v) { return v * 10 + ' nm'; }]], function (s, out) {
      function J1(x) { var t = 0, i, n = 40; for (i = 0; i < n; i++) { var a = Math.PI * (i + 0.5) / n; t += Math.cos(a - x * Math.sin(a)); } return t / n; } var NA = s.N / 100, k = 2 * Math.PI / s.l * NA, T = [], i; for (i = 0; i <= 400; i++) { var x = i * 0.1; T.push(x < 0.01 ? 1 : Math.pow(2 * J1(x) / x, 2)); } var A = function (r) { var x = k * r * 10; return x >= 400 ? 0 : T[Math.floor(x)] + (T[Math.min(400, Math.floor(x) + 1)] - T[Math.floor(x)]) * (x % 1); }, d = s.d * 10, h = two(s, 260, 'Picture of two points and brightness along the line', null, { x0: -2000, x1: 2000, y0: 0, y1: 1.3, yt: [], xt: [[-1500, '−1500'], [0, '0'], [1500, '1500']], xl: 'nm', yl: 'brightness' }), o = h.A.o, nx = 60, ny = 40, c = Math.floor(Math.min((o.R - o.L + 20) / nx, 5) * 2) / 2, x0 = (o.L + o.R) / 2 - nx * c / 2 - 10, y0 = (o.T + o.B) / 2 - ny * c / 2 + 8, u = 4000 / nx; var g = function (x, y) { return A(Math.hypot(x - d / 2, y)) + A(Math.hypot(x + d / 2, y)); }, m = Math.max(g(0, 0), g(d / 2, 0)); pic(h.svg, x0, y0, nx, ny, c, function (i, j) { return glow(Math.pow(g((i + 0.5 - nx / 2) * u, (j + 0.5 - ny / 2) * u) / m, 0.7)); }); crv(h.B, function (x) { return A(Math.abs(x - d / 2)) / m; }, h.c.muted, 1.4, '4 4'); crv(h.B, function (x) { return A(Math.abs(x + d / 2)) / m; }, h.c.muted, 1.4, '4 4'); crv(h.B, function (x) { return g(x, 0) / m; }, RED, 2.8, null, 400); var R = 0.61 * s.l / NA;
      say(out, 'Smallest distance that can be separated: <strong>' + Math.round(R) + ' nm</strong>. The points are ' + d + ' nm apart.<br>' + (d >= R * 1.02 ? '<strong>Two points.</strong>' : d > R * 0.85 ? '<strong>Just at the limit.</strong>' : '<strong>One blob.</strong> Increase NA or take shorter waves.'), 'Ideal lens of any kind, glass or pillars. Dashed: each point alone.');
    });
  }); };

  FIG['fig-quiz-mm6'] = function (figEl) { quiz(figEl, [
    ['What does every lens do?', 'It makes all ways to the focus take equally long', 'It makes light', 'It filters colours', 'It warms light', 'The light in the middle is held back.'],
    ['From where is the way to the focus longest?', 'From the edge', 'From the middle', 'The same from everywhere', 'From behind', 'By Pythagoras.'],
    ['What do the arrows in the building set show?', 'The phase of the light at the focus', 'The wind', 'The colour', 'The height', 'If they line up, it is bright.'],
    ['How does the brightness depend on the length of the chain of arrows?', 'With its square', 'Linearly', 'Not at all', 'With its root', 'Twice the length, four times the brightness.'],
    ['How wide is the spot of a good lens?', 'About λ/(2 NA)', 'Zero', 'As wide as the lens', 'One millimetre', 'That holds for glass and for pillars.'],
    ['What does a large NA mean?', 'Light comes in at steep angles', 'The lens is heavy', 'The lens is far away', 'It is dark', 'Small spot, little depth.'],
    ['Where are the rings of the pattern narrowest?', 'At the edge', 'In the middle', 'They are all the same', 'At the top', 'There the phase changes fastest.'],
    ['About how many pillars does a lens of 1 cm need?', 'More than a billion', 'A hundred', 'A million', 'Eleven', 'One every 250 nanometres in both directions.'],
    ['How are large flat lenses made?', 'By exposure through a mask, as with chips', 'By grinding', 'By hand', 'By casting only', 'All pillars at once.'],
    ['For what are metasurfaces used in telephones?', 'For measuring distance with infrared light', 'For the main camera', 'As a battery', 'As a loudspeaker', 'One colour only: there their weakness does not matter.']
  ]); };
})();
