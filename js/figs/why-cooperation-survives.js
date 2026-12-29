/* ==========================================================================
   RNLearn — Games and Strategy: The Mathematics of Dealing with Others | Why Cooperation Survives, Part 5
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
  var SER_PART = 5;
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
  var ERAS = [{ name: 'In the field', color: '#2563eb' }, { name: 'In the computer', color: '#d97706' }, { name: 'In evolution', color: '#16a34a' }];
  var EVENTS = [
    { year: '1915', icon: '🪖', era: 0, sec: 1, title: 'Live and let live', text: 'In quiet sections of the front, enemies spare one another.' },
    { year: '1980', icon: '🏆', era: 1, sec: 4, title: 'The first tournament', text: 'Fourteen programs compete. Tit for tat wins.' },
    { year: '1980', icon: '🥇', era: 1, sec: 4, title: 'And once more', text: 'Sixty-two entries, and tit for tat wins again.' },
    { year: '1981', icon: '🐟', era: 2, sec: 7, title: 'With a biologist', text: 'Axelrod and Hamilton publish The Evolution of Cooperation.' },
    { year: '1993', icon: '🔁', era: 2, sec: 6, title: 'Win-stay, lose-shift', text: 'Nowak and Sigmund find a rule that copes well with mistakes.' },
    { year: '2012', icon: '🧮', era: 1, sec: 4, title: 'A surprise', text: 'Press and Dyson discover strategies that can force the other’s hand.' }
  ];
  FIG['fig-gs5-timeline'] = function (figEl) {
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
  // strategies: (my moves, the other’s moves, random) → 1 cooperate, 0 defect
  var ST = [
    ['Tit for tat', function (m, o) { return o.length ? o[o.length - 1] : 1; }],
    ['Always defects', function () { return 0; }],
    ['Always cooperates', function () { return 1; }],
    ['Grudger', function (m, o) { return o.indexOf(0) < 0 ? 1 : 0; }],
    ['Win-stay, lose-shift', function (m, o) { var n = m.length; return !n ? 1 : o[n - 1] ? m[n - 1] : 1 - m[n - 1]; }],
    ['Generous', function (m, o, r) { var n = o.length; return !n || o[n - 1] ? 1 : r() < 1 / 3 ? 1 : 0; }],
    ['Two for one', function (m, o) { var n = o.length; return n > 1 && !o[n - 1] && !o[n - 2] ? 0 : 1; }],
    ['Tester', function (m, o) { var n = m.length; if (n < 3) return [0, 1, 1][n]; return o[1] === 0 ? o[n - 1] : n % 2; }],
    ['Coin', function (m, o, r) { return r() < 0.5 ? 1 : 0; }]
  ];
  function duel(a, b, n, e, r) { var A = [], B = [], x = 0, y = 0, i; for (i = 0; i < n; i++) { var u = a(A, B, r), v = b(B, A, r); if (r() < e) u = 1 - u; if (r() < e) v = 1 - v; A.push(u); B.push(v); x += u ? v ? 3 : 0 : v ? 5 : 1; y += v ? u ? 3 : 0 : u ? 5 : 1; } return [x, y, A, B]; }

  /* Figure: match */
  FIG['fig-gs5-match'] = function (figEl) { mk(figEl, function (q) {
    var a = 0, b = 0, e = 3, sd = 1, w = div('', q), ctr = div('fig-controls', q), N = ST.map(function (s) { return s[0]; }); sld(ctr, 'gs5-a', 'Blue', 0, 8, 1, a, '', function (v) { a = v; draw(); }); sld(ctr, 'gs5-b', 'Red', 0, 8, 1, b, '', function (v) { b = v; draw(); }); sld(ctr, 'gs5-e', 'Misunderstandings', 0, 20, 1, e, '%', function (v) { e = v; draw(); }); acts(ctr, ['Play again'], function () { sd++; draw(); }); var out = readout(q);
    function draw() {
      setVal(ctr, 'gs5-a', N[a]); setVal(ctr, 'gs5-b', N[b]); var c = C(), S = newSVG(w, q, 230, 'Moves of two strategies'), svg = S.svg, fs = S.fs, R = duel(ST[a][1], ST[b][1], 50, e / 100, warm(sd * 100 + a * 9 + b)), d = Math.min(16, (S.W - 24) / 50), x0 = (S.W - 50 * d) / 2, i, x = 0, y = 0, P = [[0, 0]], Q = [[0, 0]]; [[R[2], BLUE, 24], [R[3], RED, 46]].forEach(function (z) { z[0].forEach(function (v, i) { box(svg, x0 + d * i + 0.5, z[2], d - 1, 18, v ? z[1] : c.surface, v ? 0.75 : 1, z[1]); }); }); txt(svg, x0, 16, 'filled: cooperates, empty: defects', { size: fs(10), fill: c.muted, anchor: 'start' }); for (i = 0; i < 50; i++) { var u = R[2][i], v = R[3][i]; x += u ? v ? 3 : 0 : v ? 5 : 1; y += v ? u ? 3 : 0 : u ? 5 : 1; P.push([i + 1, x]); Q.push([i + 1, y]); } var o = { L: x0 + 34, R: x0 + 50 * d, T: 82, B: 190, x0: 0, x1: 50, y0: 0, y1: Math.max(160, x, y) * 1.05, xl: 'round', yl: 'points' }, ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 50, 5), yt: niceTicks(0, Math.max(160, x, y), 3) })); line(svg, ax.X(0), ax.Y(0), ax.X(50), ax.Y(150), GREEN, 1.4, '4 3'); poly(svg, P, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.6 }); poly(svg, Q, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.6 });
      var t = x + y; out.innerHTML = '<strong>' + N[a] + ' ' + x + ', ' + N[b].toLowerCase() + ' ' + y + '</strong> points. Together ' + t + ' of 300.<br>' + (t > 285 ? 'Both cooperate almost always.' : t < 130 ? 'Both are stuck in mutual punishment.' : Math.abs(x - y) > 40 ? 'One lives at the expense of the other.' : 'A mixture of trust and revenge.') + (e && a === 0 && b === 0 ? ' One mistake is enough for a long feud.' : '') + NOTE + 'Fifty rounds. Points: 3 each for cooperation, 1 each for defecting, 5 and 0 if only one defects. Green: what lasting cooperation would bring.</span>';
    }
    live(draw);
  }); };

  /* Figure: tour */
  FIG['fig-gs5-tour'] = function (figEl) { mk(figEl, function (q) {
    var on = [1, 1, 0, 1, 0], e = 2, sd = 1, w = div('', q), ctr = div('fig-controls', q), lab = div('', ctr); lab.style.cssText = 'font-size:0.9rem;font-weight:600;'; lab.textContent = 'You cooperate (dark):'; toggles(ctr, ['in the first round', 'after both cooperated', 'after being cheated', 'after cheating', 'after both cheated'], on, function () { draw(); }); sld(ctr, 'gs5-te', 'Misunderstandings', 0, 20, 1, e, '%', function (v) { e = v; draw(); }); acts(ctr, ['Play again'], function () { sd++; draw(); }); var out = readout(q);
    function me(m, o) { var n = m.length; return !n ? on[0] : m[n - 1] ? o[n - 1] ? on[1] : on[2] : o[n - 1] ? on[3] : on[4]; }
    function draw() {
      var E = ST.map(function (s) { return [s[0], s[1], 0]; }).concat([['You', me, 0]]), n = E.length, r = warm(sd), i, j, k; for (i = 0; i < n; i++) for (j = i; j < n; j++) for (k = 0; k < 3; k++) { var D = duel(E[i][1], E[j][1], 200, e / 100, r); if (i === j) E[i][2] += (D[0] + D[1]) / 2; else { E[i][2] += D[0]; E[j][2] += D[1]; } } E.forEach(function (z) { z[2] /= 3 * n * 200; }); E.sort(function (a, b) { return b[2] - a[2]; }); var c = C(), S = newSVG(w, q, 30 + 24 * n, 'Results of the tournament'), svg = S.svg, fs = S.fs, W0 = Math.min(S.W - 16, 700), x0 = (S.W - W0) / 2 + 142, sc = (W0 - 150) / 3.1; E.forEach(function (z, i) { var y = 8 + 24 * i, u = z[0] === 'You'; txt(svg, x0 - 8, y + 15, z[0], { size: fs(11), fill: u ? RED : c.ink, weight: u ? 700 : 400, anchor: 'end' }); box(svg, x0, y + 3, sc * z[2], 17, u ? RED : BLUE, u ? 0.85 : 0.5); txt(svg, x0 + sc * z[2] - 5, y + 16, z[2].toFixed(2), { size: fs(10.5), fill: u ? '#fff' : c.ink, anchor: 'end' }); });
      line(svg, x0 + sc * 3, 6, x0 + sc * 3, 8 + 24 * n, GREEN, 1.4, '4 3'); var p = E.findIndex(function (z) { return z[0] === 'You'; }) + 1, key = on.join(''), nm = key === '11010' ? 'You are playing tit for tat.' : key.slice(1) === '1111' ? 'You always cooperate. The cheats like you.' : key.slice(1) === '0000' ? 'You always defect after the first round.' : key.slice(1) === '1001' ? 'You are playing win-stay, lose-shift.' : key.slice(1) === '1000' ? 'You are a grudger.' : on[0] && on[1] ? 'You are nice: never the first to cheat.' : 'You are not nice: sometimes you cheat first.'; out.innerHTML = 'You come <strong>' + p + (p === 1 ? 'st' : p === 2 ? 'nd' : p === 3 ? 'rd' : 'th') + '</strong> of ' + n + '. ' + nm + '<br>First is ' + (E[0][0] === 'You' ? '<strong>you</strong>. Congratulations!' : '“' + E[0][0].toLowerCase() + '” with ' + E[0][2].toFixed(2) + ' points per round.') + NOTE + 'Everyone against everyone, also against themselves, three times 200 rounds. Dashed: 3 points for lasting cooperation. The tester cheats once to see who puts up with it, and in this small field it finds victims. Another field would give a different ranking.</span>';
    }
    live(draw);
  }); };

  /* Figure: shadow */
  FIG['fig-gs5-shadow'] = function (figEl) { mk(figEl, function (q) {
    var p = 80, T = 50, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs5-w', 'Chance of another round', 0, 99, 1, p, '%', function (v) { p = v; draw(); }); sld(ctr, 'gs5-T', 'Temptation', 31, 59, 1, T, '', function (v) { T = v; draw(); }); var out = readout(q);
    // average points per round against tit for tat, each round weighted by the chance that it takes place
    function V(w) { var t = T / 10; return [3, t * (1 - w) + w, t / (1 + w)]; }
    function draw() {
      var t = T / 10, bo = Math.max((t - 3) / (t - 1), (t - 3) / 3), u = p / 100, c = C(), S = newSVG(w, q, 260, 'Points per round against tit for tat'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 210, x0: 0, x1: 1, y0: 0, y1: 6.2, xl: 'chance of another round', yl: 'points per round' }, S.W, 700, 50), ax = axes(svg, c, fs, ext(o, { xt: [0, 0.25, 0.5, 0.75, 1].map(function (v) { return [v, 100 * v + '%']; }), yt: niceTicks(0, 6, 3) })); setVal(ctr, 'gs5-T', t.toFixed(1)); if (bo < 1) box(svg, ax.X(bo), o.T, o.R - ax.X(bo), o.B - o.T, GREEN, 0.12); [GREEN, RED, AMBER].forEach(function (col, i) { fplot(svg, ax, o, function (x) { return V(x)[i]; }, { stroke: col, 'stroke-width': 2.4 }); dot(svg, ax.X(u), ax.Y(V(u)[i]), 5, col, c.surface); }); vline(svg, ax, o, u, c.muted); vleg(svg, [[GREEN, 'be faithful'], [RED, 'always defect'], [AMBER, 'take turns cheating']], o.R - 142, o.T + 8, fs, c.ink2);
      var v = V(u), b = v.indexOf(maxOf(v)); out.innerHTML = (u >= bo - 1e-9 ? '<strong>Being faithful pays.</strong>' : '<strong>Cheating pays:</strong> best is to ' + (b === 1 ? 'defect always.' : 'cheat every other round.')) + ' A game lasts ' + (1 / (1 - u)).toFixed(1) + ' rounds on average.<br>' + (bo < 1 ? 'Against tit for tat faithfulness pays from <strong>' + Math.round(100 * bo) + '%</strong> on.' : 'With this temptation it never pays.') + NOTE + 'The other plays tit for tat. Reward 3, punishment 1, sucker 0. Green area: here cooperation can last.</span>';
    }
    live(draw);
  }); };

  /* Figure: evolve */
  FIG['fig-gs5-evolve'] = function (figEl) { mk(figEl, function (q) {
    var e = 3, k = 1, w = div('', q), ctr = div('fig-controls', q), M = [['always cooperates', [1, 1, 1, 1], GREEN], ['always defects', [0, 0, 0, 0], RED], ['tit for tat', [1, 0, 1, 0], BLUE], ['generous', [1, 1 / 3, 1, 1 / 3], TEAL], ['win-stay, lose-shift', [1, 0, 0, 1], AMBER]], ST0 = [[0.2, 0.2, 0.2, 0.2, 0.2], [0.05, 0.8, 0.05, 0.05, 0.05], [0.96, 0.01, 0.01, 0.01, 0.01]], set = buttons(ctr, ['All alike', 'Mostly cheats', 'Mostly good-natured'], function (i) { k = i; set(i); draw(); }); set(1); sld(ctr, 'gs5-ee', 'Mistakes', 0, 15, 0.5, e, '%', function (v) { e = v; draw(); }); sld(ctr, 'gs5-R', 'Reward for cooperation', 25, 40, 1, 30, '', function (v) { R0 = v; draw(); }); var R0 = 30, out = readout(q);
    function pay(a, b, e) { var f = function (p) { return p * (1 - e) + (1 - p) * e; }, A = a.map(f), B = b.map(f), x = [1, 0, 0, 0], R = R0 / 10, S = [0, 0, 0, 0], t, n = 300; for (t = 0; t < n; t++) { var y = [0, 0, 0, 0], sw = [0, 2, 1, 3]; for (var i = 0; i < 4; i++) { var p = A[i], g = B[sw[i]]; y[0] += x[i] * p * g; y[1] += x[i] * p * (1 - g); y[2] += x[i] * (1 - p) * g; y[3] += x[i] * (1 - p) * (1 - g); S[i] += x[i] / n; } x = y; } return S[0] * R + S[2] * 5 + S[3]; }
    function draw() {
      setVal(ctr, 'gs5-R', (R0 / 10).toFixed(1)); var A = M.map(function (a) { return M.map(function (b) { return pay(a[1], b[1], e / 100); }); }), x = ST0[k].slice(), H = [x.slice()], t, i; for (t = 0; t < 1500; t++) { var f = A.map(function (r) { return sum(r.map(function (v, j) { return v * x[j]; })); }), m = sum(f.map(function (v, i) { return v * x[i]; })); x = x.map(function (v, i) { return v * (1 + 0.12 * (f[i] - m)) * 0.999 + 0.0002; }); var s = sum(x); x = x.map(function (v) { return v / s; }); if (t % 5 === 4) H.push(x.slice()); }
      var c = C(), S = newSVG(w, q, 292, 'Shares of strategies over generations'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 14, B: 206, x0: 0, x1: 300, y0: 0, y1: 1, xl: 'generations', yl: 'share' }, S.W, 760, 50), ax = axes(svg, c, fs, ext(o, { xt: [0, 100, 200, 300].map(function (v) { return [v, whole(5 * v)]; }), yt: [0, 0.5, 1].map(function (v) { return [v, 100 * v + '%']; }) })), lo = H.map(function () { return 0; }); M.forEach(function (z, i) { var up = H.map(function (h, t) { return lo[t] + h[i]; }); shape(svg, up.map(function (v, t) { return [ax.X(t), ax.Y(v)]; }).concat(lo.map(function (v, t) { return [ax.X(t), ax.Y(v)]; }).reverse()), { fill: z[2], 'fill-opacity': 0.75 }); lo = up; }); var per = S.W < 560 ? 2 : 5, cw = (o.R - o.L) / per; M.forEach(function (z, i) { var X = o.L + cw * (i % per), Y = 256 + 14 * Math.floor(i / per); box(svg, X, Y - 8, 9, 9, z[2], 0.8); txt(svg, X + 13, Y, z[0], { size: fs(9), fill: c.ink2, anchor: 'start' }); });
      var F = H[H.length - 1], b = F.indexOf(maxOf(F)), pk = M.map(function (_, i) { return maxOf(H.map(function (h) { return h[i]; })); }), sw = 0, last = -1; H.forEach(function (h) { var j = h.indexOf(maxOf(h)); if (j !== last) { sw++; last = j; } }); out.innerHTML = 'In the end “<strong>' + M[b][0] + '</strong>” leads with ' + Math.round(100 * F[b]) + '%. The lead changed ' + (sw === 2 ? 'once' : sw - 1 + ' times') + '.<br>' + (b === 1 ? 'Here the cheats win. Try a higher reward or fewer mistakes.' : pk[1] > 0.4 ? 'The cheats had their time, and then ran out of victims.' : 'Cooperation has prevailed.') + NOTE + 'Those who collect more than average grow, and a few newcomers of every kind keep appearing. Rounds go on for a long time, with mistakes. Punishment 1, temptation 5, sucker 0.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-gs5'] = function (figEl) { quiz(figEl, [
    ['Why was there peace in some trenches?', 'The same units met again and again', 'The soldiers were friends', 'There was a treaty', 'They had no ammunition', 'Whoever broke the peace was paid back tomorrow.'],
    ['What does tit for tat do?', 'Begin kindly, then do what the other did last', 'Always cheat', 'Always forgive', 'Decide by dice', 'It is a program of a few lines.'],
    ['How many duels does tit for tat win?', 'None, at best it draws', 'All', 'Half', 'Only against cheats', 'But it collects many points.'],
    ['Who sent in tit for tat?', 'Anatol Rapoport', 'Robert Axelrod', 'John Nash', 'William Hamilton', 'And it won twice.'],
    ['What did the successful programs have in common?', 'They were never the first to cheat', 'They were very long', 'They never struck back', 'They were secret', 'Nice, provocable, forgiving and clear.'],
    ['What is the shadow of the future?', 'The weight of possible later meetings', 'A gloomy forecast', 'The last round', 'A strategy', 'If it is too small, cheating pays.'],
    ['What does a known last round do in theory?', 'It destroys cooperation from the end', 'Nothing', 'It strengthens trust', 'It doubles the points', 'Backward induction, as in Part 1.'],
    ['What happens with two tit-for-tat players after a misunderstanding?', 'A feud', 'They forgive at once', 'Both give up', 'Nothing', 'Each pays back what the other did.'],
    ['What helps against misunderstandings?', 'Overlooking a cheat now and then', 'Harder punishment', 'More rounds', 'Silence', 'About one in three, says the theory for the usual numbers.'],
    ['Is there a strategy that is best everywhere?', 'No, it depends on the others', 'Yes, tit for tat', 'Yes, always cheating', 'Yes, win-stay, lose-shift', 'Every field of players has its own winner.']
  ]); };
})();
