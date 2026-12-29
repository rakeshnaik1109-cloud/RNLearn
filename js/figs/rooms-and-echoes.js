/* ==========================================================================
   RNLearn — Sound and Music: The Physics of What We Hear | Rooms and Echoes, Part 9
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
  var SER_PART = 9;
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
  var ERAS = [{ name: 'Building by experience', color: '#2563eb' }, { name: 'Sabine', color: '#d97706' }, { name: 'Halls by calculation', color: '#dc2626' }];
  var EVENTS = [
    { year: '4th c. BC', icon: '🏛️', era: 0, sec: 7, title: 'Epidaurus', text: 'The Greek theatre carries voices to more than ten thousand seats.' },
    { year: '1878', icon: '⛪', era: 0, sec: 5, title: 'St Paul’s', text: 'Lord Rayleigh discusses the whispering gallery in The Theory of Sound.' },
    { year: '1895', icon: '🛋️', era: 1, sec: 1, title: 'Cushions by night', text: 'Wallace Sabine begins to measure in the Fogg lecture hall.' },
    { year: '1900', icon: '🎻', era: 1, sec: 7, title: 'Symphony Hall', text: 'The Boston hall is the first to be planned with a formula for its sound.' },
    { year: '1963', icon: '🍇', era: 2, sec: 6, title: 'The vineyard', text: 'In the Philharmonie in Berlin the audience sits in terraces around the orchestra.' },
    { year: '1975', icon: '🧮', era: 2, sec: 6, title: 'Panels from arithmetic', text: 'Manfred Schroeder scatters sound with grooves whose depths follow number theory.' },
    { year: '1981', icon: '👂', era: 2, sec: 6, title: 'From the side', text: 'Barron and Marshall measure how early side reflections create a feeling of space.' }
  ];
  FIG['fig-sm9-timeline'] = function (figEl) {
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
  /* Figure: clap */
  FIG['fig-sm9-clap'] = function (figEl) { mk(figEl, function (q) {
    var L = 12, r = 90, x = 70, n = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm9-L', 'Length of the room', 3, 60, 1, L, 'm', function (v) { L = v; draw(); }); sld(ctr, 'sm9-r', 'Walls send back', 20, 97, 1, r, '%', function (v) { r = v; draw(); }); sld(ctr, 'sm9-xl', 'Listener', 30, 95, 1, x, '%', function (v) { x = v; draw(); }); acts(ctr, ['▶ Clap', '▶ In the open', 'Stop'], function (i) { if (i === 2) hush(); else clap(i === 1); }); var out = readout(q);
    function B() { return Math.max(2.4, L * 0.6); } function H() { return Math.max(2.4, Math.min(14, L * 0.32)); }
    // arrivals from mirror images: [time, strength, order]
    function arr(mxT) { var b = B(), h = H(), s = [L * 0.18, b * 0.4, 1.5], e = [L * x / 100, b * 0.62, 1.3], R = Math.sqrt(r / 100), A = [], i, j, k, a, d, g; function im(D, s0, m) { return m % 2 ? (m + 1) * D - s0 : m * D + s0; } var V = L * b * h, Rc = Math.min(343 * mxT, Math.cbrt(2200 * 3 * V / (4 * Math.PI))), Ni = Math.ceil(Rc / L) + 1, Nj = Math.ceil(Rc / b) + 1, Nk = Math.ceil(Rc / h) + 1; for (i = -Ni; i <= Ni; i++) for (j = -Nj; j <= Nj; j++) for (k = -Nk; k <= Nk; k++) { a = im(L, s[0], i) - e[0]; d = im(b, s[1], j) - e[1]; g = im(h, s[2], k) - e[2]; var ds = Math.sqrt(a * a + d * d + g * g), or = Math.abs(i) + Math.abs(j) + Math.abs(k), t = ds / 343; if (ds < Rc) A.push([t, Math.pow(R, or) / Math.max(0.5, ds), or]); } var T = T60(), u = warm(8), tc = Rc / 343, n = Math.min(30000, 6600 / tc), a0 = Math.sqrt(4 * Math.PI * 343 / V / n); for (; tc < mxT; tc += 2 * u() / n) A.push([tc, (u() < 0.5 ? -1 : 1) * a0 * Math.exp(-6.9 * tc / T), 99]); A.sort(function (u, v) { return u[0] - v[0]; }); A.full = Rc / 343; return A; }
    function T60() { var b = B(), h = H(), S = 2 * (L * b + L * h + b * h); return 0.161 * L * b * h / (S * -Math.log(r / 100)); }
    function clap(open) { var T = open ? 0.4 : Math.min(3.5, Math.max(0.5, T60() * 1.1)), sr = 24000, Y = new Float32Array(Math.ceil(T * sr) + 400), u = warm(4), K = [], i, k; for (i = 0; i < 260; i++) K.push((2 * u() - 1) * Math.exp(-i / 45)); var A = arr(open ? 9 : T); if (open) A = A.filter(function (a) { return a[2] === 0; }); var last = A.length ? A[A.length - 1][0] : 0, d0 = A[0]; A.forEach(function (a) { var j = Math.round((a[0] - d0[0]) * sr), g = a[1] / d0[1]; for (k = 0; k < 260; k++) if (j + k < Y.length) Y[j + k] += g * K[k]; }); var mx = 0; for (i = 0; i < Y.length; i++) mx = Math.max(mx, Math.abs(Y[i])); play(function (t) { var z = (t - 0.02) * sr, j = Math.floor(z); return j >= 0 && j + 1 < Y.length ? 0.85 * (Y[j] + (z - j) * (Y[j + 1] - Y[j])) / mx : 0; }, T); }
    function draw() {
      var c = C(), S = newSVG(w, q, 330, 'A room with reflections and the arrivals at the listener'), svg = S.svg, fs = S.fs, b = B(), sc = Math.min((S.W - 40) / L, 140 / b), W0 = L * sc, H0 = b * sc, x0 = (S.W - W0) / 2, y0 = 14, P = function (a, d) { return [x0 + a * sc, y0 + d * sc]; }, s = [L * 0.18, b * 0.4], e = [L * x / 100, b * 0.62]; box(svg, x0, y0, W0, H0, AMBER, 0.07); el('rect', { x: x0, y: y0, width: W0, height: H0, fill: 'none', stroke: c.ink2, 'stroke-width': 3 }, svg);
      [[-s[0], s[1], 0, null], [2 * L - s[0], s[1], L, null], [s[0], -s[1], null, 0], [s[0], 2 * b - s[1], null, b]].forEach(function (m) { var u = m[2] !== null ? (m[2] - m[0]) / (e[0] - m[0]) : (m[3] - m[1]) / (e[1] - m[1]), h = [m[0] + u * (e[0] - m[0]), m[1] + u * (e[1] - m[1])]; polyline(svg, [P(s[0], s[1]), P(h[0], h[1]), P(e[0], e[1])], { stroke: BLUE, 'stroke-width': 1.4, 'stroke-opacity': 0.75 }); }); var p1 = P(s[0], s[1]), p2_ = P(e[0], e[1]); line(svg, p1[0], p1[1], p2_[0], p2_[1], RED, 2.2); dot(svg, p1[0], p1[1], 7, AMBER, c.surface); dot(svg, p2_[0], p2_[1], 7, GREEN, c.surface);
      var A = arr(0.4), t0 = A[0][0], mxA = A[0][1], o = wide({ L: 40, R: S.W - 14, T: 176, B: 284, x0: 0, x1: 300, y0: -50, y1: 3, xl: 'milliseconds after the direct sound', yl: 'dB' }, S.W, 860, 40), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 300, 6), yt: [[-40, '−40'], [-20, '−20'], [0, '0']] })), g = clipO(svg, o); box(svg, o.L, o.T, ax.X(50) - o.L, o.B - o.T, GREEN, 0.1); var late = 0, early = 0, BIN = {}; A.forEach(function (a) { var ms = 1000 * (a[0] - t0), v = 20 * Math.log10(Math.abs(a[1]) / mxA); if (a[2]) { if (ms > 50 && a[2] < 3) late = Math.max(late, a[1] / mxA); if (ms < 50) early++; } if (ms < 300 && v > -50) { if (!a[2]) line(g, ax.X(ms), o.B, ax.X(ms), ax.Y(v), RED, 3); else { var px = Math.round(ax.X(ms)); if (BIN[px] === undefined || v > BIN[px]) BIN[px] = v; } } }); Object.keys(BIN).forEach(function (x) { line(g, +x, o.B, +x, ax.Y(BIN[x]), BLUE, 1); });
      var T = T60(); if (A.full < t0 + 0.05) early = Number((4 / 3 * Math.PI * Math.pow(343 * (t0 + 0.05), 3) / (L * b * H())).toPrecision(2)); out.innerHTML = 'After the direct sound (red), <strong>' + (A.full < t0 + 0.05 ? 'about ' : '') + whole(early) + ' reflections</strong> arrive within 50 ms. The room fades in about <strong>' + (T < 10 ? T.toFixed(1) : Math.round(T)) + ' s</strong>.<br>' + (L > 24 && late > 0.12 ? 'Strong reflections come later than 50 ms: a distinct <strong>echo</strong> is possible.' : L < 8 ? 'All early reflections melt with the direct sound. You only notice that you are indoors.' : 'The first reflections still help the direct sound.') + NOTE + 'Room ' + L + ' × ' + b.toFixed(1) + ' × ' + H().toFixed(1) + ' m, seen from above. Orange: clap, green: listener. Green area: up to 50 ms. All surfaces alike.</span>';
    }
    live(draw);
  }); };

  /* Figure: sabine */
  FIG['fig-sm9-sabine'] = function (figEl) { mk(figEl, function (q) {
    var M = [['Stone', 0.03], ['Wood', 0.09], ['Curtains', 0.35]], k = 0, V = 60, n = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, M.map(function (m) { return m[0]; }), function (i) { k = i; set(i); draw(); }); set(0); function vol() { return Math.round(100 * Math.pow(10, V / 40)); } sld(ctr, 'sm9-V', 'Volume', 0, 120, 1, V, '', function (v) { V = v; draw(); }); sld(ctr, 'sm9-n', 'People', 0, 2500, 10, n, '', function (v) { n = v; draw(); }); acts(ctr, ['▶ Tune', 'Stop'], function (i) { if (i) hush(); else tune(); }); var out = readout(q);
    function A() { var S = 6.4 * Math.pow(vol(), 2 / 3); return S * M[k][1] + 0.5 * n + 0.008 * vol() * 0.5; } function T() { return 0.161 * vol() / A(); }
    function tune() { var N = [0, 4, 7, 12, 11, 7, 5, 4], d = 0.27, tau = Math.max(0.03, T() / 6.9), F = N.map(function (s) { return 262 * Math.pow(2, s / 12); }), E = d * N.length + Math.min(4, T()); play(function (t) { var y = 0, i; for (i = 0; i < N.length; i++) { var s = t - i * d; if (s <= 0) break; var up = 1 - Math.exp(-Math.min(s, 0.2) / 0.012), dry = s < 0.2 ? up * Math.exp(-s / 0.35) : 0.56 * Math.exp(-(s - 0.2) / 0.03), wet = (s < 0.2 ? 1 - Math.exp(-s / 0.1) : 0.865 * Math.exp(-(s - 0.2) / tau)) * 0.55 * Math.min(1, tau * 8), a = 2 * Math.PI * F[i] * s; y += (dry + wet) * (Math.sin(a) + 0.4 * Math.sin(2 * a) + 0.2 * Math.sin(3 * a)); } return 0.22 * y; }, E); }
    function draw() {
      setVal(ctr, 'sm9-V', whole(vol()) + ' m³'); var c = C(), S = newSVG(w, q, 250, 'Decay of sound and the usual ranges'), svg = S.svg, fs = S.fs, t = T(), o = wide({ L: 46, R: S.W - 14, T: 30, B: 200, x0: 0, x1: 8, y0: -65, y1: 3, xl: 'seconds after the last note', yl: 'dB' }, S.W, 820, 46), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 8, 8), yt: [[-60, '−60'], [-40, '−40'], [-20, '−20'], [0, '0']] })), g = clipO(svg, o); [[0.5, 1, 'speech', GREEN], [1.7, 2.3, 'symphony', BLUE], [3, 8, 'organ, chant', PURPLE]].forEach(function (b) { box(svg, ax.X(b[0]), o.T, ax.X(b[1]) - ax.X(b[0]), o.B - o.T, b[3], 0.12); txt(svg, (ax.X(b[0]) + ax.X(b[1])) / 2, o.T - (b[2] === 'symphony' && S.W < 560 ? 19 : 7), b[2], { size: fs(10), fill: b[3], weight: 700 }); }); line(svg, o.L, ax.Y(-60), o.R, ax.Y(-60), c.muted, 1, '4 3'); poly(g, [[0, 0], [t * 1.2, -72]], ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.8 }); if (t < 8) dot(svg, ax.X(t), ax.Y(-60), 7, RED, c.surface);
      out.innerHTML = 'Absorption: ' + whole(A()) + ' m² of open window. Reverberation time: <strong>' + t.toFixed(1) + ' s</strong>.<br>' + (n > vol() / 3 ? 'That is rather a crush: more than one person for every three cubic metres. ' : '') + (t < 0.45 ? 'Dry as a wardrobe.' : t < 1.2 ? 'Good for speech.' : t < 1.65 ? 'Good for opera and chamber music.' : t < 2.4 ? 'Good for a symphony orchestra.' : t < 4 ? 'Speech becomes hard to follow.' : 'A cathedral. Speak slowly.') + NOTE + 'Sabine’s formula. A person counts as 0.5 m², the walls as a building with all-round surfaces of the chosen kind, and the air takes a little too. The tune is heard with this reverberation.</span>';
    }
    live(draw);
  }); };

  /* Figure: whisper */
  FIG['fig-sm9-whisper'] = function (figEl) { mk(figEl, function (q) {
    var e = 75, s = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm9-e', 'Shape', 0, 92, 1, e, '', function (v) { e = v; draw(); }); sld(ctr, 'sm9-s', 'Speaker moved by', 0, 40, 1, s, '', function (v) { s = v; draw(); }); var out = readout(q), a = 12;
    function draw() {
      var ex = e / 100, b = a * Math.sqrt(1 - ex * ex), f = a * ex, dx = s / 10; setVal(ctr, 'sm9-e', ex < 0.03 ? 'circle' : '24 × ' + (2 * b).toFixed(0) + ' m'); setVal(ctr, 'sm9-s', dx.toFixed(1) + ' m'); var c = C(), sc = Math.min((((w.clientWidth || q.clientWidth) - 30) / (2 * a)), 13.5), S = newSVG(w, q, Math.max(200, 2 * a * sc * 0.72 + 30) + (ex < 0.7 ? 2 * a * sc * 0.28 : 0), 'Rays in an elliptical hall'), svg = S.svg, fs = S.fs, H = +svg.getAttribute('viewBox').split(' ')[3], X = function (x) { return S.W / 2 + x * sc; }, Y = function (y) { return H / 2 - y * sc; }, src = [-f + dx * 0.6, dx * 0.8], N = 48, hit = 0, dirn = 0, i, LS = []; el('ellipse', { cx: X(0), cy: Y(0), rx: a * sc, ry: b * sc, fill: AMBER, 'fill-opacity': 0.07, stroke: c.ink2, 'stroke-width': 3 }, svg);
      for (i = 0; i < N; i++) { var t = 2 * Math.PI * (i + 0.5) / N, d = [Math.cos(t), Math.sin(t)], g = go(src, d), n = [g[0] / (a * a), g[1] / (b * b)], m = Math.hypot(n[0], n[1]); n = [n[0] / m, n[1] / m]; var u = 2 * (d[0] * n[0] + d[1] * n[1]), r = [d[0] - u * n[0], d[1] - u * n[1]], h = go(g, r), v = [f - g[0], -g[1]], al = v[0] * r[0] + v[1] * r[1], ds = Math.abs(v[0] * r[1] - v[1] * r[0]), ok = al > 0 && ds < 0.35; if (ok) { hit++; LS.push(Math.hypot(g[0] - src[0], g[1] - src[1]) + al); } line(svg, X(src[0]), Y(src[1]), X(g[0]), Y(g[1]), BLUE, 0.9, null); var E = ok ? [f, 0] : h; line(svg, X(g[0]), Y(g[1]), X(E[0]), Y(E[1]), ok ? RED : c.muted, ok ? 1.3 : 0.6); }
      dot(svg, X(src[0]), Y(src[1]), 7, BLUE, c.surface); dot(svg, X(f), Y(0), 8, GREEN, c.surface); var D = Math.max(0.5, Math.hypot(f - src[0], src[1])), fr = hit / N, gain = 10 * Math.log10(1 + fr * 4 * D / 0.7 * (D > 2 ? 1 : 0));
      out.innerHTML = '<strong>' + Math.round(100 * fr) + '%</strong> of the rays reach the listener (green) after one reflection.<br>' + (ex < 0.04 ? 'In a circle both foci coincide: you hear yourself from all sides.' : s === 0 ? 'All arrive after the same path of ' + (2 * a) + ' m, so at the same instant. A whisper becomes clear speech.' : fr > 0.5 ? 'A small shift is still forgiven.' : 'Out of focus: the sound is scattered over the room.') + NOTE + 'Seen from above. Blue: outward, red: rays that pass within 35 cm of the ear. Low tones do not follow rays so strictly.</span>';
      function go(p, d) { var A = d[0] * d[0] / (a * a) + d[1] * d[1] / (b * b), B = 2 * (p[0] * d[0] / (a * a) + p[1] * d[1] / (b * b)), C0 = p[0] * p[0] / (a * a) + p[1] * p[1] / (b * b) - 1, l = (-B + Math.sqrt(Math.max(0, B * B - 4 * A * C0))) / (2 * A); return [p[0] + l * d[0], p[1] + l * d[1]]; }
    }
    live(draw);
  }); };

  /* Figure: eigen */
  FIG['fig-sm9-eigen'] = function (figEl) { mk(figEl, function (q) {
    var f = 69, x = 50, y = 50, Lx = 2.5, Ly = 1.8, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm9-f', 'Tone', 40, 300, 1, f, 'Hz', function (v) { f = v; draw(); }); sld(ctr, 'sm9-x', 'Your place, along', 0, 100, 1, x, '%', function (v) { x = v; draw(); }); sld(ctr, 'sm9-y', 'Your place, across', 0, 100, 1, y, '%', function (v) { y = v; draw(); }); acts(ctr, ['▶ Hum it', '▶ Glide', 'Stop'], function (i) { if (i === 2) return hush(); if (i === 0) { var g = Math.min(1, amp(f, x / 100, y / 100) / 9); return play(mix([[f, 0.15 + g], [2 * f, 0.15 * amp(2 * f, x / 100, y / 100) / 9]]), 1.6); } var ph = 0, l = 0, G = []; for (var k = 0; k <= 260; k++) G.push(Math.min(1, amp(40 + k, x / 100, y / 100) / 9)); play(function (t) { var u = Math.min(259.9, 260 * t / 6), j = Math.floor(u); ph += (t - l) * (40 + u); l = t; return (0.06 + 0.9 * (G[j] + (u - j) * (G[j + 1] - G[j]))) * (Math.sin(2 * Math.PI * ph) + 0.25 * Math.sin(4 * Math.PI * ph)) / 1.3; }, 6); motion(6, function (t) { f = Math.round(40 + 260 * t / 6); setR(ctr, 'sm9-f', f); setVal(ctr, 'sm9-f', f + ' Hz'); draw(); }); }); var out = readout(q), MO = []; for (var i0 = 0; i0 < 7; i0++) for (var j0 = 0; j0 < 6; j0++) MO.push([i0, j0, 171.5 * Math.hypot(i0 / Lx, j0 / Ly), (i0 ? 2 : 1) * (j0 ? 2 : 1)]);
    function pr(f, u, v) { var re = 0, im = 0; MO.forEach(function (m) { var a = m[3] * Math.cos(m[0] * Math.PI * u) * Math.cos(m[1] * Math.PI * v), D = m[2] * m[2] - f * f, d = f * 9, q = D * D + d * d; re += a * D / q; im -= a * d / q; }); return [re * 9000, im * 9000]; } function amp(f, u, v) { var p = pr(f, u, v); return Math.hypot(p[0], p[1]); }
    function draw() {
      var big = (w.clientWidth || q.clientWidth) >= 560, c = C(), S = newSVG(w, q, big ? 260 : 420, 'Sound pressure in a small room'), svg = S.svg, fs = S.fs, W0 = big ? Math.min(300, S.W * 0.42) : Math.min(290, S.W - 30), H0 = W0 * Ly / Lx, x0 = big ? 16 : (S.W - W0) / 2, y0 = big ? 16 : 8, nx = 25, ny = 18, i, j, V = [], mx = 6; for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) V.push(amp(f, (i + 0.5) / nx, (j + 0.5) / ny)); mx = Math.max(4, maxOf(V)); V.forEach(function (v, k) { var i = Math.floor(k / ny), j = k % ny; tile(svg, x0 + i * W0 / nx, y0 + H0 - (j + 1) * H0 / ny, W0 / nx, H0 / ny, RED, 0.03 + 0.85 * v / mx); }); el('rect', { x: x0, y: y0, width: W0, height: H0, fill: 'none', stroke: c.ink2, 'stroke-width': 3 }, svg); dot(svg, x0 + W0 * x / 100, y0 + H0 * (1 - y / 100), 7, GREEN, c.surface); txt(svg, x0 + W0 / 2, y0 + H0 + 18, '2.5 m × 1.8 m, from above', { size: fs(10), fill: c.muted });
      var o = big ? { L: x0 + W0 + 56, R: S.W - 14, T: 16, B: 210 } : { L: 40, R: S.W - 12, T: y0 + H0 + 42, B: 376 }, ax = axes(svg, c, fs, ext(o, { x0: 40, x1: 300, y0: 8, y1: 27, xl: 'hertz', yl: 'loudness at your place', xt: [50, 100, 150, 200, 250, 300].map(function (v) { return [v, String(v)]; }), yt: [] })), g = clipO(svg, o), P = []; for (i = 40; i <= 300; i += 1) P.push([i, Math.min(26, 10 * Math.log10(1 + 20 * amp(i, x / 100, y / 100)))]); poly(g, P, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.2 }); vline(svg, ax, o, f, RED);
      var m = MO.reduce(function (p, m) { return Math.abs(m[2] - f) < Math.abs(p[2] - f) ? m : p; }), a = amp(f, x / 100, y / 100), av = 0; V.forEach(function (v) { av += v / V.length; }); out.innerHTML = 'Nearest resonance: <strong>' + Math.round(m[2]) + ' Hz</strong> (' + m[0] + ' half-waves along, ' + m[1] + ' across). ' + (Math.abs(m[2] - f) < 4 ? 'You are on it.' : '') + '<br>' + (a > 1.4 * av ? '<strong>Loud</strong> at your place.' : a < 0.5 * av ? '<strong>Quiet</strong> at your place, though the tone fills the rest of the room.' : 'Average at your place.') + ' ' + ((x < 8 || x > 92) && (y < 8 || y > 92) ? 'In a corner every resonance is strong.' : 'Try a corner.') + NOTE + 'The sound comes from one corner. Hard walls, floor and ceiling left out. Small loudspeakers hardly play the lowest tones: use headphones.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-sm9'] = function (figEl) { quiz(figEl, [
    ['What was Sabine’s most important tool?', 'Seat cushions', 'A microphone', 'A computer', 'A violin', 'With them he changed the absorption step by step.'],
    ['What is reverberation time?', 'The time for a fall of 60 decibels', 'The time until the first echo', 'The length of a piece of music', 'The time a wall needs to swing', 'Defined after the source has stopped.'],
    ['What is Sabine’s formula?', 'T = 0.16 V/A', 'T = V × A', 'T = A/V', 'T = 343/L', 'Volume by absorption area.'],
    ['Which reverberation suits a symphony?', 'About 2 seconds', '0.2 seconds', '10 seconds', 'None', 'Speech needs less, organ music more.'],
    ['When do we hear a reflection as an echo?', 'If it comes more than about 50 ms late', 'Always', 'Only outdoors', 'If it is higher', 'Earlier ones melt with the direct sound.'],
    ['Why do good halls have thick seats?', 'So that they sound alike full and empty', 'To save money', 'To make them louder', 'They look better', 'A seat then takes as much as a person.'],
    ['What happens at the focus of an elliptical hall?', 'Sound from the other focus arrives from all sides at once', 'Silence', 'The pitch rises', 'Nothing special', 'All paths have the same length.'],
    ['Why does the voice sound good in the bathroom?', 'Hard walls and resonances at low notes', 'The water amplifies it', 'The air is thinner', 'The mirror', 'A small room is a pipe in three directions.'],
    ['Where in a small room is the bass strongest?', 'In the corners', 'In the middle', 'At the ceiling lamp', 'Everywhere alike', 'There every standing wave has its greatest pressure.'],
    ['What gives a feeling of space in a hall?', 'Early sound from the sides', 'Sound from the front alone', 'No reflections', 'A very late echo', 'It reaches the two ears differently.']
  ]); };
})();
