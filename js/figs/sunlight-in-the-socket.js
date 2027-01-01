/* ==========================================================================
   RNLearn — Energy: How We Power the World | Sunlight in the Socket, Part 3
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
  /* Series map */
  var SER_PART = 3;
  var SER_SLUGS = ['what-a-kilowatt-hour-can-do', 'the-power-of-fire', 'sunlight-in-the-socket', 'harvesting-the-wind', 'falling-water-and-hot-rock', 'a-box-full-of-electricity', 'fifty-times-a-second', 'keeping-warm-wisely', 'getting-from-a-to-b', 'a-week-with-the-lights-on'];
  var SER_PARTS = [
    ['What a Kilowatt-Hour Can Do', 'The coin in which energy is counted.'],
    ['The Power of Fire', 'Two hundred years of steam, and the bill.'],
    ['Sunlight in the Socket', 'How a solar cell works and why it got so cheap.'],
    ['Harvesting the Wind', 'Why a wind turbine has three blades and has to be big.'],
    ['Falling Water and Hot Rock', 'Dams, tides and the heat under our feet.'],
    ['A Box Full of Electricity', 'How batteries work, age and get better.'],
    ['Fifty Times a Second', 'The largest machine in the world.'],
    ['Keeping Warm Wisely', 'Insulation, heat pumps and the biggest item on the bill.'],
    ['Getting from A to B', 'Cars, trains, ships and planes.'],
    ['A Week with the Lights On', 'Run a country without coal.']
  ];
  var SER_SHORT = ['Counting', 'Fire', 'Sun', 'Wind', 'Water', 'Batteries', 'Grid', 'Heat', 'Transport', 'A week'];
  var SER_GROUPS = [[0, '#dc2626', 'Red: what energy is and where we have got it from so far (Parts 1–2).'], [2, '#d97706', 'Amber: sun, wind, water and the Earth’s heat (3–5).'], [5, '#2563eb', 'Blue: storing, distributing and using (6–10).']];
  FIG['fig-en-map'] = function (figEl) {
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
  var ERAS = [{ name: 'A curious effect', color: '#7c3aed' }, { name: 'The first cells', color: '#2563eb' }, { name: 'The avalanche', color: '#d97706' }];
  var EVENTS = [
    { year: '1839', icon: '🧪', era: 0, sec: 1, title: 'Current from light', text: 'Edmond Becquerel observes the photovoltaic effect.' },
    { year: '1905', icon: '💡', era: 0, sec: 1, title: 'Packets of light', text: 'Einstein explains why each packet pushes one electron.' },
    { year: '1954', icon: '🎡', era: 1, sec: 1, title: 'A toy wheel turns', text: 'The first useful silicon cell, with 6 per cent.' },
    { year: '1958', icon: '🛰️', era: 1, sec: 5, title: 'Into space', text: 'Vanguard 1 transmits with solar power for six years.' },
    { year: '1961', icon: '📏', era: 1, sec: 3, title: 'The limit', text: 'Shockley and Queisser work out the best possible efficiency.' },
    { year: '2000', icon: '🏠', era: 2, sec: 5, title: 'A fixed price', text: 'Germany’s law on renewable energy creates a mass market.' },
    { year: '2022', icon: '🌍', era: 2, sec: 5, title: 'One terawatt', text: 'The solar power installed worldwide passes 1,000 gigawatts. The second thousand takes only two years.' }
  ];
  FIG['fig-en3-timeline'] = function (figEl) {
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
  /* Figure: gap */
  FIG['fig-en3-gap'] = function (figEl) { mk(figEl, function (q) {
    var kT = 0.4982, pl = function (E) { return E * E / (Math.exp(E / kT) - 1); }, st = 0.01, tot = 0, F = [], E; for (E = 0.005; E < 6; E += st) { F.push([E, pl(E)]); tot += E * pl(E) * st; } var nf = function (a, b) { var n = 0; F.forEach(function (f) { if (f[0] >= a && f[0] < b) n += f[1] * st; }); return n; }, eff = function (g, hi) { return 0.93 * nf(g, hi || 99) * Math.max(0, 0.93 * g - 0.18) * 0.98 / tot; };
    fig(q, 'en3-gap', { g: 112, m: 0 }, [['a', ['Silicon', 'Gallium arsenide', 'Perovskite', 'Germanium'], function (s, i) { s.g = [112, 142, 160, 67][i]; var e = document.getElementById('en3-gap-g'); if (e) e.value = s.g; setVal(s._q, 'en3-gap-g', (s.g / 100).toFixed(2) + ' eV'); }], ['s', 'g', 'Gap', 40, 300, 1, function (v) { return (v / 100).toFixed(2) + ' eV'; }], ['p', 'm', ['One cell', 'Perovskite on top']]], function (s, out) {
      var g = s.g / 100, g2 = 1.7, m = s.m && g < 1.65, h = chart(s, 290, 'Sunlight by energy of the packets', { x0: 0.2, x1: 4, y0: 0, y1: 1.1, yt: [], xt: [1, 2, 3, 4].map(function (v) { return [v, v + ' eV']; }), xl: 'energy of a packet of light', yl: 'energy in sunlight' }), X = h.ax.X, Y = h.ax.Y, mx = 0; F.forEach(function (f) { mx = Math.max(mx, f[0] * f[1]); }); var ar = function (fn, a, b, col, op) { var P = [[X(a), Y(0)]], e; for (e = a; e <= b; e += 0.02) P.push([X(e), Y(fn(e) / mx)]); P.push([X(b), Y(0)]); shape(h.svg, P, { fill: col, 'fill-opacity': op }); }, ee = function (e) { return e * pl(e); }; ar(ee, 0.2, 4, '#94a3b8', 0.35); var u = function (gg) { return Math.max(0, 0.93 * gg - 0.18); }; if (m) { ar(ee, g, g2, RED, 0.3); ar(function (e) { return u(g) * pl(e); }, g, g2, GREEN, 0.75); ar(ee, g2, 4, RED, 0.3); ar(function (e) { return u(g2) * pl(e); }, g2, 4, TEAL, 0.75); } else { ar(ee, g, 4, RED, 0.3); ar(function (e) { return u(g) * pl(e); }, g, 4, GREEN, 0.75); } for (var i = 0; i < 60; i++) { var l = 400 + i * 5, e1 = 1240 / (l + 5), e2 = 1240 / l; cell(h.svg, X(e1), h.o.B - 6, X(e2) - X(e1) + 0.5, 6, wcol(l)); } vline(h.svg, h.ax, h.o, g, h.c.ink); key(h, [[GREEN, 'becomes electricity'], ['#fca5a5', 'becomes heat'], ['#94a3b8', 'passes through']], (h.o.R - h.o.L) * (h.W > 500 ? 0.66 : 0.45)); var ef = m ? eff(g, g2) + eff(g2) : eff(g); say(out, 'At best <strong>' + Math.round(100 * ef) + '%</strong> of the sunlight becomes electricity.<br>' + (m ? '<strong>Two cells share the colours:</strong> the upper one takes the strong packets and wastes less of them.' : s.m ? 'For a second cell on top the lower one needs a gap below 1.65 eV.' : g < 0.8 ? 'Catches almost every packet but makes little of each.' : g > 1.9 ? 'Makes much of each packet but lets most of them through.' : 'Near the best place. Silicon at 1.12 eV fits almost perfectly.'), 'Sun as a glowing body of 5,500 °C, simplified voltage. Coloured strip: visible light.');
    });
  }); };

  /* Figure: roof */
  FIG['fig-en3-roof'] = function (figEl) { mk(figEl, function (q) {
    var D = Math.PI / 180, sunv = function (lat, n, hr) { var dec = 23.45 * D * Math.sin(2 * Math.PI * (284 + n) / 365), w = (hr - 12) * 15 * D, sa = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(w); return [Math.cos(dec) * Math.sin(w), -(Math.sin(dec) * Math.cos(lat) - Math.cos(dec) * Math.sin(lat) * Math.cos(w)), sa]; }, pw = function (lat, n, hr, t, a, cl) { var v = sunv(lat, n, hr); if (v[2] <= 0.01) return 0; var dn = 1100 * Math.pow(0.7, Math.pow(1 / v[2], 0.678)), nn = [-Math.sin(t) * Math.sin(a), Math.sin(t) * Math.cos(a), Math.cos(t)], c = Math.max(0, -v[0] * nn[0] * -1 * -1 + v[1] * nn[1] + v[2] * nn[2]), k = cl; return dn * c * k + dn * v[2] * (1 - k) * 0.55 * (1 + Math.cos(t)) / 2 + 0.1 * dn * (1 + Math.cos(t)) / 2 * k; }, CL = [0.3, 0.38, 0.45, 0.52, 0.55, 0.55, 0.57, 0.56, 0.5, 0.42, 0.31, 0.27];
    fig(q, 'en3-roof', { l: 50, t: 35, a: 0 }, [['s', 'l', 'Latitude', 0, 65, 1, '° N'], ['s', 't', 'Tilt', 0, 90, 5, '°'], ['s', 'a', 'Direction', -180, 180, 15, function (v) { var k = Math.round(v / 45); return { '-4': 'north', '-3': 'north-east', '-2': 'east', '-1': 'south-east', '0': 'south', '1': 'south-west', '2': 'west', '3': 'north-west', '4': 'north' }[k]; }]], function (s, out) {
      var lat = s.l * D, yr = function (t, a) { var M = []; for (var m = 0; m < 12; m++) { var e = 0, cl = s.l < 32 && s.l > 12 ? 0.85 : s.l <= 12 ? 0.6 : CL[m] + (50 - s.l) * 0.012; cl = Math.max(0.2, Math.min(0.88, cl)); for (var hr = 4.5; hr < 20; hr += 0.5) e += pw(lat, 15 + m * 30.4, hr, t, a, cl) * 0.5; M.push(e * 30.4 / 1000); } return M; }, M = yr(s.t * D, s.a * D), Y1 = sum(M), best = Math.max(sum(yr(Math.max(0, s.l * 0.75) * D, 0)), sum(yr(s.l * 0.6 * D, 0))), h = two(s, 270, 'Roof and yield by month', null, { x0: 0, x1: 12, y0: 0, y1: 260, xt: [[0.5, 'J'], [3.5, 'A'], [6.5, 'J'], [9.5, 'O']], yt: [0, 100, 200].map(function (v) { return [v, v]; }), xl: 'sunlight per month, kWh per m²' }), o = h.A.o, cx = (o.L + o.R) / 2, cy = o.B - 50, L = 92, t = s.t * D, f = Math.cos(s.a * D); M.forEach(function (v, i) { box(h.svg, h.B.ax.X(i + 0.12), h.B.ax.Y(v), h.B.ax.X(0.76) - h.B.ax.X(0), h.B.o.B - h.B.ax.Y(v), AMBER, 0.85); }); line(h.svg, o.L, cy + 26, o.R, cy + 26, h.c.ink2, 1.5); var dx = L * Math.cos(t) * (f >= 0 ? 1 : -1), dy = L * Math.sin(t); line(h.svg, cx - dx / 2, cy - dy / 2 + 10, cx + dx / 2, cy + dy / 2 + 10 - 0, BLUE, 8); line(h.svg, cx, cy + 10, cx, cy + 26, h.c.ink2, 3); [[172, 'June'], [355, 'December']].forEach(function (d, i) { var v = sunv(lat, d[0], 12), al = Math.atan2(v[2], v[1]); if (v[2] > 0) { var R = 118, x = cx + R * Math.cos(al), y = cy - R * Math.sin(al); arrow(h.svg, x, y, cx + 24 * Math.cos(al), cy - 24 * Math.sin(al), AMBER, 2, 7); dot(h.svg, x, y, 10, '#fbbf24'); txt(h.svg, x, y + 26, d[1], { size: h.fs(10.5), fill: h.c.ink2 }); } }); txt(h.svg, o.R, cy + 42, 'south →', { size: h.fs(10.5), fill: h.c.muted, anchor: 'end' }); say(out, 'Over the year <strong>' + whole(Math.round(Y1 / 10) * 10) + ' kWh</strong> of sunlight per square metre, ' + Math.min(100, Math.round(100 * Y1 / best)) + '% of the best position. A module turns a good fifth of it into electricity.<br>' + (M[5] > 3.5 * M[11] ? 'June brings ' + (M[5] / Math.max(1, M[11])).toFixed(0) + ' times as much as December: that is the problem of the north.' : 'The yield is fairly even throughout the year.'), 'Simplified sky with average clouds. View from the east, sun at noon.');
    });
  }); };

  /* Figure: learn */
  FIG['fig-en3-learn'] = function (figEl) { mk(figEl, function (q) {
    var D = [[1976, 0.0003, 110], [1984, 0.05, 16], [1990, 0.3, 10], [2000, 1.3, 5.5], [2008, 16, 4.5], [2010, 41, 2.1], [2014, 180, 0.72], [2018, 490, 0.35], [2022, 1060, 0.27], [2024, 2100, 0.12]];
    fig(q, 'en3-learn', { r: 24, n: 2 }, [['s', 'r', 'Cheaper per doubling by', 0, 40, 1, '%'], ['s', 'n', 'Further doublings', 0, 5, 1, '']], function (s, out) {
      var L = Math.log10, b = L(1 - s.r / 100) / L(2), h = chart(s, 290, 'Price of solar modules by total ever built', { x0: -4, x1: 5.2, y0: -2, y1: 2.5, xt: [[-3, '1 MW'], [0, '1 GW'], [3, '1,000 GW']], yt: [[-2, '$0.01'], [-1, '$0.10'], [0, '$1'], [1, '$10'], [2, '$100']], xl: 'all modules ever built', yl: '' }), f = function (x) { return L(110) + b * (x - L(0.0003)); }; crv(h, f, BLUE, 2.4, '6 4'); var end = L(2100) + s.n * L(2); D.forEach(function (d, i) { var x = L(d[1]), y = L(d[2]); mark(h, x, y, AMBER, 5); if (i % 3 === 0 || i === 9) txt(h.svg, h.ax.X(x) + 8, h.ax.Y(y) - 8, d[0], { size: h.fs(10.5), fill: h.c.ink2, anchor: 'start' }); }); mark(h, end, Math.max(-2, f(end)), BLUE, 6); var er = Math.sqrt(sum(D.map(function (d) { return Math.pow(f(L(d[1])) - L(d[2]), 2); })) / D.length), p = Math.pow(10, f(end)); say(out, 'From 1976 to 2024 there were about <strong>23 doublings</strong>. ' + (er < 0.3 ? '<strong>Your line fits:</strong> about ' + s.r + '% per doubling.' : f(3.32) > -0.92 ? 'Your line is too flat.' : 'Your line is too steep.') + '<br>After ' + (s.n ? s.n + ' more doubling' + (s.n > 1 ? 's' : '') : 'no more') + ' a watt would cost ' + (p < 1 ? Math.max(0.1, Math.round(p * 1000) / 10) + ' cents' : Math.round(p) + ' dollars') + ' according to your line.', 'Dollars per watt, rounded values. Both axes logarithmic. Nobody guarantees that a learning curve will go on.');
    });
  }); };

  /* Figure: area */
  FIG['fig-en3-area'] = function (figEl) { mk(figEl, function (q) {
    var C = [['Whole world', 30000, 130e6, 2200], ['Germany', 500, 357000, 1100], ['India', 1900, 3.29e6, 1900], ['Japan', 950, 378000, 1350], ['Kenya', 13, 580000, 2100]];
    fig(q, 'en3-area', { k: 1, e: 22, x: 1 }, [['p', 'k', C.map(function (c) { return c[0]; })], ['s', 'e', 'Efficiency', 10, 40, 1, '%'], ['p', 'x', ['Electricity today', 'Everything electric']]], function (s, out) {
      var c = C[s.k], need = c[1] * (s.x ? [3, 2.2, 3, 2.1, 10][s.k] : 1), per = c[3] * s.e / 100 * 0.82 * 0.5, A = need * 1e9 / per / 1e6, side = Math.sqrt(A), sh = A / c[2], h = canvas(s, 270, 'Area needed compared with the land'), S = 230, x0 = h.W / 2 - S / 2, a = S * Math.sqrt(sh); box(h.svg, x0, 20, S, S, GREEN, 0.25, h.c.ink2); box(h.svg, x0 + S / 2 - a / 2, 20 + S / 2 - a / 2, a, a, BLUE, 0.95); txt(h.svg, x0 + 8, 38, 'all the land: ' + Math.round(Math.sqrt(c[2])).toLocaleString('en') + ' × ' + Math.round(Math.sqrt(c[2])).toLocaleString('en') + ' km', { size: h.fs(10.5), fill: h.c.ink2, anchor: 'start' }); txt(h.svg, h.W / 2, 20 + S / 2 + Math.max(a / 2, 8) + 18, Math.round(side) + ' × ' + Math.round(side) + ' km', { size: h.fs(13), fill: BLUE, weight: 700 }); say(out, 'Solar parks with <strong>' + whole(Number(A.toPrecision(2))) + ' km²</strong> would deliver ' + whole(need) + ' TWh a year: <strong>' + (100 * sh < 0.1 ? (100 * sh).toFixed(2) : (100 * sh).toFixed(1)) + '%</strong> of the land.<br>' + (s.k === 1 ? 'For comparison: on about 6% of Germany’s area maize and rape are grown for gas and fuel.' : s.k === 3 ? 'Mountains and towns leave little room, so roofs and lakes are used.' : s.k === 4 ? 'Hardly anything in the way of area. What is lacking is money and grids.' : 'The area is not the bottleneck.'), 'Distances between the rows are included (factor 2). Calculated over the year, without storage for night and winter.');
    });
  }); };

  FIG['fig-quiz-en3'] = function (figEl) { quiz(figEl, [
    ['What does a packet of light do in a solar cell?', 'It lifts an electron', 'It melts the silicon', 'It turns a wheel', 'It heats water', 'And leaves a hole.'],
    ['What separates electrons and holes?', 'An electric field at the border of two layers', 'A filter', 'Gravity', 'A fan', 'The p–n junction.'],
    ['What is the limit for a single cell?', 'About 33 per cent', '100 per cent', '5 per cent', '75 per cent', 'Shockley and Queisser, 1961.'],
    ['What happens to blue packets?', 'Their surplus energy becomes heat', 'They pass through', 'They lift three electrons', 'They are reflected into space', 'One packet, one electron.'],
    ['How does one get beyond the limit?', 'With two cells on top of each other', 'With more sun cream', 'With mirrors behind the sun', 'Not at all', 'Each takes a part of the colours.'],
    ['What do solar cells like?', 'Cold, clear days', 'Great heat', 'Darkness', 'Fog', 'Heat lowers the voltage.'],
    ['What does the learning curve say?', 'Each doubling makes modules about 20 to 25 per cent cheaper', 'Prices rise each year', 'Panels learn to think', 'It is only about schools', 'Over more than twenty doublings.'],
    ['Where were solar cells used first?', 'On satellites', 'On cars', 'On the roofs of schools', 'In submarines', 'There the price did not matter.'],
    ['After what time has a module recovered the energy for making it?', 'After about one year', 'Never', 'After 50 years', 'After a day', 'It lasts for thirty.'],
    ['What is the real difficulty with solar power?', 'Night and winter', 'Too little land', 'Too little sand', 'The colour', 'Storage and wind help.']
  ]); };
})();
