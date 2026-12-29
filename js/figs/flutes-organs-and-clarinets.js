/* ==========================================================================
   RNLearn — Sound and Music: The Physics of What We Hear | Flutes, Organs and Clarinets, Part 3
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
  var SER_PART = 3;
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
  var ERAS = [{ name: 'Builders', color: '#d97706' }, { name: 'Understanding', color: '#2563eb' }];
  var EVENTS = [
    { year: 'Ice Age', icon: '🦴', era: 0, sec: 1, title: 'Bone flutes', text: 'In caves of the Swabian Jura people play flutes made of bird bone and mammoth ivory.' },
    { year: '3rd c. BC', icon: '💧', era: 0, sec: 7, title: 'The water organ', text: 'Ctesibius of Alexandria builds an instrument with pipes, keys and water pressure.' },
    { year: '1762', icon: '📐', era: 1, sec: 3, title: 'Daniel Bernoulli', text: 'Standing waves explain the tones of open and closed organ pipes.' },
    { year: '1840s', icon: '🎷', era: 0, sec: 3, title: 'The saxophone', text: 'Adolphe Sax joins a clarinet reed to a wide cone of brass.' },
    { year: '1847', icon: '🪈', era: 0, sec: 4, title: 'Boehm’s flute', text: 'The holes go where they belong acoustically, and keys close them.' },
    { year: '1863', icon: '🔮', era: 1, sec: 5, title: 'Listening balls', text: 'Hermann von Helmholtz takes sounds apart with hollow spheres.' },
    { year: '1996', icon: '🎺', era: 1, sec: 6, title: 'Shock waves', text: 'Measurements show shock waves in trombones that are played loudly.' }
  ];
  FIG['fig-sm3-timeline'] = function (figEl) {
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
  /* Figure: pipe */
  FIG['fig-sm3-pipe'] = function (figEl) { mk(figEl, function (q) {
    var K = ['Open at both ends', 'Closed at one end', 'Cone'], k = 0, n = 1, L = 60, t = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, K, function (i) { k = i; set(i); draw(); }); set(0); sld(ctr, 'sm3-n', 'Pattern', 1, 6, 1, n, '', function (v) { n = v; draw(); }); sld(ctr, 'sm3-L', 'Length', 15, 120, 1, L, 'cm', function (v) { L = v; draw(); }); acts(ctr, ['Swing', '▶ Play', 'Stop'], function (i) { if (i === 0) motion(6, function (s) { t = s * 0.6; draw(); }); else if (i === 1) play(mix([[F(n), 1]]), 1.8); else hush(); }); var out = readout(q);
    function F(m) { return k === 1 ? (2 * m - 1) * 343 / (4 * L / 100) : m * 343 / (2 * L / 100); }
    function pr(x) { var z; if (k === 0) return Math.sin(n * Math.PI * x); if (k === 1) return Math.cos((2 * n - 1) * Math.PI * x / 2); z = n * Math.PI * x; return z < 1e-6 ? 1 : Math.sin(z) / z; }
    function mv(x) { var z; if (k === 0) return Math.cos(n * Math.PI * x); if (k === 1) return Math.sin((2 * n - 1) * Math.PI * x / 2); z = n * Math.PI * x; return z < 1e-3 ? z / 3 * 2 : 2 * (Math.sin(z) / (z * z) - Math.cos(z) / z); }
    function draw() {
      var c = C(), S = newSVG(w, q, 270, 'Air in a pipe'), svg = S.svg, fs = S.fs, W = Math.min(S.W - 40, 760) * (0.45 + 0.55 * L / 120), x0 = (S.W - W) / 2, X = function (x) { return x0 + W * x; }, m = 62, hh = function (x) { return k === 2 ? 4 + 34 * x : 28; }, i, ph = Math.cos(2 * Math.PI * t);
      for (i = 0; i < 60; i++) { var x = i / 60; el('polygon', { points: [[X(x), m - hh(x)], [X(x + 1 / 60) + 0.5, m - hh(x + 1 / 60)], [X(x + 1 / 60) + 0.5, m + hh(x + 1 / 60)], [X(x), m + hh(x)]].map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: redblue(-pr(x + 1 / 120) * ph) }, svg); } line(svg, X(0), m - hh(0), X(1), m - hh(1), c.ink2, 2.5); line(svg, X(0), m + hh(0), X(1), m + hh(1), c.ink2, 2.5); if (k) line(svg, X(0), m - hh(0) - 1, X(0), m + hh(0) + 1, c.ink2, 5);
      txt(svg, X(0) - 4, 112, k ? 'closed' : 'open', { size: fs(9.5), fill: c.ink2, anchor: 'start' }); txt(svg, X(1), 112, 'open', { size: fs(9.5), fill: c.ink2, anchor: 'end' }); var y = 185, G = function (f, a) { var P = []; for (var j = 0; j <= 200; j++) P.push([X(j / 200), y - 48 * a * f(j / 200)]); return P; }; line(svg, X(0), y, X(1), y, c.border, 1.2); [1, -1].forEach(function (a) { polyline(svg, G(pr, a), { stroke: RED, 'stroke-width': 2.2, 'stroke-opacity': a > 0 ? 1 : 0.35 }); polyline(svg, G(mv, a), { stroke: BLUE, 'stroke-width': 2.2, 'stroke-opacity': a > 0 ? 1 : 0.35, 'stroke-dasharray': '6 4' }); }); legend(svg, [[RED, 'pressure'], [BLUE, 'motion of the air', '5 3']], S.W / 2 - 90, 258, fs, c);
      out.innerHTML = '<strong>' + hz(F(n)) + '</strong> (' + note(F(n)) + ').' + (n > 1 ? ' The lowest tone has ' + hz(F(1)) + ': this is ' + (k === 1 ? 2 * n - 1 : n) + ' times as much.' : ' This is the lowest tone.') + '<br>' + ['All whole multiples are possible.', 'Only odd multiples: 1, 3, 5. An open pipe of this length begins at ' + hz(343 / (2 * L / 100)) + '.', 'Closed at the tip, and yet all multiples are possible, as in the open pipe.'][k] + NOTE + 'Red and blue in the pipe: pressure above and below that of the outside air. Real pipes are effectively a little longer than they look.</span>';
    }
    live(draw);
  }); };

  /* Figure: holes */
  FIG['fig-sm3-holes'] = function (figEl) { mk(figEl, function (q) {
    var on = [0, 0, 0, 0, 1, 1], N = ['D', 'E', 'F♯', 'G', 'A', 'B', 'C♯'], hard = [0], w = div('', q), ctr = div('fig-controls', q), row = div('', ctr); row.style.cssText = ROW_CSS;
    // the six holes counted from the mouthpiece; 1 = open
    var bs = on.map(function (v, i) { var b = btn('Hole ' + (i + 1), row); b.addEventListener('click', function () { on[i] = on[i] ? 0 : 1; draw(); }); return b; }); toggles(ctr, ['Blow harder'], hard, function () { draw(); }); acts(ctr, ['▶ Play', '▶ Scale', 'Stop'], function (i) { if (i === 2) return hush(); if (i === 0) return play(tone1(F()), 1.5); var R = [0, 2, 4, 5, 7, 9, 11, 12].map(function (s) { return tone1(587.33 * Math.pow(2, s / 12)); }); play(function (t) { var k = Math.min(7, Math.floor(t / 0.35)); return R[k](t) * Math.min(1, (t - k * 0.35) / 0.02) * Math.min(1, ((k + 1) * 0.35 - t) / 0.03); }, 2.8); }); var out = readout(q);
    function tone1(f) { return mix([[f, 1], [2 * f, 0.25], [3 * f, 0.08]]); }
    function first() { for (var i = 0; i < 6; i++) if (on[i]) return i; return 6; }
    function semi() { var i = first(), s = [11, 9, 7, 5, 4, 2, 0][i], d = 0; if (i < 5 && !on[i + 1]) d += 0.35; if (i < 4 && !on[i + 2]) d += 0.25; if (i < 3 && !on[i + 3]) d += 0.15; return s - d; }
    function F() { return 587.33 * Math.pow(2, semi() / 12) * (hard[0] ? 2 : 1); }
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', !on[i]); b.textContent = (i + 1) + (on[i] ? ' open' : ' closed'); }); var c = C(), S = newSVG(w, q, 170, 'A whistle with six holes'), svg = S.svg, fs = S.fs, W = Math.min(S.W - 40, 760), x0 = (S.W - W) / 2, Le = function (s) { return Math.pow(2, -s / 12); }, X = function (l) { return x0 + W * l; }, i = first(), l1 = Le(semi()); box(svg, X(0), 50, W, 34, c.raised, 1, c.ink2); box(svg, X(0), 52, (X(l1) - X(0)), 30, BLUE, 0.22); shape(svg, [[X(0) + 14, 50], [X(0) + 34, 50], [X(0) + 24, 64]], { fill: c.ink2 });
      [11, 9, 7, 5, 4, 2].forEach(function (s, j) { el('circle', { cx: X(Le(s)), cy: 67, r: Math.min(8, W * 0.016), fill: on[j] ? c.surface : c.ink2, stroke: c.ink2, 'stroke-width': 2 }, svg); txt(svg, X(Le(s)), 40, String(j + 1), { size: fs(10), fill: c.muted }); }); var P = [], k; for (k = 0; k <= 100; k++) P.push([X(l1 * k / 100), 125 - 24 * Math.sin((hard[0] ? 2 : 1) * Math.PI * k / 100)]); line(svg, X(0), 125, X(1), 125, c.border); polyline(svg, P, { stroke: RED, 'stroke-width': 2.2 }); txt(svg, X(0), 164, 'pressure', { size: fs(9.5), fill: RED, anchor: 'start' });
      out.innerHTML = '<strong>' + N[6 - i] + '</strong>, ' + hz(F()) + '. ' + (i === 6 ? 'All holes are closed: the whole pipe sounds.' : 'Hole ' + (i + 1) + ' is the first open one. The pipe ends effectively there.') + '<br>' + (semi() % 1 ? 'Closed holes further down lower the tone by ' + Math.round(100 * (Math.ceil(semi()) - semi())) + ' hundredths of a semitone.' : 'What comes after it hardly matters.') + NOTE + 'Blue: the effective length of the pipe. The influence of the closed holes is only roughly estimated.</span>';
    }
    live(draw);
  }); };

  /* Figure: bottle */
  FIG['fig-sm3-bottle'] = function (figEl) { mk(figEl, function (q) {
    var fl = 30, r = 9.5, l = 70, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm3-fl', 'Filled with water', 0, 90, 5, fl, '%', function (v) { fl = v; draw(); }); sld(ctr, 'sm3-r', 'Radius of the neck', 5, 20, 0.5, r, 'mm', function (v) { r = v; draw(); }); sld(ctr, 'sm3-l', 'Length of the neck', 10, 120, 5, l, 'mm', function (v) { l = v; draw(); }); acts(ctr, ['▶ Blow', 'Stop'], function (i) { if (i) return hush(); var a = mix([[F(), 1], [2 * F(), 0.05]]), r0 = warm(3), y = 0; play(function (t) { y += 0.25 * ((2 * r0() - 1) - y); return 0.85 * a(t) + 0.25 * y; }, 1.8); }); var out = readout(q);
    function F() { var A = Math.PI * r * r * 1e-6, V = 0.7e-3 * (1 - fl / 100), Le = (l + 1.5 * r) / 1000; return 343 / (2 * Math.PI) * Math.sqrt(A / (V * Le)); }
    function draw() {
      var c = C(), S = newSVG(w, q, 270, 'A bottle and its picture as a weight on a spring'), svg = S.svg, fs = S.fs, cx = S.W * 0.3, bw = 46, nb = 250, h = 120, nt = nb - h - 14, nl = l * 0.7, nr = r * 1.1, f = F(), i;
      box(svg, cx - bw + 2, nb - h * fl / 100, 2 * bw - 4, h * fl / 100, TEAL, 0.45); polyline(svg, [[cx - nr, nt - nl], [cx - nr, nt], [cx - bw, nb - h], [cx - bw, nb], [cx + bw, nb], [cx + bw, nb - h], [cx + nr, nt], [cx + nr, nt - nl]], { stroke: c.ink2, 'stroke-width': 2.5 }); box(svg, cx - nr + 1.5, nt - nl, 2 * nr - 3, nl, AMBER, 0.55); arrow(svg, cx + bw, nt - nl / 2, cx + nr + 5, nt - nl / 2, AMBER, 1.4, 6); txt(svg, cx + bw + 4, nt - nl / 2 + 4, 'plug of air', { size: fs(10), fill: AMBER, anchor: 'start', weight: 700 });
      var sx = S.W * 0.76, top = 250, my = 250 - (40 + 130 * (1 - fl / 100)), mh = 14 + l * 0.22, mw = 24 + r * 2.2, P = [], T = 9; for (i = 0; i <= T * 10; i++) P.push([sx + 14 * Math.sin(2 * Math.PI * i / 10), top - (top - my) * i / (T * 10)]); polyline(svg, P, { stroke: BLUE, 'stroke-width': 2 }); box(svg, sx - mw / 2, my - mh, mw, mh, AMBER, 0.75); line(svg, sx - 40, top, sx + 40, top, c.ink2, 2.5); txt(svg, sx, my - mh - 8, 'weight', { size: fs(10), fill: AMBER, weight: 700 }); txt(svg, sx + 24, (my + top) / 2, 'spring', { size: fs(10), fill: BLUE, weight: 700, anchor: 'start' });
      out.innerHTML = 'The bottle sings at <strong>' + hz(f) + '</strong> (' + note(f) + ').<br>The wavelength is ' + metres(343 / f) + ', far longer than the bottle. A closed pipe of 25 cm would give 343 Hz.' + NOTE + 'A bottle of 0.7 litres. More water means less air: the spring becomes shorter and stiffer.</span>';
    }
    live(draw);
  }); };

  /* Figure: wind */
  FIG['fig-sm3-wind'] = function (figEl) { mk(figEl, function (q) {
    var I = [['Flute', [1, 0.55, 0.2, 0.08, 0.04, 0.02]], ['Clarinet', [1, 0.03, 0.6, 0.06, 0.4, 0.1, 0.2, 0.1, 0.12, 0.06, 0.07]], ['Oboe', [0.45, 0.6, 0.9, 1, 0.75, 0.35, 0.3, 0.25, 0.2, 0.14, 0.1, 0.08]], ['Trumpet', [0.6, 0.9, 1, 0.95, 0.85, 0.7, 0.55, 0.42, 0.32, 0.25, 0.18, 0.12]]], k = 1, ld = 60, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, I.map(function (x) { return x[0]; }), function (i) { k = i; set(i); draw(); }); set(1); sld(ctr, 'sm3-ld', 'Blown', 0, 100, 5, ld, '% strong', function (v) { ld = v; draw(); }); acts(ctr, ['▶ Play', 'Stop'], function (i) { if (i) hush(); else { var f = mix(A().map(function (a, n) { return [294 * (n + 1), a]; })); play(function (t) { return f(t) * (0.35 + 0.65 * ld / 100) * Math.min(1, t / 0.05); }, 1.8); } }); var out = readout(q);
    function A() { return I[k][1].map(function (a, n) { return a * Math.pow(0.35 + ld / 100 * 0.95, n * 0.55); }); }
    function draw() {
      var a = A(), c = C(), Z = panes(q, 2, 200), S = newSVG(w, q, Z.H, 'Harmonics and wave of a wind instrument'), svg = S.svg, fs = S.fs, o = Z.P[0], u = Z.P[1], g = mix(a.map(function (x, n) { return [n + 1, x]; })), P = [], i; o.L -= 30; u.L -= 30; harm(svg, o, a.concat(new Array(12 - a.length).fill(0)), fs, c, function (n) { return n % 2 ? TEAL : AMBER; }); txt(svg, (o.L + o.R) / 2, o.B + 30, 'harmonic', { size: fs(10), fill: c.ink2 }); for (i = 0; i <= 500; i++) P.push([u.L + (u.R - u.L) * i / 500, (u.T + u.B) / 2 - (u.B - u.T) * 0.42 * g(i / 500 * 3)]); line(svg, u.L, (u.T + u.B) / 2, u.R, (u.T + u.B) / 2, c.border); polyline(svg, P, { stroke: BLUE, 'stroke-width': 2.2 }); txt(svg, (u.L + u.R) / 2, u.B + 30, 'three swings', { size: fs(10), fill: c.ink2 });
      out.innerHTML = '<strong>' + I[k][0] + '.</strong> ' + ['The edge splits the breath gently: few harmonics, a soft tone.', 'Closed at one end: the even harmonics (green) are nearly missing. It sounds hollow.', 'A cone with a narrow double reed: many strong harmonics, a piercing tone.', 'The lips open abruptly: rich in high harmonics.'][k] + '<br>' + (ld > 75 ? 'Blown hard, it becomes brighter.' : ld < 30 ? 'Blown softly, only the lowest harmonics remain.' : 'Blow harder, and high harmonics grow faster than low ones.') + NOTE + 'Typical, simplified mixtures. The note is always D4. A real instrument also differs from note to note.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-sm3'] = function (figEl) { quiz(figEl, [
    ['What swings in a flute?', 'The air inside', 'The tube', 'The hole', 'The lips', 'The tube stays almost still.'],
    ['How does the tone change if you close one end of an open pipe?', 'It falls by an octave', 'It rises by an octave', 'It stays the same', 'It falls silent', 'Now a quarter of a wave fits instead of a half.'],
    ['Which harmonics has a pipe that is closed at one end?', 'Only the odd ones', 'Only the even ones', 'All', 'None', 'One, three and five quarters of a wave fit.'],
    ['Why does an oboe have all harmonics although a reed closes it?', 'It is a cone', 'It is made of wood', 'It is shorter', 'It has more keys', 'In a cone the wave spreads, and that changes the rule.'],
    ['What does the first open hole do?', 'It ends the pipe effectively at that place', 'It lets the breath out', 'It makes the tone louder', 'Nothing', 'The pressure there drops to that of the outside air.'],
    ['To which tone does a clarinet jump when overblown?', 'The third harmonic', 'The second harmonic', 'The tenth harmonic', 'A lower one', 'The second is missing in a closed pipe.'],
    ['What is the spring in a singing bottle?', 'The air in the belly', 'The glass', 'The air in the neck', 'The water', 'The air in the neck is the weight.'],
    ['What happens if you fill the bottle with water?', 'The tone rises', 'The tone falls', 'It stays the same', 'It becomes louder only', 'Less air is a stiffer spring.'],
    ['What drives the swing in a trumpet?', 'The lips, which open and close', 'A reed', 'A sharp edge', 'The valves', 'The wave in the tube controls the lips in turn.'],
    ['Why does a trumpet sound different when played loudly?', 'High harmonics grow faster than low ones', 'The metal becomes warm', 'It becomes longer', 'It does not', 'So a recording of a loud trumpet still sounds loud at low volume.']
  ]); };
})();
