/* ==========================================================================
   RNLearn — Money, Risk and Time: The Mathematics of Finance | What Is a Company Worth?, Part 4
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

  /* Finance series helpers */
  function box(svg, x, y, w, h, col, op, st) { return el('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), fill: col, 'fill-opacity': op === undefined ? 1 : op, stroke: st || 'none' }, svg); }
  function line(svg, x1, y1, x2, y2, col, w, da) { return el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': w || 1.5, 'stroke-dasharray': da || 'none' }, svg); }
  function shape(svg, P, attrs) { var a = { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') }; for (var k in attrs) a[k] = attrs[k]; return el('polygon', a, svg); }
  function clipO(svg, o) { return clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); }
  function lg(v) { return Math.log(v) / Math.LN10; }
  function maxOf(a) { var m = -Infinity, i; for (i = 0; i < a.length; i++) if (a[i] > m) m = a[i]; return m; }
  function minOf(a) { var m = Infinity, i; for (i = 0; i < a.length; i++) if (a[i] < m) m = a[i]; return m; }
  function median(a) { var b = Array.from(a).sort(function (x, y) { return x - y; }), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; }
  // money in euros: whole above 100, cents below; millions and more in words
  function eur(v) { var a = Math.abs(v), s = v < 0 ? '−' : ''; if (a >= 1e12) return s + '€' + sci(a, 2); if (a >= 1e9) return s + '€' + p2(a / 1e9) + ' billion'; if (a >= 1e6) return s + '€' + p2(a / 1e6) + ' million'; return s + '€' + (a >= 100 ? Math.round(a).toLocaleString('en-GB') : a.toFixed(2)); }
  // short labels for money on an axis
  function mTicks(a, b, n) { return niceTicks(a, b, n).map(function (t) { var v = t[0], w = Math.abs(v), f = function (x) { return String(Number(x.toPrecision(4))).replace('-', '−'); }; return [v, w >= 1e6 ? f(v / 1e6) + 'm' : w >= 1e4 ? f(v / 1e3) + 'k' : f(v)]; }); }
  // a row of buttons that can each be on or off
  function toggles(ctr, names, on, cb) { var row = div('', ctr); row.style.cssText = ROW_CSS; return names.map(function (n, i) { var b = btn(n, row); b.classList.toggle('active', !!on[i]); b.addEventListener('click', function () { on[i] = on[i] ? 0 : 1; b.classList.toggle('active', !!on[i]); cb(); }); return b; }); }
  // a row of plain buttons
  function acts(ctr, names, cb) { var row = div('', ctr); row.style.cssText = ROW_CSS; return names.map(function (n, i) { var b = btn(n, row); b.addEventListener('click', function () { cb(i); }); return b; }); }
  /* Series map */
  var SER_PART = 4;
  var SER_SLUGS = ['money-now-or-later', 'the-true-cost-of-a-loan', 'lending-to-a-government', 'what-is-a-company-worth', 'the-drunkards-walk-of-prices', 'eggs-in-many-baskets', 'how-much-to-bet', 'the-right-to-buy', 'when-everyone-runs', 'can-you-beat-the-market'];
  var SER_PARTS = [
    ['Money Now or Money Later', 'Interest, compounding, and what a future payment is worth today.'],
    ['The True Cost of a Loan', 'Instalments, and why the first years are mostly interest.'],
    ['Lending to a Government', 'Bonds, and why their price falls when interest rates rise.'],
    ['What Is a Company Worth?', 'Shares, dividends, and the difference between price and value.'],
    ['The Drunkard’s Walk of Prices', 'Random walks, a forgotten thesis and wild days.'],
    ['Don’t Put All Your Eggs in One Basket', 'What spreading can do against risk, and what it cannot.'],
    ['How Much to Bet', 'Why even a good bet can ruin you.'],
    ['The Right to Buy', 'Options, hedging, and a formula from the physics of heat.'],
    ['When Everyone Runs', 'Bank runs, borrowed money, bubbles and crashes.'],
    ['Can You Beat the Market?', 'Luck, skill, fees and tests that fool their makers.']
  ];
  var SER_SHORT = ['Time', 'Loans', 'Bonds', 'Shares', 'Walks', 'Baskets', 'Bets', 'Options', 'Runs', 'Luck'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: money and time (Parts 1–2).'], [2, '#0d9488', 'Teal: lending and owning (3–4).'], [4, '#d97706', 'Amber: chance (5–8).'], [8, '#b91c1c', 'Red: people in crowds (9–10).']];
  FIG['fig-fn-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Markets', color: '#0d9488' }, { name: 'Theory', color: '#2563eb' }, { name: 'Counting', color: '#d97706' }];
  var EVENTS = [
    { year: '1602', icon: '⛵', era: 0, sec: 1, title: 'A book lies open', text: 'The Dutch East India Company lets everyone sign up for shares, which can be sold on.' },
    { year: '1609', icon: '🐻', era: 0, sec: 1, title: 'Betting on a fall', text: 'Isaac Le Maire sells shares that he does not own. The next year such sales are forbidden.' },
    { year: '1610', icon: '🌶️', era: 0, sec: 1, title: 'Paid in spice', text: 'The company pays its first dividend, partly in mace.' },
    { year: '1938', icon: '🐄', era: 1, sec: 4, title: 'A cow for her milk', text: 'John Burr Williams defines the value of a share by its dividends.' },
    { year: '1959', icon: '➗', era: 1, sec: 4, title: 'The short formula', text: 'Myron Gordon publishes his work on dividends, growth and price.' },
    { year: '1981', icon: '🎢', era: 2, sec: 6, title: 'Too much movement', text: 'Robert Shiller shows that prices swing far more than the dividends that follow.' },
    { year: '2018', icon: '🏆', era: 2, sec: 7, title: 'Four in a hundred', text: 'Hendrik Bessembinder finds that a few shares account for the whole gain of the market.' }
  ];
  FIG['fig-fn4-timeline'] = function (figEl) {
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
  /* Figure: book */
  FIG['fig-fn4-book'] = function (figEl) { mk(figEl, function (q) {
    var side = 0, thin = 0, n = 600, w = div('', q), ctr = div('fig-controls', q), s1 = buttons(ctr, ['Buy', 'Sell'], function (i) { side = i; draw(); }), s2 = buttons(ctr, ['Quiet market', 'Nervous market'], function (i) { thin = i; draw(); }); sld(ctr, 'fn4-n', 'Your order', 0, 3000, 50, n, ' shares', function (v) { n = v; draw(); }); var out = readout(q), V = [200, 320, 450, 380, 620, 540, 700, 660, 810, 900], B = [260, 300, 400, 520, 470, 690, 610, 780, 740, 880];
    function draw() {
      s1(side); s2(thin); var f = thin ? 0.3 : 1, A = V.map(function (v, i) { return [100.1 + 0.1 * i * (1 + thin), v * f]; }), D = B.map(function (v, i) { return [99.9 - 0.1 * i * (1 + thin), v * f]; }), L = side ? D : A, left = n, cost = 0, last = null, E = L.map(function (o) { var t = Math.min(left, o[1]); left -= t; cost += t * o[0]; if (t > 0) last = o[0]; return t; }), got = n - left;
      var c = C(), S = newSVG(w, q, 300, 'Orders waiting to buy and to sell at each price'), svg = S.svg, fs = S.fs, x0 = 98 , x1 = 102, o = wide({ L: 50, R: S.W - 14, T: 34, B: 252, x0: x0 - 0.1, x1: x1 + 0.1, y0: 0, y1: 950, xl: 'price in euros', yl: 'shares waiting' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(98, 102, 4), yt: niceTicks(0, 900, 3) })), bw = (ax.X(0.2) - ax.X(0)) * (thin ? 0.8 : 0.42);
      [[D, BLUE, side], [A, RED, !side]].forEach(function (p) { p[0].forEach(function (z, i) { var e = p[2] ? E[i] : 0, x = ax.X(z[0]) - bw / 2; box(svg, x, ax.Y(z[1]), bw, o.B - ax.Y(z[1]), p[1], 0.65); if (e > 0) { box(svg, x, ax.Y(z[1]), bw, ax.Y(z[1] - e) - ax.Y(z[1]), c.surface, 0.8); el('rect', { x: x, y: ax.Y(z[1]), width: bw, height: ax.Y(z[1] - e) - ax.Y(z[1]), fill: 'none', stroke: p[1], 'stroke-dasharray': '3 2' }, svg); } }); });
      txt(svg, ax.X(99), 22, 'want to buy', { size: fs(10.5), fill: BLUE, weight: 700 }); txt(svg, ax.X(101), 22, 'want to sell', { size: fs(10.5), fill: RED, weight: 700 }); if (last) { arrow(svg, ax.X(100), 40, ax.X(last), 40, AMBER, 2.2, 7); }
      out.innerHTML = got ? 'You ' + (side ? 'sell' : 'buy') + ' ' + Math.round(got).toLocaleString('en-GB') + ' shares for <strong>' + (cost / got).toFixed(2) + '</strong> euros on average. The last one goes at <strong>' + last.toFixed(2) + '</strong>.<br>Your haste cost ' + eur(Math.abs(cost - 100 * got)) + ' compared with a price of 100.' + (left > 0.5 ? ' For ' + Math.round(left) + ' shares there was <strong>nobody left</strong>.' : '') : 'No order, no trade. The highest bid and the lowest offer do not meet.'; out.innerHTML += NOTE + 'Dashed: what your order takes away. The arrow shows how far the price has moved.</span>';
    }
    live(draw);
  }); };

  /* Figure: stairs */
  FIG['fig-fn4-stairs'] = function (figEl) { mk(figEl, function (q) {
    var g = 3, r = 7, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn4-g', 'Growth of the dividend', 0, 7, 0.25, g, '% a year', function (v) { g = v; draw(); }); sld(ctr, 'fn4-r', 'The rate you ask for', 3, 12, 0.25, r, '% a year', function (v) { r = v; draw(); }); var out = readout(q);
    function draw() {
      var N = 60, V = [], t, a = (1 + g / 100) / (1 + r / 100); for (t = 1; t <= N; t++) V.push(4 / (1 + r / 100) * Math.pow(a, t - 1)); var ok = r > g + 1e-9, P = ok ? 400 / (r - g) : Infinity, ten = ok ? 1 - Math.pow(a, 10) : 0, rest = ok ? Math.pow(a, N) : 1, top = Math.max(4, maxOf(V)) * 1.08;
      var c = C(), S = newSVG(w, q, 290, 'Present value of the dividend of each year'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 20, B: 242, x0: 0, x1: N, y0: 0, y1: top, xl: 'year', yl: 'euros, value today' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, N, 6), yt: niceTicks(0, top, 4) })), bw = (o.R - o.L) / N;
      V.forEach(function (v, i) { box(svg, ax.X(i) + bw * 0.1, ax.Y(v), bw * 0.8, o.B - ax.Y(v), i < 10 ? BLUE : TEAL, i < 10 ? 0.85 : 0.6); }); vleg(svg, [[BLUE, 'the first ten years'], [TEAL, 'later years']], o.R - (S.W < 500 ? 130 : 165), o.T + 22, fs, c.ink2);
      out.innerHTML = ok ? 'All dividends together are worth <strong>' + eur(P) + '</strong> today.<br>The first ten years make up ' + Math.round(100 * ten) + '%. ' + (rest > 0.005 ? Math.round(100 * rest) + '% comes only after year 60.' : 'After year 60 hardly anything comes.') : 'The dividend grows as fast as you discount, or faster. The sum has <strong>no end</strong>.<br>No company can grow faster than everything else for ever, so the assumption is wrong.'; out.innerHTML += NOTE + 'Next year’s dividend is 4 euros. One point more growth would make ' + (r - g > 1.001 ? eur(400 / (r - g - 1)) + ' of it' : 'the sum endless') + '.</span>';
    }
    live(draw);
  }); };

  /* Figure: expect */
  FIG['fig-fn4-expect'] = function (figEl) { mk(figEl, function (q) {
    var m = 40, T = 10, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn4-m', 'Price', 8, 100, 1, m, ' × yearly profit', function (v) { m = v; draw(); }); sld(ctr, 'fn4-T', 'Fast growth lasts', 3, 20, 1, T, ' years', function (v) { T = v; draw(); }); var out = readout(q), r = 0.08, gl_ = 0.02;
    function val(g) { var s = 0, t; for (t = 1; t <= T; t++) s += Math.pow((1 + g) / (1 + r), t); return s + Math.pow((1 + g) / (1 + r), T) * (1 + gl_) / (r - gl_); }
    function draw() {
      var lo = -0.5, hi = 2, k; for (k = 0; k < 60; k++) { var g = (lo + hi) / 2; if (val(g) > m) hi = g; else lo = g; } g = lo; var N = 20, E = [], F = [], t; for (t = 0; t <= N; t++) { E.push(t <= T ? Math.pow(1 + g, t) : Math.pow(1 + g, T) * Math.pow(1 + gl_, t - T)); F.push(Math.pow(1 + gl_, t)); } var top = Math.max(2, maxOf(E)) * 1.08;
      var c = C(), S = newSVG(w, q, 290, 'Profits that the price assumes'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 20, B: 242, x0: -0.5, x1: N + 0.5, y0: 0, y1: top, xl: 'years from now', yl: 'yearly profit, today = 1' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, N, 5), yt: niceTicks(0, top, 5) })), bw = (o.R - o.L) / (N + 1);
      E.forEach(function (v, i) { box(svg, ax.X(i) - bw * 0.38, ax.Y(v), bw * 0.76, o.B - ax.Y(v), i && i <= T ? BLUE : TEAL, 0.7); }); poly(svg, F.map(function (v, i) { return [i, v]; }), ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 2.4 }); vleg(svg, [[BLUE, 'fast growth'], [AMBER, 'steady business, 2% a year']], o.L + 12, o.T + 8, fs, c.ink2);
      out.innerHTML = 'For this price to be right, profits must ' + (g >= 0 ? 'grow' : 'shrink') + ' by <strong>' + (100 * Math.abs(g)).toFixed(1) + '% a year</strong> for ' + T + ' years.<br>Then they are ' + p2(Math.pow(1 + g, T)) + ' times today’s.' + (g > 0.25 ? ' Very few companies have ever managed that.' : g < gl_ ? ' The market expects less than steady business.' : '') + NOTE + 'Assumed: the owners ask for 8% a year, can take out the whole profit, and after the fast years growth is 2%. A steady business would then cost 17 times its profit.</span>';
    }
    live(draw);
  }); };

  /* Figure: moods */
  FIG['fig-fn4-moods'] = function (figEl) { mk(figEl, function (q) {
    var s = 0.25, seed = 4, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn4-s', 'Strength of the moods', 0, 60, 5, 25, '%', function (v) { s = v / 100; draw(); }); acts(ctr, ['Another century'], function () { seed++; draw(); }); var out = readout(q);
    function draw() {
      var r = warm(seed), N = 160, D = [4], i, x = 0, u = 0; for (i = 1; i <= N; i++) { u = 0.95 * u + 0.09 * gauss(r); D.push(4 * Math.pow(1.02, i) * Math.exp(u)); } var V = new Array(N + 1); V[N] = D[N] * 1.02 / 0.04; for (i = N - 1; i >= 0; i--) V[i] = (V[i + 1] + D[i + 1]) / 1.06; var P = [], ph = Math.exp(-1 / 6), k = Math.sqrt(1 - ph * ph); x = gauss(r); for (i = 0; i <= 100; i++) { P.push(V[i] * Math.exp(s * x)); x = ph * x + k * gauss(r); }
      var Tn = function (a) { return a.slice(0, 101).map(function (v, i) { return v / Math.pow(1.02, i); }); }, v = Tn(V), p = Tn(P), dd = Tn(D).map(function (z) { return 25 * z; }), hi = Math.max(160, maxOf(p.concat(dd)) * 1.28), sd = function (a) { var l = []; for (var j = 1; j < a.length; j++) l.push(Math.log(a[j] / a[j - 1])); var m = l.reduce(function (z, y) { return z + y; }, 0) / l.length; return Math.sqrt(l.reduce(function (z, y) { return z + (y - m) * (y - m); }, 0) / l.length); };
      var c = C(), S = newSVG(w, q, 300, 'Price and later known value over a hundred years'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 252, x0: 0, x1: 100, y0: 0, y1: hi, xl: 'years', yl: 'euros, long-term growth removed' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 100, 5), yt: niceTicks(0, hi, 5) })), g = clipO(svg, o);
      [[p, RED, 1.8], [v, BLUE, 2.6], [dd, GREEN, 1.6]].forEach(function (z) { poly(g, z[0].map(function (y, i) { return [i, y]; }), ax.X, ax.Y, { stroke: z[1], 'stroke-width': z[2] }); }); vleg(svg, [[RED, 'price'], [BLUE, 'value, known afterwards'], [GREEN, 'dividend × 25']], o.L + 12, o.T + 6, fs, c.ink2); var a = sd(p), b = sd(v), mx = 0, mn = 9; p.forEach(function (y, i) { mx = Math.max(mx, y / v[i]); mn = Math.min(mn, y / v[i]); });
      out.innerHTML = 'From year to year the value moves by ' + (100 * b).toFixed(1) + '%, the price by <strong>' + (100 * a).toFixed(1) + '%</strong>, ' + (a / b).toFixed(a / b < 9.95 ? 1 : 0) + ' times as much.<br>At its dearest the share cost ' + p2(mx) + ' times its value, at its cheapest ' + p2(mn) + ' times.' + NOTE + 'An invented market. Even with strong moods the price keeps coming back to the value, but it often takes years.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-fn4'] = function (figEl) { quiz(figEl, [
    ['Who fixes the price of a share?', 'Buyers and sellers whose orders meet', 'The state', 'The company', 'The newspaper', 'The price in the news is that of the last trade.'],
    ['What happens with a very large order to buy?', 'It uses up the cheap offers and drives the price up', 'It lowers the price', 'It is always refused', 'Nothing', 'One eats one’s way up the list.'],
    ['What is a share worth according to Williams?', 'The sum of all future dividends, discounted', 'The price of the factory', 'The highest price of the year', 'The number of employees', 'Only the dividends really come out of the company.'],
    ['Dividend 4 euros, rate 7%, growth 3%. What is the value?', '100 euros', '40 euros', '57 euros', '133 euros', '4 divided by 0.04.'],
    ['Why do experts disagree about the value?', 'Small differences in growth change it greatly', 'They cannot calculate', 'Dividends are secret', 'Shares have no price', 'What counts is the difference between rate and growth.'],
    ['A company reports a record profit and its share falls. How can this be?', 'Even more had been expected', 'The report was printed badly', 'Profits do not matter', 'Shares always fall in the evening', 'The price already contained the expectation.'],
    ['What did Robert Shiller find in 1981?', 'Prices swing far more than later dividends', 'Prices never change', 'Dividends swing more than prices', 'Shares are worthless', 'Five to thirteen times too much.'],
    ['Where does the money go when you buy a share on the market?', 'To the previous owner', 'To the company', 'To the state', 'It disappears', 'The company gets money only for new shares.'],
    ['Which shares account for the whole gain of the American market since 1926?', 'About 4% of them', 'About half', 'Almost all of them equally', 'Those with the longest names', 'Most earned less than safe loans to the state.'],
    ['What was new about the company of 1602?', 'Its shares could be sold on easily', 'It had ships', 'It made profits', 'It belonged to the king', 'So a stock market came into being.']
  ]); };
})();
