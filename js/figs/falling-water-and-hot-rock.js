/* ==========================================================================
   RNLearn — Energy: How We Power the World | Falling Water and Hot Rock, Part 5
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
  var SER_PART = 5;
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
  var ERAS = [{ name: 'Wheels', color: '#d97706' }, { name: 'Dams', color: '#2563eb' }, { name: 'Tide and depth', color: '#dc2626' }];
  var EVENTS = [
    { year: '150', icon: '🏛️', era: 0, sec: 1, title: 'Sixteen wheels', text: 'In Barbegal the Romans grind flour for a whole town.' },
    { year: '1880', icon: '🐄', era: 0, sec: 3, title: 'Pelton’s cups', text: 'A split cup catches almost all the force of a jet.' },
    { year: '1882', icon: '💡', era: 1, sec: 1, title: 'Electricity from the river', text: 'The first hydroelectric power station runs in Appleton, Wisconsin.' },
    { year: '1904', icon: '♨️', era: 2, sec: 6, title: 'Five light bulbs', text: 'Steam from the ground in Larderello makes electricity.' },
    { year: '1966', icon: '🌙', era: 2, sec: 5, title: 'The Rance', text: 'The first large tidal power station starts up in Brittany.' },
    { year: '1975', icon: '⚠️', era: 1, sec: 4, title: 'Banqiao', text: 'A typhoon makes dams break in China. It is the deadliest accident in the history of electricity.' },
    { year: '2012', icon: '🏞️', era: 1, sec: 3, title: 'Three Gorges', text: 'The largest power station in the world is complete.' }
  ];
  FIG['fig-en5-timeline'] = function (figEl) {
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
  /* Figure: dam */
  FIG['fig-en5-dam'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'en5-dam', { H: 180, F: 230 }, [['a', ['Mountain lake', 'Village stream', 'Big river', 'Three Gorges'], function (s, i) { s.H = [300, 60, 110, 195][i]; s.F = [130, 0, 320, 445][i]; ['H', 'F'].forEach(function (k) { var e = document.getElementById('en5-dam-' + k); if (e) e.value = s[k]; setVal(s._q, 'en5-dam-' + k, whole(Math.round(Math.pow(10, s[k] / 100))) + (k === 'H' ? ' m' : ' m³')); }); }], ['s', 'H', 'Height', 20, 320, 5, function (v) { return whole(Math.round(Math.pow(10, v / 100))) + ' m'; }], ['s', 'F', 'Water per second', 0, 450, 5, function (v) { return whole(Math.round(Math.pow(10, v / 100))) + ' m³'; }]], function (s, out) {
      s.h = Math.round(Math.pow(10, s.H / 100)); s.f = Math.round(Math.pow(10, s.F / 100)); var P = 9.81 * 0.9 * s.h * s.f / 1000, h = two(s, 270, 'Fall of water and choice of turbine', null, { x0: 0, x1: 4.6, y0: 0.2, y1: 3.3, xt: [[0, '1'], [1, '10'], [2, '100'], [3, '1,000'], [4, '10⁴']], yt: [[1, '10 m'], [2, '100 m'], [3, '1 km']], xl: 'water, m³ per second' }), L = Math.log10, o = h.A.o, H = 30 + 56 * L(s.h), x0 = o.L + 10, yb = o.B - 14, w = Math.max(2, 3 + 3.6 * L(s.f + 1)), xr = o.R - 8; shape(h.svg, [[x0, yb - H], [x0 + 88, yb - H], [x0 + 104, yb - H - 10], [x0 + 118, yb - H - 10], [x0 + 150, yb], [xr, yb], [xr, o.B], [x0, o.B]], { fill: '#78716c', 'fill-opacity': 0.5 }); box(h.svg, x0, yb - H - 7, 102, 8, BLUE, 0.85); line(h.svg, x0 + 100, yb - H + 8, x0 + 150, yb - 6, BLUE, w); box(h.svg, x0 + 146, yb - 14, Math.max(20, xr - x0 - 146), 14, BLUE, 0.6); dot(h.svg, x0 + 156, yb - 12, 15, AMBER, h.c.ink2); txt(h.svg, x0 + 178, yb - 22, 'turbine', { size: h.fs(10.5), fill: h.c.ink2, anchor: 'start' }); var R = [['Pelton', 0, 1.9, 1.9, 3.25, RED], ['Francis', 0.4, 3, 1.3, 2.75, GREEN], ['Kaplan', 0.6, 3.6, 0.3, 1.6, PURPLE]]; R.forEach(function (r) { box(h.B.g, h.B.ax.X(r[1]), h.B.ax.Y(r[4]), h.B.ax.X(r[2]) - h.B.ax.X(r[1]), h.B.ax.Y(r[3]) - h.B.ax.Y(r[4]), r[5], 0.17, r[5]); txt(h.svg, h.B.ax.X(r[1]) + 6, h.B.ax.Y(r[4]) + 15, r[0], { size: h.fs(11), fill: r[5], weight: 700, anchor: 'start' }); }); mark(h.B, L(s.f), L(s.h), h.c.ink, 6); var ty = s.h > 400 ? 'Pelton wheel: a jet hits cups' : s.h > 30 ? 'Francis turbine: water flows in from the outside' : 'Kaplan turbine: a propeller in the river'; say(out, '<strong>' + whole(s.h) + ' metres</strong> high and ' + whole(s.f) + ' m³ per second: <strong>' + (P < 1 ? Math.round(P * 1000) + ' kilowatts' : whole(Number(P.toPrecision(2))) + ' megawatts') + '</strong>.<br>' + ty + '. That supplies about ' + whole(Number((P * 1000 * 0.45 / 0.37).toPrecision(2))) + ' households.', 'Efficiency 90%, running 45% of the time on average. Large stations contain many turbines.');
    });
  }); };

  /* Figure: lake */
  FIG['fig-en5-lake'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'en5-lake', { c: 60, p: 1, r: 50 }, [['s', 'c', 'Size of the lake', 5, 200, 5, 'GWh'], ['s', 'r', 'Sun and wind', 0, 100, 5, '%'], ['p', 'p', ['Only let water down', 'Pump back up too']]], function (s, out) {
      var r = warm(8), n = 168, dt = 1, D = [], G1 = [], w = 0.45, i, lv = s.c * 0.6, H = [], Lv = [], un = 0, sp = 0, inflow = 0.35; for (i = 0; i < n; i++) { var hr = i % 24, d = 3 + 0.7 * Math.sin((hr - 9) / 24 * 2 * Math.PI) + 0.5 * Math.exp(-Math.pow((hr - 19) / 2, 2)); w = Math.max(0, Math.min(1, w + 0.06 * gauss(r) + 0.02 * (0.42 - w) + (i > 90 && i < 125 ? -0.03 : 0))); var su = Math.max(0, Math.sin((hr - 6) / 12 * Math.PI)) * (hr > 6 && hr < 18 ? 1 : 0), g = s.r / 100 * (w * 4.2 + su * 4.6); D.push(d); G1.push(g); } var base = 3.1 * (1 - s.r / 100); for (i = 0; i < n; i++) { var gap = D[i] - G1[i] - base, x = 0; lv = Math.min(s.c, lv + inflow * 0.5); if (gap > 0) { x = Math.min(gap, lv, 3); lv -= x; if (gap - x > 0.01) un += gap - x; } else if (s.p) { x = -Math.min(-gap, (s.c - lv) / 0.8, 2.5); lv -= x * 0.8; sp += -gap + x; } else sp += -gap; H.push(x); Lv.push(lv); } var h = two(s, 290, 'Demand and supply, and level of the lake', { x0: 0, x1: 7, y0: 0, y1: 7.5, xt: [0, 2, 4, 6].map(function (v) { return [v, 'day ' + (v + 1)]; }), yt: [0, 3, 6].map(function (v) { return [v, v + ' GW']; }), xl: '' }, { x0: 0, x1: 7, y0: 0, y1: 1, xt: [0, 2, 4, 6].map(function (v) { return [v, 'day ' + (v + 1)]; }), yt: [0, 0.5, 1].map(function (v) { return [v, v * 100 + '%']; }), xl: 'level of the lake' }), X = h.A.ax.X, Y = h.A.ax.Y, wd = X(1 / 24) - X(0) + 0.5; for (i = 0; i < n; i++) { var t = i / 24, y1 = base, y2 = base + G1[i], y3 = y2 + Math.max(0, H[i]); box(h.A.g, X(t), Y(y1), wd, Y(0) - Y(y1), '#78716c', 0.75); box(h.A.g, X(t), Y(y2), wd, Y(y1) - Y(y2), AMBER, 0.7); if (y3 > y2) box(h.A.g, X(t), Y(y3), wd, Y(y2) - Y(y3), BLUE, 0.85); } pts(h.A, D.map(function (v, i) { return [(i + 0.5) / 24, v]; }), h.c.ink, 2); key(h.A, [[h.c.ink, 'demand'], [AMBER, 'sun and wind'], [BLUE, 'lake'], ['#78716c', 'constant']], 6, 0); pts(h.B, Lv.map(function (v, i) { return [(i + 0.5) / 24, v / s.c]; }), BLUE, 3); say(out, un < 0.5 ? '<strong>The lights stay on</strong> all week.' : 'Missing: <strong>' + Math.round(un) + ' GWh</strong>, ' + (100 * un / sum(D)).toFixed(1) + '% of demand.', (sp > 5 ? 'Surplus that nobody can use: ' + Math.round(sp) + ' GWh. ' + (s.p ? 'The lake is full or the pumps are too small.' : 'Pumps could save some of it. ') : '') + 'Invented small country, lake with 3 GW of turbines.');
    });
  }); };

  /* Figure: tide */
  FIG['fig-en5-tide'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'en5-tide', { r: 8, w: 3, m: 0 }, [['s', 'r', 'Tidal range', 1, 16, 1, 'm'], ['s', 'w', 'Wait after high tide', 0, 6, 0.5, 'h'], ['p', 'm', ['Only on the way out', 'In both directions']]], function (s, out) {
      var T = 12.42, n = 600, tm = 2 * T, dt = tm * 3 / (n * 3), sea = function (t) { return s.r / 2 * Math.cos(2 * Math.PI * t / T); }, b = s.r / 2, B = [], P = [], E = 0, N = 1800, i, A = 20e6, run = 0; for (i = 0; i < N; i++) { var t = i * dt, ph1 = t % T, z = sea(t), d = b - z, p = 0, qf = 0, hmin = 0.12 * s.r + 0.4; if (d > 0 && ph1 > s.w && ph1 < T * 0.85) { if (d > hmin) { qf = A * s.r * 0.95 / (5.2 * 3600) * Math.sqrt(d / s.r) * 1.25; p = 9810 * qf * d * 0.85; } } else if (d < 0) { if (s.m && -d > hmin && ph1 > T / 2 + Math.min(3, s.w * 0.7)) { qf = -A * s.r * 0.95 / (4.2 * 3600) * Math.sqrt(-d / s.r); p = 9810 * -qf * -d * 0.75; } else if (!s.m || ph1 > T * 0.9) qf = -A * 0.0012 * Math.sqrt(-d); } b -= qf * dt * 3600 / A; if (i >= N - n) { B.push([i - N + n, b]); P.push(p / 1e6); E += p * dt / 1e9; if (p > 0) run++; } } var t0 = (N - n) * dt, y = Math.max(3, s.r / 2 * 1.15), h = two(s, 290, 'Water levels and power over a day', { x0: 0, x1: 24.84, y0: -y, y1: y * 1.45, xt: [0, 6, 12, 18, 24].map(function (v) { return [v, v + ' h']; }), yt: [[-Math.round(s.r / 2), '−' + Math.round(s.r / 2) + ' m'], [0, '0'], [Math.round(s.r / 2), '+' + Math.round(s.r / 2) + ' m']], xl: 'water level' }, { x0: 0, x1: 24.84, y0: 0, y1: Math.max(1, maxOf(P) * 1.2), xt: [0, 6, 12, 18, 24].map(function (v) { return [v, v + ' h']; }), yt: [0, 0.5, 1].map(function (k) { var m = Math.max(1, maxOf(P)); return k * Number(m.toPrecision(1)); }).map(function (v) { return [v, whole(v)]; }), xl: 'power, megawatts' }); crv(h.A, function (t) { return sea(t + t0); }, TEAL, 2.4); pts(h.A, B.map(function (p) { return [p[0] * dt, p[1]]; }), BLUE, 3); key(h.A, [[TEAL, 'sea'], [BLUE, 'behind the dam']], 8, 0); var Q1 = [[h.B.ax.X(0), h.B.o.B]]; P.forEach(function (p, i) { Q1.push([h.B.ax.X(i * dt), h.B.ax.Y(p)]); }); Q1.push([h.B.ax.X(24.84), h.B.o.B]); shape(h.svg, Q1, { fill: AMBER, 'fill-opacity': 0.6, stroke: AMBER }); say(out, 'Yield per day: <strong>' + (E < 10 ? E.toFixed(1) : whole(E)) + ' million kWh</strong>'.replace(' million kWh', ' GWh') + ', enough for ' + whole(Number((E * 1e6 / 9).toPrecision(2))) + ' households. Turbines run ' + Math.round(24 * run / n) + ' hours a day.<br>' + (s.r < 5 ? 'With so small a tide it is not worthwhile: half the range means a quarter of the energy.' : s.w < 1.5 ? 'Opened too early: the water outside has hardly fallen.' : s.w > 4.5 ? 'Waited too long: soon the tide comes back.' : '<strong>A good moment:</strong> outside it is low, and inside still full.'), 'Invented bay with 20 km². Power comes in portions, but one knows when, for a hundred years ahead.');
    });
  }); };

  /* Figure: bore */
  FIG['fig-en5-bore'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'en5-bore', { k: 1, d: 30 }, [['p', 'k', ['Iceland', 'Ordinary ground', 'Old, cold rock']], ['s', 'd', 'Depth', 1, 100, 1, function (v) { return (v / 10).toFixed(1) + ' km'; }]], function (s, out) {
      var gr = [110, 30, 17][s.k], t0 = [5, 10, 12][s.k], z = s.d / 10, TT = function (z) { return t0 + gr * z * (1 - 0.018 * z * (s.k ? 1 : 2)); }, T = TT(z), cost = 2.2 * Math.pow(z, 1.5) + 0.3, h = two(s, 300, 'Borehole and temperature', null, { x0: 0, x1: 450, y0: -10.2, y1: 0, xt: [0, 100, 200, 300, 400].map(function (v) { return [v, v]; }), yt: [0, 2, 4, 6, 8, 10].map(function (v) { return [-v, v + ' km']; }), xl: 'temperature, °C' }), o = h.A.o, n = 40, H = o.B - o.T - 20, y0 = o.T + 20; for (var i = 0; i < n; i++) { var zz = (i + 0.5) / n * 10.2, t = Math.min(1, TT(zz) / 420); cell(h.svg, o.L, y0 + i * H / n, o.R - o.L, H / n + 0.6, 'rgb(' + Math.round(110 + 140 * t) + ',' + Math.round(95 + 30 * t - 60 * t * t) + ',' + Math.round(80 - 50 * t) + ')'); } var cx = (o.L + o.R) / 2, yb = y0 + z / 10.2 * H; line(h.svg, cx - 24, y0, cx - 24, yb, '#1d4ed8', 4); line(h.svg, cx + 24, y0, cx + 24, yb, '#ef4444', 4); if (yb > y0 + 4) line(h.svg, cx - 24, yb, cx + 24, yb, '#fde68a', 3, '4 3'); box(h.svg, cx - 40, y0 - 18, 80, 18, h.c.ink2, 1); txt(h.svg, cx, y0 - 5, T > 110 ? 'power station' : 'heating', { size: 10.5, fill: h.c.surface, weight: 700 }); txt(h.svg, cx + 34, Math.min(o.B - 6, yb + 4), Math.round(T) + ' °C', { size: 13, fill: '#fff', weight: 700, anchor: 'start' }); box(h.B.g, h.B.ax.X(0), h.B.o.T, h.B.ax.X(50) - h.B.ax.X(0), h.B.o.B - h.B.o.T, BLUE, 0.07); box(h.B.g, h.B.ax.X(110), h.B.o.T, h.B.ax.X(450) - h.B.ax.X(110), h.B.o.B - h.B.o.T, RED, 0.08); [[110, BLUE], [30, GREEN], [17, '#78716c']].forEach(function (g, i) { var tt = [5, 10, 12][i]; pts(h.B, Array.apply(null, Array(41)).map(function (_, k) { var z = k / 4; return [tt + g[0] * z * (1 - 0.018 * z * (i ? 1 : 2)), -z]; }).filter(function (p) { return p[0] <= 450; }), g[1], s.k === i ? 3.4 : 1.6); }); mark(h.B, Math.min(450, T), -z, RED); txt(h.svg, h.B.ax.X(445), h.B.ax.Y(-9.7), 'electricity', { size: h.fs(10.5), fill: RED, anchor: 'end', weight: 600 }); var ef = T > 110 ? Math.min(23, 0.09 * (T - 20) + 1) : 0; say(out, 'At a depth of ' + z.toFixed(1) + ' km it is <strong>' + Math.round(T) + ' °C</strong>. Two boreholes cost about ' + (cost < 3 ? cost.toFixed(1) : Math.round(cost)) + ' million dollars.<br>' + (T < 30 ? 'Lukewarm: enough together with a heat pump.' : T < 110 ? 'Enough to <strong>heat</strong> a district, but not for electricity.' : 'Hot enough for <strong>electricity</strong>, with about ' + Math.round(ef) + '% efficiency. The rest can heat houses.'), 'Mean values. Cost is a rough rule of thumb and grows faster than depth.');
    });
  }); };

  FIG['fig-quiz-en5'] = function (figEl) { quiz(figEl, [
    ['On what does the power of falling water depend?', 'On height and flow', 'On the colour', 'On the temperature alone', 'On the salt', 'Height times flow times ten.'],
    ['What efficiency do water turbines reach?', 'Over 90 per cent', '40 per cent', '10 per cent', '59 per cent', 'No heat is involved.'],
    ['What is the great advantage of a reservoir?', 'It can wait until power is needed', 'It is always warm', 'It costs nothing', 'It needs no rain', 'One opens the valve.'],
    ['How much electricity comes back from pumped storage?', 'About 80 per cent', '10 per cent', '150 per cent', 'Nothing', 'Eight out of ten kilowatt-hours.'],
    ['What was the deadliest accident in the electricity industry?', 'The bursting of the Banqiao Dam', 'A solar roof', 'A wind turbine', 'A light bulb', 'China, 1975.'],
    ['Where does the energy of the tides come from?', 'From the rotation of the Earth', 'From the wind', 'From fish', 'From volcanoes', 'The days get longer because of it.'],
    ['What happens if the tidal range doubles?', 'Four times the energy', 'Twice the energy', 'The same', 'Half', 'More water and more height.'],
    ['How much warmer does it get per kilometre of depth?', 'About 30 degrees', '1 degree', '300 degrees', 'Not at all', 'In Iceland much more.'],
    ['Where does the heat in the Earth come from?', 'From its birth and from radioactive decay', 'From the Sun', 'From coal fires', 'From friction of the wind', 'About half each.'],
    ['Where was the first electricity made from the Earth’s heat?', 'In Tuscany', 'In Iceland', 'In Japan', 'In Chile', 'Larderello, 1904.']
  ]); };
})();
