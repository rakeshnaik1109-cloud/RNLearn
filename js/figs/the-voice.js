/* ==========================================================================
   RNLearn — Sound and Music: The Physics of What We Hear | The Voice, Part 8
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
  var SER_PART = 8;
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
  var ERAS = [{ name: 'Machines', color: '#2563eb' }, { name: 'Measuring speech', color: '#d97706' }, { name: 'Voice and evolution', color: '#dc2626' }];
  var EVENTS = [
    { year: '1791', icon: '🗣️', era: 0, sec: 1, title: 'Kempelen’s book', text: 'A machine of bellows, reed and funnel speaks words.' },
    { year: '1939', icon: '☎️', era: 0, sec: 7, title: 'The vocoder', text: 'Homer Dudley sends speech as a handful of slowly changing numbers.' },
    { year: '1940s', icon: '🖼️', era: 1, sec: 6, title: 'Speech in pictures', text: 'The spectrograph makes sounds visible.' },
    { year: '1952', icon: '📊', era: 1, sec: 3, title: 'Vowels in the plane', text: 'Peterson and Barney measure the formants of 76 speakers.' },
    { year: '1960', icon: '📘', era: 1, sec: 4, title: 'Source and filter', text: 'Gunnar Fant calculates vowels from the shape of the throat.' },
    { year: '1970s', icon: '🎭', era: 2, sec: 5, title: 'The singer’s formant', text: 'Johan Sundberg finds the hump near 3,000 hertz.' },
    { year: '2016', icon: '🐒', era: 2, sec: 4, title: 'Monkey throats', text: 'Macaques could form vowels, if their brains could steer them.' }
  ];
  FIG['fig-sm8-timeline'] = function (figEl) {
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
  var VOW = [['ee', 270, 2290, 3010, 'heed'], ['i', 390, 1990, 2550, 'hid'], ['e', 530, 1840, 2480, 'head'], ['a', 660, 1720, 2410, 'had'], ['ah', 730, 1090, 2440, 'father'], ['aw', 570, 840, 2410, 'law'], ['u', 440, 1020, 2240, 'hood'], ['oo', 300, 870, 2240, 'who’d'], ['uh', 640, 1190, 2390, 'hut']];
  function filt(f, F) { var g = 1; [[F[0], 70], [F[1], 100], [F[2], 150], [3500, 250]].forEach(function (r) { var a = r[0] * r[0]; g *= a / Math.sqrt((a - f * f) * (a - f * f) + f * f * r[1] * r[1]); }); return g; }
  function dB(x) { return 20 * Math.log10(Math.max(1e-9, x)); }
  function near(F) { return VOW.reduce(function (p, v) { var d = Math.hypot(Math.log(v[1] / F[0]) * 1.2, Math.log(v[2] / F[1])); return d < p[0] ? [d, v] : p; }, [9, null]); }
  // a voice whose formants may move: F(t) gives them, f0(t) the pitch
  function voice(F, f0, sec, whisper) {
    var dt = 0.008, n = Math.ceil(sec / dt) + 1, i, k, K = Math.floor(4600 / f0(0)), G = [], ph = 0, l = 0, mx = 0; for (i = 0; i <= n; i++) { var r = [], s = 0, t = i * dt; for (k = 1; k <= K; k++) { var a = filt(k * f0(t), F(t)) / k; r.push(a); s += a * a; } mx = Math.max(mx, Math.sqrt(s)); G.push(r); }
    return function (t) { ph += (t - l) * f0(t); l = t; if (t < 0.0001) ph = 0; var x = t / dt, j = Math.min(n - 1, Math.floor(x)), u = x - j, y = 0, A = G[j], B = G[j + 1]; for (var m = 0; m < K; m++) y += (A[m] + u * (B[m] - A[m])) * Math.sin(2 * Math.PI * (m + 1) * ph); return 0.34 * y / mx; };
  }
  function plane(svg, c, fs, o, F, W) { var ax = axes(svg, c, fs, ext(o, { x0: Math.log(2600), x1: Math.log(700), y0: Math.log(950), y1: Math.log(220), xl: 'second formant, Hz', yl: 'first formant, Hz', xt: [2400, 1800, 1200, 800].map(function (v) { return [Math.log(v), String(v)]; }), yt: [250, 400, 600, 900].map(function (v) { return [Math.log(v), String(v)]; }) })); VOW.forEach(function (v) { el('circle', { cx: ax.X(Math.log(v[2])), cy: ax.Y(Math.log(v[1])), r: 15, fill: AMBER, 'fill-opacity': 0.16 }, svg); txt(svg, ax.X(Math.log(v[2])), ax.Y(Math.log(v[1])) + 4, v[0], { size: fs(11), fill: AMBER, weight: 700 }); }); dot(svg, ax.X(Math.log(Math.max(700, Math.min(2600, F[1])))), ax.Y(Math.log(Math.max(220, Math.min(950, F[0])))), 7, RED, c.surface); }

  /* Figure: vowel */
  FIG['fig-sm8-vowel'] = function (figEl) { mk(figEl, function (q) {
    var F1 = 730, F2 = 1090, p = 110, w = div('', q), ctr = div('fig-controls', q), I = [0, 2, 4, 5, 7]; acts(ctr, I.map(function (i) { return VOW[i][0]; }), function (i) { var v = VOW[I[i]]; F1 = v[1]; F2 = v[2]; setR(ctr, 'sm8-F1', F1); setR(ctr, 'sm8-F2', F2); setVal(ctr, 'sm8-F1', F1 + ' Hz'); setVal(ctr, 'sm8-F2', F2 + ' Hz'); draw(); say(); }); sld(ctr, 'sm8-F1', 'First formant', 230, 850, 10, F1, 'Hz', function (v) { F1 = v; draw(); }); sld(ctr, 'sm8-F2', 'Second formant', 750, 2500, 10, F2, 'Hz', function (v) { F2 = v; draw(); }); sld(ctr, 'sm8-p', 'Pitch', 80, 900, 5, p, 'Hz', function (v) { p = v; draw(); }); acts(ctr, ['▶ Play', '▶ Raw buzz', 'Stop'], function (i) { if (i === 2) hush(); else if (i) buzz(); else say(); }); var out = readout(q);
    function F() { return [F1, F2, Math.max(2400, F2 + 500)]; } function pi(t) { return p * (1 + 0.012 * Math.sin(2 * Math.PI * 5.2 * t)); } function say() { play(voice(F, pi, 1.3), 1.3); } function buzz() { var P = []; for (var n = 1; n * p < 4600; n++) P.push([n * p, 1 / n]); play(mix(P), 1.2); }
    function draw() {
      var c = C(), S = newSVG(w, q, S0(), 'Spectrum of a vowel and plane of vowels'), svg = S.svg, fs = S.fs, big = S.W >= 560, o = big ? { L: 40, R: S.W * 0.58, T: 18, B: 226 } : { L: 40, R: S.W - 12, T: 16, B: 176 }, ax = axes(svg, c, fs, ext(o, { x0: 0, x1: 4000, y0: -50, y1: 30, xt: [0, 1000, 2000, 3000, 4000].map(function (v) { return [v, String(v)]; }), yt: [], xl: 'hertz', yl: 'strength' })), g = clipO(svg, o), i, P = [], n, fi = F(); for (i = 0; i <= 200; i++) P.push([20 * i, dB(filt(20 * i, fi)) + 20 * Math.log10(110 / Math.max(110, 20 * i))]); shape(g, P.map(function (z) { return [ax.X(z[0]), ax.Y(z[1])]; }).concat([[o.R, o.B], [o.L, o.B]]), { fill: TEAL, 'fill-opacity': 0.13 }); poly(g, P, ax.X, ax.Y, { stroke: TEAL, 'stroke-width': 2 }); for (n = 1; n * p <= 4000; n++) { var v = dB(filt(n * p, fi)) + 20 * Math.log10(110 / Math.max(110, n * p)); line(g, ax.X(n * p), o.B, ax.X(n * p), ax.Y(v), BLUE, p > 200 ? 3 : 2); } [[F1, 'F1'], [F2, 'F2']].forEach(function (z) { txt(svg, ax.X(z[0]), o.T - 4, z[1], { size: fs(10), fill: RED, weight: 700 }); line(svg, ax.X(z[0]), o.T, ax.X(z[0]), o.B, RED, 1, '3 3'); });
      plane(svg, c, fs, big ? { L: S.W * 0.58 + 60, R: S.W - 14, T: 18, B: 226 } : { L: 44, R: S.W - 12, T: 236, B: 412 }, fi); var b = near(fi); out.innerHTML = (b[0] < 0.17 ? 'This sounds like the vowel in <strong>“' + b[1][4] + '”</strong>.' : 'This lies <strong>between</strong> the usual English vowels, nearest to “' + b[1][4] + '”.') + '<br>' + (p > F1 ? '<strong>The pitch lies above the first formant.</strong> The vowel can hardly be recognised.' : 'Change the pitch: the vowel remains.') + NOTE + 'Blue: harmonics. Green: the filter of throat and mouth. The measured values are averages of 33 men. With the slopes simplified, it sounds like a machine.</span>';
    }
    function S0() { return (w.clientWidth || q.clientWidth) < 560 ? 450 : 272; }
    live(draw);
  }); };

  /* Figure: tube */
  FIG['fig-sm8-tube'] = function (figEl) { mk(figEl, function (q) {
    var x = 50, a = -60, w = div('', q), ctr = div('fig-controls', q), PR = [[50, 0], [47, -75], [57, 80], [60, -10]]; acts(ctr, ['uh', 'ah', 'ee'], function (i) { x = PR[i][0]; a = PR[i][1]; setR(ctr, 'sm8-x', x); setR(ctr, 'sm8-ar', a); setVal(ctr, 'sm8-x', x + ' %'); draw(); say(); }); sld(ctr, 'sm8-x', 'Throat takes up', 25, 75, 1, x, '%', function (v) { x = v; draw(); }); sld(ctr, 'sm8-ar', 'Tongue', -90, 90, 5, a, '', function (v) { a = v; draw(); }); acts(ctr, ['▶ Play', 'Stop'], function (i) { if (i) hush(); else say(); }); var out = readout(q), c0 = 350;
    function A() { var r = Math.pow(10, a / 90); return [4 * Math.sqrt(r) > 8 ? 8 : 4 * Math.sqrt(r), 4 / Math.sqrt(r)]; }
    function res() { var L1 = 0.17 * x / 100, L2 = 0.17 - L1, ar = A(), R = [], p = null, f; function g(f) { var k = 2 * Math.PI * f / c0; return ar[1] * Math.cos(k * L1) * Math.cos(k * L2) - ar[0] * Math.sin(k * L1) * Math.sin(k * L2); } for (f = 60; f < 4500 && R.length < 3; f += 5) { var v = g(f); if (p !== null && v * p < 0) R.push(f - 5 * Math.abs(v) / (Math.abs(v) + Math.abs(p))); p = v; } return R; }
    function say() { var R = res(); play(voice(function () { return R; }, function (t) { return 110 * (1 + 0.012 * Math.sin(33 * t)); }, 1.3), 1.3); }
    function draw() {
      setVal(ctr, 'sm8-ar', a < -15 ? 'back and low' : a > 15 ? 'front and high' : 'middle'); var big = (w.clientWidth || q.clientWidth) >= 560, c = C(), S = newSVG(w, q, big ? 262 : 400, 'Two tubes and their resonances'), svg = S.svg, fs = S.fs, ar = A(), L = 30, R = big ? S.W * 0.52 : S.W - 30, m = 90, xm = L + (R - L) * x / 100, h1 = 10 + 6.5 * ar[0], h2 = 10 + 6.5 * ar[1]; box(svg, L, m - h1 / 2, xm - L, h1, BLUE, 0.2); box(svg, xm, m - h2 / 2, R - xm, h2, AMBER, 0.25); [-1, 1].forEach(function (s) { polyline(svg, [[L, m + s * h1 / 2], [xm, m + s * h1 / 2], [xm, m + s * h2 / 2], [R, m + s * h2 / 2]], { stroke: c.ink2, 'stroke-width': 2.5 }); }); line(svg, L, m - h1 / 2, L, m + h1 / 2, RED, 5); txt(svg, L, 164, 'vocal folds', { size: fs(10), fill: RED, anchor: 'start' }); txt(svg, R, 164, 'lips', { size: fs(10), fill: c.ink2, anchor: 'end' }); txt(svg, (L + xm) / 2, 22, 'throat', { size: fs(11), fill: BLUE, weight: 700 }); txt(svg, (R + xm) / 2, 22, 'mouth', { size: fs(11), fill: AMBER, weight: 700 });
      var Z = res(), y = 206, X = function (f) { return L + (R - L) * f / 3500; }; line(svg, L, y, R, y, c.muted); [0, 1000, 2000, 3000].forEach(function (f) { txt(svg, X(f), y + 17, String(f), { size: fs(9.5), fill: c.muted }); }); Z.forEach(function (f) { if (f < 3500) dot(svg, X(f), y, 6, RED, c.surface); }); txt(svg, (L + R) / 2, y + 36, 'resonances, Hz', { size: fs(10), fill: c.muted }); plane(svg, c, fs, big ? { L: S.W * 0.52 + 64, R: S.W - 14, T: 14, B: 214 } : { L: 44, R: S.W - 12, T: 256, B: 362 }, Z); var b = near(Z);
      out.innerHTML = 'Resonances: <strong>' + Z.slice(0, 2).map(function (f) { return Math.round(f / 10) * 10; }).join(' and ') + ' Hz</strong>, like the vowel in “' + b[1][4] + '”' + (b[0] < 0.12 ? '.' : ', roughly.') + '<br>' + (Math.abs(a) < 10 ? 'A plain tube: 1, 3, 5 times the lowest tone.' : a < 0 ? 'Narrow throat, wide mouth: the first two formants move together.' : 'Wide throat, narrow mouth: the formants move far apart.') + NOTE + 'Tube of 17 cm, sound at 350 m/s. A real throat has more than two sections, and the lips add their part.</span>';
    }
    live(draw);
  }); };

  /* Figure: singer */
  FIG['fig-sm8-singer'] = function (figEl) { mk(figEl, function (q) {
    var o0 = 6, on = [0], w = div('', q), ctr = div('fig-controls', q); toggles(ctr, ['Singer’s formant'], on, function () { draw(); }); sld(ctr, 'sm8-or', 'Orchestra', -12, 18, 1, o0, 'dB', function (v) { o0 = v; draw(); }); acts(ctr, ['▶ Together', '▶ Singer', 'Stop'], function (i) { if (i === 2) return hush(); sing(i === 0); }); var out = readout(q); setVal(ctr, 'sm8-or', '+6 dB');
    function orch(f) { return o0 - (f > 500 ? 9 * Math.log(f / 500) / Math.LN2 : 2 * Math.log(500 / f) / Math.LN2); }
    function solo(f) { var v = -(f > 500 ? 11 * Math.log(f / 500) / Math.LN2 : 3 * Math.log(500 / f) / Math.LN2); return on[0] ? 10 * Math.log10(Math.pow(10, v / 10) + Math.pow(10, (-9 - Math.pow((f - 2900) / 420, 2) * 4) / 10)) : v; }
    function sing(both) { var r = warm(5), P = [], V = [], f0 = 196, k; if (both) [98, 147, 196, 247, 294, 392, 494, 587, 784].forEach(function (f) { [-0.004, 0.005].forEach(function (d) { for (k = 1; k * f < 5000 && k < 10; k++) P.push([k * f * (1 + d), Math.pow(10, orch(k * f) / 20) * 0.5 / Math.sqrt(k), 0, 6.28 * r()]); }); }); for (k = 1; k * f0 < 5000; k++) V.push([k, Math.pow(10, solo(k * f0) / 20)]); var s = 0; P.concat(V).forEach(function (p) { s += p[1] * p[1]; }); s = 0.3 / Math.sqrt(s); play(function (t) { var y = 0, i, e = Math.min(1, t / 0.2), vi = f0 * t + f0 * 0.018 / (2 * Math.PI * 5.5) * Math.sin(2 * Math.PI * 5.5 * t); for (i = 0; i < P.length; i++) y += P[i][1] * Math.sin(2 * Math.PI * P[i][0] * t + P[i][3]); var z = 0; if (t > 0.6 || !both) for (i = 0; i < V.length; i++) z += V[i][1] * Math.sin(2 * Math.PI * V[i][0] * vi); return s * e * (y + z * Math.min(1, both ? (t - 0.6) / 0.15 : 1)); }, both ? 3 : 2); }
    function draw() {
      setVal(ctr, 'sm8-or', (o0 > 0 ? '+' : o0 < 0 ? '−' : '') + Math.abs(o0) + ' dB'); var c = C(), S = newSVG(w, q, 270, 'Spectrum of singer and orchestra'), svg = S.svg, fs = S.fs, o = wide({ L: 46, R: S.W - 14, T: 14, B: 222, x0: Math.log10(100), x1: Math.log10(6000), y0: -45, y1: 20, xl: 'hertz', yl: 'strength, dB' }, S.W, 820, 46), ax = axes(svg, c, fs, ext(o, { xt: [100, 200, 500, 1000, 2000, 3000, 5000].filter(function (v) { return S.W > 560 || v !== 3000; }).map(function (v) { return [Math.log10(v), v < 1000 ? String(v) : v / 1000 + 'k']; }), yt: [-40, -20, 0, 20].map(function (v) { return [v, String(v).replace('-', '−')]; }) })), g = clipO(svg, o), P = [], Q = [], U = [], i, best = [-99, 0]; for (i = 0; i <= 200; i++) { var l = ax.x || (Math.log10(100) + (Math.log10(6000) - 2) * i / 200), f = Math.pow(10, l), a = orch(f), b = solo(f); P.push([l, a]); Q.push([l, b]); if (b - a > best[0] && f > 300) best = [b - a, f]; if (b > a) U.push([l, a, b]); } var dx = ax.X(P[1][0]) - ax.X(P[0][0]); U.forEach(function (u) { box(g, ax.X(u[0]) - dx / 2, ax.Y(u[2]), dx + 0.5, ax.Y(u[1]) - ax.Y(u[2]), RED, 0.25); }); poly(g, P, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.4 }); poly(g, Q, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.4 }); vleg(svg, [[BLUE, 'orchestra'], [RED, 'singer']], o.R - 90, o.T + 10, fs, c.ink2);
      out.innerHTML = (best[0] > 0 ? 'The singer stands out by <strong>' + best[0].toFixed(0) + ' dB</strong> near ' + hz(best[1]) + '.' : '<strong>Drowned.</strong> The orchestra is stronger at every frequency.') + '<br>' + (on[0] ? 'The hump near 3,000 Hz falls into a gap of the orchestra and into the best range of the ear.' : 'Switch the singer’s formant on.') + NOTE + 'Averaged curves, simplified after measurements by Sundberg. Red area: the singer is stronger.</span>';
    }
    live(draw);
  }); };

  /* Figure: word */
  FIG['fig-sm8-word'] = function (figEl) { mk(figEl, function (q) {
    var O = [['ba', [250, 800, 2100], 1], ['da', [250, 1700, 2650], 1], ['ga', [250, 1900, 2150], 1], ['wa', [270, 700, 2100], 0], ['ya', [270, 2250, 3000], 0], ['eye', 4, 0, 0], ['ow', 4, 0, 7]], k = 1, d = 45, tt = null, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, O.map(function (z) { return z[0]; }), function (i) { k = i; set(i); d = i < 3 ? 45 : i < 5 ? 130 : 250; setR(ctr, 'sm8-d', d); setVal(ctr, 'sm8-d', d + ' ms'); tt = null; draw(); say(); }); set(1); sld(ctr, 'sm8-d', 'The glide takes', 15, 350, 5, d, 'ms', function (v) { d = v; tt = null; draw(); }); acts(ctr, ['▶ Play', 'Stop'], function (i) { if (i) hush(); else say(); }); var out = readout(q), T = 0.65;
    function F(t) { var v = VOW[4].slice(1, 4), z = O[k], a, b, u; if (k < 5) { a = z[1]; b = v; u = Math.min(1, t / (d / 1000)); } else { a = v; b = VOW[z[3]].slice(1, 4); u = Math.max(0, Math.min(1, (t - 0.12) / (d / 1000))); } u = u * u * (3 - 2 * u); return a.map(function (x, i) { return x + (b[i] - x) * u; }); }
    function f0(t) { return 125 - 25 * t / T; } function say() { var v = voice(F, f0, T); play(function (t) { return v(t) * Math.min(1, t / (O[k][2] ? 0.006 : 0.04)) * Math.min(1, Math.max(0, T - t) / 0.12); }, T); motion(T, function (t) { tt = t; mark(); }); }
    var bar = null, X; function mark() { if (bar) { bar.setAttribute('x1', X(tt || 0)); bar.setAttribute('x2', X(tt || 0)); } }
    function draw() {
      var c = C(), S = newSVG(w, q, 270, 'Spectrogram of a syllable'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 12, B: 222, x0: 0, x1: T, y0: 0, y1: 3500, xl: 'seconds', yl: 'hertz' }, S.W, 760, 50), ax = axes(svg, c, fs, ext(o, { xt: [0, 0.2, 0.4, 0.6].map(function (v) { return [v, String(v)]; }), yt: [0, 1000, 2000, 3000].map(function (v) { return [v, String(v)]; }) })), nx = 52, ny = 44, i, j, dw = (o.R - o.L) / nx, dh = (o.B - o.T) / ny; for (i = 0; i < nx; i++) { var fo = F(T * (i + 0.5) / nx); for (j = 0; j < ny; j++) { var f = 3500 * (j + 0.5) / ny, v = Math.max(0, Math.min(1, (dB(filt(f, fo)) + 20) / 42)); if (v > 0.04) tile(svg, o.L + i * dw, o.B - (j + 1) * dh, dw, dh, PURPLE, 0.9 * v * v); } }
      [RED, AMBER].forEach(function (col, n) { var P = []; for (i = 0; i <= 100; i++) P.push([T * i / 100, F(T * i / 100)[n]]); poly(svg, P, ax.X, ax.Y, { stroke: col, 'stroke-width': 2, 'stroke-dasharray': '5 3' }); }); X = ax.X; bar = line(svg, ax.X(0), o.T, ax.X(0), o.B, c.ink, 1.5) || svg.lastChild; if (tt === null) tt = 0; mark();
      out.innerHTML = (k === 0 || k === 3 ? d < 60 ? 'You will probably hear <strong>“ba”</strong>.' : d < 170 ? 'Now it sounds more like <strong>“wa”</strong>.' : 'So slow that it becomes <strong>“oo-ah”</strong>.' : k === 1 || k === 2 ? d < 70 ? 'The second formant comes from <strong>above</strong>: “' + O[k][0] + '”.' : 'Slowed down, the consonant dissolves into a vowel: more like “ya”.' : k === 4 ? d < 170 ? '“Ya” is a fast <strong>“ee-ah”</strong>.' : 'Slow: “ee-ah”.' : 'One vowel glides into another. English counts it as <strong>one</strong> sound.') + '<br>Compare “ba” and “wa”: the same path, a different speed.' + NOTE + 'Dashed: first and second formant. An artificial voice without breath or noise, so the consonants are only hinted at.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-sm8'] = function (figEl) { quiz(figEl, [
    ['What do the vocal folds do?', 'They chop the stream of air into puffs', 'They shape the vowels', 'They amplify high tones', 'They close the nose', 'This gives a buzz with many harmonics.'],
    ['What is a formant?', 'A resonance of throat and mouth', 'A muscle of the larynx', 'A harmonic of the voice', 'A letter', 'Harmonics near it come out strong.'],
    ['What nearly settles which vowel we hear?', 'The two lowest formants', 'The pitch', 'The loudness', 'The length', 'Peterson and Barney measured them in 1952.'],
    ['What does the simplest throat of 17 cm sound like?', 'uh', 'ee', 'sss', 'oo', 'Its resonances lie at about 500, 1,500 and 2,500 Hz.'],
    ['What does the tongue do for “ee”?', 'It narrows the mouth at the front', 'It narrows the throat', 'It lies flat', 'It touches the lips', 'Then the formants lie far apart.'],
    ['Why is a trained singer heard over an orchestra?', 'Additional energy near 3,000 Hz', 'More power than the orchestra', 'A lower pitch', 'The orchestra plays quietly', 'There the orchestra leaves a gap.'],
    ['Why are the vowels of a high soprano hard to understand?', 'The pitch lies above the first formant', 'She closes her mouth', 'She has no formants', 'The ear cannot hear her', 'No harmonic shows where the formant lies.'],
    ['What does helium change?', 'The formants', 'The size of the vocal folds', 'The tongue', 'Mainly the pitch', 'Sound is faster, so all resonances rise.'],
    ['What makes “ba” into “wa”?', 'A slower glide', 'A higher pitch', 'More volume', 'A different vowel', 'The path of the formants is the same.'],
    ['Why can monkeys not speak?', 'Their brains do not steer the throat finely enough', 'Their throats are the wrong shape', 'They have no vocal folds', 'They have no tongue', 'Shown in 2016 with X-ray films.']
  ]); };
})();
