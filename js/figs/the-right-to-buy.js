/* ==========================================================================
   RNLearn — Money, Risk and Time: The Mathematics of Finance | The Right to Buy, Part 8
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
  var SER_PART = 8;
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
  var ERAS = [{ name: 'Contracts', color: '#7c3aed' }, { name: 'The formula', color: '#2563eb' }, { name: 'Limits', color: '#dc2626' }];
  var EVENTS = [
    { year: '6th century BC', icon: '🫒', era: 0, sec: 1, title: 'The olive presses', text: 'According to Aristotle, Thales reserves the presses in winter and makes a fortune in autumn.' },
    { year: '1900', icon: '🎓', era: 1, sec: 6, title: 'A first formula', text: 'Louis Bachelier calculates the prices of options in Paris and meets the equation of heat.' },
    { year: '1973', icon: '🧮', era: 1, sec: 5, title: 'Black, Scholes and Merton', text: 'They hedge away the risk and find the price. In the same year an exchange for options opens in Chicago.' },
    { year: '1979', icon: '🌿', era: 1, sec: 4, title: 'Two futures', text: 'Cox, Ross and Rubinstein explain the idea with a tree of small steps.' },
    { year: '1987', icon: '😨', era: 2, sec: 6, title: 'A smile of fear', text: 'After the crash, protection against a crash costs more than the formula says.' },
    { year: '1997', icon: '🏅', era: 1, sec: 7, title: 'Nobel Prize', text: 'Scholes and Merton are honoured. Black had died in 1995.' },
    { year: '1998', icon: '💥', era: 2, sec: 7, title: 'No buyers', text: 'The fund of the two laureates collapses when everybody wants to sell at the same time.' }
  ];
  FIG['fig-fn8-timeline'] = function (figEl) {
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
  function Phi(x) { return 1 - Qf(x); }
  // Black–Scholes without interest: {c: call, d: delta}
  function bs(S, K, s, T) { if (T <= 1e-9 || s <= 0) return { c: Math.max(0, S - K), d: S > K ? 1 : 0 }; if (S <= 0) return { c: 0, d: 0 }; var v = s * Math.sqrt(T), a = Math.log(S / K) / v + v / 2; return { c: S * Phi(a) - K * Phi(a - v), d: Phi(a) }; }
  /* Figure: kink */
  FIG['fig-fn8-kink'] = function (figEl) { mk(figEl, function (q) {
    var put = 0, sell = 0, K = 100, x = 115, w = div('', q), ctr = div('fig-controls', q), s1 = buttons(ctr, ['Call: right to buy', 'Put: right to sell'], function (i) { put = i; draw(); }), s2 = buttons(ctr, ['You bought it', 'You sold it'], function (i) { sell = i; draw(); }); sld(ctr, 'fn8-K', 'Strike price', 80, 120, 1, K, ' €', function (v) { K = v; draw(); }); sld(ctr, 'fn8-x', 'Share on the last day', 50, 150, 1, x, ' €', function (v) { x = v; draw(); }); var out = readout(q);
    function draw() {
      s1(put); s2(sell); var c0 = bs(100, K, 0.2, 1).c, P = put ? c0 - 100 + K : c0, sg = sell ? -1 : 1, f = function (s) { return sg * (Math.max(0, put ? K - s : s - K) - P); }, c = C(), S = newSVG(w, q, 300, 'Profit of an option on its last day against the share price'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 252, x0: 50, x1: 150, y0: sell ? -52 : -32, y1: sell ? 32 : 52, xl: 'share on the last day, euros', yl: 'your profit, euros' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(50, 150, 5), yt: niceTicks(o.y0, o.y1, 5) })), g = clipO(svg, o), i, be = put ? K - P : K + P;
      var A = [], B = []; for (i = 0; i <= 200; i++) { var s = 50 + i / 2; A.push([s, f(s)]); } var pos = [[50, 0]].concat(A.map(function (p) { return [p[0], Math.max(0, p[1])]; })).concat([[150, 0]]), neg = [[50, 0]].concat(A.map(function (p) { return [p[0], Math.min(0, p[1])]; })).concat([[150, 0]]); shape(g, pos.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }), { fill: GREEN, 'fill-opacity': 0.2 }); shape(g, neg.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }), { fill: RED, 'fill-opacity': 0.2 });
      line(svg, o.L, ax.Y(0), o.R, ax.Y(0), c.muted, 1.2); vline(svg, ax, o, K, c.faint); poly(g, A, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.8 }); var y = f(x); dot(svg, ax.X(x), Math.max(o.T, Math.min(o.B, ax.Y(y))), 6, y >= 0 ? GREEN : RED, c.surface); var used = put ? x < K : x > K;
      out.innerHTML = 'Premium: ' + eur(P) + '. The share ends at ' + x + ': the right is ' + (used ? 'used' : 'worthless') + '. You ' + (y >= 0 ? 'gain' : 'lose') + ' <strong>' + eur(Math.abs(y)) + '</strong>.<br>' + (sell ? 'At best you keep the premium. At worst you lose ' + (put ? 'up to ' + eur(K - P) + '.' : '<strong>without limit</strong>.') : 'At worst you lose the premium. The gain begins ' + (put ? 'below ' : 'above ') + be.toFixed(2) + ' euros.') + NOTE + 'The premium is that of the formula for a share at 100 euros, a volatility of 20% and one year.</span>';
    }
    live(draw);
  }); };

  /* Figure: two */
  FIG['fig-fn8-two'] = function (figEl) { mk(figEl, function (q) {
    var U = 120, D = 90, p = 50, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn8-U', 'Good future', 102, 160, 1, U, ' €', function (v) { U = v; draw(); }); sld(ctr, 'fn8-D', 'Bad future', 50, 98, 1, D, ' €', function (v) { D = v; draw(); }); sld(ctr, 'fn8-p', 'Chance of the good one', 5, 95, 5, p, '%', function (v) { p = v; draw(); }); var out = readout(q);
    function draw() {
      var d = (U - 100) / (U - D), L = d * D, P = 100 * d - L, c = C(), S = newSVG(w, q, 300, 'Two futures of a share and the hedge'), svg = S.svg, fs = S.fs, nar = S.W < 560, W = Math.min(S.W, 760), x0 = (S.W - W) / 2, bw = nar ? W * 0.36 : 230, lx = x0 + 8, rx = x0 + W - bw - 8, card = function (x, y, h, col, L) { el('rect', { x: x, y: y, width: bw, height: h, rx: 8, fill: col, 'fill-opacity': 0.1, stroke: col }, svg); L.forEach(function (t, i) { txt(svg, x + bw / 2, y + 20 + i * 19, t[0], { size: fs(nar ? 9 : 10.5), fill: t[1] || c.ink2, weight: t[2] ? 700 : 400 }); }); };
      var f = function (v) { return v.toFixed(2).replace('-', '−'); }; card(lx, 92, 118, BLUE, [['today: 100.00', c.ink, 1], [f(d) + ' share: ' + f(100 * d)], ['loan: −' + f(L)], ['own money needed:'], [f(P), BLUE, 1]]); card(rx, 10, 118, GREEN, [['share: ' + f(U), c.ink, 1], [f(d) + ' share: ' + f(d * U)], ['loan back: −' + f(L)], ['left over: ' + f(d * U - L), GREEN, 1], [(nar ? 'owed: ' : 'owed to the buyer: ') + f(U - 100)]]); card(rx, 174, 118, RED, [['share: ' + f(D), c.ink, 1], [f(d) + ' share: ' + f(d * D)], ['loan back: −' + f(L)], ['left over: ' + f(0), RED, 1], [(nar ? 'owed: ' : 'owed to the buyer: ') + f(0)]]);
      var a = lx + bw + 5, b = rx - 7; arrow(svg, a, 140, b, 74, GREEN, 1 + 4 * p / 100, 9); arrow(svg, a, 162, b, 228, RED, 1 + 4 * (1 - p / 100), 9); txt(svg, (a + b) / 2, 92, p + '%', { size: fs(10.5), fill: GREEN, weight: 700 }); txt(svg, (a + b) / 2, 222, (100 - p) + '%', { size: fs(10.5), fill: RED, weight: 700 });
      out.innerHTML = 'The right to buy at 100 costs <strong>' + eur(P) + '</strong>, whatever the chance.<br>The average payout would be ' + eur(p / 100 * (U - 100)) + '. Whoever asked for that instead would ' + (Math.abs(p / 100 * (U - 100) - P) < 0.005 ? 'happen to be right.' : p / 100 * (U - 100) > P ? 'be undercut by somebody with this trick.' : 'give money away to somebody with this trick.') + NOTE + 'Buy ' + f(d) + ' of a share, borrow ' + eur(L) + '. In both futures exactly what is owed is left over. Without interest.</span>';
    }
    live(draw);
  }); };

  /* Figure: hedge */
  FIG['fig-fn8-hedge'] = function (figEl) { mk(figEl, function (q) {
    var NS = [4, 12, 52, 250], m = 1, seed = 5, k = 12, s = 0.2, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['4 steps', '12 steps', '52 steps', '250 steps'], function (i) { m = i; k = NS[m]; draw(); }), B = acts(ctr, ['Next step', 'To the end', 'New year'], function (i) { var n = NS[m]; if (i === 0) k = k >= n ? 0 : k + 1; else if (i === 1) k = n; else { seed++; k = 0; } draw(); }), out = readout(q);
    function path(r, n) { var P = [100], sd = s / Math.sqrt(1000), x = Math.log(100), i; for (i = 1; i <= 1000; i++) { x += sd * gauss(r) - sd * sd / 2; P.push(Math.exp(x)); } return P; }
    function run(P, n, upto) { var cash = bs(100, 100, s, 1).c, d = 0, i, H = [], pr = cash; for (i = 0; i <= upto; i++) { var S = P[Math.round(i * 1000 / n)], e = i === n ? 0 : bs(S, 100, s, 1 - i / n).d; if (i === n) { cash += d * S - Math.max(0, S - 100); H.push([i / n, d]); d = 0; } else { cash -= (e - d) * S; d = e; H.push([i / n, d]); } } return { cash: cash, d: d, H: H, pr: pr }; }
    var hc = {}; function errs(n) { if (hc[n]) return hc[n]; var r = warm(77), E = [], j, t; for (j = 0; j < 400; j++) { var P = [100], x = Math.log(100), sd = s / Math.sqrt(n), cash = bs(100, 100, s, 1).c, d = 0, S = 100; for (t = 0; t < n; t++) { var e = bs(S, 100, s, 1 - t / n).d; cash -= (e - d) * S; d = e; x += sd * gauss(r) - sd * sd / 2; S = Math.exp(x); } E.push(cash + d * S - Math.max(0, S - 100)); } return hc[n] = E; }
    function draw() {
      set(m); var n = NS[m]; k = Math.min(k, n); var P = path(warm(seed), n), Z = run(P, n, k), E = errs(n), c = C(), S = newSVG(w, q, 380, 'Share price, number of shares held and the remainder of the hedge'), svg = S.svg, fs = S.fs, i, T = Math.round(k * 1000 / n), hi = Math.max(112, maxOf(P)) * 1.03, lo = Math.min(88, minOf(P)) * 0.97, st = S.W < 560, W = Math.min(S.W, 860), x0 = (S.W - W) / 2, R = st ? S.W - 14 : x0 + W * 0.66;
      var o = { L: x0 + 50, R: R, T: 14, B: 160, x0: 0, x1: 1, y0: lo, y1: hi, yl: 'share, euros' }, ax = axes(svg, c, fs, ext(o, { xt: [], yt: niceTicks(lo, hi, 4) })); hline(svg, ax, o, 100, c.muted); poly(svg, P.slice(0, T + 1).filter(function (v, i) { return i % 4 === 0 || i === T; }).map(function (v, i, a) { return [i === a.length - 1 ? T / 1000 : i * 4 / 1000, v]; }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 1.8 }); for (i = 0; i <= k && n <= 52; i++) dot(svg, ax.X(i / n), ax.Y(P[Math.round(i * 1000 / n)]), 2.6, BLUE, 'none');
      var o2 = { L: x0 + 50, R: R, T: 184, B: st ? 262 : 330, x0: 0, x1: 1, y0: 0, y1: 1.05, xl: 'time in years', yl: 'shares held' }, a2 = axes(svg, c, fs, ext(o2, { xt: niceTicks(0, 1, 5), yt: niceTicks(0, 1, 2) })), Q = []; Z.H.forEach(function (h, i) { var nx = i + 1 < Z.H.length ? Z.H[i + 1][0] : h[0]; Q.push([h[0], h[1]], [nx, h[1]]); }); poly(svg, Q, a2.X, a2.Y, { stroke: GREEN, 'stroke-width': 2 });
      var M = 9, h = hist(E.map(function (e) { return Math.max(-M + 0.01, Math.min(M - 0.01, e)); }), -M, M, 36), o3 = st ? { L: x0 + 50, R: R, T: 326, B: 360 } : { L: x0 + W * 0.66 + 56, R: x0 + W - 12, T: 40, B: 330 }; o3.x0 = -M; o3.x1 = M; o3.y0 = 0; o3.y1 = maxOf(h) * 1.08; var a3 = axes(svg, c, fs, ext(o3, { xt: niceTicks(-8, 8, 4), yt: [], xl: st ? '' : 'left over, euros' })); bars(svg, a3, h, -M, M, 1, AMBER, 0.75); txt(svg, (o3.L + o3.R) / 2, o3.T - 8, 'what is left in 400 years', { size: fs(9.5), fill: c.ink2 }); if (k === n) { var xe = a3.X(Math.max(-M, Math.min(M, Z.cash))); line(svg, xe, o3.T, xe, o3.B, RED, 2.2); }
      var Sn = P[T], sd = Math.sqrt(E.reduce(function (a, b) { return a + b * b; }, 0) / E.length); out.innerHTML = (k < n ? (k ? 'Step ' + k + ' of ' + n : 'Start') + ': the share stands at ' + Sn.toFixed(2) + '. You now hold <strong>' + Z.d.toFixed(2) + '</strong> shares and ' + (Z.cash < 0 ? 'owe ' : 'have ') + eur(Math.abs(Z.cash)) + '.' : 'The year is over. The share stands at ' + Sn.toFixed(2) + ', and you owed the buyer ' + eur(Math.max(0, Sn - 100)) + '. Left over: <strong>' + eur(Z.cash) + '</strong>.') + '<br>You received ' + eur(Z.pr) + ' as a premium. With ' + n + ' steps the usual remainder is ±' + sd.toFixed(2) + ' euros.' + NOTE + 'Without hedging, a rise to 140 would cost you 32 euros. Press “Next step” to begin again after the end.</span>';
    }
    live(draw);
  }); };

  /* Figure: heat */
  FIG['fig-fn8-heat'] = function (figEl) { mk(figEl, function (q) {
    var TT = 1, s = 25, x = 100, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn8-T', 'Time left', 0, 24, 0.5, 12, ' months', function (v) { TT = v / 12; draw(); }); sld(ctr, 'fn8-s', 'Volatility', 5, 80, 5, s, '% a year', function (v) { s = v; draw(); }); sld(ctr, 'fn8-S', 'Share today', 50, 150, 1, x, ' €', function (v) { x = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 310, 'Value of a call against the share price for different times'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 262, x0: 50, x1: 150, y0: 0, y1: 62, xl: 'share today, euros', yl: 'value of the right, euros' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(50, 150, 5), yt: niceTicks(0, 60, 6) })), g = clipO(svg, o), cur = function (T, a) { var P = [], i; for (i = 0; i <= 200; i++) { var z = 50 + i / 2; P.push([z, bs(z, 100, s / 100, T).c]); } poly(g, P, ax.X, ax.Y, a); };
      [1, 2, 3, 4, 5].forEach(function (i) { cur(TT * i / 6, { stroke: AMBER, 'stroke-width': 1, 'stroke-opacity': 0.55 }); }); cur(0, { stroke: c.muted, 'stroke-width': 2, 'stroke-dasharray': '5 4' }); cur(TT, { stroke: RED, 'stroke-width': 2.8 }); var V = bs(x, 100, s / 100, TT), e = 22; if (TT > 0) line(g, ax.X(x - e), ax.Y(V.c - V.d * e), ax.X(x + e), ax.Y(V.c + V.d * e), GREEN, 1.6); dot(svg, ax.X(x), ax.Y(Math.min(62, V.c)), 6, RED, c.surface); vleg(svg, [[RED, 'value today'], [c.muted, 'value on the last day', '5 4'], [GREEN, 'slope: shares to hold']], o.L + 12, o.T + 8, fs, c.ink2);
      var now = Math.max(0, x - 100); out.innerHTML = 'The right to buy at 100 is worth <strong>' + eur(V.c) + '</strong> today.<br>If it had to be used at once, it would bring ' + eur(now) + '. The rest, ' + eur(Math.max(0, V.c - now)) + ', is the value of <strong>waiting</strong>. To hedge it one holds ' + V.d.toFixed(2) + ' shares.' + NOTE + 'Orange: the time in between. The kink spreads like heat, faster with more volatility.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-fn8'] = function (figEl) { quiz(figEl, [
    ['What is an option?', 'A right without a duty', 'A duty without a right', 'A share in a company', 'A loan', 'One may, but one does not have to.'],
    ['What is the most the buyer of a call can lose?', 'The premium', 'The price of the share', 'There is no limit', 'Nothing', 'That is what makes it like insurance.'],
    ['Who takes the unlimited risk?', 'The seller of a call without a hedge', 'The buyer of a call', 'The buyer of a put', 'Nobody', 'The share can rise as high as it likes.'],
    ['Why does the chance of rising not occur in the price?', 'It is already contained in the price of the share', 'It is always 50%', 'It has been forgotten', 'It is secret', 'A share and a loan imitate the option in every future.'],
    ['What is delta?', 'The number of shares one holds as a hedge', 'The fee of the exchange', 'The last day', 'The rate of interest', 'It is the slope of the curve of values.'],
    ['What happens to the value of an option if the share swings more?', 'It rises', 'It falls', 'It stays the same', 'It becomes negative', 'One takes part in the good swings and not in the bad ones.'],
    ['Which physical process obeys the same equation?', 'Heat spreading in a bar', 'A stone falling', 'A planet orbiting', 'Light in a lens', 'With time running backwards from the last day.'],
    ['What happens to the remainder if one hedges more often?', 'It becomes smaller', 'It becomes larger', 'It stays the same', 'It is always zero', 'It falls with the square root of the number of steps.'],
    ['What does an airline buy a call on fuel for?', 'As protection against rising prices', 'To sell fuel', 'To save taxes', 'As decoration', 'If the price falls, it lets the right lapse.'],
    ['When does the hedge fail?', 'When prices jump or there are no buyers', 'On Mondays', 'When the share stands still', 'When interest rates are low', 'The formula assumes that one can always trade.']
  ]); };
})();
