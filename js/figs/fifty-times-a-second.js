/* ==========================================================================
   RNLearn — Energy: How We Power the World | Fifty Times a Second, Part 7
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
  var SER_PART = 7;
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
  var ERAS = [{ name: 'The war of the currents', color: '#dc2626' }, { name: 'Growing together', color: '#2563eb' }, { name: 'New times', color: '#16a34a' }];
  var EVENTS = [
    { year: '1882', icon: '🏙️', era: 0, sec: 1, title: 'Pearl Street', text: 'Edison lights a part of Manhattan.' },
    { year: '1891', icon: '⛲', era: 0, sec: 4, title: '175 kilometres', text: 'Three-phase current from Lauffen drives a waterfall in Frankfurt.' },
    { year: '1896', icon: '🌊', era: 0, sec: 1, title: 'Niagara', text: 'Alternating current wins.' },
    { year: '1951', icon: '🤝', era: 1, sec: 1, title: 'Across borders', text: 'Countries of Western Europe join their grids, six years after the war.' },
    { year: '2003', icon: '🌳', era: 2, sec: 5, title: 'A tree in Ohio', text: '50 million people are without electricity.' },
    { year: '2017', icon: '🔋', era: 2, sec: 3, title: 'A giant battery', text: 'In South Australia a battery reacts to failures within a fraction of a second.' },
    { year: '2025', icon: '🌑', era: 2, sec: 5, title: 'Dark peninsula', text: 'Spain and Portugal have no electricity for hours.' }
  ];
  FIG['fig-en7-timeline'] = function (figEl) {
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
  /* Figure: balance */
  FIG['fig-en7-balance'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'en7-balance', { l: 3, H: 5, b: 0, r: 3 }, [['s', 'l', 'Power lost', 0, 15, 1, '%'], ['s', 'H', 'Turning mass', 1, 8, 0.5, 's'], ['s', 'r', 'Station reserve', 0, 10, 1, '%'], ['s', 'b', 'Batteries', 0, 10, 1, '%']], function (s, out) {
      var f = 50, dt = 0.02, P = [], g = 0, b = 0, mn = 50, sh = 0, t, dead = false, ga = 0; for (t = -5; t < 60; t += dt) { var los = t > 0 ? s.l / 100 : 0, d = 50 - f; b += (Math.min(s.b / 100, Math.max(0, d / 50 / 0.01 * 0.1)) - b) * dt / 0.25; ga += (Math.min(s.r / 100, Math.max(0, d / 50 / 0.05 * 1.0)) - ga) * dt / 6; if (t > 15) ga = Math.min(s.r / 100, ga + 0.0018 * dt * (d > 0.01 ? 1 : 0)); if (f < 49 && sh < 0.05) sh += 0.05 * dt / 0.3; if (f < 48.6 && sh < 0.2) sh += 0.1 * dt / 0.3; var im = b + ga + sh - los + 1.2 * d / 50; if (f < 47.5) dead = true; if (dead) im = -0.6; f += 50 * im / (2 * s.H) * dt; if (f > 50.4) f = 50.4; f = Math.max(46, f); mn = Math.min(mn, f); if (!dead || f > 46.01) P.push([t, f]); } var h = chart(s, 290, 'Frequency after a failure', { x0: -5, x1: 60, y0: 47, y1: 50.5, xt: [0, 15, 30, 45, 60].map(function (v) { return [v, v + ' s']; }), yt: [47, 48, 49, 50].map(function (v) { return [v, v + ' Hz']; }), xl: 'seconds after the failure' }); box(h.g, h.o.L, h.ax.Y(47.5), h.o.R - h.o.L, h.o.B - h.ax.Y(47.5), RED, 0.18); box(h.g, h.o.L, h.ax.Y(49), h.o.R - h.o.L, h.ax.Y(47.5) - h.ax.Y(49), AMBER, 0.12); txt(h.svg, h.o.R - 6, h.ax.Y(48.8), 'districts are cut off', { size: h.fs(10.5), fill: AMBER, anchor: 'end', weight: 600 }); txt(h.svg, h.o.R - 6, h.ax.Y(47.15), 'blackout', { size: h.fs(10.5), fill: RED, anchor: 'end', weight: 700 }); vline(h.svg, h.ax, h.o, 0, h.c.muted); pts(h, P.filter(function (p) { return p[1] >= 47; }), BLUE, 3.2); var E = P[P.length - 1][1]; say(out, dead ? '<strong>Blackout.</strong> Below 47.5 hertz the power stations leave the grid one after another.' : 'Lowest point: <strong>' + mn.toFixed(2) + ' Hz</strong>, ' + (sh > 0.005 ? 'and <strong>' + Math.round(100 * sh) + '% of customers were cut off</strong> to save the rest.' : 'nobody noticed anything.'), (s.H < 3 && !dead ? 'Little turning mass: the frequency falls quickly. ' : '') + (s.b >= 2 ? 'Batteries catch the fall within a fraction of a second.' : 'Power stations need some seconds to react. Until then only the turning mass helps.') + ' Simplified grid.');
    });
  }); };

  /* Figure: line */
  FIG['fig-en7-line'] = function (figEl) { mk(figEl, function (q) {
    var U = [0.23, 1, 10, 20, 110, 220, 380, 750, 1100];
    fig(q, 'en7-line', { u: 4, d: 150, p: 100 }, [['s', 'u', 'Voltage', 0, 8, 1, function (v) { return U[v] < 1 ? '230 V' : U[v].toLocaleString('en') + ' kV'; }], ['s', 'd', 'Distance', 5, 1000, 5, 'km'], ['s', 'p', 'Power sent', 5, 1000, 5, 'MW']], function (s, out) {
      var V = U[s.u], I = s.p / (Math.sqrt(3) * V) * 1000, R = 0.06 * s.d, ls = 3 * I * I * R / 1e6, fr = ls / s.p, ok = fr < 0.5, h = canvas(s, 260, 'Power line with losses'), x0 = 20, W = h.W - 40, n = 5; box(h.svg, x0, 90, 46, 50, h.c.ink2, 1); box(h.svg, x0 + 8, 66, 9, 24, h.c.ink2, 1); box(h.svg, x0 + 24, 66, 9, 24, h.c.ink2, 1); txt(h.svg, x0 + 23, 158, s.p + ' MW', { size: h.fs(12), fill: h.c.ink, weight: 700 }); var xe = x0 + W - 50; [0, 1, 2].forEach(function (i) { box(h.svg, xe + i * 17, 140 - [34, 52, 40][i], 15, [34, 52, 40][i], h.c.ink2, 1); if (fr < 0.9) box(h.svg, xe + 4 + i * 17, 146 - [34, 52, 40][i], 7, 7, '#fde047', Math.max(0.15, 1 - fr * 1.1)); }); txt(h.svg, xe + 20, 158, Math.round(s.p * Math.max(0, 1 - fr)) + ' MW', { size: h.fs(12), fill: fr > 0.5 ? RED : GREEN, weight: 700 }); var hot = Math.min(1, fr * 2.5), col = 'rgb(' + Math.round(90 + 150 * hot) + ',' + Math.round(100 - 50 * hot) + ',' + Math.round(120 - 80 * hot) + ')', hh = 20 + 46 * Math.min(1, s.u / 7), prev = [x0 + 46, 100]; for (var i = 0; i < n; i++) { var x = x0 + 46 + (i + 0.7) * (W - 96) / (n + 0.4); line(h.svg, x - 7, 140, x, 140 - hh, h.c.ink2, 1.6); line(h.svg, x + 7, 140, x, 140 - hh, h.c.ink2, 1.6); line(h.svg, x - 11, 140 - hh, x + 11, 140 - hh, h.c.ink2, 2); [prev, [x, 140 - hh]].reduce(function (a, b) { var P = []; for (var k = 0; k <= 14; k++) { var u = k / 14; P.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 4 * u * (1 - u) * (8 + 14 * hot)]); } polyline(h.svg, P, { stroke: col, 'stroke-width': 2 + 2 * hot, fill: 'none' }); return b; }); prev = [x, 140 - hh]; } line(h.svg, prev[0], prev[1], xe, 100, col, 2 + 2 * hot); line(h.svg, x0, 140, x0 + W, 140, h.c.muted, 1.2); var y = 186; box(h.svg, x0, y, W, 24, GREEN, 0.75); box(h.svg, x0 + W * Math.max(0, 1 - fr), y, W * Math.min(1, fr), 24, RED, 0.9); txt(h.svg, x0, y + 42, 'arrives', { size: h.fs(11), fill: GREEN, anchor: 'start', weight: 600 }); txt(h.svg, x0 + W, y + 42, 'heats the air', { size: h.fs(11), fill: RED, anchor: 'end', weight: 600 }); say(out, 'Current <strong>' + whole(Number(I.toPrecision(2))) + ' amperes</strong>, loss <strong>' + (fr > 1 ? 'more than everything' : (100 * fr < 1 ? (100 * fr).toFixed(1) : Math.round(100 * fr)) + '%') + '</strong>.<br>' + (fr > 1 ? '<strong>Impossible:</strong> the wire would use up more than is put in, and would melt.' : I > 1500 ? 'For one line that is too much current: it would sag and overheat.' : fr > 0.1 ? 'A lot is lost. One step higher in voltage helps more than anything else.' : 'A good choice. Even higher voltage would need larger pylons and would not be worth it' + (fr < 0.01 ? '.' : ' yet.')), 'One three-phase line with a typical aluminium cable (0.06 ohms per kilometre). Only heat losses.');
    });
  }); };

  /* Figure: cascade */
  FIG['fig-en7-cascade'] = function (figEl) { mk(figEl, function (q) {
    var N = [[0.08, 0.5], [0.3, 0.15], [0.3, 0.5], [0.3, 0.85], [0.56, 0.3], [0.56, 0.7], [0.78, 0.15], [0.78, 0.5], [0.78, 0.85], [0.96, 0.5]], E = [[0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [1, 4], [2, 4], [2, 5], [3, 5], [4, 5], [4, 6], [4, 7], [5, 7], [5, 8], [6, 7], [7, 8], [6, 9], [7, 9], [8, 9]], P0 = [6, 1.5, 0, 1.5, -1, -1, -1.5, -2, -1.5, -2];
    function flow(on, P) { var n = N.length, comp = [], i, k, F = E.map(function () { return 0; }); for (i = 0; i < n; i++) comp.push(-1); var c = 0; for (i = 0; i < n; i++) if (comp[i] < 0) { var st = [i]; comp[i] = c; while (st.length) { var u = st.pop(); E.forEach(function (e, j) { if (!on[j]) return; var v = e[0] === u ? e[1] : e[1] === u ? e[0] : -1; if (v >= 0 && comp[v] < 0) { comp[v] = c; st.push(v); } }); } c++; } var Q = P.slice(), serv = []; for (k = 0; k < c; k++) { var g = 0, l = 0; for (i = 0; i < n; i++) if (comp[i] === k) { if (P[i] > 0) g += P[i]; else l -= P[i]; } var m = Math.min(g, l); for (i = 0; i < n; i++) if (comp[i] === k) Q[i] = P[i] > 0 ? (g ? P[i] * m / g : 0) : (l ? P[i] * m / l : 0); } var th = Q.map(function () { return 0; }); for (var it = 0; it < 1500; it++) for (i = 0; i < n; i++) { var s1 = 0, d = 0; E.forEach(function (e, j) { if (!on[j]) return; if (e[0] === i) { s1 += th[e[1]]; d++; } else if (e[1] === i) { s1 += th[e[0]]; d++; } }); if (d) th[i] = (s1 + Q[i]) / d; } E.forEach(function (e, j) { if (on[j]) F[j] = th[e[0]] - th[e[1]]; }); var sv = 0; Q.forEach(function (x) { if (x < 0) sv -= x; }); return [F, sv, Q]; }
    var all = E.map(function () { return 1; });
    fig(q, 'en7-cascade', { a: 30, L: 100, k: -1, st: 0 }, [['s', 'a', 'Safety margin of lines', 5, 100, 5, '%'], ['s', 'L', 'Demand', 60, 130, 5, '%'], ['a', ['Next step', 'Repair everything'], function (s, i) { if (i) { s.k = -1; s.st = 0; } else if (s.k >= 0) s.st++; }]], function (s, out) {
      var base = flow(all, P0)[0], cap = base.map(function (f) { return Math.max(0.6, Math.abs(f)) * (1 + s.a / 100); }), P = P0.map(function (p) { return p * s.L / 100; }), on = all.slice(), R, n = 0, t, last = []; if (s.k >= 0) on[s.k] = 0; R = flow(on, P); for (t = 0; t < s.st; t++) { last = []; R[0].forEach(function (f, j) { if (on[j] && Math.abs(f) > cap[j] * 1.0001) last.push(j); }); if (!last.length) break; last.forEach(function (j) { on[j] = 0; }); R = flow(on, P); } var ov = R[0].filter(function (f, j) { return on[j] && Math.abs(f) > cap[j] * 1.0001; }).length, h = canvas(s, 300, 'Grid with lines under load'), X = function (v) { return 14 + v * (h.W - 28); }, Y = function (v) { return 10 + v * 270; }; E.forEach(function (e, j) { var a = N[e[0]], b = N[e[1]], u = Math.abs(R[0][j]) / cap[j], g = line(h.svg, X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), on[j] ? (u > 1.0001 ? RED : u > 0.8 ? AMBER : GREEN) : h.c.muted, on[j] ? 2 + 2.2 * Math.min(3, Math.abs(R[0][j])) : 1.5, on[j] ? null : '3 6'), z = el('line', { x1: X(a[0]), y1: Y(a[1]), x2: X(b[0]), y2: Y(b[1]), stroke: '#000', 'stroke-opacity': 0, 'stroke-width': 20, style: 'cursor:pointer', role: 'button', tabindex: '0', 'aria-label': 'Line ' + (j + 1) }, h.svg), f = function () { s.k = j; s.st = 0; s._run(); }; z.addEventListener('click', f); z.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } }); }); N.forEach(function (p, i) { var gen = P0[i] > 0, lit = P0[i] === 0 ? 1 : Math.abs(R[2][i] / P[i]); dot(h.svg, X(p[0]), Y(p[1]), 7 + 2 * Math.sqrt(Math.abs(P0[i])), gen ? '#57534e' : lit > 0.99 ? '#fde047' : lit > 0.01 ? '#a16207' : '#111827', h.c.ink2); }); var tot = -sum(P.map(function (p) { return Math.min(0, p); })), q1 = R[1] / tot; say(out, 'Supplied: <strong>' + Math.round(100 * q1) + '%</strong> of customers. Lines lost: ' + on.filter(function (x) { return !x; }).length + ' of ' + E.length + '.<br>' + (s.k < 0 ? (ov ? 'Even without a fault ' + ov + ' lines are overloaded.' : 'Tap any line to let a tree fall on it.') : ov ? '<strong>' + ov + (ov > 1 ? ' lines are' : ' line is') + ' overloaded</strong> and about to switch off. Press “Next step”.' : q1 > 0.99 ? '<strong>Withstood.</strong> The other lines had enough room.' : 'The chain has come to an end. Part of the country is dark.'), 'Grey: power stations, yellow: towns. Green, amber, red: load of the lines.');
    });
  }); };

  /* Figure: merit */
  FIG['fig-en7-merit'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'en7-merit', { w: 25, u: 20, g: 30, d: 65 }, [['a', ['Summer noon', 'Stormy night', 'Calm winter evening'], function (s, i) { s.w = [8, 55, 3][i]; s.u = [45, 0, 0][i]; s.d = [60, 48, 78][i]; ['w', 'u', 'd'].forEach(function (k) { var e = document.getElementById('en7-merit-' + k); if (e) e.value = s[k]; setVal(s._q, 'en7-merit-' + k, s[k] + ' GW'); }); }], ['s', 'w', 'Wind', 0, 65, 1, 'GW'], ['s', 'u', 'Sun', 0, 60, 1, 'GW'], ['s', 'd', 'Demand', 35, 85, 1, 'GW'], ['s', 'g', 'Gas price', 10, 200, 5, '€']], function (s, out) {
      var B = [['sun', s.u, 0, AMBER], ['wind', s.w, 1, BLUE], ['water', 5, 4, TEAL], ['biogas', 6, 30, GREEN], ['brown coal', 12, 75, '#78350f'], ['hard coal', 10, 95, '#44403c'], ['gas, good', 26, s.g / 0.58 + 26, RED], ['gas, old', 18, s.g / 0.37 + 40, '#f87171'], ['oil', 4, 260, '#111827']].sort(function (a, b) { return a[2] - b[2]; }), tot = 0, pr = null, last = '', co = 0; B.forEach(function (b) { if (pr === null && tot + b[1] >= s.d && b[1]) { pr = b[2]; last = b[0]; } var us = Math.max(0, Math.min(b[1], s.d - tot)); co += us * ({ 'brown coal': 1.1, 'hard coal': 0.9, 'gas, good': 0.36, 'gas, old': 0.55, oil: 0.7 }[b[0]] || 0); tot += b[1]; }); var free = s.u + s.w + 5 > s.d + 4; if (free) pr = -Math.min(60, (s.u + s.w + 5 - s.d) * 2); if (pr === null) { pr = 1000; last = 'nobody'; } var top = Math.max(280, s.g / 0.37 + 70), h = chart(s, 290, 'Power stations ordered by price', { x0: 0, x1: 130, y0: 0, y1: top, xt: [0, 40, 80, 120].map(function (v) { return [v, v + ' GW']; }), yt: [0, 100, 200, 400].filter(function (v) { return v < top; }).map(function (v) { return [v, v + ' €']; }), xl: 'power available' }), x = 0; B.forEach(function (b) { if (!b[1]) return; var y = h.ax.Y(Math.max(b[2], top * 0.025)), X = h.ax.X(x), w = h.ax.X(b[1]) - h.ax.X(0); box(h.svg, X, y, w - 1, h.o.B - y, b[3], x < s.d ? 0.85 : 0.25); if (w > 26) txt(h.svg, X + w / 2, y - 6, b[0], { size: h.fs(9.5), fill: h.c.ink2 }); x += b[1]; }); line(h.svg, h.ax.X(s.d), h.o.T, h.ax.X(s.d), h.o.B, h.c.ink, 2.5); txt(h.svg, h.ax.X(s.d) + 6, h.o.T + 12, 'demand', { size: h.fs(11), fill: h.c.ink, anchor: 'start', weight: 700 }); if (pr > 0 && pr < 900) line(h.svg, h.o.L, h.ax.Y(pr), h.ax.X(s.d), h.ax.Y(pr), RED, 2, '6 4'); say(out, last === 'nobody' ? '<strong>Not enough!</strong> Imports are needed, or industry has to switch off.' : 'Price for everybody: <strong>' + Math.round(pr) + ' euros</strong> per megawatt-hour, set by ' + (free ? 'surplus' : last) + '. CO₂: ' + Math.round(1000 * co / s.d) + ' g per kWh.<br>' + (free ? 'More sun and wind than needed: whoever uses electricity now gets money for it.' : pr < 10 ? 'Sun, wind and water are enough.' : /gas/.test(last) ? 'The gas power station sets the price for wind and sun too.' : /coal/.test(last) ? 'Coal sets the price for wind and sun too.' : 'A cheap hour.'), 'Invented country about the size of Germany. Gas price per megawatt-hour of heat.');
    });
  }); };

  FIG['fig-quiz-en7'] = function (figEl) { quiz(figEl, [
    ['Why did alternating current win?', 'Its voltage can be changed with transformers', 'It is greener', 'It is quieter', 'It was invented by Edison', 'High for the journey, low for the home.'],
    ['How fast do generators in Europe turn in step?', '50 times a second', '60 times a second', 'Once a second', '400 times a minute', 'In America it is 60.'],
    ['Where does the power come from in the first moment when a kettle is switched on?', 'From the momentum of the generators', 'From a large tank', 'From the cable', 'From the neighbour', 'They slow down a tiny bit.'],
    ['What does a falling frequency mean?', 'Too little is being generated', 'Too much is being generated', 'It is night', 'A power line is humming', 'Every power station can measure it.'],
    ['What does ten times the voltage do to losses?', 'Cuts them to a hundredth', 'Cuts them to a tenth', 'Doubles them', 'Nothing', 'They grow with the square of the current.'],
    ['What started the blackout of 2003?', 'A line touching a tree', 'A lightning strike on New York', 'A hacker', 'A squirrel in Canada', 'And an alarm that did not sound.'],
    ['What does the N − 1 rule demand?', 'The grid must survive the failure of any one part', 'One power station fewer', 'One lamp per room', 'N must be odd', 'Otherwise a chain of failures threatens.'],
    ['Who sets the price on the exchange?', 'The last power station needed', 'The cheapest one', 'The government', 'The oldest one', 'All get the same price.'],
    ['When can the price be negative?', 'When there is much more sun and wind than needed', 'Never', 'On a calm winter evening', 'When gas is dear', 'Then one is paid for using it.'],
    ['How much of the energy we use is electricity?', 'About a fifth', 'Everything', 'A hundredth', 'Nine tenths', 'Half is heat.']
  ]); };
})();
