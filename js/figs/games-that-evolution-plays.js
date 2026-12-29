/* ==========================================================================
   RNLearn — Games and Strategy: The Mathematics of Dealing with Others | Games That Evolution Plays, Part 6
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
  var SER_PART = 6;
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
  var ERAS = [{ name: 'Ideas', color: '#2563eb' }, { name: 'Stable strategies', color: '#d97706' }, { name: 'In nature', color: '#16a34a' }];
  var EVENTS = [
    { year: '1930', icon: '⚖️', era: 0, sec: 5, title: 'Sons and daughters', text: 'Ronald Fisher explains why both sexes are equally common.' },
    { year: '1973', icon: '🦌', era: 1, sec: 1, title: 'The logic of animal conflict', text: 'Maynard Smith and Price bring game theory into biology.' },
    { year: '1982', icon: '📗', era: 1, sec: 3, title: 'Evolution and the Theory of Games', text: 'John Maynard Smith’s book becomes a classic.' },
    { year: '1992', icon: '♟️', era: 1, sec: 6, title: 'On the chessboard', text: 'Nowak and May: neighbourhood keeps cooperation alive.' },
    { year: '1996', icon: '🦎', era: 2, sec: 4, title: 'Three colours', text: 'Sinervo and Lively discover rock, paper, scissors among lizards.' },
    { year: '2002', icon: '🧫', era: 2, sec: 4, title: 'In the dish', text: 'Three strains of bacteria survive as long as they stay in place.' }
  ];
  FIG['fig-gs6-timeline'] = function (figEl) {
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
  /* Figure: hawk */
  FIG['fig-gs6-hawk'] = function (figEl) { mk(figEl, function (q) {
    var V = 4, K = 10, h = 10, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs6-V', 'Value of the food', 1, 10, 0.5, V, '', function (v) { V = v; draw(); }); sld(ctr, 'gs6-K', 'Cost of a wound', 1, 20, 0.5, K, '', function (v) { K = v; draw(); }); sld(ctr, 'gs6-h', 'Hawks at the start', 1, 99, 1, h, '%', function (v) { h = v; draw(); }); var out = readout(q); function F(x) { return [x * (V - K) / 2 + (1 - x) * V, (1 - x) * V / 2]; }
    function draw() {
      var c = C(), big = (w.clientWidth || q.clientWidth) >= 560, S = newSVG(w, q, big ? 260 : 430, 'Success of hawks and doves'), svg = S.svg, fs = S.fs, o = big ? { L: 48, R: S.W * 0.5 - 10, T: 16, B: 210 } : { L: 44, R: S.W - 12, T: 14, B: 170 }, o2 = big ? { L: S.W * 0.5 + 48, R: S.W - 14, T: 16, B: 210 } : { L: 44, R: S.W - 12, T: 226, B: 382 }, lo = Math.min(0, (V - K) / 2), P = [0, 0.25, 0.5, 0.75, 1].map(function (v) { return [v, 100 * v + '%']; }), ax = axes(svg, c, fs, ext(o, { x0: 0, x1: 1, y0: lo, y1: V * 1.05, xt: P, yt: niceTicks(lo, V, 4), xl: 'share of hawks', yl: 'success' })), x = h / 100, H = [[0, x]], t, e = Math.min(1, V / K); poly(svg, [[0, F(0)[0]], [1, F(1)[0]]], ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.6 }); poly(svg, [[0, F(0)[1]], [1, F(1)[1]]], ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.6 }); vline(svg, ax, o, e, GREEN); vleg(svg, [[RED, 'hawk'], [BLUE, 'dove']], o.R - 70, o.T + 8, fs, c.ink2); for (t = 1; t <= 60; t++) { var f = F(x), d = 0.35 * x * (1 - x) * (f[0] - f[1]) / Math.max(V, K) * 3; x = Math.max(0.001, Math.min(0.999, x + d)); H.push([t, x]); }
      var a2 = axes(svg, c, fs, ext(o2, { x0: 0, x1: 60, y0: 0, y1: 1, xt: niceTicks(0, 60, 4), yt: P, xl: 'generations', yl: 'share of hawks' })); hline(svg, a2, o2, e, GREEN); poly(svg, H, a2.X, a2.Y, { stroke: RED, 'stroke-width': 2.8 }); dot(svg, a2.X(0), a2.Y(h / 100), 5, RED, c.surface); var g = F(e)[1]; out.innerHTML = 'Balance at <strong>' + Math.round(100 * e) + '% hawks</strong>. ' + (e >= 1 ? 'The food is worth more than the wound: everybody fights.' : 'There hawks and doves do equally well.') + '<br>' + (e < 1 ? 'Each gets ' + g.toFixed(2) + ' on average. If all were doves, it would be ' + (V / 2).toFixed(2) + '.' : 'Each gets ' + ((V - K) / 2).toFixed(2) + '. If all were doves, it would be ' + (V / 2).toFixed(2) + '.') + NOTE + 'Two doves share, a hawk takes everything from a dove, two hawks win or are wounded by chance. Green: the stable share, value divided by cost.</span>';
    }
    live(draw);
  }); };

  /* Figure: lizard */
  FIG['fig-gs6-lizard'] = function (figEl) { mk(figEl, function (q) {
    var g = 10, s = 20, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs6-g', 'Victory is worth', 5, 20, 1, g, '', function (v) { g = v; draw(); }); sld(ctr, 'gs6-s', 'Distance from balance', 2, 90, 1, s, '%', function (v) { s = v; draw(); }); var out = readout(q), N = ['orange', 'yellow', 'blue'], COL = ['#ea580c', '#ca8a04', '#2563eb'];
    // each kind beats the one before it in the list; a defeat costs 1, a victory brings g
    function run() { var G = g / 10, u = s / 100, x = [1 / 3 + u * 2 / 3, 1 / 3 - u / 3, 1 / 3 - u / 3 + 0], H = [x.slice()], t, k; x[1] += u * 0.05; x[2] -= u * 0.05; function D(x) { var f = [0, 1, 2].map(function (i) { return G * x[(i + 2) % 3] - x[(i + 1) % 3]; }), m = x[0] * f[0] + x[1] * f[1] + x[2] * f[2]; return x.map(function (v, i) { return v * (f[i] - m); }); } for (t = 0; t < 3000; t++) { var h = 0.02, a = D(x), y = x.map(function (v, i) { return v + h / 2 * a[i]; }), b = D(y); x = x.map(function (v, i) { return Math.max(1e-5, v + h * b[i]); }); k = x[0] + x[1] + x[2]; x = x.map(function (v) { return v / k; }); if (t % 10 === 9) H.push(x.slice()); } return H; }
    function draw() {
      setVal(ctr, 'gs6-g', (g / 10).toFixed(1) + ' defeats'); var c = C(), big = (w.clientWidth || q.clientWidth) >= 560, S = newSVG(w, q, big ? 270 : 450, 'Shares of three kinds of lizard'), svg = S.svg, fs = S.fs, H = run(), a = big ? 220 : 210, cx = big ? 30 + a / 2 + 24 : S.W / 2, ty = 26, V = [[cx, ty], [cx + a / 2, ty + a * 0.866], [cx - a / 2, ty + a * 0.866]]; shape(svg, V, { fill: c.muted, 'fill-opacity': 0.06, stroke: c.border, 'stroke-width': 1.5 }); N.forEach(function (n, i) { txt(svg, V[i][0], i ? V[i][1] + 18 : V[i][1] - 9, n, { size: fs(11), fill: COL[i], weight: 700 }); }); var Q = H.map(function (h) { return [h[0] * V[0][0] + h[1] * V[1][0] + h[2] * V[2][0], h[0] * V[0][1] + h[1] * V[1][1] + h[2] * V[2][1]]; }); polyline(svg, Q, { stroke: c.ink2, 'stroke-width': 1.6 }); dot(svg, Q[0][0], Q[0][1], 6, GREEN, c.surface); dot(svg, Q[Q.length - 1][0], Q[Q.length - 1][1], 6, RED, c.surface);
      var o = big ? { L: 30 + a + 100, R: S.W - 14, T: 20, B: 216 } : { L: 44, R: S.W - 12, T: 262, B: 402 }, ax = axes(svg, c, fs, ext(o, { x0: 0, x1: 300, y0: 0, y1: 1, xt: [], yt: [0, 0.5, 1].map(function (v) { return [v, 100 * v + '%']; }), xl: 'time', yl: 'share' })); N.forEach(function (n, i) { poly(svg, H.map(function (h, t) { return [t, h[i]]; }), ax.X, ax.Y, { stroke: COL[i], 'stroke-width': 2.4 }); }); var mn = Math.min.apply(null, H.slice(-120).map(function (h) { return Math.min(h[0], h[1], h[2]); })); out.innerHTML = (g > 10 ? 'Victories bring more than defeats cost: the swings <strong>die down</strong>, and all three live side by side.' : g < 10 ? 'Defeats cost more than victories bring: the swings <strong>grow</strong>' + (mn < 0.02 ? ', and soon one of them is close to dying out.' : '.') : 'Victory and defeat weigh the same: they go <strong>round and round</strong>, always on the same path.') + '<br>Yellow beats orange, blue beats yellow, orange beats blue.' + NOTE + 'Each corner of the triangle means: only this colour. The middle: a third each. Green: start, red: end.</span>';
    }
    live(draw);
  }); };

  /* Figure: sexes */
  FIG['fig-gs6-sexes'] = function (figEl) { mk(figEl, function (q) {
    var m = 20, my = 80, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs6-m', 'Males in the population', 5, 95, 1, m, '%', function (v) { m = v; draw(); }); sld(ctr, 'gs6-my', 'Sons in your family', 0, 100, 1, my, '%', function (v) { my = v; draw(); }); var out = readout(q); function suc(s, x) { return s / (2 * x) + (1 - s) / (2 * (1 - x)); }
    function draw() {
      var c = C(), big = (w.clientWidth || q.clientWidth) >= 560, S = newSVG(w, q, big ? 260 : 430, 'Grandchildren and the balance of the sexes'), svg = S.svg, fs = S.fs, o = big ? { L: 48, R: S.W * 0.5 - 10, T: 16, B: 210 } : { L: 44, R: S.W - 12, T: 14, B: 170 }, o2 = big ? { L: S.W * 0.5 + 48, R: S.W - 14, T: 16, B: 210 } : { L: 44, R: S.W - 12, T: 226, B: 382 }, x = m / 100, mx = Math.max(suc(0, x), suc(1, x)), P = [0, 0.25, 0.5, 0.75, 1].map(function (v) { return [v, 100 * v + '%']; }), ax = axes(svg, c, fs, ext(o, { x0: 0, x1: 1, y0: 0, y1: mx * 1.08, xt: P, yt: niceTicks(0, mx, 4), xl: 'sons in the family', yl: 'grandchildren, average = 1' })); hline(svg, ax, o, 1, c.muted); poly(svg, [[0, suc(0, x)], [1, suc(1, x)]], ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 2.6 }); var y = suc(my / 100, x); dot(svg, ax.X(my / 100), ax.Y(y), 7, RED, c.surface); var a2 = axes(svg, c, fs, ext(o2, { x0: 0, x1: 40, y0: 0, y1: 1, xt: niceTicks(0, 40, 4), yt: P, xl: 'generations', yl: 'males' })), H = [[0, x]], t, z = x; for (t = 1; t <= 40; t++) { z += 0.12 * z * (1 - z) * (1 / (2 * z) - 1 / (2 * (1 - z))); H.push([t, z]); } hline(svg, a2, o2, 0.5, GREEN); poly(svg, H, a2.X, a2.Y, { stroke: BLUE, 'stroke-width': 2.8 }); dot(svg, a2.X(0), a2.Y(x), 5, BLUE, c.surface);
      out.innerHTML = 'Your family has <strong>' + y.toFixed(2) + ' times</strong> as many grandchildren as the average.<br>' + (Math.abs(x - 0.5) < 0.015 ? 'At one to one it does not matter whether you have sons or daughters. That is why it stays there.' : x < 0.5 ? 'A son has ' + ((1 - x) / x).toFixed(1) + ' times as many children as a daughter, because males are rare. So sons spread.' : 'A daughter has ' + (x / (1 - x)).toFixed(1) + ' times as many children as a son. So daughters spread.') + NOTE + 'Every child has one father and one mother. Sons and daughters are taken to cost the parents the same. The speed of the return is chosen freely.</span>';
    }
    live(draw);
  }); };

  /* Figure: board */
  FIG['fig-gs6-board'] = function (figEl) { mk(figEl, function (q) {
    var b = 185, N = 49, A, k = 0, gen = 0, id = 0, H = [], w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['One cheat', 'A tenth cheats', 'Half cheats'], function (i) { k = i; set(i); fresh(); draw(); }); set(0); sld(ctr, 'gs6-b', 'Temptation', 100, 220, 1, b, '', function (v) { b = v; setVal(ctr, 'gs6-b', (b / 100).toFixed(2)); note(); }); acts(ctr, ['One generation', 'Run', 'Stop'], function (i) { cancelAnimationFrame(id); if (i === 0) { step(); draw(); } else if (i === 1) { var t0 = 0, n = 0; (function f(t) { if (t - t0 > 90) { t0 = t; step(); draw(); n++; } if (n < 150 && w.isConnected) id = requestAnimationFrame(f); })(0); } }); var out = readout(q);
    function fresh() { var r = warm(12), i; cancelAnimationFrame(id); A = []; gen = 0; for (i = 0; i < N * N; i++) A.push(k === 0 ? (i === (N * N - 1) / 2 ? 0 : 1) : r() < (k === 1 ? 0.1 : 0.5) ? 0 : 1); PR = A.slice(); H = [sum(A) / (N * N)]; for (i = 0; i < (k ? 8 : 24); i++) step(); } var PR;
    function step() { var P = [], B = [], x, y, i, j, T = b / 100; for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var n = 0; for (i = -1; i < 2; i++) for (j = -1; j < 2; j++) { var X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < N && Y < N) n += A[Y * N + X]; } P.push(A[y * N + x] ? n : n * T); } for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var m = P[y * N + x], s = A[y * N + x]; for (i = -1; i < 2; i++) for (j = -1; j < 2; j++) { X = x + i; Y = y + j; if (X >= 0 && Y >= 0 && X < N && Y < N && P[Y * N + X] > m) { m = P[Y * N + X]; s = A[Y * N + X]; } } B.push(s); } PR = A; A = B; gen++; H.push(sum(A) / (N * N)); }
    function draw() {
      setVal(ctr, 'gs6-b', (b / 100).toFixed(2)); var c = C(), W0 = w.clientWidth || q.clientWidth || 600, big = W0 >= 560, s = Math.floor(Math.min(big ? 5 : 6, (W0 - 20) / N)), L = s * N, S = newSVG(w, q, big ? L + 24 : L + 170, 'Cooperators and cheats on a board'), svg = S.svg, fs = S.fs, x0 = big ? 20 : (S.W - L) / 2, x, y; box(svg, x0, 10, L, L, BLUE, 1); for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var v = A[y * N + x], p = PR[y * N + x]; if (v && p) continue; box(svg, x0 + x * s, 10 + y * s, s, s, v ? '#22c55e' : p ? '#facc15' : '#dc2626'); }
      var o = big ? { L: x0 + L + 60, R: S.W - 14, T: 16, B: L - 30 } : { L: 44, R: S.W - 12, T: L + 28, B: L + 122 }, n = Math.max(20, H.length - 1), ax = axes(svg, c, fs, ext(o, { x0: 0, x1: n, y0: 0, y1: 1, xt: niceTicks(0, n, 4), yt: [0, 0.5, 1].map(function (v) { return [v, 100 * v + '%']; }), xl: 'generation', yl: 'cooperators' })); poly(svg, H.map(function (v, i) { return [i, v]; }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.4 }); note();
    }
    function note() { var v = H[H.length - 1]; out.innerHTML = 'Generation ' + gen + ': <strong>' + pct(v, 0) + ' cooperate</strong>.<br>' + (b < 113 ? 'With so little temptation cheats hardly spread.' : b <= 180 ? 'Cheats form lines and small groups, cooperators hold large areas.' : b < 200 ? 'In this range the picture never settles. From one cheat a carpet grows.' : 'With so much temptation the cheats overrun nearly everything.') + NOTE + 'Blue: cooperates, red: cheats, green: has just become a cooperator, yellow: has just become a cheat. Two cooperators get 1 each, a cheat gets the temptation from a cooperator, everything else is 0.</span>'; }
    fresh(); live(draw);
  }); };

  FIG['fig-quiz-gs6'] = function (figEl) { quiz(figEl, [
    ['What takes the place of thinking in evolution?', 'Inheritance and offspring', 'Instruction by the parents', 'Chance alone', 'The good of the species', 'What brings more offspring spreads.'],
    ['Why are fights among animals often harmless?', 'Serious fights are costly for the attacker too', 'Animals are peaceful', 'For the good of the species', 'They are too weak', 'The more dangerous the weapons, the rarer the serious fight.'],
    ['What is the stable share of hawks?', 'Value divided by cost', 'Always half', 'Zero', 'Cost divided by value', 'If the wound costs more than the food is worth.'],
    ['What is an evolutionarily stable strategy?', 'One that no rare newcomer can displace', 'The strongest strategy', 'The most peaceful one', 'One that never changes', 'It is a Nash equilibrium found without thinking.'],
    ['Which game do the lizards play?', 'Rock, paper, scissors', 'Chicken', 'Nim', 'Poker', 'Orange beats blue, blue beats yellow, yellow beats orange.'],
    ['Why do all three kinds of lizard survive?', 'Each is beaten by another as soon as it is common', 'They live in different places', 'They are related', 'They do not compete', 'So nobody can win for good.'],
    ['What happened to the bacteria in the shaken flask?', 'Only one strain was left', 'All three lived on', 'All died', 'A fourth appeared', 'Without neighbourhoods the circle breaks.'],
    ['Why are there about as many males as females?', 'The rarer sex has more offspring per head', 'One male needs one female', 'By chance', 'Because of the chromosomes alone', 'Fisher’s argument of 1930.'],
    ['What lets cooperators survive on the chessboard?', 'They support each other in clusters', 'They remember the cheats', 'They punish', 'They move away', 'No memory is needed.'],
    ['Does evolution find what is best for all?', 'No, only what nobody can overturn', 'Yes, always', 'Only among plants', 'Only among people', 'Trees waste wood in the race for light.']
  ]); };
})();
