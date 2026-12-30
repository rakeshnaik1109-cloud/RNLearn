/* ==========================================================================
   RNLearn — How Screens Make Pictures: The Science of Displays | Crystals That Flow, Part 5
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

  /* Display series helpers */
  function box(svg, x, y, w, h, col, op, st) { return el('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), fill: col, 'fill-opacity': op === undefined ? 1 : op, stroke: st || 'none' }, svg); }
  function line(svg, x1, y1, x2, y2, col, w, da) { return el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': w || 1.5, 'stroke-dasharray': da || 'none' }, svg); }
  function shape(svg, P, attrs) { var a = { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') }; for (var k in attrs) a[k] = attrs[k]; return el('polygon', a, svg); }
  function tile(svg, x, y, w, h, col, op) { var a = Math.round(x), b = Math.round(y); return box(svg, a, b, Math.round(x + w) - a, Math.round(y + h) - b, col, op); }
  function toggles(ctr, names, on, cb) { var row = div('', ctr); row.style.cssText = ROW_CSS; return names.map(function (n, i) { var b = btn(n, row); b.classList.toggle('active', !!on[i]); b.addEventListener('click', function () { on[i] = on[i] ? 0 : 1; b.classList.toggle('active', !!on[i]); cb(); }); return b; }); }
  function acts(ctr, names, cb) { var row = div('', ctr); row.style.cssText = ROW_CSS; return names.map(function (n, i) { var b = btn(n, row); b.addEventListener('click', function () { cb(i); }); return b; }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function maxOf(a) { var m = -Infinity, i; for (i = 0; i < a.length; i++) if (a[i] > m) m = a[i]; return m; }
  // an animation that runs for a few seconds after a click; one at a time on each page
  var RAF = 0;
  function motion(sec, fn) { cancelAnimationFrame(RAF); var t0 = performance.now(); (function s() { var t = (performance.now() - t0) / 1000; fn(Math.min(t, sec)); if (t < sec) RAF = requestAnimationFrame(s); })(); }
  function nm(v) { return Math.round(v) + ' nm'; }

  /* Colour science. The CIE 1931 2° colour matching functions, 380–780 nm in 5 nm steps */
  var CMF = [0.001368,3.9e-5,0.00645,0.002236,6.4e-5,0.01055,0.004243,0.00012,0.02005,0.00765,0.000217,0.03621,0.01431,0.000396,0.06785,0.02319,0.00064,0.1102,0.04351,0.00121,0.2074,0.07763,0.00218,0.3713,0.1344,0.004,0.6456,0.2148,0.0073,1.039,0.2839,0.0116,1.386,0.3285,0.01684,1.623,0.3483,0.023,1.747,0.3481,0.0298,1.783,0.3362,0.038,1.772,0.3187,0.048,1.744,0.2908,0.06,1.669,0.2511,0.0739,1.528,0.1954,0.09098,1.288,0.1421,0.1126,1.042,0.09564,0.139,0.813,0.05795,0.1693,0.6162,0.03201,0.208,0.4652,0.0147,0.2586,0.3533,0.0049,0.323,0.272,0.0024,0.4073,0.2123,0.0093,0.503,0.1582,0.0291,0.6082,0.1117,0.06327,0.71,0.07825,0.1096,0.7932,0.05725,0.1655,0.862,0.04216,0.2257,0.9149,0.02984,0.2904,0.954,0.0203,0.3597,0.9803,0.0134,0.4334,0.995,0.00875,0.5121,1,0.00575,0.5945,0.995,0.0039,0.6784,0.9786,0.00275,0.7621,0.952,0.0021,0.8425,0.9154,0.0018,0.9163,0.87,0.00165,0.9786,0.8163,0.0014,1.026,0.757,0.0011,1.057,0.6949,0.001,1.062,0.631,0.0008,1.046,0.5668,0.0006,1.003,0.503,0.00034,0.9384,0.4412,0.00024,0.8544,0.381,0.00019,0.7514,0.321,0.0001,0.6424,0.265,5e-5,0.5419,0.217,3e-5,0.4479,0.175,2e-5,0.3608,0.1382,1e-5,0.2835,0.107,2.118e-22,0.2187,0.0816,0,0.1649,0.061,0,0.1212,0.04458,0,0.0874,0.032,0,0.0636,0.0232,0,0.04677,0.017,0,0.0329,0.01192,0,0.0227,0.00821,0,0.01584,0.005723,0,0.01136,0.004102,0,0.008111,0.002929,0,0.00579,0.002091,0,0.004109,0.001484,0,0.002899,0.001047,0,0.002049,0.00074,0,0.00144,0.00052,0,0.0009999,0.0003611,0,0.0006901,0.0002492,0,0.000476,0.0001719,0,0.0003323,0.00012,0,0.0002348,8.48e-5,0,0.0001662,6e-5,0,0.0001174,4.24e-5,0,8.308e-5,3e-5,0,5.871e-5,2.12e-5,0,4.151e-5,1.499e-5,0];
  function cmf(l) { if (l < 380 || l > 780) return [0, 0, 0]; var u = (l - 380) / 5, i = Math.min(79, Math.floor(u)), t = u - i; return [0, 1, 2].map(function (k) { return CMF[3 * i + k] * (1 - t) + CMF[3 * i + 3 + k] * t; }); }
  // XYZ of a spectrum f(λ), 380–780 nm in 2 nm steps (Y of an equal-energy spectrum of height 1 is about 106.9)
  function spec2xyz(f) { var X = 0, Y = 0, Z = 0, l; for (l = 380; l <= 780; l += 2) { var p = f(l), m = cmf(l); X += p * m[0] * 2; Y += p * m[1] * 2; Z += p * m[2] * 2; } return [X, Y, Z]; }
  function xy(XYZ) { var s = XYZ[0] + XYZ[1] + XYZ[2]; return s > 0 ? [XYZ[0] / s, XYZ[1] / s] : [0.3127, 0.329]; }
  // XYZ → linear sRGB (Rec. 709 primaries, D65 white)
  function xyz2lin(X) { return [3.2406 * X[0] - 1.5372 * X[1] - 0.4986 * X[2], -0.9689 * X[0] + 1.8758 * X[1] + 0.0415 * X[2], 0.0557 * X[0] - 0.2040 * X[1] + 1.0570 * X[2]]; }
  function lin2xyz(r) { return [0.4124 * r[0] + 0.3576 * r[1] + 0.1805 * r[2], 0.2126 * r[0] + 0.7152 * r[1] + 0.0722 * r[2], 0.0193 * r[0] + 0.1192 * r[1] + 0.9505 * r[2]]; }
  function enc(v) { v = clamp(v, 0, 1); return v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055; }
  function dec(v) { return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  function css(r) { return 'rgb(' + r.map(function (v) { return Math.round(255 * enc(v)); }).join(',') + ')'; }
  // the colour of linear RGB that may lie outside the screen: desaturate towards grey until it fits, then scale to the brightest channel
  function fit(r, bright) { var m = Math.min(r[0], r[1], r[2]), y = 0.2126 * r[0] + 0.7152 * r[1] + 0.0722 * r[2], q = r.slice(); if (m < 0) { var t = y / (y - m + 1e-12); q = r.map(function (v) { return y + t * (v - y); }); } var M = maxOf(q); return bright || M > 1 ? q.map(function (v) { return Math.max(0, v / (M || 1)); }) : q.map(function (v) { return Math.max(0, v); }); }
  function xyCol(x, y) { return css(fit(xyz2lin([x / y, 1, (1 - x - y) / y]), true)); }
  function lamCol(l) { var m = cmf(l), f = l < 420 ? 0.3 + 0.7 * (l - 380) / 40 : l > 680 ? Math.max(0.15, 1 - (l - 680) / 100) : 1; return css(fit(xyz2lin(m), true).map(function (v) { return v * f; })); }
  // cone responses from the colour matching functions (Hunt–Pointer–Estévez matrix), each scaled to a peak of 1
  var LMSK = null;
  function lmsRaw(X) { return [0.4002 * X[0] + 0.7076 * X[1] - 0.0808 * X[2], -0.2263 * X[0] + 1.1653 * X[1] + 0.0457 * X[2], 0.9182 * X[2]]; }
  function lms(l) { if (!LMSK) { LMSK = [0, 0, 0]; for (var k = 380; k <= 780; k++) { var v = lmsRaw(cmf(k)); for (var j = 0; j < 3; j++) LMSK[j] = Math.max(LMSK[j], v[j]); } } var r = lmsRaw(cmf(l)); return r.map(function (v, j) { return Math.max(0, v / LMSK[j]); }); }
  var D65 = [0.3127, 0.3290];
  var GAMUTS = {
    srgb: { name: 'sRGB / Rec. 709', p: [[0.64, 0.33], [0.30, 0.60], [0.15, 0.06]] },
    ntsc: { name: 'NTSC 1953', p: [[0.67, 0.33], [0.21, 0.71], [0.14, 0.08]] },
    p3: { name: 'DCI-P3', p: [[0.680, 0.320], [0.265, 0.690], [0.150, 0.060]] },
    r2020: { name: 'Rec. 2020', p: [[0.708, 0.292], [0.170, 0.797], [0.131, 0.046]] }
  };
  function triArea(P) { return Math.abs((P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (P[1][1] - P[0][1])) / 2; }
  var LOCUS = null;
  function locus() { if (!LOCUS) { LOCUS = []; for (var l = 380; l <= 700; l += 1) LOCUS.push(xy(cmf(l)).concat([l])); } return LOCUS; }
  function inside(P, x, y) { var c = false, n = P.length, i, j; for (i = 0, j = n - 1; i < n; j = i++) { if (((P[i][1] > y) !== (P[j][1] > y)) && (x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0])) c = !c; } return c; }
  // the horseshoe of all colours as a picture: x 0–0.8, y 0–0.9
  var HORSE = null;
  function horseshoe() {
    if (HORSE) return HORSE;
    var w = 160, h = 180, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    var g = cv.getContext && cv.getContext('2d'); if (!g) return '';
    var im = g.createImageData(w, h), L = locus(), i, j;
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) {
      var x = (i + 0.5) / w * 0.8, y = (h - j - 0.5) / h * 0.9, k = 4 * (j * w + i);
      if (y > 0.002 && inside(L, x, y)) { var r = fit(xyz2lin([x / y, 1, (1 - x - y) / y]), true); im.data[k] = 255 * enc(r[0]); im.data[k + 1] = 255 * enc(r[1]); im.data[k + 2] = 255 * enc(r[2]); im.data[k + 3] = 255; }
    }
    g.putImageData(im, 0, 0); HORSE = cv.toDataURL(); return HORSE;
  }
  // draws the chromaticity diagram in box o = {L,R,T,B}; returns the axes
  function cieDiagram(svg, c, fs, o, labels) {
    var ax = axes(svg, c, fs, ext(o, { x0: 0, x1: 0.8, y0: 0, y1: 0.9, xt: [[0, '0'], [0.2, '0.2'], [0.4, '0.4'], [0.6, '0.6'], [0.8, '0.8']], yt: [[0.2, '0.2'], [0.4, '0.4'], [0.6, '0.6'], [0.8, '0.8']], xl: o.xl || 'x', yl: o.yl || 'y' }));
    var src = horseshoe();
    if (src) el('image', { href: src, x: ax.X(0), y: ax.Y(0.9), width: ax.X(0.8) - ax.X(0), height: ax.Y(0) - ax.Y(0.9), preserveAspectRatio: 'none', opacity: 0.9 }, svg);
    var L = locus();
    el('polygon', { points: L.map(function (p) { return ax.X(p[0]).toFixed(1) + ',' + ax.Y(p[1]).toFixed(1); }).join(' '), fill: 'none', stroke: c.ink2, 'stroke-width': 1.2 }, svg);
    if (labels !== false) [460, 480, 500, 520, 540, 560, 580, 600, 620].forEach(function (l) { var p = xy(cmf(l)), ox = p[0] - 0.33, oy = p[1] - 0.33, n = Math.hypot(ox, oy) || 1; ox /= n; oy /= n; dot(svg, ax.X(p[0]), ax.Y(p[1]), 2, c.ink2); txt(svg, ax.X(p[0]) + ox * 16, ax.Y(p[1]) - oy * 16 + 4, String(l), { size: fs(8.5), fill: c.muted }); });
    return ax;
  }
  function triangle(svg, ax, P, col, w, da) { return el('polygon', { points: P.map(function (p) { return ax.X(p[0]).toFixed(1) + ',' + ax.Y(p[1]).toFixed(1); }).join(' '), fill: 'none', stroke: col, 'stroke-width': w || 2, 'stroke-dasharray': da || 'none' }, svg); }
  // a bar of the visible spectrum between pixel positions x0 and x1 for 380–780 nm or a given range
  function rainbow(svg, X, a, b, y, h) { for (var l = a; l < b; l += 2) box(svg, X(l), y, X(l + 2) - X(l) + 0.6, h, lamCol(l + 1)); }
  /* Series map */
  var SER_PART = 5;
  var SER_SLUGS = ['fooling-the-eye', 'the-cathode-ray-tube', 'pictures-through-the-air', 'plasma-tiny-neon-lamps', 'crystals-that-flow', 'the-active-matrix', 'backlights-and-quantum-dots', 'pixels-that-make-their-own-light', 'the-screen-in-your-pocket', 'motion-brightness-and-hdr', 'microled-paper-and-beyond'];
  var SER_PARTS = [
    ['Fooling the Eye', 'Light, three kinds of cone, and why three colours are enough.'],
    ['The Cathode-Ray Tube', 'Electrons fired at glass, from Braun to the Trinitron.'],
    ['Pictures Through the Air', 'Lines, interlace, gamma and colour squeezed into a black-and-white signal.'],
    ['Plasma: A Million Tiny Neon Lamps', 'Gas that glows, phosphors and the first big flat TVs.'],
    ['Crystals That Flow', 'Liquid crystals, polarisers and the twisted cell of 1971.'],
    ['The Active Matrix', 'A transistor for every pixel, and how LCDs took over.'],
    ['Backlights and Quantum Dots', 'Blue LEDs, local dimming and colour from the size of a crystal.'],
    ['Pixels That Make Their Own Light', 'OLED: organic molecules, spin, perfect black and burn-in.'],
    ['The Screen in Your Pocket', 'Touch, tough glass, sharp pixels, sunlight and folding.'],
    ['Motion, Brightness and HDR', 'Refresh rates, blur, flicker, nits and the curve of human brightness.'],
    ['MicroLED, E-Paper and Beyond', 'Screens that need no power, screens made of tiny LEDs, and screens on your face.']
  ];
  var SER_SHORT = ['Eye', 'CRT', 'Broadcast', 'Plasma', 'LC', 'TFT', 'Backlight', 'OLED', 'Phone', 'HDR', 'Future'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: light and the eye (Part 1).'], [1, '#d97706', 'Amber: screens lit by electrons and gas (2–4).'], [4, '#0d9488', 'Teal: liquid crystals (5–7).'], [7, '#7c3aed', 'Purple: pixels that glow and phones (8–9).'], [9, '#b91c1c', 'Red: motion, brightness and what comes next (10–11).']];
  FIG['fig-ds-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Polarised light', color: '#2563eb' }, { name: 'Liquid crystals', color: '#0d9488' }, { name: 'First displays', color: '#d97706' }];
  var EVENTS = [
    { year: '1808', icon: '🏛️', era: 0, sec: 3, title: 'Glare from a palace', text: 'Malus finds that reflected light is polarised and writes down the cos² law.' },
    { year: '1888', icon: '🥕', era: 1, sec: 1, title: 'Two melting points', text: 'Reinitzer finds a compound that melts into a cloudy liquid.' },
    { year: '1889', icon: '🔬', era: 1, sec: 1, title: 'Flowing crystals', text: 'Lehmann sees that the cloudy liquid bends light like a crystal.' },
    { year: '1911', icon: '🌀', era: 1, sec: 5, title: 'Guided light', text: 'Mauguin finds that a twisted layer guides the polarisation of light.' },
    { year: '1929', icon: '🕶️', era: 0, sec: 3, title: 'Sheet polariser', text: 'Edwin Land makes polarising sheets that are cheap and large.' },
    { year: '1968', icon: '📟', era: 2, sec: 5, title: 'First LCD', text: 'Heilmeier’s team at RCA shows displays based on dynamic scattering.' },
    { year: '1970', icon: '🇨🇭', era: 2, sec: 5, title: 'The twisted cell', text: 'Schadt and Helfrich invent the twisted nematic cell.' },
    { year: '1973', icon: '⌚', era: 2, sec: 6, title: 'Watches and calculators', text: 'Gray’s stable liquid crystals; Sharp’s LCD calculator; Seiko’s twisted nematic watch.' }
  ];
  FIG['fig-ds5-timeline'] = function (figEl) {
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
  function planck(l) { var x = 1.4388e7 / (l * 6500); return 1 / (Math.pow(l / 560, 5) * (Math.exp(x) - 1)); }
  // colour of white light (6500 K) after a transmission T(λ); full transmission gives white
  function transCol(T) { var W = spec2xyz(planck), X = spec2xyz(function (l) { return planck(l) * T(l); }); return css(fit(xyz2lin(X.map(function (v) { return v / W[1]; })), false)); }

  /* Figure: malus */
  FIG['fig-ds5-malus'] = function (figEl) { mk(figEl, function (q) {
    var a = 30, mid = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds5-a', 'Angle of the second filter', 0, 180, 1, a, '°', function (v) { a = v; draw(); }); toggles(ctr, ['Add a filter at half the angle in between'], [mid], function () { mid = mid ? 0 : 1; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 200, 'Light passing through polarising filters'), svg = S.svg, fs = S.fs, F = mid ? [0, a / 2, a] : [0, a], n = F.length, I = [1, 0.5], k;
      for (k = 1; k < n; k++) I.push(I[I.length - 1] * Math.pow(Math.cos(rad(F[k] - F[k - 1])), 2));
      var x0 = 30, x1 = S.W - 30, step = (x1 - x0) / (n + 1), cy = 95;
      for (k = 0; k <= n; k++) { var xa = x0 + k * step, xb = xa + step; box(svg, xa + 12, cy - 12, step - 24, 24, '#facc15', clamp(I[k], 0.03, 1)); }
      F.forEach(function (f, k) { var x = x0 + (k + 1) * step, r = Math.min(46, step * 0.4); el('circle', { cx: x, cy: cy, r: r, fill: c.raised, stroke: c.ink2, 'stroke-width': 2, 'fill-opacity': 0.8 }, svg); for (var j = -3; j <= 3; j++) { var dx = Math.cos(rad(f)), dy = -Math.sin(rad(f)), ox = -dy * j * r / 4, oy = dx * j * r / 4, L = Math.sqrt(Math.max(0, r * r - (j * r / 4) * (j * r / 4))); line(svg, x + ox - dx * L, cy + oy - dy * L, x + ox + dx * L, cy + oy + dy * L, c.ink2, 1.2); } txt(svg, x, cy + r + 16, f + '°', { size: fs(10), fill: c.ink2 }); });
      txt(svg, x0 + step / 2, cy - 22, 'lamp light', { size: fs(9.5), fill: c.muted }); txt(svg, x0 + (n + 0.5) * step, cy - 22, Math.round(100 * I[n]) + '%', { size: fs(13), weight: 700, fill: c.ink });
      out.innerHTML = 'The first filter passes half the lamp light. ' + (mid ? 'Each of the next two passes cos² ' + (a / 2) + '° = ' + p2(Math.pow(Math.cos(rad(a / 2)), 2)) + ' of what reaches it' : 'The second passes cos² ' + a + '° = ' + p2(Math.pow(Math.cos(rad(a)), 2)) + ' of what reaches it') + '. In the end <strong>' + Math.round(100 * I[n]) + '%</strong> gets through.' + (a === 90 && mid ? ' With a filter in between, crossed filters let light through.' : a === 90 ? ' Crossed filters block everything.' : '') + NOTE + 'Ideal filters. Real sheet polarisers pass about 42 to 45% of unpolarised light and leave a faint leak when crossed.</span>';
    }
    live(draw);
  }); };

  /* Figure: biref */
  FIG['fig-ds5-biref'] = function (figEl) { mk(figEl, function (q) {
    var G = 450, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds5-g', 'Retardation (thickness × Δn)', 0, 2000, 5, G, 'nm', function (v) { G = v; draw(); }); var out = readout(q), strip = null;
    function draw() {
      var c = C(), S = newSVG(w, q, 280, 'Colours of a birefringent layer between crossed polarisers'), svg = S.svg, fs = S.fs, x0 = 40, x1 = S.W - 20, k;
      if (!strip) { strip = []; for (k = 0; k <= 2000; k += 10) strip.push(transCol((function (g) { return function (l) { return Math.pow(Math.sin(Math.PI * g / l), 2); }; })(k))); }
      strip.forEach(function (col, i) { box(svg, x0 + (x1 - x0) * i / 200, 14, (x1 - x0) / 200 + 0.8, 34, col); });
      [0, 500, 1000, 1500, 2000].forEach(function (v) { txt(svg, x0 + (x1 - x0) * v / 2000, 62, v + ' nm', { size: fs(9), fill: c.muted }); });
      var xm = x0 + (x1 - x0) * G / 2000; shape(svg, [[xm, 12], [xm - 6, 2], [xm + 6, 2]], { fill: c.ink });
      var T = function (l) { return Math.pow(Math.sin(Math.PI * G / l), 2); }, o = { L: x0 + 10, R: S.W < 560 ? x1 : S.W * 0.68, T: 84, B: 230, x0: 400, x1: 700, y0: 0, y1: 1.05, xl: 'wavelength (nm)', yl: 'passes', xt: [[400, '400'], [500, '500'], [600, '600'], [700, '700']], yt: [[0.5, '0.5'], [1, '1']] }, ax = axes(svg, c, fs, o);
      rainbow(svg, ax.X, 400, 700, o.B + 2, 5); fplot(svg, ax, o, T, { stroke: c.ink, 'stroke-width': 2.2 });
      var col = transCol(T); if (S.W >= 560) { box(svg, S.W * 0.74, 100, S.W * 0.22, 110, col, 1, c.border); txt(svg, S.W * 0.85, 228, 'what you see', { size: fs(9.5), fill: c.muted }); }
      out.innerHTML = 'Retardation <strong>' + G + ' nm</strong>: one direction of vibration falls ' + p2(G / 550) + ' wavelengths of green light behind the other. ' + (G < 150 ? 'Too little delay: the layer looks grey.' : G > 1600 ? 'Many orders: the colours wash out towards white.' : 'Some colours are turned through the second polariser and others are not, so the layer looks <span style="display:inline-block;width:1.2em;height:0.8em;background:' + col + ';vertical-align:-1px;border:1px solid var(--border);"></span> coloured.') + NOTE + 'Layer at 45° to crossed polarisers, lit with white light. The strip shows the colours from 0 to 2000 nm, the sequence geologists call the Michel-Lévy chart.</span>';
    }
    live(draw);
  }); };

  /* Figure: twist */
  FIG['fig-ds5-twist'] = function (figEl) { mk(figEl, function (q) {
    var dn = 0.48, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds5-d', 'Retardation of the cell (d × Δn)', 0.05, 2, 0.01, dn, 'µm', function (v) { dn = v; draw(); }); var out = readout(q);
    function T(l) { var u = 2 * dn * 1000 / l; return 1 - Math.pow(Math.sin(Math.PI / 2 * Math.sqrt(1 + u * u)), 2) / (1 + u * u); }
    function draw() {
      var c = C(), S = newSVG(w, q, 280, 'Light passing a twisted cell between crossed polarisers'), svg = S.svg, fs = S.fs, st = S.W < 560, k;
      var bx = 20, bw = st ? S.W - 40 : S.W * 0.3, by = 20; for (k = 0; k <= 8; k++) { var ang = rad(90 * k / 8), cx = bx + bw * (k + 0.5) / 9, L = Math.min(30, bw / 9 * 1.4), dx = L / 2 * Math.cos(ang) * 0.35, dy = L / 2 * Math.sin(ang) + 0; line(svg, cx - dx, by + 40 + dy, cx + dx, by + 40 - dy, TEAL, 5).setAttribute('stroke-linecap', 'round'); if (k === 0 || k === 8) txt(svg, cx, by + 70, k ? 'back plate' : 'front plate', { size: fs(9), fill: c.muted }); }
      txt(svg, bx + bw / 2, by + 82, 'molecules turn through 90° across the cell', { size: fs(9.5), fill: c.ink2 });
      var o = { L: st ? 46 : S.W * 0.38, R: S.W - 14, T: st ? 110 : 14, B: st ? 240 : 220, x0: 400, x1: 700, y0: 0, y1: 1.05, xl: 'wavelength (nm)', yl: 'passes', xt: [[400, '400'], [500, '500'], [600, '600'], [700, '700']], yt: [[0.5, '0.5'], [1, '1']] }, ax = axes(svg, c, fs, o);
      rainbow(svg, ax.X, 400, 700, o.B + 2, 5); fplot(svg, ax, o, T, { stroke: c.ink, 'stroke-width': 2.2 });
      var col = transCol(T); if (!st) { box(svg, bx + bw * 0.2, 120, bw * 0.6, 80, col, 1, c.border); txt(svg, bx + bw / 2, 218, 'the cell, switched off', { size: fs(9.5), fill: c.muted }); }
      var l, avg = 0; for (l = 450; l <= 650; l += 10) avg += T(l) / 21;
      out.innerHTML = 'Retardation <strong>' + dn.toFixed(2) + ' µm</strong>: on average ' + Math.round(100 * avg) + '% of the light is guided through the 90° twist. ' + (Math.abs(dn - 0.48) < 0.03 ? 'This is the <strong>first Gooch–Tarry minimum</strong>: green is guided perfectly, red and blue nearly so.' : dn < 0.3 ? 'The layer is too thin to guide the light: little passes, and the cell is dim.' : dn > 1.2 ? 'A thick cell guides all colours well, as Mauguin found, but it switches slowly.' : 'Some colours are guided better than others, so the bright state is tinted.') + NOTE + 'Gooch–Tarry formula for a 90° twisted cell between crossed polarisers, normalised so that 1 means all the light the first polariser passes. Cells are about 4 µm thick.</span>';
    }
    live(draw);
  }); };

  /* Figure: volts */
  FIG['fig-ds5-volts'] = function (figEl) { mk(figEl, function (q) {
    var M = [['5CB', 6.2, 3.9, 8.2, 11.5], ['E7 mixture', 11.1, 6.5, 17.1, 13.8]], mi = 0, V = 1.5, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, M.map(function (m) { return m[0]; }), function (i) { mi = i; set(i); draw(); }); set(0); sld(ctr, 'ds5-v', 'Voltage', 0, 5, 0.05, V, 'V', function (v) { V = v; draw(); }); var out = readout(q);
    function vth() { var m = M[mi], K = (m[1] + (m[3] - 2 * m[2]) / 4) * 1e-12; return Math.PI * Math.sqrt(K / (8.854e-12 * m[4])); }
    function Tr(v) { var t = vth(); return v <= t ? 1 : 1 / (1 + Math.pow((v - t) / (0.7 * t), 2)); }
    function tilt(v) { return deg(Math.acos(Math.pow(Tr(v), 1 / 3))); }
    function draw() {
      var t = vth(), c = C(), S = newSVG(w, q, 270, 'Light through a twisted cell against voltage'), svg = S.svg, fs = S.fs, st = S.W < 560, o = { L: 52, R: st ? S.W - 14 : S.W * 0.62, T: 14, B: 220, x0: 0, x1: 5, y0: 0, y1: 1.05, xl: 'voltage (V)', yl: 'light passed', xt: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], yt: [[0.5, '0.5'], [1, '1']] }, ax = axes(svg, c, fs, o);
      fplot(svg, ax, o, Tr, { stroke: c.ink, 'stroke-width': 2.4 }); vline(svg, ax, o, t, RED); txt(svg, ax.X(t) + 4, o.T + 12, 'threshold', { size: fs(9.5), fill: RED, anchor: 'start' }); dot(svg, ax.X(V), ax.Y(Tr(V)), 6, AMBER, c.surface);
      if (!st) { var x0 = S.W * 0.68, x1 = S.W - 20, tl = tilt(V); line(svg, x0, 30, x1, 30, c.muted, 3); line(svg, x0, 200, x1, 200, c.muted, 3); for (var i = 0; i < 6; i++) for (var j = 0; j < 7; j++) { var f = Math.sin(Math.PI * (j + 0.5) / 7), a = rad(tl * f), cx = x0 + (x1 - x0) * (i + 0.5) / 6, cy = 30 + 170 * (j + 0.5) / 7, L = 10; line(svg, cx - L * Math.cos(a), cy - L * Math.sin(a), cx + L * Math.cos(a), cy + L * Math.sin(a), TEAL, 4).setAttribute('stroke-linecap', 'round'); } txt(svg, (x0 + x1) / 2, 222, 'side view of the cell', { size: fs(9.5), fill: c.muted }); }
      out.innerHTML = 'Threshold of ' + M[mi][0] + ': <strong>' + t.toFixed(2) + ' V</strong>. At ' + V.toFixed(2) + ' V the molecules in the middle tilt by <strong>' + Math.round(tilt(V)) + '°</strong> and the cell passes <strong>' + Math.round(100 * Tr(V)) + '%</strong> of its full light.' + (V < t ? ' Below the threshold nothing moves.' : '') + NOTE + 'Threshold from Fréedericksz’s formula with published elastic constants and Δε. The shape above it is simplified; real curves depend on the cell. The molecules near the plates stay anchored.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-ds5'] = function (figEl) { quiz(figEl, [
    ['What did Reinitzer notice in 1888?', 'A compound with two melting points', 'A crystal that glowed', 'Light that vibrates in one direction', 'A transistor', 'Cloudy at 145.5 °C, clear at 178.5 °C.'],
    ['What is special about a nematic liquid crystal?', 'Its molecules flow but point in the same direction', 'It is a solid', 'It conducts electricity', 'It gives off light', 'Like matchsticks floating downstream.'],
    ['Two ideal polarisers are at 60°. What fraction of unpolarised light passes?', '12.5%', '50%', '25%', '0%', '0.5 × cos² 60° = 0.125.'],
    ['Why can an LCD use at most half the light of its lamp?', 'The first polariser removes the other half', 'The liquid crystal absorbs half', 'Half the pixels are off', 'The glass reflects half', 'Only one direction of vibration passes.'],
    ['What is birefringence?', 'Two refractive indices for two directions of vibration', 'Light that bends twice', 'Two colours from one lamp', 'A kind of polariser', 'Δn is about 0.1 to 0.2 in liquid crystals.'],
    ['What does a twisted nematic cell do to polarised light when switched off?', 'It turns its polarisation by 90°', 'It absorbs it', 'It reflects it', 'It changes its colour to red', 'Mauguin’s waveguiding.'],
    ['What happens when a voltage is applied to the twisted cell?', 'The molecules stand up and the twist disappears', 'The molecules melt', 'The polarisers turn', 'The cell glows', 'Between crossed polarisers it goes dark.'],
    ['About how large is the threshold voltage of a twisted cell?', 'About one volt', 'About 1000 volts', 'About a millivolt', 'About 100 volts', 'It does not depend on the thickness.'],
    ['What did George Gray make in 1973?', 'Stable liquid crystals for room temperature', 'The first LCD TV', 'The polariser', 'A blue LED', 'The cyanobiphenyls.'],
    ['Why could LCD watches run for years on a battery?', 'The twisted cell needs only microwatts', 'They were solar powered', 'They had no polarisers', 'They switched off at night', 'No current flows, only a field.']
  ]); };
})();
