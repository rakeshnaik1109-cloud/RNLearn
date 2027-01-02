/* ==========================================================================
   RNLearn — Light in Living Tissue: How Light Reads, Moves and Heals Life | A Switch for Nerves, Part 10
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
  var SER_PART = 10;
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
  var ERAS = [{ name: 'Microbes that see', color: '#16a34a' }, { name: 'In nerve cells', color: '#2563eb' }, { name: 'In people', color: '#d97706' }];
  var EVENTS = [
    { year: '1791', icon: '🐸', era: 1, sec: 3, title: 'Frogs’ legs and electricity', text: 'Luigi Galvani publishes that nerves can be excited by electricity.' },
    { year: '1971', icon: '🧂', era: 0, sec: 3, title: 'A purple microbe', text: 'Dieter Oesterhelt and Walther Stoeckenius find a relative of the visual pigment in a microbe that loves salt.' },
    { year: '2003', icon: '🟢', era: 0, sec: 1, title: 'The pore of the alga', text: 'Georg Nagel, Ernst Bamberg, Peter Hegemann and colleagues describe channelrhodopsin-2.' },
    { year: '2005', icon: '⚡', era: 1, sec: 1, title: 'Nerves on command', text: 'Edward Boyden, Karl Deisseroth and colleagues make nerve cells fire with flashes of light.' },
    { year: '2007', icon: '🤫', era: 1, sec: 3, title: 'And silence', text: 'With a pump from a microbe nerve cells are switched off in yellow light.' },
    { year: '2021', icon: '👓', era: 2, sec: 6, title: 'A cup on the table', text: 'A blind patient finds and counts objects with a light switch in the retina and special goggles.' }
  ];
  FIG['fig-bt10-timeline'] = function (figEl) {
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
  /* Figure: gate */
  FIG['fig-bt10-gate'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'bt10-gate', { k: 0, f: 20, p: 60, d: 3 }, [['p', 'k', ['Blue light, pore', 'Yellow light, pump']], ['s', 'f', 'Flashes per second', 1, 120, 1, ''], ['s', 'p', 'Strength', 0, 100, 1, '%'], ['s', 'd', 'Length of a flash', 1, 20, 1, 'ms']], function (s, out) {
      var V = -70, g = 0, A = 0, ref = 0, dt = 0.1, P = [], n = 0, sp = [], T = 400, t, T0 = 1000 / s.f, on, fl = 0, i, hit = {}; for (i = 0; i * dt < T; i++) { t = i * dt; on = s.k ? (t > 100 && t < 300) : (t % T0 < Math.min(s.d, T0)); g += dt * ((on ? s.p / 100 * (1 - g) / 1.5 : 0) - g / 12); ref -= dt; A -= A * dt / 20; if (ref <= 0) { V += dt * ((-70 - V) / 12 + (s.k ? 2.6 - 20 * g * (V + 110) / 400 * 1.6 : 10 * g * (0 - V) / 70)); if (V > -52 + A) { P.push([t, V], [t, 30]); V = -76; ref = 3; A += 12; n++; sp.push(t); hit[Math.floor(t / T0)] = 1; } } else V = -76 + 2 * (1 - ref / 3); if (i % 4 === 0) P.push([t, V]); } fl = Math.ceil(T / T0 - 1e-9);
      var h = chart(s, 290, 'Voltage of a nerve cell under light', { x0: 0, x1: T, y0: -95, y1: 52, yt: [[-70, '−70'], [0, '0']], xt: [0, 100, 200, 300, 400].map(function (v) { return [v, v]; }), xl: 'time, ms', yl: 'voltage, mV' }), c = s.k ? '#eab308' : '#3b82f6', bar = function (a, b) { var X = h.ax.X(a), W = Math.max(1, h.ax.X(Math.min(T, b)) - X); box(h.g, X, h.ax.Y(50), W, 9, c); box(h.g, X, h.ax.Y(50), W, h.o.B - h.ax.Y(50), c, 0.1); }; if (s.p) { if (s.k) bar(100, 300); else for (t = 0; t < T; t += T0) bar(t, t + Math.min(s.d, T0)); } hline(h.svg, h.ax, h.o, -52, h.c.muted); txt(h.svg, h.o.R - 4, h.ax.Y(-52) - 5, 'threshold', { size: h.fs(10), fill: h.c.muted, anchor: 'end' }); pts(h, P, h.c.ink, 1.8); var ans = Object.keys(hit).length, du = sp.filter(function (t) { return t > 110 && t < 300; }).length;
      say(out, s.k ? 'During the light: <strong>' + plural(du, 'pulse') + '</strong>, in the time before and after it ' + (n - du) + '.<br>' + (du === 0 ? 'The cell is silent as long as the light is on. Afterwards it goes on.' : 'The pump is too weak to silence the cell completely.') : '<strong>' + ans + ' of ' + fl + '</strong> flashes trigger a pulse (' + plural(n, 'pulse') + ' in total).<br>' + (n === 0 ? 'The bucket does not fill up. Take a stronger or longer flash.' : n > fl * 1.15 ? 'One flash triggers several pulses. Make it shorter or weaker.' : ans > 0.93 * fl ? 'The cell follows every beat.' : 'The cell cannot keep up with this beat.'), s.k ? 'The cell would fire regularly by itself. Yellow light falls on it from 100 to 300 ms. Rhythm and length do not matter here.' : 'Simple model of a nerve cell with pores that open in 1.5 ms and close in 12 ms. After each pulse the threshold is raised for a while. Blue bars: flashes.');
    });
  }); };

  /* Figure: reach */
  FIG['fig-bt10-reach'] = function (figEl) { mk(figEl, function (q) {
    var C = [[473, 11.2, 'Blue, 473 nm'], [594, 8.9, 'Yellow, 594 nm'], [635, 8.3, 'Red, 635 nm']], TH = powS(-2, 1);
    fig(q, 'bt10-reach', { k: 0, P: 5, v: 67 }, [['p', 'k', C.map(function (c) { return c[2]; })], ['s', 'P', 'Light at the end of the fibre', 0.5, 30, 0.5, 'mW'], ['s', 'v', 'Protein needs', 0, 100, 1, function (v) { return p2(TH(v)) + ' mW/mm²'; }]], function (s, out) {
      var S = C[s.k][1], r0 = 0.1, rho = 0.1 * Math.sqrt(Math.pow(1.36 / 0.37, 2) - 1), I0 = s.P / (Math.PI * r0 * r0), ax = function (z) { return I0 * rho * rho / ((S * z + 1) * (z + rho) * (z + rho)); }, I = function (x, z) { if (z < 0) return 0; var w = r0 * (z + rho) / rho + 0.35 * z; return ax(z) * Math.exp(-Math.pow(x / w, 4) * 0.7); }, th = TH(s.v), zm = 0, vol = 0, z, x; for (z = 0; z < 8; z += 0.01) { if (ax(z) > th) zm = z; } for (z = 0.02; z < 8; z += 0.04) for (x = 0.02; x < 5; x += 0.04) if (I(x, z) > th) vol += 2 * Math.PI * x * 0.04 * 0.04; var nx = 60, ny = 42, c = fit(s, nx, 13), h = canvas(s, ny * c + 8, 'Light from a fibre in the brain'), X0 = (h.W - nx * c) / 2, mm = 4 / nx, c0 = s.k ? (s.k === 1 ? [255, 190, 0] : [255, 50, 30]) : [60, 130, 255];
      pic(h.svg, X0, 4, nx, ny, c, function (i, j) { var x = (i + 0.5 - nx / 2) * mm, z = (j - 7.5) * mm, v = I(x, z), u = Math.max(0, Math.min(1, (Math.log10(v + 1e-9) + 2) / 4)); return v > th ? rgbmix([20, 22, 40], c0, 0.55 + 0.45 * u) : rgbmix([20, 22, 40], c0, 0.38 * u); }); box(h.svg, X0 + nx * c / 2 - 0.1 / mm * c, 4, 0.2 / mm * c, 8 * c, '#e5e7eb', 0.95); var L = 1 / mm * c; line(h.svg, X0 + 12, ny * c - 8, X0 + 12 + L, ny * c - 8, '#fff', 3); txt(h.svg, X0 + 12 + L / 2, ny * c - 15, '1 mm', { size: h.fs(11), fill: '#fff' });
      say(out, 'Bright enough down to <strong>' + num(zm, 1) + ' mm</strong> below the fibre, in a volume of about <strong>' + p2(vol) + ' mm³</strong>.<br>That is ' + (vol / 400 > 0.005 ? p2(100 * vol / 400) + '% of a mouse brain' : 'less than 0.5% of a mouse brain') + ' and ' + (vol < 1 ? 'less than one' : 'about ' + p2(vol / 1.3)) + ' millionth' + (vol / 1.3 > 1.5 ? 's' : '') + ' of a human one.' + (s.P > 15 ? ' With this much light the tissue gets noticeably warm.' : ''), 'Brightness by the formula of Aravanis and colleagues for a fibre 0.2 mm thick. Scattering in blue measured, for yellow and red estimated. The spread to the sides is simplified.');
    });
  }); };

  /* Figure: test */
  FIG['fig-bt10-test'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'bt10-test', { w: 0, k: 0, z: 0 }, [['p', 'w', ['Mouse line A', 'Mouse line B']], ['p', 'k', ['Just watch', 'Switch it on', 'Switch it off']], ['a', ['Repeat'], function (s) { s.z++; }]], function (s, out) {
      var r = warm(900 + s.z * 31 + s.w * 7 + s.k), N = 100, G = [[0, 0], [0, 0]], i; for (i = 0; i < N; i++) { var dan = i < 50, act = r() < (dan ? 0.92 : 0.06), a = s.k === 1 ? true : s.k === 2 ? false : act, f; if (s.w === 0) f = r() < (a ? 0.92 : 0.07); else f = r() < (dan ? 0.88 : 0.07); G[dan ? 0 : 1][f ? 0 : 1]++; } var h = canvas(s, 230, 'How often the mice freeze'), B = [['Danger', G[0][0]], ['No danger', G[1][0]]], x0 = h.W > 560 ? 190 : 92, W = h.W - x0 - 60, on = s.k === 0 ? 'active only in danger' : s.k === 1 ? 'switched on with blue light' : 'switched off with yellow light'; txt(h.svg, h.W / 2, 24, 'Region X: ' + on, { size: h.fs(13), fill: [h.c.ink2, BLUE, '#a16207'][s.k], weight: 700 }); B.forEach(function (b, i) { var y = 62 + i * 76; txt(h.svg, x0 - 12, y + 26, b[0], { size: h.fs(13), fill: h.c.ink, anchor: 'end' }); box(h.svg, x0, y, W, 40, h.c.muted, 0.15); box(h.svg, x0, y, W * b[1] / 50, 40, i ? GREEN : RED, 0.85); txt(h.svg, x0 + W + 8, y + 26, 2 * b[1] + '%', { size: h.fs(14), fill: h.c.ink, anchor: 'start', weight: 700 }); }); txt(h.svg, x0, 222, 'share of the mice that freeze', { size: h.fs(11), fill: h.c.muted, anchor: 'start' });
      say(out, s.k === 0 ? 'In danger the region is active, and the mice freeze. <strong>In both lines it looks the same.</strong><br>Cause or messenger? Watching does not answer this. Intervene.' : s.k === 1 ? (s.w ? 'The region is on, but without danger the mice stay calm. <strong>It does not trigger the fear.</strong>' : 'Now the mice freeze <strong>even without danger</strong>. The region is enough to trigger it.') + '<br>Now try switching it off.' : (s.w ? 'The region is silent, and the mice freeze all the same. <strong>It is a messenger</strong>, not the cause.' : 'The region is silent, and the mice stay calm even in danger. <strong>Without it there is no freezing.</strong>') + '<br>' + (s.w ? 'Another region must be giving the order to both.' : 'Together with switching on, this speaks for a cause.'), 'Invented experiment, 50 trials per bar, with chance.');
    });
  }); };

  /* Figure: see */
  FIG['fig-bt10-see'] = function (figEl) { mk(figEl, function (q) {
    var inE = function (x, y, a, b, c, d) { return Math.pow((x - a) / c, 2) + Math.pow((y - b) / d, 2) < 1; }, sc = function (x, y) { if (x > 0.16 && x < 0.34 && y > 0.36 && y < 0.72 || inE(x, y, 0.25, 0.72, 0.09, 0.04)) return 0.16; if (inE(x, y, 0.36, 0.53, 0.06, 0.09) && !inE(x, y, 0.36, 0.53, 0.035, 0.06)) return 0.16; if (x > 0.53 && x < 0.61 && y > 0.3 && y < 0.72 || x > 0.555 && x < 0.585 && y > 0.16 && y <= 0.3) return 0.24; if (inE(x, y, 0.8, 0.63, 0.08, 0.1)) return 0.3; if (y > 0.58) return 0.85; return 0.6; };
    fig(q, 'bt10-see', { n: 40, l: 1, g: [0] }, [['s', 'n', 'Cells across the picture', 8, 120, 2, ''], ['p', 'l', ['Room', 'Bright room', 'Sunlight']], ['t', 'g', ['Goggles']]], function (s, out) {
      var nx = s.n, W = Math.min(620, s._w.clientWidth || 620) - 16, c = W / nx, ny = Math.max(4, Math.round(nx * 0.6)), h = canvas(s, ny * c + 8, 'A table seen through light-sensitive nerve cells'), x0 = (h.W - W) / 2, lux = [0.0005, 0.003, 0.12][s.l], r = warm(4), I = [], i, j, m = 0; for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var v = 0, k; for (k = 0; k < 4; k++) v += sc((i + 0.25 + 0.5 * (k % 2)) / nx, (j + 0.25 + 0.5 * (k >> 1)) / ny) / 4; var L = s.g[0] ? Math.max(0, (v - 0.15) / 0.7) * 1.5 : v * lux, a = L / (L + 0.5) * 1.33; I.push(Math.max(0, Math.min(1, a + 0.035 * gauss(r)))); }
      pic(h.svg, x0, 4, nx, ny, c, function (i, j) { return rgbmix([12, 10, 14], [255, 190, 70], I[j * nx + i]); });
      var vis = s.g[0] || s.l === 2;
      say(out, whole(nx * ny) + ' light-sensitive cells. ' + (!vis ? '<strong>Almost nothing can be seen.</strong><br>These cells need about a thousand times more light than the rods and cones of a healthy eye.' : s.g[0] ? '<strong>The goggles send bright amber light into the eye.</strong><br>' + (nx < 20 ? 'Something is there, but what?' : nx < 50 ? 'One can count: three things on a table.' : 'A cup, a bottle and a ball. The patients of today do not get this far.') : '<strong>In sunlight it works a little even without goggles.</strong><br>The contrast is weak.'), 'Simplified picture of what the cells report, with noise. Nobody knows what it looks like for the patient.');
    });
  }); };

  FIG['fig-quiz-bt10'] = function (figEl) { quiz(figEl, [
    ['What does the protein of the alga do in light?', 'It opens a pore for charged particles', 'It glows', 'It divides', 'It dissolves', 'So light becomes an electric current directly.'],
    ['What was shown in 2005?', 'Nerve cells with the alga gene fire on command', 'Algae can think', 'Light heals all illnesses', 'Mice can fly', 'Flash by flash, to the thousandth of a second.'],
    ['Why can the cell not follow arbitrarily fast flashes?', 'Pores and cell need time to recover', 'The lamp is too slow', 'Light is too slow', 'The cell gets tired after one flash', 'With the original protein the limit is about 30 to 50 per second.'],
    ['How does one silence a nerve cell with light?', 'With a pump that brings negative charge into the cell', 'With darkness', 'With a louder sound', 'With cold', 'After the light it goes on as before.'],
    ['What is the advantage over an electrode?', 'One can hit one kind of cell only', 'It needs no preparation', 'It is older', 'It is cheaper', 'An electrode excites everything in its neighbourhood.'],
    ['How much brain does light from a thin fibre reach?', 'About a cubic millimetre', 'The whole brain', 'A litre', 'A single atom', 'The brain scatters light like milk.'],
    ['Why would one like to have proteins for red light?', 'Red light gets deeper', 'Red is prettier', 'Red light is colder', 'Algae are red', 'It is scattered and swallowed less.'],
    ['A region is always active in fear. What follows?', 'Nothing certain yet: it may be cause or messenger', 'It causes the fear', 'It is ill', 'It has nothing to do with it', 'One has to switch it on and off.'],
    ['Why did the blind patient need goggles?', 'The nerve cells are much less sensitive than rods and cones', 'As protection against the sun', 'For reading', 'They were short-sighted', 'The goggles send a bright amber picture.'],
    ['What could the patient do afterwards?', 'Find, touch and count objects', 'Read books', 'Recognise faces from afar', 'Drive a car', 'A first step, not normal sight.']
  ]); };
})();
