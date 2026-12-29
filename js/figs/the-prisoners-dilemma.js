/* ==========================================================================
   RNLearn — Games and Strategy: The Mathematics of Dealing with Others | The Prisoner’s Dilemma, Part 2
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
  var SER_PART = 2;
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
  var ERAS = [{ name: 'The puzzle', color: '#2563eb' }, { name: 'The commons', color: '#0d9488' }, { name: 'Experiments', color: '#dc2626' }];
  var EVENTS = [
    { year: '1950', icon: '📝', era: 0, sec: 1, title: 'A hundred rounds', text: 'Flood and Dresher have two colleagues play and write down their thoughts.' },
    { year: '1950', icon: '🔒', era: 0, sec: 1, title: 'The two cells', text: 'Albert Tucker invents the story of the prisoners for a talk.' },
    { year: '1965', icon: '📗', era: 2, sec: 6, title: 'Thousands of games', text: 'Anatol Rapoport and Albert Chammah publish a book of experiments.' },
    { year: '1968', icon: '🐄', era: 1, sec: 5, title: 'The meadow', text: 'Garrett Hardin describes the tragedy of the commons.' },
    { year: '1990', icon: '🏔️', era: 1, sec: 5, title: 'It can work', text: 'Elinor Ostrom shows how communities manage common goods.' },
    { year: '2002', icon: '⚖️', era: 2, sec: 6, title: 'Punishing at a cost', text: 'Fehr and Gächter: people pay to punish free riders.' }
  ];
  FIG['fig-gs2-timeline'] = function (figEl) {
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
  /* Figure: matrix */
  FIG['fig-gs2-matrix'] = function (figEl) { mk(figEl, function (q) {
    var V = [5, 3, 1, 0], w = div('', q), ctr = div('fig-controls', q), PR = [[5, 3, 1, 0], [3, 5, 2, 0], [5, 3, 0, 1], [3, 5, 1, 2]], I = ['T', 'R', 'P', 'S'], set = buttons(ctr, ['Prisoner’s dilemma', 'Stag hunt', 'Chicken', 'Harmony'], function (i) { set(i); V = PR[i].slice(); I.forEach(function (k, j) { setR(ctr, 'gs2-' + k, V[j]); setVal(ctr, 'gs2-' + k, String(V[j])); }); draw(); }); set(0); ['Temptation', 'Reward', 'Punishment', 'Sucker'].forEach(function (n, i) { sld(ctr, 'gs2-' + I[i], n, 0, 10, 1, V[i], '', function (v) { V[i] = v; set(-1); draw(); }); }); var out = readout(q);
    function draw() {
      var T = V[0], R = V[1], P = V[2], U = V[3], c = C(), S = newSVG(w, q, 230, 'Payoff table for two players'), svg = S.svg, fs = S.fs, W0 = Math.min(S.W - 16, 470), A = [[[R, R], [U, T]], [[T, U], [P, P]]], nash = function (i, j) { return A[i][j][0] >= A[1 - i][j][0] && A[i][j][1] >= A[i][1 - j][1]; }, t = table(svg, c, fs, (S.W - W0) / 2, 4, W0, 214, ['cooperate', 'defect'], ['cooperate', 'defect'], A, function (i, j) { return nash(i, j) ? GREEN : null; });
      [0, 1].forEach(function (j) { var a = A[0][j][0], b = A[1][j][0], y = t.Y(0) + t.ch / 2, x = t.X(j) - t.cw * 0.2; if (a !== b) arrow(svg, x, y + (b > a ? -13 : 13), x, y + (b > a ? 13 : -13), BLUE, 2.4); }); [0, 1].forEach(function (i) { var a = A[i][0][1], b = A[i][1][1], x = t.X(0) + t.cw / 2, y = t.Y(i) - t.ch * 0.1; if (a !== b) arrow(svg, x + (b > a ? -13 : 13), y, x + (b > a ? 13 : -13), y, RED, 2.4); });
      var n = T > R && R > P && P > U ? ['a prisoner’s dilemma', 'Defecting is dominant, yet both would be better off cooperating.'] : R > T && T >= P && P > U ? ['a stag hunt', 'Two balance points: all together or each alone. It takes trust.'] : T > R && R > U && U > P ? ['chicken', 'Each wants the other to give way. If neither does, it is worst for both.'] : R > T && U > P ? ['harmony', 'Cooperating is dominant. No problem at all.'] : T > R && P > U ? ['a game in which defecting is dominant', P >= R ? 'And that is no loss: both do at least as well that way.' : ''] : ['a borderline case', 'Some payoffs are equal or in an unusual order.'];
      out.innerHTML = 'This is <strong>' + n[0] + '</strong>.<br>' + n[1] + NOTE + 'Blue: your payoff, red: the other’s. Arrows show who would like to change to what. Green: a field nobody wants to leave alone.</span>';
    }
    live(draw);
  }); };

  /* Figure: shops */
  FIG['fig-gs2-shops'] = function (figEl) { mk(figEl, function (q) {
    var a = 180, b = 180, H = [[180, 180]], w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs2-a', 'Your price', 130, 220, 1, a, 'ct', function (v) { a = v; H = [[a, b]]; draw(); }); sld(ctr, 'gs2-b', 'Other price', 130, 220, 1, b, 'ct', function (v) { b = v; H = [[a, b]]; draw(); }); acts(ctr, ['You react', 'Other reacts', 'Ten rounds'], function (i) { if (i === 0) a = br(b); else if (i === 1) b = br(a); else for (var k = 0; k < 10; k++) { a = br(b); H.push([a, b]); b = br(a); H.push([a, b]); } if (i < 2) H.push([a, b]); if (H.length > 400) H = H.slice(-400); ['a', 'b'].forEach(function (k, j) { setR(ctr, 'gs2-' + k, [a, b][j]); setVal(ctr, 'gs2-' + k, [a, b][j] + ' ct'); }); draw(); }); var out = readout(q), CO = 140;
    // 1,000 drivers; most go to the cheaper one, the share falls smoothly with the difference
    function prof(p, r) { var s = 1 / (1 + Math.exp((p - r) / 3)), n = 1000 * Math.max(0, 1 - (Math.min(p, r) - 140) / 160); return s * n * 40 * (p - CO) / 100; } function br(r) { var m = -1e9, g = r; for (var p = 130; p <= 220; p++) { var v = prof(p, r); if (v > m) { m = v; g = p; } } return g; }
    function draw() {
      var c = C(), S = newSVG(w, q, 250, 'Profit for each price'), svg = S.svg, fs = S.fs, o = wide({ L: 56, R: S.W - 14, T: 16, B: 200, x0: 130, x1: 220, y0: -3000, y1: 11000, xl: 'your price, cents per litre', yl: 'your profit a day, €' }, S.W, 760, 56), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(130, 220, 6), yt: [[0, '0'], [5000, '5,000'], [10000, '10,000']] })), g = clipO(svg, o); fplot(g, ax, o, function (x) { return prof(x, b); }, { stroke: BLUE, 'stroke-width': 2.5 }); line(svg, o.L, ax.Y(0), o.R, ax.Y(0), c.muted); vline(svg, ax, o, b, RED); txt(svg, ax.X(b) + 5, o.T + 10, 'other', { size: fs(10), fill: RED, anchor: 'start' }); vline(svg, ax, o, CO, c.muted); txt(svg, ax.X(CO) + 5, o.B - 8, 'cost', { size: fs(10), fill: c.muted, anchor: 'start' }); H.forEach(function (h, i) { if (i && i < H.length - 1 && i % 2) dot(svg, ax.X(h[0]), ax.Y(prof(h[0], h[1])), 3, AMBER); }); dot(svg, ax.X(a), ax.Y(prof(a, b)), 7, BLUE, c.surface);
      var e = function (v) { return (v < 0 ? '−€' : '€') + whole(Math.abs(v)); }, r = br(b); out.innerHTML = 'You earn <strong>' + e(prof(a, b)) + '</strong> a day, the other <strong>' + e(prof(b, a)) + '</strong>. Together: ' + e(prof(a, b) + prof(b, a)) + '.<br>' + (r === a && br(a) === b ? '<strong>Nobody wants to change now.</strong> At 180 cents each, both together would earn ' + e(2 * prof(180, 180)) + '.' : r === a ? 'Your price is the best answer to the other.' : 'Your best answer would be ' + r + ' cents.') + NOTE + 'Invented numbers. Most drivers take the cheaper station, a few do not look. Higher prices also make people drive less.</span>';
    }
    live(draw);
  }); };

  /* Figure: meadow */
  FIG['fig-gs2-meadow'] = function (figEl) { mk(figEl, function (q) {
    var n = 6, x = 5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs2-n', 'Farmers', 1, 20, 1, n, '', function (v) { n = v; draw(); }); sld(ctr, 'gs2-x', 'Cows per farmer', 0, 50, 1, x, '', function (v) { x = v; draw(); }); acts(ctr, ['Wise for all', 'Each alone'], function (i) { x = i ? Math.max(1, Math.round(100 / (n + 1))) : Math.max(1, Math.round(50 / n)); setR(ctr, 'gs2-x', x); setVal(ctr, 'gs2-x', String(x)); draw(); }); var out = readout(q);
    function draw() {
      var X = Math.min(100, n * x), c = C(), S = newSVG(w, q, 300, 'Cows on a meadow and the total yield'), svg = S.svg, fs = S.fs, i, r = warm(6), W0 = Math.min(S.W - 20, 700), x0 = (S.W - W0) / 2, gr = 1 - X / 100; box(svg, x0, 6, W0, 90, rgbmix([176, 148, 98], [74, 160, 78], gr), 0.75); for (i = 0; i < Math.min(100, n * x); i++) { var cx = x0 + 14 + (W0 - 28) * r(), cy = 18 + 66 * r(), k = 0.45 + 0.55 * gr; el('ellipse', { cx: cx, cy: cy, rx: 7 * k + 2, ry: 4.5 * k + 0.5, fill: '#fdfaf3', stroke: '#4b3b2a', 'stroke-width': 1 }, svg); dot(svg, cx + 7 * k + 3, cy - 2, 2.4, '#4b3b2a'); }
      var o = wide({ L: 46, R: S.W - 14, T: 118, B: 252, x0: 0, x1: 100, y0: 0, y1: 28, xl: 'cows on the meadow', yl: 'total yield' }, S.W, 760, 46), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 100, 5), yt: niceTicks(0, 25, 5) })); fplot(svg, ax, o, function (v) { return v * (1 - v / 100); }, { stroke: GREEN, 'stroke-width': 2.4 }); vline(svg, ax, o, 100 * n / (n + 1), RED); txt(svg, ax.X(100 * n / (n + 1)) - 5, o.T + 8, 'each alone', { size: fs(10), fill: RED, anchor: 'end' }); dot(svg, ax.X(X), ax.Y(X * (1 - X / 100)), 7, AMBER, c.surface);
      var one = 1 - X / 100, me = x * one, X2 = Math.min(100, X + 1), more = (x + 1) * (1 - X2 / 100) - me; out.innerHTML = '<strong>' + X + ' cows</strong>, total yield <strong>' + (X * one).toFixed(1) + '</strong> of 25 possible. Each farmer gets ' + me.toFixed(2) + '.<br>' + (more > 0.0001 ? 'One more cow would bring its owner <strong>+' + more.toFixed(2) + '</strong>, though all the others together lose ' + ((n - 1) * x / 100).toFixed(2) + '.' : 'Another cow no longer pays, not even for its owner.') + NOTE + 'One cow yields 1 on an empty meadow and nothing if there are 100. The greater the number of farmers, the more is lost.</span>';
    }
    live(draw);
  }); };

  /* Figure: public */
  FIG['fig-gs2-public'] = function (figEl) { mk(figEl, function (q) {
    var pu = 0, fr = 30, sd = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['No punishment', 'Punishment allowed'], function (i) { pu = i; set(i); draw(); }); set(0); sld(ctr, 'gs2-fr', 'Free riders', 0, 80, 5, fr, '%', function (v) { fr = v; draw(); }); acts(ctr, ['Other group'], function () { sd++; draw(); }); var out = readout(q);
    // 40 people in groups of four; conditional givers follow what they saw, free riders give nothing unless it hurts
    function run(p) { var r = warm(sd), N = 40, T = 10, nf = Math.round(N * fr / 100), G = [], F = [], i, t, M = []; for (i = 0; i < N; i++) { F.push(i < nf); G.push(i < nf ? 2 * r() : 8 + 10 * r()); } for (t = 0; t < T; t++) { M.push(sum(G) / N); var O = G.map(function (_, i) { return [r(), i]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (z) { return z[1]; }), H = G.slice(); for (i = 0; i < N; i += 4) { var g = O.slice(i, i + 4); g.forEach(function (k) { var ot = (sum(g.map(function (j) { return G[j]; })) - G[k]) / 3, low = Math.max(0, ot - G[k]); if (p) { if (low > 1.5) H[k] = G[k] + (F[k] ? 0.55 : 0.8) * low + 1 + r(); else H[k] = G[k] + 0.5 * r(); } else H[k] = F[k] ? G[k] * 0.7 : 0.35 * G[k] + 0.6 * ot + r() - 0.5; H[k] = Math.max(0, Math.min(20, H[k])); }); } G = H; } return M; }
    function draw() {
      var c = C(), S = newSVG(w, q, 250, 'Average contribution round by round'), svg = S.svg, fs = S.fs, o = wide({ L: 46, R: S.W - 14, T: 16, B: 200, x0: 1, x1: 10, y0: 0, y1: 20, xl: 'round', yl: 'average contribution of 20' }, S.W, 700, 46), ax = axes(svg, c, fs, ext(o, { xt: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (v) { return [v, String(v)]; }), yt: niceTicks(0, 20, 4) })), A = run(0), B = run(1); [[A, RED, 0], [B, GREEN, 1]].forEach(function (z) { var on = z[2] === pu; poly(svg, z[0].map(function (v, i) { return [i + 1, v]; }), ax.X, ax.Y, { stroke: z[1], 'stroke-width': on ? 3 : 1.3, 'stroke-opacity': on ? 1 : 0.45 }); if (on) z[0].forEach(function (v, i) { dot(svg, ax.X(i + 1), ax.Y(v), 4.5, z[1], c.surface); }); }); vleg(svg, [[RED, 'without'], [GREEN, 'with punishment']], o.L + 14, o.T + 6, fs, c.ink2);
      var M = pu ? B : A; out.innerHTML = 'Contributions go from ' + M[0].toFixed(1) + ' to <strong>' + M[9].toFixed(1) + '</strong> of 20.<br>' + (pu ? 'Whoever gives too little is punished and gives more next time.' : fr ? 'The givers see that others give nothing, and give less themselves.' : 'Without free riders cooperation holds.') + NOTE + 'A simulation with simple rules, not data. Forty people, new groups of four each round. It follows the pattern in the experiment of Fehr and Gächter. Their players gave up money of their own to punish.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-gs2'] = function (figEl) { quiz(figEl, [
    ['What is a dominant strategy?', 'A choice that is best whatever the others do', 'The strategy of the stronger player', 'The first move', 'A threat', 'Then there is no need to guess what the other does.'],
    ['Why do both prisoners confess?', 'It is better for each, whatever the other does', 'They hate each other', 'They are forced to', 'It is best for both together', 'And both are worse off than with silence.'],
    ['Who invented the story of the two cells?', 'Albert Tucker', 'John Nash', 'Garrett Hardin', 'Elinor Ostrom', 'The game itself came from Flood and Dresher.'],
    ['Who gains from a price war?', 'The customers', 'Both sellers', 'Nobody', 'Only the first to cut prices', 'What is a trap for the players may be good for others.'],
    ['What happens on Hardin’s meadow?', 'Everyone sends too many cows', 'Nobody sends cows', 'The grass grows faster', 'One farmer buys it', 'The gain is one’s own, the damage is shared.'],
    ['What did Elinor Ostrom show?', 'Many commons work without state or private owner', 'Commons always fail', 'Meadows need fences', 'People never keep to rules', 'With rules of their own, supervision and mild penalties.'],
    ['What is a stag hunt?', 'A game where cooperation is best if one can trust the others', 'Another name for chicken', 'A game with one winner', 'A dilemma without a way out', 'It has two balance points.'],
    ['What happens in groups without punishment over time?', 'Contributions sink', 'Contributions rise', 'Nothing changes', 'All give everything', 'Givers do not want to be the fools.'],
    ['What did people do when punishment was possible but costly?', 'They punished free riders', 'Nobody punished', 'They punished only the generous', 'They left', 'And cooperation rose.'],
    ['How can one escape a dilemma?', 'By changing the payoffs or meeting again', 'By thinking harder alone', 'By confessing', 'Not at all', 'Rules, deposits and reputation change the table.']
  ]); };
})();
