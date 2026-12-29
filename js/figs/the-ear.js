/* ==========================================================================
   RNLearn — Sound and Music: The Physics of What We Hear | The Ear, Part 7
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
  var SER_PART = 7;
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
  var ERAS = [{ name: 'Theories', color: '#2563eb' }, { name: 'Measuring', color: '#d97706' }, { name: 'The active ear', color: '#dc2626' }];
  var EVENTS = [
    { year: '1863', icon: '🎹', era: 0, sec: 3, title: 'A piano in the ear', text: 'Helmholtz suspects that each tone has its own small string in the inner ear.' },
    { year: '1907', icon: '👂', era: 0, sec: 6, title: 'Two ears', text: 'Lord Rayleigh explains how we hear directions.' },
    { year: '1928', icon: '🔬', era: 1, sec: 3, title: 'A wave appears', text: 'Georg von Békésy publishes his first observations of the travelling wave.' },
    { year: '1933', icon: '📈', era: 1, sec: 4, title: 'Equal loudness', text: 'Fletcher and Munson measure how sensitive we are at each pitch.' },
    { year: '1948', icon: '🔭', era: 2, sec: 1, title: 'Gold’s prediction', text: 'Thomas Gold claims that there must be an amplifier in the ear. Hardly anyone listens.' },
    { year: '1978', icon: '📢', era: 2, sec: 1, title: 'The ear answers', text: 'David Kemp records sounds that come out of the ear.' },
    { year: '1990s', icon: '💽', era: 1, sec: 5, title: 'MP3', text: 'Music files shrink to a tenth because the ear does not hear everything.' }
  ];
  EVENTS[2].text = 'The first observations of the travelling wave by Georg von Békésy are published.';
  FIG['fig-sm7-timeline'] = function (figEl) {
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
  function quiet(f) { var k = f / 1000; return 3.64 * Math.pow(k, -0.8) - 6.5 * Math.exp(-0.6 * (k - 3.3) * (k - 3.3)) + 0.001 * Math.pow(k, 4); }
  function fT() { return [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000].map(function (v) { return [Math.log10(v), v < 1000 ? String(v) : v / 1000 + 'k']; }); }

  /* Figure: cochlea */
  FIG['fig-sm7-cochlea'] = function (figEl) { mk(figEl, function (q) {
    var a = 50, b = 80, on = [1], t = 0.1, w = div('', q), ctr = div('fig-controls', q); function F(s) { return 30 * Math.pow(2, s / 11); } sld(ctr, 'sm7-a', 'First tone', 0, 100, 1, a, '', function (v) { a = v; draw(); }); sld(ctr, 'sm7-b', 'Second tone', 0, 100, 1, b, '', function (v) { b = v; draw(); }); toggles(ctr, ['Second tone on'], on, function () { draw(); }); acts(ctr, ['Let it run', '▶ Play', 'Stop'], function (i) { if (i === 0) motion(8, function (s) { t = 0.1 + s * 0.7; draw(); }); else if (i === 1) play(mix([[F(a), 1]].concat(on[0] ? [[F(b), 1]] : [])), 1.8); else hush(); }); var out = readout(q);
    // place from the entrance, 0…1, by Greenwood’s formula
    function pl(f) { return 1 - Math.log10(f / 165.4 + 0.88) / 2.1; }
    function env(p, p0) { return p < p0 ? Math.exp(-Math.pow((p0 - p) / 0.2, 1.1)) : Math.exp(-Math.pow((p - p0) / 0.035, 2)); }
    function ph(p, p0) { var u = Math.min(p / p0, 1.03); return -0.75 * Math.log(1.06 - u) * (0.6 + p0); }
    function draw() {
      setVal(ctr, 'sm7-a', hz(F(a))); setVal(ctr, 'sm7-b', hz(F(b))); var c = C(), S = newSVG(w, q, 270, 'The travelling wave on the membrane'), svg = S.svg, fs = S.fs, o = wide({ L: 16, R: S.W - 16 }, S.W, 840, 16), m = 120, X = function (p) { return o.L + (o.R - o.L) * p; }, T = [[F(a), RED, 1]].concat(on[0] ? [[F(b), BLUE, 1.6]] : []), i, P = [], EU = [], ED = [];
      shape(svg, [[X(0), m - 9], [X(1), m - 34], [X(1), m + 34], [X(0), m + 9]].map(function (p) { return p; }), { fill: AMBER, 'fill-opacity': 0.12 }); for (i = 0; i <= 700; i++) { var p = i / 700, y = 0, e = 0; T.forEach(function (z) { var p0 = Math.max(0.01, pl(z[0])), v = env(p, p0); e += v; y += v * Math.sin(2 * Math.PI * (t * z[2] - ph(p, p0))); }); P.push([X(p), m - 52 * y]); EU.push([X(p), m - 52 * e]); ED.push([X(p), m + 52 * e]); } shape(svg, EU.concat(ED.reverse()), { fill: TEAL, 'fill-opacity': 0.13 }); polyline(svg, P, { stroke: TEAL, 'stroke-width': 2.4 });
      T.forEach(function (z) { var x = X(Math.max(0.01, pl(z[0]))); line(svg, x, 24, x, 214, z[1], 1.5, '4 3'); txt(svg, Math.max(o.L + 24, Math.min(o.R - 24, x)), 16, hz(z[0]), { size: fs(10), fill: z[1], weight: 700 }); }); line(svg, X(0), 216, X(1), 216, c.muted); (S.W < 560 ? [16000, 4000, 1000, 250, 60] : [16000, 8000, 4000, 2000, 1000, 500, 250, 125, 60]).forEach(function (f) { line(svg, X(pl(f)), 213, X(pl(f)), 220, c.muted); txt(svg, X(pl(f)), 234, f < 1000 ? String(f) : f / 1000 + 'k', { size: fs(9.5), fill: c.muted }); }); txt(svg, X(0), 256, 'entrance, stiff', { size: fs(9.5), fill: c.ink2, anchor: 'start' }); txt(svg, X(1), 256, 'far end, soft', { size: fs(9.5), fill: c.ink2, anchor: 'end' });
      var d = Math.abs(pl(F(a)) - pl(F(b))) * 35; out.innerHTML = 'The tone of ' + hz(F(a)) + ' peaks <strong>' + (35 * Math.max(0, pl(F(a)))).toFixed(1) + ' mm</strong> from the entrance.<br>' + (on[0] ? 'The two peaks are ' + d.toFixed(1) + ' mm apart. ' + (d < 1.3 ? '<strong>They overlap</strong>: you hear roughness or beats instead of two tones.' : 'The ear hears two separate tones.') : 'Switch the second tone on and bring it closer.') + NOTE + 'Unrolled length 35 mm. The place follows Greenwood’s formula, the shape of the wave is only sketched. Its height is less than a millionth of a millimetre for quiet tones.</span>';
    }
    live(draw);
  }); };

  /* Figure: thresh */
  FIG['fig-sm7-thresh'] = function (figEl) { mk(figEl, function (q) {
    var s = 60, l = 40, age = 20, w = div('', q), ctr = div('fig-controls', q); function F() { return 20 * Math.pow(2, s / 10); } sld(ctr, 'sm7-s', 'Pitch', 0, 98, 1, s, '', function (v) { s = v; draw(); }); sld(ctr, 'sm7-l', 'Level', 0, 100, 1, l, 'dB', function (v) { l = v; draw(); }); sld(ctr, 'sm7-age', 'Age', 18, 85, 1, age, 'years', function (v) { age = v; draw(); }); var out = readout(q), AL = [[1.3, 0.003], [2.7, 0.0035], [3, 0.004], [3.301, 0.007], [3.477, 0.0115], [3.602, 0.016], [3.778, 0.018], [3.903, 0.022], [4.3, 0.04]];
    function loss(x) { var i, a = AL[AL.length - 1][1]; for (i = 1; i < AL.length; i++) if (x <= AL[i][0]) { a = AL[i - 1][1] + (AL[i][1] - AL[i - 1][1]) * Math.max(0, (x - AL[i - 1][0]) / (AL[i][0] - AL[i - 1][0])); break; } return a * (age - 18) * (age - 18); }
    function draw() {
      setVal(ctr, 'sm7-s', hz(F())); var c = C(), S = newSVG(w, q, 280, 'Threshold of hearing'), svg = S.svg, fs = S.fs, o = wide({ L: 46, R: S.W - 14, T: 14, B: 230, x0: 1.3, x1: 4.3, y0: -10, y1: 110, xl: 'hertz', yl: 'level, dB' }, S.W, 820, 46), T = fT(), ax = axes(svg, c, fs, ext(o, { xt: S.W < 560 ? T.filter(function (z, i) { return i % 2 === 0 || i === 9; }) : T, yt: niceTicks(0, 100, 5) })), g = clipO(svg, o), P = [], P0 = [], i; for (i = 0; i <= 200; i++) { var x = 1.3 + 3 * i / 200, v = Math.min(130, quiet(Math.pow(10, x))); P0.push([x, v]); P.push([x, Math.min(130, v + loss(x))]); }
      shape(g, P.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }).concat([[o.R, o.B], [o.L, o.B]]), { fill: c.muted, 'fill-opacity': 0.2 }); el('ellipse', { cx: ax.X(3.15), cy: ax.Y(50), rx: ax.X(3.7) - ax.X(3.15), ry: ax.Y(50) - ax.Y(66), fill: AMBER, 'fill-opacity': 0.25 }, g); txt(svg, ax.X(3.15), ax.Y(62), 'speech', { size: fs(10), fill: AMBER, weight: 700 }); poly(g, P0, ax.X, ax.Y, { stroke: c.muted, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }); poly(g, P, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.6 }); txt(svg, ax.X(2.1), ax.Y(4), 'not heard', { size: fs(10), fill: c.ink2 }); var th = quiet(F()) + loss(Math.log10(F())), y = l > th; dot(svg, ax.X(Math.log10(F())), ax.Y(l), 8, y ? GREEN : RED, c.surface);
      out.innerHTML = hz(F()) + ' at ' + l + ' dB: ' + (y ? '<strong>audible</strong>, ' + Math.round(l - th) + ' dB above the threshold.' : '<strong>not audible</strong>, ' + Math.max(1, Math.round(th - l)) + ' dB too quiet.') + '<br>' + (age > 60 ? 'At ' + age + ' the high consonants s, f and t slip away. One hears that somebody is speaking but does not understand.' : age > 35 ? 'The loss begins at the high tones.' : 'A young, healthy ear.') + NOTE + 'Dashed: young people. The loss with age follows median values of an international standard for men, extended to the highest tones. Individual ears differ widely.</span>';
    }
    live(draw);
  }); };

  /* Figure: mask */
  FIG['fig-sm7-mask'] = function (figEl) { mk(figEl, function (q) {
    var L = 75, s = 53, l = 35, w = div('', q), ctr = div('fig-controls', q); function F() { return 125 * Math.pow(2, s / 12 - 1 / 12 + 0); } sld(ctr, 'sm7-L', 'Loud tone', 40, 90, 1, L, 'dB', function (v) { L = v; draw(); }); sld(ctr, 'sm7-ms', 'Pitch of the quiet tone', 0, 72, 1, s - 12, '', function (v) { s = v + 12; draw(); }); sld(ctr, 'sm7-ml', 'Quiet tone', 0, 90, 1, l, 'dB', function (v) { l = v; draw(); }); acts(ctr, ['▶ Both', '▶ Loud alone', '▶ Quiet alone', 'Stop'], function (i) { if (i === 3) return hush(); var m = Math.max(L, l), A = 0.8 * Math.pow(10, (L - m) / 20), B = 0.8 * Math.pow(10, (l - m) / 20); play(function (t) { var on = Math.floor(t / 0.35) % 2; return (i !== 2 ? A * Math.sin(2 * Math.PI * 1000 * t) : 0) + (i !== 1 && on ? B * Math.sin(2 * Math.PI * F() * t) * Math.sin(Math.PI * (t % 0.35) / 0.35) : 0); }, 2.8); }); var out = readout(q);
    function bark(f) { return 13 * Math.atan(0.00076 * f) + 3.5 * Math.atan(Math.pow(f / 7500, 2)); }
    function thr(f) { var z = bark(f) - bark(1000) + 0.474, sp = 15.81 + 7.5 * z - 17.5 * Math.sqrt(1 + z * z); return Math.max(quiet(f), L - 14 + sp + (z > 0 ? Math.max(0, L - 60) * 0.12 * Math.min(4, z) : 0)); }
    function draw() {
      setVal(ctr, 'sm7-ms', hz(F())); var c = C(), S = newSVG(w, q, 280, 'Masking by a loud tone'), svg = S.svg, fs = S.fs, o = wide({ L: 46, R: S.W - 14, T: 14, B: 230, x0: 2, x1: 4.1, y0: -10, y1: 95, xl: 'hertz', yl: 'level, dB' }, S.W, 820, 46), ax = axes(svg, c, fs, ext(o, { xt: fT().filter(function (t) { return t[0] >= 2 && t[0] <= 4.1; }), yt: niceTicks(0, 90, 5) })), g = clipO(svg, o), P = [], Q = [], i; for (i = 0; i <= 300; i++) { var x = 2 + 2.1 * i / 300; P.push([x, thr(Math.pow(10, x))]); Q.push([x, quiet(Math.pow(10, x))]); } shape(g, P.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }).concat([[o.R, o.B], [o.L, o.B]]), { fill: RED, 'fill-opacity': 0.15 }); poly(g, P, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.2 }); poly(g, Q, ax.X, ax.Y, { stroke: c.muted, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }); line(svg, ax.X(3), o.B, ax.X(3), ax.Y(L), AMBER, 5); var f = F(), th = thr(f), y = l > th; line(svg, ax.X(Math.log10(f)), o.B, ax.X(Math.log10(f)), ax.Y(l), y ? GREEN : c.muted, 5); dot(svg, ax.X(Math.log10(f)), ax.Y(l), 6, y ? GREEN : c.muted, c.surface);
      out.innerHTML = 'The quiet tone of ' + hz(f) + ' is <strong>' + (y ? 'audible' : 'hidden') + '</strong>. ' + (l <= quiet(f) ? 'It would be too quiet even alone.' : y ? '' : 'Alone one would hear it.') + '<br>To be heard it needs ' + Math.round(th) + ' dB here. An MP3 file would ' + (y ? 'keep it.' : 'leave it out.') + NOTE + 'Orange: loud tone of 1,000 Hz. Red area: what it hides. Dashed: the threshold in silence. A simplified model of the kind used in music files. In the sound, the quiet tone comes and goes.</span>';
    }
    live(draw);
  }); };

  /* Figure: where */
  FIG['fig-sm7-where'] = function (figEl) { mk(figEl, function (q) {
    var a = 40, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm7-an', 'Direction', -90, 90, 5, a, '° (right is positive)', function (v) { a = v; draw(); }); acts(ctr, ['▶ Rattle', '▶ Walk past', 'Stop'], function (i) { if (i === 2) { hush(); cancelAnimationFrame(RAF); return; } if (i === 0) return snd(function () { return a; }, 1.6); snd(function (t) { return -90 + 180 * t / 5; }, 5); motion(5, function (t) { a = Math.round(-90 + 180 * t / 5); setR(ctr, 'sm7-an', a); setVal(ctr, 'sm7-an', a + ' ° (right is positive)'); draw(); }); }); var out = readout(q);
    function itd(g) { var r = Math.abs(g) * Math.PI / 180; return (g < 0 ? -1 : 1) * 0.0875 / 343 * (r + Math.sin(r)); }
    function snd(g, sec) { var r = warm(9), Z = [], y = 0, i; for (i = 0; i < 4800; i++) { y += 0.6 * ((2 * r() - 1) - y); Z.push(y); } function src(t) { if (t < 0) return 0; var u = t % 0.13; if (u > 0.05) return 0; var x = u * 48000, k = Math.floor(x); return (Z[k] + (x - k) * (Z[k + 1] - Z[k])) * Math.exp(-u / 0.012) * 1.3; } var ear = function (sg) { return function (t) { var b = g(t), d = itd(b) * sg, far = Math.max(0, -Math.sin(b * Math.PI / 180) * sg); return src(t - Math.max(0, -d) - 0.002) * (1 - 0.6 * far); }; }; play(ear(-1), sec, ear(1)); }
    function draw() {
      var c = C(), S = newSVG(w, q, 270, 'A head seen from above and a source of sound'), svg = S.svg, fs = S.fs, cx = S.W / 2, cy = 196, R = 34, th = a * Math.PI / 180, sx = cx + 150 * Math.sin(th), sy = cy - 150 * Math.cos(th), i; for (i = 1; i <= 7; i++) el('circle', { cx: sx, cy: sy, r: i * 24, fill: 'none', stroke: TEAL, 'stroke-opacity': 0.5 - i * 0.055, 'stroke-width': 1.4 }, svg); el('circle', { cx: cx, cy: cy, r: R, fill: '#e7c9a9', stroke: c.ink2, 'stroke-width': 2 }, svg); shape(svg, [[cx - 7, cy - R + 1], [cx + 7, cy - R + 1], [cx, cy - R - 11]], { fill: '#e7c9a9', stroke: c.ink2 }); dot(svg, cx - R, cy, 6, a < 0 ? RED : BLUE, c.surface); dot(svg, cx + R, cy, 6, a > 0 ? RED : BLUE, c.surface); dot(svg, sx, sy, 10, AMBER, c.surface); line(svg, sx, sy, cx + (a >= 0 ? R : -R), cy, RED, 1.8);
      var s2 = a >= 0 ? -1 : 1, g0 = Math.PI / 2 - Math.PI / 2, P = [[sx, sy]], k, e0 = th, e1 = s2 * Math.PI / 2; for (k = 0; k <= 20; k++) { var u = e0 + (0 - e0) * 0 + (e1 - e0) * k / 20; if (Math.abs(u - e0) < Math.PI / 2 - 0.22) continue; P.push([cx + R * Math.sin(u), cy - R * Math.cos(u)]); } polyline(svg, P, { stroke: BLUE, 'stroke-width': 1.8 }); var t = itd(a) * 1e6; txt(svg, cx - 62, cy + 40, 'left', { size: fs(10), fill: c.ink2 }); txt(svg, cx + 62, cy + 40, 'right', { size: fs(10), fill: c.ink2 });
      out.innerHTML = a === 0 ? 'Straight ahead: both ears hear it at the <strong>same time</strong>. From behind it would be exactly the same.' : 'The ' + (a > 0 ? 'left' : 'right') + ' ear hears it <strong>' + Math.abs(t).toFixed(0) + ' millionths of a second</strong> later, a detour of ' + (Math.abs(t) * 0.0343).toFixed(1) + ' cm.<br>Sound arriving at ' + (180 - Math.abs(a)) + '° behind the ' + (a > 0 ? 'right' : 'left') + ' shoulder would give the same difference.'; out.innerHTML += NOTE + 'Works only with headphones, worn the right way round. The head is taken as a ball.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-sm7'] = function (figEl) { quiz(figEl, [
    ['What are eardrum and small bones good for?', 'They raise the pressure so that sound enters the liquid', 'They protect against dust', 'They make sound slower', 'They store sound', 'Otherwise nearly everything would bounce off.'],
    ['Where in the cochlea do high tones peak?', 'Near the entrance', 'At the far end', 'Everywhere at once', 'In the middle only', 'There the membrane is narrow and stiff.'],
    ['What do the outer hair cells do?', 'They amplify quiet sounds', 'They keep dust out', 'They report everything to the brain', 'Nothing', 'They stretch and shrink in time with the sound.'],
    ['How are newborns’ ears tested?', 'By listening for the echo from the inner ear', 'By asking the parents', 'With an X-ray', 'Not at all', 'A healthy ear answers a click with a sound.'],
    ['At which frequencies do we hear best?', 'Between 2,000 and 5,000 Hz', 'Below 100 Hz', 'Above 15,000 Hz', 'All alike', 'Babies’ cries and consonants lie there.'],
    ['Which tones does a loud tone hide most?', 'Higher ones close to it', 'Much lower ones', 'All alike', 'None', 'Its wave has to pass their places.'],
    ['What does an MP3 file leave out?', 'Tones that are masked', 'Every second note', 'The voice', 'All bass', 'So a tenth of the data is enough.'],
    ['How do we notice that a deep sound comes from the right?', 'It arrives earlier at the right ear', 'It is higher', 'The right ear is larger', 'By smell', 'Differences of 10 to 20 millionths of a second are enough.'],
    ['Why are front and back easily confused?', 'The difference between the ears is the same', 'We do not hear anything from behind', 'The ears are too small', 'They are never confused', 'The folds of the outer ear and turning the head help.'],
    ['What happens to dead hair cells in people?', 'They are not replaced', 'They grow back in a week', 'They move', 'They become nerve cells', 'That is why noise damage is permanent.']
  ]); };
})();
