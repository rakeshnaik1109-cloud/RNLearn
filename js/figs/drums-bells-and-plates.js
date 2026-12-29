/* ==========================================================================
   RNLearn — Sound and Music: The Physics of What We Hear | Drums, Bells and Plates, Part 4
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

  /* Sound series helpers */
  function box(svg, x, y, w, h, col, op, st) { return el('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), fill: col, 'fill-opacity': op === undefined ? 1 : op, stroke: st || 'none' }, svg); }
  function line(svg, x1, y1, x2, y2, col, w, da) { return el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': w || 1.5, 'stroke-dasharray': da || 'none' }, svg); }
  function shape(svg, P, attrs) { var a = { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') }; for (var k in attrs) a[k] = attrs[k]; return el('polygon', a, svg); }
  function clipO(svg, o) { return clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); }
  function maxOf(a) { var m = -Infinity, i; for (i = 0; i < a.length; i++) if (a[i] > m) m = a[i]; return m; }
  function toggles(ctr, names, on, cb) { var row = div('', ctr); row.style.cssText = ROW_CSS; return names.map(function (n, i) { var b = btn(n, row); b.classList.toggle('active', !!on[i]); b.addEventListener('click', function () { on[i] = on[i] ? 0 : 1; b.classList.toggle('active', !!on[i]); cb(); }); return b; }); }
  function acts(ctr, names, cb) { var row = div('', ctr); row.style.cssText = ROW_CSS; return names.map(function (n, i) { var b = btn(n, row); b.addEventListener('click', function () { cb(i); }); return b; }); }
  // sounds: only ever started by a button. f(t) between −1 and 1; g(t) is the right channel, if there is one
  var AC = null, SRC = null;
  function hush() { if (SRC) { try { SRC.stop(); } catch (e) { /* already over */ } SRC = null; } }
  function play(f, sec, g) {
    var K = window.AudioContext || window.webkitAudioContext; if (!K) return; AC = AC || new K(); if (AC.resume) AC.resume(); hush();
    var sr = AC.sampleRate, n = Math.round(sr * sec), b = AC.createBuffer(g ? 2 : 1, n, sr); [f, g].forEach(function (h, c) { if (!h) return; var d = b.getChannelData(c), i; for (i = 0; i < n; i++) d[i] = 0.25 * Math.max(-1, Math.min(1, h(i / sr))) * Math.min(1, i / sr / 0.008) * Math.min(1, (n - i) / sr / 0.03); });
    SRC = AC.createBufferSource(); SRC.buffer = b; SRC.connect(AC.destination); SRC.start();
  }
  // a sum of partials [frequency, strength, decay time (0 = none), phase], never louder than 1
  function mix(P) { var s = 0; P = P.filter(function (p) { return p[0] < 18000 && p[1] > 1e-4; }); P.forEach(function (p) { s += Math.abs(p[1]); }); s = Math.max(s * 0.75, 1e-9); return function (t) { var y = 0, i, p; for (i = 0; i < P.length; i++) { p = P[i]; y += p[1] * Math.sin(2 * Math.PI * p[0] * t + (p[3] || 0)) * (p[2] ? Math.exp(-t / p[2]) : 1); } return y / s; }; }
  var NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  function cents(a, b) { return 1200 * Math.log(b / a) / Math.LN2; }
  // nearest note of the piano, with the difference in hundredths of a semitone
  function note(f) { var m = 69 + 12 * Math.log(f / 440) / Math.LN2, k = Math.round(m), d = Math.round(100 * (m - k)); return NAMES[((k % 12) + 12) % 12] + (Math.floor(k / 12) - 1) + (d ? (d > 0 ? ' +' : ' −') + Math.abs(d) : ''); }
  function hz(f) { return f >= 1000 ? p3(f / 1000) + ' kHz' : (f >= 100 ? Math.round(f) : p3(f)) + ' Hz'; }
  function metres(d) { return d >= 1000 ? p3(d / 1000) + ' km' : d >= 1 ? p2(d) + ' m' : d >= 0.01 ? p2(d * 100) + ' cm' : p2(d * 1000) + ' mm'; }
  // an animation that runs for a few seconds after a click; one at a time on each page
  var RAF = 0;
  function motion(sec, fn) { cancelAnimationFrame(RAF); var t0 = performance.now(); (function s() { var t = (performance.now() - t0) / 1000; fn(Math.min(t, sec)); if (t < sec) RAF = requestAnimationFrame(s); })(); }
  // strengths of harmonics as upright bars
  function harm(svg, o, A, fs, c, col, names) { var n = A.length, m = Math.max(1e-9, maxOf(A.map(Math.abs))), d = (o.R - o.L) / n; line(svg, o.L, o.B, o.R, o.B, c.muted, 1.2); A.forEach(function (a, i) { var h = (o.B - o.T) * Math.abs(a) / m; box(svg, o.L + d * (i + 0.18), o.B - h, d * 0.64, h, typeof col === 'function' ? col(i) : col, 0.85); if (!names || names[i]) txt(svg, o.L + d * (i + 0.5), o.B + 14, names ? names[i] : String(i + 1), { size: fs(9), fill: c.ink2 }); }); }
  // cells of a picture, set on whole pixels so that no seams show
  function tile(svg, x, y, w, h, col, op) { var a = Math.round(x), b = Math.round(y); return box(svg, a, b, Math.round(x + w) - a, Math.round(y + h) - b, col, op); }
  function whole(n) { return Math.round(n).toLocaleString('en-US'); }
  /* Series map */
  var SER_PART = 4;
  var SER_SLUGS = ['what-sound-is', 'the-plucked-string', 'flutes-organs-and-clarinets', 'drums-bells-and-plates', 'why-a-violin-is-not-a-trumpet', 'the-scale-that-does-not-close', 'the-ear', 'the-voice', 'rooms-and-echoes', 'fighting-sound-with-sound'];
  var SER_PARTS = [
    ['What Sound Is', 'Air that is squeezed and let go, how fast it travels, and what a decibel is.'],
    ['The Plucked String', 'Standing waves, overtones and why it matters where you pluck.'],
    ['Flutes, Organs and Clarinets', 'Air as the instrument: pipes, holes, bottles and reeds.'],
    ['Drums, Bells and Plates', 'Things that ring in two directions, and patterns in sand.'],
    ['Why a Violin Is Not a Trumpet', 'The colour of a sound, and what the first tenth of a second gives away.'],
    ['The Scale That Does Not Close', 'Why no piano can be perfectly in tune.'],
    ['The Ear', 'A travelling wave, tiny hairs and an amplifier in the head.'],
    ['The Voice', 'A buzz in the throat, shaped into words by a tube.'],
    ['Rooms and Echoes', 'Concert halls, bathrooms and whispering galleries.'],
    ['Fighting Sound with Sound', 'Noise cancelling, bats, sonar and pictures from echoes.']
  ];
  var SER_SHORT = ['Sound', 'Strings', 'Pipes', 'Drums', 'Colour', 'Scales', 'Ear', 'Voice', 'Rooms', 'Echoes'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: the wave (Part 1).'], [1, '#d97706', 'Amber: instruments (2–6).'], [6, '#b91c1c', 'Red: ear and voice (7–8).'], [8, '#0d9488', 'Teal: sound in space (9–10).']];
  FIG['fig-sm-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Craft', color: '#d97706' }, { name: 'Experiments', color: '#0d9488' }, { name: 'Mathematics', color: '#2563eb' }];
  var EVENTS = [
    { year: '1644', icon: '🔔', era: 0, sec: 6, title: 'Bells in tune', text: 'With the help of Jacob van Eyck, the Hemony brothers cast a set of well-tuned bells for Zutphen.' },
    { year: '1787', icon: '⏳', era: 1, sec: 1, title: 'Sand figures', text: 'Ernst Chladni publishes his discoveries on the theory of sound.' },
    { year: '1816', icon: '🏅', era: 2, sec: 1, title: 'Sophie Germain', text: 'The prize for a theory of vibrating plates goes to Sophie Germain.' },
    { year: '1862', icon: '🥁', era: 2, sec: 3, title: 'The round skin', text: 'Alfred Clebsch works out the round drum with Bessel functions.' },
    { year: '1920', icon: '🪘', era: 1, sec: 5, title: 'Raman’s drums', text: 'C. V. Raman shows that Indian drums have harmonic tones.' },
    { year: '1966', icon: '❓', era: 2, sec: 7, title: 'A question', text: 'Mark Kac: Can one hear the shape of a drum?' },
    { year: '1992', icon: '✂️', era: 2, sec: 7, title: 'The answer', text: 'No. Two different shapes have exactly the same tones.' }
  ];
  FIG['fig-sm4-timeline'] = function (figEl) {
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
  function bes(m, x) { var s = 0, N = 60, i; for (i = 0; i < N; i++) { var a = Math.PI * (i + 0.5) / N; s += Math.cos(m * a - x * Math.sin(a)); } return s / N; }
  var BZ = [[2.4048, 5.5201, 8.6537], [3.8317, 7.0156, 10.1735], [5.1356, 8.4172, 11.6198], [6.3802, 9.761, 13.0152], [7.5883, 11.0647, 14.3725]];

  /* Figure: drum */
  FIG['fig-sm4-drum'] = function (figEl) { mk(figEl, function (q) {
    var m = 1, n = 1, t = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm4-m', 'Lines across', 0, 4, 1, m, '', function (v) { m = v; pre(); draw(); }); sld(ctr, 'sm4-n', 'Circles', 1, 3, 1, n, '(with the rim)', function (v) { n = v; pre(); draw(); }); acts(ctr, ['Swing', '▶ Play', 'Stop'], function (i) { if (i === 0) motion(6, function (s) { t = s * 0.7; draw(); }); else if (i === 1) play(mix([[120 * BZ[m][n - 1] / 2.4048, 1, 0.5]]), 1.5); else hush(); }); var out = readout(q), V, G = 30;
    function pre() { V = []; var mx = 0, i, j, R = []; for (i = 0; i <= 60; i++) { R.push(bes(m, BZ[m][n - 1] * i / 60)); mx = Math.max(mx, Math.abs(R[i])); } for (i = 0; i < G; i++) for (j = 0; j < G; j++) { var x = (i + 0.5) / G * 2 - 1, y = (j + 0.5) / G * 2 - 1, r = Math.hypot(x, y); if (r < 1) { var z = r * 60, k = Math.floor(z), v = (R[k] + (z - k) * (R[Math.min(60, k + 1)] - R[k])) / mx; V.push([i, j, v * Math.cos(m * Math.atan2(y, x))]); } } }
    function draw() {
      var c = C(), S = newSVG(w, q, 260, 'A pattern of a drum skin and the list of tones'), svg = S.svg, fs = S.fs, st = S.W < 560, D = st ? 170 : 220, x0 = st ? 10 : S.W * 0.3 - D / 2, y0 = st ? 30 : 16, ph = Math.cos(2 * Math.PI * t), d = D / G; V.forEach(function (v) { cell(svg, x0 + v[0] * d, y0 + v[1] * d, d, d, redblue(v[2] * ph)); }); el('circle', { cx: x0 + D / 2, cy: y0 + D / 2, r: D / 2, fill: 'none', stroke: c.ink2, 'stroke-width': 3 }, svg);
      var L = []; BZ.forEach(function (z, a) { z.forEach(function (v, b) { L.push([v / 2.4048, a, b + 1]); }); }); L.sort(function (a, b) { return a[0] - b[0]; }); L = L.slice(0, 12); var bx = st ? S.W - 64 : S.W * 0.68, Y = function (v) { return 236 - (v - 1) * 58; }; txt(svg, bx + 5, 22, 'tones', { size: fs(10), fill: c.ink2 }); line(svg, bx, 30, bx, 240, c.border, 1); var last = 999; L.forEach(function (z) { var me = z[1] === m && z[2] === n; if (Y(z[0]) < 32) return; line(svg, bx - 22, Y(z[0]), bx + 22, Y(z[0]), me ? RED : c.muted, me ? 3.5 : 1.3); if (me || last - Y(z[0]) > 16) { txt(svg, bx + 28, Y(z[0]) + 4, z[0].toFixed(2), { size: fs(9.5), fill: me ? RED : c.muted, anchor: 'start', weight: me ? 700 : 400 }); last = Y(z[0]); } }); [1, 2, 3, 4].forEach(function (k) { txt(svg, bx - 38, Y(k) + 4, String(k), { size: fs(9.5), fill: AMBER, weight: 700 }); line(svg, bx - 30, Y(k), bx - 22, Y(k), AMBER, 2); });
      var r = BZ[m][n - 1] / 2.4048; out.innerHTML = 'This pattern has <strong>' + r.toFixed(2) + ' times</strong> the frequency of the lowest one.<br>' + (r === 1 ? 'The whole skin moves up and down together.' : Math.abs(r - Math.round(r)) < 0.03 ? 'By chance almost a whole number.' : 'Not a whole number. It does not blend with the lowest tone.') + NOTE + 'Blue goes up while red goes down. White lines stay at rest. Orange: where the harmonics of a string would be. An ideal skin without air.</span>';
    }
    pre(); live(draw);
  }); };

  /* Figure: sand */
  FIG['fig-sm4-sand'] = function (figEl) { mk(figEl, function (q) {
    var m = 3, n = 5, sg = 0, pr = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm4-a', 'First number', 1, 8, 1, m, '', function (v) { m = v; pre(); draw(); }); sld(ctr, 'sm4-b', 'Second number', 1, 8, 1, n, '', function (v) { n = v; pre(); draw(); }); var set = buttons(ctr, ['Difference', 'Sum'], function (i) { sg = i; set(i); pre(); draw(); }); set(0); acts(ctr, ['Sprinkle again'], function () { motion(3, function (t) { pr = Math.min(1, t / 2.6); draw(); }); }); var out = readout(q), r0 = warm(8), A = [], B, i; for (i = 0; i < 2200; i++) A.push([r0(), r0()]);
    function f(x, y) { var p = Math.PI, a = Math.cos(m * p * x) * Math.cos(n * p * y), b = Math.cos(n * p * x) * Math.cos(m * p * y); return sg ? a + b : a - b; }
    // each grain rolls downhill until it lies on a line at rest
    function pre() { var h = 1e-3, r = warm(4); B = A.map(function (p) { var x = p[0], y = p[1], k; for (k = 0; k < 14; k++) { var v = f(x, y); if (Math.abs(v) < 0.02) break; var gx = (f(x + h, y) - f(x - h, y)) / (2 * h), gy = (f(x, y + h) - f(x, y - h)) / (2 * h), g2 = gx * gx + gy * gy; if (g2 < 0.5) { x += 0.05 * (r() - 0.5); y += 0.05 * (r() - 0.5); } else { var s = v / g2, l = Math.sqrt(g2) * Math.abs(s); if (l > 0.06) s *= 0.06 / l; x -= s * gx; y -= s * gy; } x = Math.max(0.004, Math.min(0.996, x)); y = Math.max(0.004, Math.min(0.996, y)); } return [x + 0.006 * (r() - 0.5), y + 0.006 * (r() - 0.5), Math.abs(f(x, y)) < 0.15]; }); }
    function draw() {
      var c = C(), S = newSVG(w, q, 300, 'Sand on a plate'), svg = S.svg, D = 276, x0 = (S.W - D) / 2, y0 = 12, d = '', same = m === n && !sg; box(svg, x0, y0, D, D, '#3f3a34', 1, c.ink2); B.forEach(function (b, i) { var a = A[i], e = pr * pr * (3 - 2 * pr), x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e; if (!same && pr >= 1 && !b[2]) return; d += 'M' + (x0 + x * D).toFixed(1) + ' ' + (y0 + y * D).toFixed(1) + 'h1.6'; }); el('path', { d: d, stroke: '#f3dfb3', 'stroke-width': 1.6 }, svg);
      out.innerHTML = same ? 'With two equal numbers the difference is zero everywhere. <strong>Nothing swings</strong>, and the sand stays where it is.' : 'Pattern <strong>' + m + ' and ' + n + '</strong>. The sand lies where the plate is at rest.<br>With larger numbers the tone is higher and the lines lie closer together.' + (((m + n) % 2) ? ' One number is even and one odd: the picture loses part of its symmetry.' : ''); out.innerHTML += NOTE + 'A widely used approximation for a square plate with a free rim. The figures of a real plate differ a little.</span>';
    }
    pre(); live(draw);
  }); };

  /* Figure: strike */
  FIG['fig-sm4-strike'] = function (figEl) { mk(figEl, function (q) {
    var K = ['Plain drum', 'Kettledrum', 'Tabla'], k = 0, p = 30, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, K, function (i) { k = i; set(i); draw(); }); set(0); sld(ctr, 'sm4-p', 'Struck at', 0, 95, 5, p, '% outwards', function (v) { p = v; draw(); }); acts(ctr, ['▶ Strike', 'Stop'], function (i) { if (i) hush(); else { var L = Lq(), g = mix(L.map(function (z) { return [z[0], z[1], z[2]]; })), r = warm(2); play(function (t) { return g(t) + 0.35 * (2 * r() - 1) * Math.exp(-t / 0.012); }, 2.2); } }); var out = readout(q);
    var M = [[0, 0], [1, 0], [2, 0], [0, 1], [3, 0], [1, 1], [4, 0], [2, 1], [0, 2]];
    // [frequency, strength, decay]
    function Lq() { return M.map(function (a) { var z = BZ[a[0]][a[1]], A = Math.abs(bes(a[0], z * p / 100)) / (0.3 + 0.7 * z / 2.4), f, d; if (k === 0) { f = 110 * z / 2.4048; d = 0.28 * 2.4 / z; } else if (k === 1) { f = a[1] === 0 && a[0] > 0 ? 65 * (a[0] + 1) : 65 * (a[0] === 0 && !a[1] ? 1.7 : z / 3.83 * 2.15); d = a[1] === 0 && a[0] > 0 ? 1.1 : 0.09; } else { f = 294 * { '0,0': 1, '1,0': 2, '2,0': 3, '0,1': 3, '3,0': 4, '1,1': 4, '4,0': 5, '2,1': 5, '0,2': 5 }[a.join()]; d = 0.7 / (1 + 0.3 * f / 294); } return [f, A, d]; }); }
    function draw() {
      var c = C(), S = newSVG(w, q, 230, 'Tones of a drum'), svg = S.svg, fs = S.fs, st = S.W < 560, r = st ? 45 : 80, cx = st ? 54 : S.W * 0.2, cy = 104; el('circle', { cx: cx, cy: cy, r: r, fill: '#ead9b8', stroke: c.ink2, 'stroke-width': 3 }, svg); if (k === 2) el('circle', { cx: cx, cy: cy, r: r * 0.42, fill: '#2b2622' }, svg); dot(svg, cx + r * p / 100, cy, 7, RED, '#fff');
      var L = Lq(), f0 = [110, 65, 294][k], o = { L: st ? 122 : S.W * 0.4, R: S.W - 14, T: 20, B: 172, x0: 0, x1: k === 1 ? 6 : 5.5, y0: 0, y1: 1.08 }, mx = maxOf(L.map(function (z) { return z[1]; })), ax = axes(svg, c, fs, ext(o, { xt: [1, 2, 3, 4, 5].map(function (v) { return [v, String(v)]; }), xl: 'multiple of ' + f0 + ' Hz' })); [1, 2, 3, 4, 5].forEach(function (v) { line(svg, ax.X(v), o.T, ax.X(v), o.B, AMBER, 1, '3 4'); }); L.forEach(function (z) { var x = ax.X(z[0] / f0); if (x > o.R) return; line(svg, x, o.B, x, ax.Y(z[1] / mx), z[2] > 0.2 ? BLUE : c.muted, 4); });
      out.innerHTML = ['<strong>Plain drum:</strong> the tones miss the orange lines. You hear a thud without a clear note.', '<strong>Kettledrum:</strong> the lasting tones (blue) lie at 2, 3, 4 and 5. The ear hears a note.', '<strong>Tabla:</strong> the nine patterns gather on five lines, like the harmonics of a string.'][k] + '<br>' + (p < 10 ? 'Struck in the middle: all patterns with lines across are missing.' : p > 80 ? 'Near the rim the high patterns are strong.' : 'Move the place of the stroke and listen again.') + NOTE + 'Simplified: ideal frequencies, invented fading times. Grey tones die away quickly.</span>';
    }
    live(draw);
  }); };

  /* Figure: bell */
  FIG['fig-sm4-bell'] = function (figEl) { mk(figEl, function (q) {
    var B = [['hum', 1, 0.45, 9], ['prime', 2, 0.6, 4], ['tierce', 2.4, 0.8, 3], ['quint', 3, 0.35, 1.6], ['nominal', 4, 1, 1.1], ['12th', 6, 0.7, 0.5], ['double oct.', 8, 0.5, 0.3]], t = 0, f0 = 220, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm4-t', 'Seconds after the stroke', 0, 12, 0.1, t, 's', function (v) { t = v; draw(); }); acts(ctr, ['▶ Strike', '▶ Without the high tones', 'Stop'], function (i) { if (i === 2) { hush(); cancelAnimationFrame(RAF); return; } play(mix(B.filter(function (b, j) { return i === 0 || j < 3; }).map(function (b) { return [f0 * b[1], b[2], b[3]]; })), 8); motion(8, function (s) { t = s; setR(ctr, 'sm4-t', t); setVal(ctr, 'sm4-t', t.toFixed(1) + ' s'); draw(); }); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 230, 'Strength of the tones of a bell'), svg = S.svg, fs = S.fs, st = S.W < 560, W = Math.min(S.W, 800), x0 = (S.W - W) / 2; if (!st) { var bx = x0 + 100, P = [[-70, 190], [-60, 170], [-44, 130], [-38, 80], [-28, 56], [0, 48], [28, 56], [38, 80], [44, 130], [60, 170], [70, 190]].map(function (p) { return [bx + p[0], p[1] - 10]; }); shape(svg, P, { fill: '#b08d57', stroke: c.ink2, 'stroke-width': 2 }); dot(svg, bx, 188, 9, c.ink2); }
      var o = { L: st ? 14 : x0 + 220, R: x0 + W - 14, T: 20, B: 180 }, d = (o.R - o.L) / 7, best = 0, bv = 0; line(svg, o.L, o.B, o.R, o.B, c.muted); B.forEach(function (b, i) { var v = b[2] * Math.exp(-t / b[3]); if (v > bv) { bv = v; best = i; } }); B.forEach(function (b, i) { var v = b[2] * Math.exp(-t / b[3]), h = 150 * v; box(svg, o.L + d * (i + 0.2), o.B - 150 * b[2], d * 0.6, 150 * b[2], c.muted, 0.12); box(svg, o.L + d * (i + 0.2), o.B - h, d * 0.6, h, i === best ? RED : AMBER, 0.85); txt(svg, o.L + d * (i + 0.5), o.B + 14, st && i > 4 ? ['', ''][i - 5] : b[0], { size: fs(st ? 8 : 9.5), fill: c.ink2 }); txt(svg, o.L + d * (i + 0.5), o.B + 29, String(b[1]), { size: fs(9.5), fill: c.muted }); }); txt(svg, (o.L + o.R) / 2, o.B + 45, 'multiple of the hum (' + f0 + ' Hz)', { size: fs(9.5), fill: c.muted });
      out.innerHTML = 'After ' + t.toFixed(1) + ' s the strongest tone is the <strong>' + B[best][0] + '</strong>.<br>' + (t < 1 ? 'The tones 4, 6 and 8 have the ratio 2 : 3 : 4. The ear makes a strike note of ' + 2 * f0 + ' Hz out of them.' : t < 4 ? 'The minor third gives the bell its melancholy colour.' : 'Only the hum is left.') + NOTE + 'Ideal ratios, invented strengths and fading times. Grey: the strength at the stroke.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-sm4'] = function (figEl) { quiz(figEl, [
    ['Where does the sand on Chladni’s plate gather?', 'Where the plate is at rest', 'Where it swings most', 'Always in the middle', 'At the bow', 'The swinging places throw it away.'],
    ['Why does an ordinary drum have no clear note?', 'Its tones are not whole multiples of the lowest one', 'It is too loud', 'It has only one tone', 'It is round', 'They are 1, 1.59, 2.14, 2.30 and so on.'],
    ['How many numbers describe a pattern on a skin?', 'Two', 'One', 'Three', 'None', 'Lines across and circles.'],
    ['What makes the tabla sound like a string?', 'A heavy spot in the middle', 'A very tight skin', 'Water inside', 'Its small size', 'The paste brings nine patterns into five groups.'],
    ['Why is a kettledrum struck near the rim?', 'There the patterns that form the note are excited', 'The middle would tear', 'It is louder', 'By tradition only', 'In the middle all patterns with lines across are at rest.'],
    ['What happens to the tones if a drum is twice as wide?', 'They fall by an octave', 'They rise by an octave', 'They stay the same', 'They disappear', 'All wavelengths double.'],
    ['Which interval gives bells their sad tint?', 'A minor third', 'A fifth', 'An octave', 'A semitone', 'The tierce lies a minor third above the prime.'],
    ['Where does the strike note of a bell come from?', 'The ear makes it up out of higher tones', 'From the clapper', 'From the tower', 'From the rope', 'Often there is hardly anything at that frequency.'],
    ['Which tone of a bell lasts longest?', 'The hum', 'The nominal', 'The highest', 'All last equally long', 'High tones lose their energy faster.'],
    ['Can one hear the shape of a drum?', 'Not always', 'Yes, always', 'Only at night', 'Only for round ones', 'In 1992 two different shapes with equal tones were found.']
  ]); };
})();
