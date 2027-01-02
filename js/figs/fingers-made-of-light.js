/* ==========================================================================
   RNLearn — Light in Living Tissue: How Light Reads, Moves and Heals Life | Fingers Made of Light, Part 8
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
  var SER_PART = 8;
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
  var ERAS = [{ name: 'Light pushes', color: '#d97706' }, { name: 'Light holds', color: '#dc2626' }, { name: 'Light measures', color: '#2563eb' }];
  var EVENTS = [
    { year: '1619', icon: '☄️', era: 0, sec: 1, title: 'The tails of comets', text: 'Johannes Kepler suspects that the light of the Sun pushes the tails away.' },
    { year: '1901', icon: '⚖️', era: 0, sec: 1, title: 'The push is measured', text: 'Pyotr Lebedev, and Ernest Nichols and Gordon Hull, prove the pressure of light in the laboratory.' },
    { year: '1970', icon: '🔵', era: 1, sec: 1, title: 'Two beams', text: 'Arthur Ashkin holds small beads between two laser beams that push against each other.' },
    { year: '1986', icon: '🤏', era: 1, sec: 1, title: 'One beam is enough', text: 'Ashkin, Joseph Dziedzic, John Bjorkholm and Steven Chu hold beads with a single focus.' },
    { year: '1987', icon: '🦠', era: 1, sec: 1, title: 'Living things in the trap', text: 'Ashkin and Dziedzic catch viruses and bacteria.' },
    { year: '1993', icon: '🚶', era: 2, sec: 5, title: 'Steps of 8 nanometres', text: 'Karel Svoboda and colleagues watch a single kinesin molecule walk.' },
    { year: '1994', icon: '🧬', era: 2, sec: 6, title: 'The spring of chance', text: 'Carlos Bustamante and colleagues describe the stretching of DNA with a simple formula.' },
    { year: '2018', icon: '🏅', era: 2, sec: 1, title: 'A late prize', text: 'Arthur Ashkin receives half of the Nobel Prize in Physics.' }
  ];
  FIG['fig-bt8-timeline'] = function (figEl) {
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
  /* Figure: trap (ray optics, Ashkin 1992) */
  FIG['fig-bt8-trap'] = function (figEl) { mk(figEl, function (q) {
    function force(m, sn, cx, cz) { var fx = 0, fz = 0, W = 0, i, j, ni = 14, nj = 20; for (i = 0; i < ni; i++) { var rho = sn * (i + 0.5) / ni, w = rho, cp = Math.sqrt(1 - rho * rho); for (j = 0; j < nj; j++) { var a = 2 * Math.PI * (j + 0.5) / nj, d = [rho * Math.cos(a), rho * Math.sin(a), cp], t = cx * d[0] + cz * d[2], p = [-cx + t * d[0], t * d[1], -cz + t * d[2]], s = Math.hypot(p[0], p[1], p[2]); W += w; if (s >= 1) continue; var th = Math.asin(s), sr = s / m, Qs, Qg; if (sr >= 1) { Qs = 1 + Math.cos(2 * th); Qg = Math.sin(2 * th); } else { var r = Math.asin(sr), ct = Math.cos(th), cr = Math.cos(r), R = (Math.pow((ct - m * cr) / (ct + m * cr), 2) + Math.pow((cr - m * ct) / (cr + m * ct), 2)) / 2, T = 1 - R, D = 1 + R * R + 2 * R * Math.cos(2 * r); Qs = 1 + R * Math.cos(2 * th) - T * T * (Math.cos(2 * th - 2 * r) + R * Math.cos(2 * th)) / D; Qg = R * Math.sin(2 * th) - T * T * (Math.sin(2 * th - 2 * r) + R * Math.sin(2 * th)) / D; } var e = s > 1e-9 ? [p[0] / s, p[2] / s] : [0, 0]; fx += w * (Qs * d[0] - Qg * e[0]); fz += w * (Qs * d[2] - Qg * e[1]); } } return [fx / W, fz / W]; }
    var K = [['Glass bead', 1.5 / 1.33], ['Bacterium', 1.39 / 1.33], ['Air bubble', 1 / 1.33]];
    fig(q, 'bt8-trap', { k: 0, x: 0.4, a: 1.2, P: 20 }, [['p', 'k', K.map(function (k) { return k[0]; })], ['s', 'x', 'Place, in radii', -1.5, 1.5, 0.05, ''], ['s', 'a', 'Lens (numerical aperture)', 0.2, 1.25, 0.05, ''], ['s', 'P', 'Laser', 1, 100, 1, 'mW']], function (s, out) {
      var m = K[s.k][1], sn = s.a / 1.33, u = 1.33 * s.P * 1e-3 / 3e8 * 1e12, F = force(m, sn, s.x, 0), mz = 1e9, z; for (z = 0; z <= 1.6; z += 0.1) mz = Math.min(mz, force(m, sn, 0, z)[1]); var P = [], mx = 0, x; for (x = -1.5; x <= 1.501; x += 0.05) { var f = force(m, sn, x, 0)[0] * u; P.push([x, f]); mx = Math.max(mx, Math.abs(f)); } mx = mx * 1.15 || 1; var h = two(s, 280, 'Bead in a focused beam and the force sideways', null, { x0: -1.5, x1: 1.5, y0: -mx, y1: mx, xt: [-1, 0, 1].map(function (v) { return [v, v]; }), yt: [-mx / 1.15, 0, mx / 1.15].map(function (v) { return [v, p2(v)]; }), xl: 'place, in radii', yl: 'force to the right, pN' });
      var o = h.A.o, x0 = o.L - 30, w = o.R - x0, H = o.B + 24 - o.T, cx = x0 + w / 2, cy = o.T + H * 0.52, R = H * 0.2, g = clipG(h.svg, x0, o.T, w, H), tn = sn / Math.sqrt(1 - sn * sn); box(g, x0, o.T, w, H, h.c.muted, 0.08); var L = H * 0.6, W = Math.min(tn * L, w); shape(g, [[cx - tn * L, cy - L], [cx + tn * L, cy - L], [cx + 2, cy], [cx + tn * L, cy + L], [cx - tn * L, cy + L], [cx - 2, cy]], { fill: RED, 'fill-opacity': 0.22 }); dot(g, cx + s.x * R, cy, R, ['#93c5fd', '#86efac', '#ffffff'][s.k], h.c.ink2).setAttribute('fill-opacity', 0.65); dot(g, cx, cy, 3, RED); var fl = F[0] * u / mx * w * 0.4; if (Math.abs(fl) > 3) arrow(g, cx + s.x * R, cy, cx + s.x * R + fl, cy, h.c.ink, 3, 9); txt(h.svg, x0 + 6, o.T + 14, 'light from above', { size: h.fs(10), fill: h.c.ink2, anchor: 'start' });
      hline(h.svg, h.B.ax, h.B.o, 0, h.c.muted); pts(h.B, P, TEAL, 3); mark(h.B, s.x, F[0] * u, RED);
      say(out, 'Force sideways: <strong>' + p2(Math.abs(F[0] * u)) + ' pN</strong> ' + (Math.abs(F[0] * u) < 0.01 ? '(in the centre)' : F[0] * s.x < 0 ? 'back to the focus' : 'away from the focus') + '.<br>' + (s.k === 2 ? 'The bubble bends light the other way and flies out of the beam.' : mz < -0.05 ? 'Along the beam it is held as well: the pull is clearly stronger than the push.' : mz < 0 ? 'Along the beam the pull only just beats the push. A small knock, and the bead is gone.' : 'Sideways it is held, but along the beam the light blows it away. Take a better lens.'), 'Calculated with rays by Ashkin’s formulas. Valid for beads clearly larger than the wavelength. A bacterium is treated as a sphere.');
    });
  }); };

  /* Figure: jiggle */
  FIG['fig-bt8-jiggle'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'bt8-jiggle', { P: 50, v: 50, z: 0 }, [['s', 'P', 'Laser', 5, 200, 5, 'mW'], ['s', 'v', 'Number of pictures', 0, 100, 1, function (v) { return whole(Number(powS(1, 4)(v).toPrecision(2))); }], ['a', ['Measure again'], function (s) { s.z++; }]], function (s, out) {
      var k = 0.0006 * s.P, sd = Math.sqrt(4.1 / k), n = Number(powS(1, 4)(s.v).toPrecision(2)), r = warm(s.z * 17 + 3), X = [], i, sq = 0; for (i = 0; i < n; i++) { var x = sd * gauss(r); X.push(x); sq += x * x; } var est = 4.1 / (sq / n), h = two(s, 280, 'Trembling of the bead and how often it is where', { x0: 0, x1: 100, y0: -100, y1: 100, xt: [], yt: [-80, -40, 0, 40, 80].map(function (v) { return [v, v]; }), xl: 'the first 100 pictures', yl: 'place, nm' }, { x0: -100, x1: 100, y0: 0, y1: 1.15, yt: [], xt: [-80, -40, 0, 40, 80].map(function (v) { return [v, v]; }), xl: 'place, nm', yl: 'how often' });
      hline(h.svg, h.A.ax, h.A.o, 0, h.c.muted); pts(h.A, X.slice(0, 100).map(function (x, i) { return [i, x]; }), BLUE, 1.8); var H = new Array(50).fill(0); X.forEach(function (x) { var b = Math.floor((x + 100) / 4); if (b >= 0 && b < 50) H[b]++; }); var pk = n * 4 / (sd * Math.sqrt(2 * Math.PI)); H.forEach(function (c, b) { var a = h.B.ax, y = Math.min(1.15, c / pk); if (c) box(h.B.g, a.X(-100 + 4 * b), a.Y(y), a.X(4) - a.X(0) - 0.5, h.B.o.B - a.Y(y), BLUE, 0.5); }); crv(h.B, function (x) { return Math.exp(-x * x / (2 * sd * sd)); }, RED, 2.5);
      say(out, 'From ' + whole(n) + ' pictures: stiffness <strong>' + num(est, 3) + ' pN/nm</strong> (true: ' + num(k, 3) + ', error ' + Math.round(100 * Math.abs(est / k - 1)) + '%).<br>The bead strays by about ' + num(sd, 0) + ' nm. If something pulls it 50 nm away, the force is ' + num(50 * k, 1) + ' pN.', 'Stiffness = kT divided by the mean square of the place, at room temperature. Typical error to expect: ' + Math.round(100 * Math.sqrt(2 / n)) + '%. 0.06 pN/nm at 100 mW is a typical value.');
    });
  }); };

  /* Figure: step */
  FIG['fig-bt8-step'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'bt8-step', { k: 1, F: 2, a: 15, z: 0 }, [['p', 'k', ['Plenty of fuel', 'Little fuel']], ['s', 'F', 'Load', 0, 7, 0.5, 'pN'], ['s', 'a', 'Averaging', 1, 120, 1, 'ms'], ['a', ['Another molecule'], function (s) { s.z++; }]], function (s, out) {
      var rate = (s.k ? 8 : 100) * Math.max(0, 1 - Math.pow(s.F / 6, s.k ? 4 : 1.5)), T = s.k ? 1500 : 300, r = warm(21 + s.z * 9 + s.k), x = 0, tr = [], ms = [], n = 0, t; for (t = -130; t < T + 130; t++) { if (t >= 0 && r() < 1 - Math.exp(-rate / 1000)) { x += 8; if (t < T) n++; } tr.push(x); ms.push(x + 5 * gauss(r)); } var a = s.a, A = [], R = []; for (t = 0; t < T; t += Math.max(1, Math.round(T / 750))) { var lo = t + 130 - Math.floor(a / 2), m = 0, i; for (i = 0; i < a; i++) m += ms[lo + i]; A.push([t, m / a]); R.push([t, tr[t + 130]]); } var top = Math.max(40, tr[T + 130 - 1] + 16), dy = top > 160 ? 40 : top > 80 ? 16 : 8, yt = []; for (i = 0; i <= top; i += dy) yt.push([i, i]);
      var h = chart(s, 300, 'Place of a kinesin molecule over time', { x0: 0, x1: T, y0: -16, y1: top, yt: yt, xt: [0, 0.2, 0.4, 0.6, 0.8, 1].map(function (v) { return [v * T, v * T]; }), xl: 'time, ms', yl: 'place, nm' }); pts(h, A, BLUE, 1.8); pts(h, R, RED, 1.4, '4 3'); var no = 5 / Math.sqrt(a);
      say(out, '<strong>' + plural(n, 'step') + '</strong> in ' + num(T / 1000, 1) + ' s, each 8 nm. Remaining trembling: ' + num(no, 1) + ' nm.<br>' + (rate < 0.05 ? 'The load is too great. The motor stands still.' : a * rate / 1000 > 0.6 ? 'Averaged for too long: the stairs have become a ramp.' : no > 2.6 ? 'The trembling hides the steps. Average for longer.' : 'There is the staircase.') + ' Work per step: ' + num(8 * s.F, 0) + ' of about 90 pN·nm in the fuel.', 'Blue: measured and averaged. Red: what the molecule really does. Simulated with about 100 steps per second at full fuel and a standstill at 6 pN.');
    });
  }); };

  /* Figure: pull */
  FIG['fig-bt8-pull'] = function (figEl) { mk(figEl, function (q) {
    var K = [['DNA', 50, 16500], ['Single strand of DNA', 0.75, 28000], ['Protein thread', 0.4, 400]];
    fig(q, 'bt8-pull', { k: 0, x: 70 }, [['p', 'k', K.map(function (k) { return k[0]; })], ['s', 'x', 'Distance of the ends', 5, 98, 1, '% of the length']], function (s, out) {
      var F = function (k, x) { return 4.1 / k[1] * (1 / (4 * (1 - x) * (1 - x)) - 0.25 + x); }, h = two(s, 280, 'A thread being pulled and the force', null, { x0: 0, x1: 100, y0: -3, y1: 3, xt: [0, 25, 50, 75, 100].map(function (v) { return [v, v]; }), yt: [[-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100']], xl: 'distance, % of the full length', yl: 'force, pN' }), o = h.A.o, x0 = o.L - 20, w = o.R - x0 - 30, cy = (o.T + o.B) / 2, X = s.x / 100, r = warm(8), c = [], i, Lx = w * X; for (i = 1; i <= 9; i++) c.push((r() - 0.5) * 2 / Math.pow(i, 0.6)); var curve = function (A) { var P = [], t; for (t = 0; t <= 1.0001; t += 1 / 240) { var y = 0, dx = 0; c.forEach(function (a, i) { y += a * Math.sin((i + 1) * Math.PI * t); dx += a * Math.sin((i + 1.5) * Math.PI * 2 * t) * Math.sin(Math.PI * t) * 0.12; }); P.push([x0 + 15 + Lx * t + A * dx * 0.6, cy + A * y]); } return P; }, len = function (P) { var l = 0; for (var i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; }, lo = 0, hi = 400; for (i = 0; i < 30; i++) { var mid = (lo + hi) / 2; if (len(curve(mid)) > w) hi = mid; else lo = mid; } var P = curve(lo), g = clipG(h.svg, x0 - 12, o.T - 6, w + 60, o.B - o.T + 30); el('path', { d: 'M' + P.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L'), fill: 'none', stroke: PURPLE, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }, g); dot(g, x0 + 15, cy, 11, '#93c5fd', h.c.ink2); dot(g, x0 + 15 + Lx, cy, 11, '#93c5fd', h.c.ink2); K.forEach(function (k, i) { crv(h.B, function (x) { return Math.log10(F(k, Math.min(0.996, x / 100)) + 1e-9); }, [PURPLE, TEAL, AMBER][i], i === s.k ? 3.4 : 1.6, i === s.k ? 'none' : '5 4'); }); var k = K[s.k], f = F(k, X); mark(h.B, s.x, Math.log10(f), RED);
      say(out, 'Force: <strong>' + p2(f) + ' pN</strong> at a distance of ' + (k[2] * X > 1000 ? num(k[2] * X / 1000, 1) + ' µm' : num(k[2] * X, 0) + ' nm') + '.<br>' + (f < 0.1 ? 'The thread gives way almost without resistance.' : f < 1 ? 'Heat pulls noticeably against you.' : X > 0.9 ? 'Almost stretched out: each further nanometre costs a great deal.' : 'The softer the thread, the more strongly heat crumples it, and the harder one has to pull.'), 'Formula by Marko and Siggia. Lengths over which the threads stay straight: DNA 50 nm, single strand about 0.75 nm, protein about 0.4 nm.');
    });
  }); };

  FIG['fig-quiz-bt8'] = function (figEl) { quiz(figEl, [
    ['Why can light push?', 'It carries momentum', 'It is heavy', 'It is hot', 'It is made of air', 'Whoever deflects it gets a shove.'],
    ['How strong are optical tweezers?', 'Piconewtons', 'Newtons', 'Kilonewtons', 'Tonnes', 'Just the size of the forces in a cell.'],
    ['Why is a bead pulled back to the focus?', 'It bends the light and is pushed the other way itself', 'It is magnetic', 'It is glued on', 'Water pushes it', 'Action and reaction.'],
    ['Why does one need a strong lens?', 'So that the pull along the beam beats the push', 'So that it looks nicer', 'To save power', 'To heat the water', 'The light must come in steeply.'],
    ['What happens to an air bubble?', 'It is pushed out', 'It is held especially well', 'It bursts at once', 'It becomes a bead', 'It bends light the other way.'],
    ['How does one find the stiffness of the trap?', 'From the trembling of the bead', 'With a ruler', 'From the colour', 'By asking the manufacturer', 'The stiffer, the less it strays.'],
    ['How long is a step of kinesin?', '8 nanometres', '8 micrometres', '8 millimetres', '0.8 nanometres', 'As far as from one building block of the rail to the next.'],
    ['At what load does kinesin stop?', 'About 6 piconewtons', 'About 6 newtons', 'It never stops', 'At once', 'Then the fuel is no longer enough for a step.'],
    ['Why does DNA resist gentle stretching?', 'Heat keeps crumpling it', 'Its atoms tear', 'It is electrically charged only', 'It sticks to the glass', 'There are many more crumpled shapes than straight ones.'],
    ['Why does one use infrared light?', 'Cells swallow hardly any of it', 'It is stronger', 'It is visible', 'It is cheaper', 'Visible light would quickly kill a bacterium.']
  ]); };
})();
