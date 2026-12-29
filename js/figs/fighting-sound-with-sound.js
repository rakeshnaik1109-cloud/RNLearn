/* ==========================================================================
   RNLearn — Sound and Music: The Physics of What We Hear | Fighting Sound with Sound, Part 10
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
  var SER_PART = 10;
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
  var ERAS = [{ name: 'Echoes', color: '#2563eb' }, { name: 'Silence', color: '#d97706' }, { name: 'Pictures', color: '#dc2626' }];
  var EVENTS = [
    { year: '1790s', icon: '🦇', era: 0, sec: 5, title: 'Spallanzani’s bats', text: 'Blinded bats fly well, deafened ones do not.' },
    { year: '1910s', icon: '🚢', era: 0, sec: 6, title: 'Sound in the sea', text: 'After the sinking of the Titanic and in the First World War, echo sounding is developed.' },
    { year: '1936', icon: '🤫', era: 1, sec: 1, title: 'Lueg’s patent', text: 'Silence by adding sound, on paper.' },
    { year: '1941', icon: '📡', era: 0, sec: 5, title: 'Bats shout', text: 'Griffin and Galambos prove that bats find their way by echoes.' },
    { year: '1953', icon: '💺', era: 1, sec: 1, title: 'A quiet headrest', text: 'Olson and May build the electronic sound absorber.' },
    { year: '1958', icon: '👶', era: 2, sec: 6, title: 'First pictures', text: 'Donald, MacVicar and Brown publish ultrasound pictures from the clinic.' },
    { year: '1989', icon: '🎧', era: 1, sec: 3, title: 'For pilots', text: 'Headsets with noise cancelling go on sale for aviation.' },
    { year: '2009', icon: '🦋', era: 0, sec: 5, title: 'The moth jams', text: 'A tiger moth is shown to disturb the sonar of bats.' }
  ];
  FIG['fig-sm10-timeline'] = function (figEl) {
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
  function sdB(v) { return (v < 0 ? '−' : '+') + Math.abs(v).toFixed(0) + ' dB'; }

  /* Figure: cancel */
  FIG['fig-sm10-cancel'] = function (figEl) { mk(figEl, function (q) {
    var f = 150, d = 10, g = 95, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm10-f', 'Noise', 50, 2500, 10, f, 'Hz', function (v) { f = v; draw(); }); sld(ctr, 'sm10-d', 'Delay', 0, 50, 1, d, '', function (v) { d = v; draw(); }); sld(ctr, 'sm10-g', 'Strength', 0, 130, 1, g, '%', function (v) { g = v; draw(); }); acts(ctr, ['▶ Tone: off, on', '▶ Aircraft: off, on', 'Stop'], function (i) { if (i === 2) return hush(); snd(i); }); var out = readout(q);
    function rest(f) { var a = 2 * Math.PI * f * d / 1e5, G = g / 100; return Math.sqrt(1 + G * G - 2 * G * Math.cos(a)); }
    function snd(i) { var P = [], r = warm(3), k; if (i === 0) P = [[f, 1, 0]]; else for (k = 0; k < 70; k++) { var h = 60 * Math.pow(40, r()); P.push([h, Math.pow(h / 60, -0.55), 6.28 * r()]); } var Q = P.map(function (p) { return [p[0], p[1] * rest(p[0]), p[2]]; }), s = 0; P.forEach(function (p) { s += p[1] * p[1]; }); s = (i ? 0.3 : 0.5) / Math.sqrt(s); play(function (t) { var m = t % 2 < 1 ? 0 : 1, u = t % 1, y = 0, j, a = Math.min(1, u / 0.03), z = 0; for (j = 0; j < P.length; j++) { var S = Math.sin(2 * Math.PI * P[j][0] * t + P[j][2]); y += P[j][1] * S; z += Q[j][1] * S; } if (t < 1) return s * y; return s * (m ? y + a * (z - y) : z + a * (y - z)); }, 4); }
    function draw() {
      setVal(ctr, 'sm10-d', (d / 100).toFixed(2) + ' ms'); var big = (w.clientWidth || q.clientWidth) >= 560, c = C(), S = newSVG(w, q, big ? 256 : 420, 'Noise, anti-noise and the rest'), svg = S.svg, fs = S.fs, L = 16, R = big ? S.W * 0.46 : S.W - 16, G = g / 100, i, per = 3 / f; [[BLUE, 'noise', 40, function (t) { return Math.sin(2 * Math.PI * f * t); }], [AMBER, 'anti-noise', 118, function (t) { return -G * Math.sin(2 * Math.PI * f * (t - d / 1e5)); }], [RED, 'rest', 196, function (t) { return Math.sin(2 * Math.PI * f * t) - G * Math.sin(2 * Math.PI * f * (t - d / 1e5)); }]].forEach(function (z) { var P = []; line(svg, L, z[2], R, z[2], c.border); for (i = 0; i <= 200; i++) P.push([L + (R - L) * i / 200, z[2] - 14 * z[3](per * i / 200)]); polyline(svg, P, { stroke: z[0], 'stroke-width': 2.2 }); txt(svg, L, z[2] - 24, z[1], { size: fs(10), fill: z[0], anchor: 'start', weight: 700 }); });
      var o = big ? { L: S.W * 0.46 + 56, R: S.W - 14, T: 16, B: 206 } : { L: 44, R: S.W - 12, T: 250, B: 376 }, l0 = Math.log10(50), l1 = Math.log10(5000), ax = axes(svg, c, fs, ext(o, { x0: l0, x1: l1, y0: -42, y1: 10, xl: 'hertz', yl: 'effect, dB', xt: [50, 100, 200, 500, 1000, 2000, 5000].map(function (v) { return [Math.log10(v), v < 1000 ? String(v) : v / 1000 + 'k']; }), yt: [[-40, '−40'], [-20, '−20'], [0, '0']] })), cl = clipO(svg, o), P = []; box(svg, o.L, o.T, o.R - o.L, ax.Y(0) - o.T, RED, 0.08); for (i = 0; i <= 300; i++) { var l = l0 + (l1 - l0) * i / 300; P.push([l, Math.max(-60, 20 * Math.log10(rest(Math.pow(10, l)) + 1e-6))]); } line(svg, o.L, ax.Y(0), o.R, ax.Y(0), c.muted); poly(cl, P, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.4 }); var v = 20 * Math.log10(rest(f) + 1e-6); dot(svg, ax.X(Math.log10(f)), ax.Y(Math.max(-42, v)), 7, RED, c.surface);
      var fb = 1e5 / (d || 1e-9) * Math.acos(Math.min(1, G / 2)) / (2 * Math.PI); out.innerHTML = 'At ' + f + ' Hz: <strong>' + (v < -60 ? 'silence' : sdB(v)) + '</strong>. ' + (v > 0.5 ? 'The anti-noise makes it <strong>louder</strong>.' : v > -6 ? 'Hardly any gain.' : v > -15 ? 'Clearly quieter.' : 'Very much quieter.') + '<br>' + (d ? 'With this delay it only helps below ' + whole(Math.round(fb / 10) * 10) + ' Hz.' : 'Without delay it works at every pitch. No real device is that fast.') + NOTE + 'In the sound, one second without and one with anti-noise alternate. Red area: louder than before.</span>';
    }
    live(draw);
  }); };

  /* Figure: bubble */
  FIG['fig-sm10-bubble'] = function (figEl) { mk(figEl, function (q) {
    var f = 120, D = 30, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm10-bf', 'Noise', 60, 1500, 10, f, 'Hz', function (v) { f = v; draw(); }); sld(ctr, 'sm10-D', 'Speaker to ear', 5, 60, 1, D, 'cm', function (v) { D = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), X = 1.6, Yh = 0.96, S0 = Math.min((w.clientWidth || q.clientWidth) - 20, 560), H = S0 * Yh / X, S = newSVG(w, q, H + 46, 'Level around a cancelling loudspeaker'), svg = S.svg, fs = S.fs, x0 = (S.W - S0) / 2, nx = 56, ny = 34, k = 2 * Math.PI * f / 343, sx = 0.75 + D / 200, ex = 0.75 - D / 200, r0 = D / 100, i, j, qu = 0;
      // plane wave from the left, a point source at the speaker that cancels exactly at the ear
      function lev(x, y) { var r = Math.max(0.03, Math.hypot(x - sx, y - Yh / 2)), p = k * (x - ex), a = k * (r - r0), G = r0 / r; var re = Math.cos(p) - G * Math.cos(a), im = Math.sin(p) - G * Math.sin(a); return 20 * Math.log10(Math.hypot(re, im) + 1e-6); }
      for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) { var v = lev((i + 0.5) / nx * X, (j + 0.5) / ny * Yh); if (v < -10) qu++; tile(svg, x0 + i * S0 / nx, 8 + j * H / ny, S0 / nx, H / ny, v < 0 ? BLUE : RED, Math.min(0.85, Math.abs(v) / (v < 0 ? 22 : 14))); } el('rect', { x: x0, y: 8, width: S0, height: H, fill: 'none', stroke: c.border }, svg); var u = S0 / X; [0.12, 0.2, 0.28].forEach(function (z) { line(svg, x0 + z * u, 22, x0 + z * u, H - 6, c.ink2, 1.5, '6 4'); }); el('circle', { cx: x0 + ex * u, cy: 8 + H / 2, r: 0.085 * u, fill: 'none', stroke: c.ink, 'stroke-width': 2 }, svg); dot(svg, x0 + ex * u, 8 + H / 2, 4, GREEN, c.surface); shape(svg, [[sx * u + x0 - 5, H / 2], [sx * u + x0 + 7, H / 2 - 9], [sx * u + x0 + 7, H / 2 + 25], [sx * u + x0 - 5, H / 2 + 16]], { fill: AMBER, stroke: c.surface }); txt(svg, x0 + S0 / 2, H + 30, '1.6 m × 0.96 m. Blue: quieter, red: louder', { size: fs(10), fill: c.muted });
      var a = 0; while (a < 1 && lev(ex, Yh / 2 + a) < -10) a += 0.002; var wl = 0, wr = 0; while (wl < 0.6 && lev(ex - wl, Yh / 2) < -10) wl += 0.001; while (wr < r0 && lev(ex + wr, Yh / 2) < -10) wr += 0.001; var wd = wl + wr; out.innerHTML = 'Wavelength ' + metres(343 / f) + '. The zone that is at least 10 dB quieter is about <strong>' + (100 * wd).toFixed(0) + ' cm</strong> wide and ' + (a >= 0.99 ? 'more than 200' : (200 * a).toFixed(0)) + ' cm high.<br>' + (wd > 0.16 ? 'A whole head (circle) fits in.' : wd > 0.05 ? 'Enough for one ear if you keep still.' : 'Smaller than an ear. A centimetre aside it is loud again.') + (D < 15 ? ' Close to the speaker little sound is needed, and the rest of the room is hardly disturbed.' : '') + NOTE + 'Noise comes as a plane wave from the left, the orange speaker cancels it exactly at the green point.</span>';
    }
    live(draw);
  }); };

  /* Figure: bat */
  FIG['fig-sm10-bat'] = function (figEl) { mk(figEl, function (q) {
    var D = 150, gap = 30, T = 20, sw = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Plain call', 'Swept call'], function (i) { sw = i; set(i); draw(); }); set(1); sld(ctr, 'sm10-Di', 'Distance', 50, 400, 10, D, '', function (v) { D = v; draw(); }); sld(ctr, 'sm10-ga', 'Second moth behind it', 0, 60, 1, gap, '', function (v) { gap = v; draw(); }); sld(ctr, 'sm10-T', 'Length of the call', 1, 40, 1, T, '', function (v) { T = v; draw(); }); acts(ctr, ['▶ Slowed 20 times', 'Stop'], function (i) { if (i) return hush(); var te = T / 10000, t1 = D / 100 * 2 / 343, t2 = (D + gap) / 100 * 2 / 343, K = 20, one = function (s) { if (s < 0 || s > te) return 0; var e = Math.sin(Math.PI * s / te), ph = sw ? 80000 * s - 25000 * s * s / te : 40000 * s; return Math.pow(e, 0.5) * Math.sin(2 * Math.PI * ph); }; play(function (t) { var s = t / K; return 0.75 * one(s) + 0.3 * one(s - t1) + (gap ? 0.3 * one(s - t2) : 0); }, Math.min(3, K * (t2 + te) + 0.1)); }); var out = readout(q);
    function draw() {
      setVal(ctr, 'sm10-Di', (D / 100).toFixed(1) + ' m'); setVal(ctr, 'sm10-ga', gap ? gap + ' cm' : 'none'); setVal(ctr, 'sm10-T', (T / 10).toFixed(1) + ' ms'); var c = C(), S = newSVG(w, q, 280, 'A bat’s call and its echoes'), svg = S.svg, fs = S.fs, o = wide({ L: 30, R: S.W - 14 }, S.W, 860, 30), W0 = o.R - o.L, tmx = 28, X = function (ms) { return o.L + W0 * ms / tmx; }, te = T / 10, t1 = D / 100 * 2 / 0.343, t2 = (D + gap) / 100 * 2 / 0.343, i; txt(svg, o.L, 16, 'frequency: call and echoes', { size: fs(10), fill: c.ink2, anchor: 'start' }); line(svg, o.L, 120, o.R, 120, c.muted); [[0, BLUE], [t1, RED]].concat(gap ? [[t2, AMBER]] : []).forEach(function (z) { line(svg, X(z[0]), sw ? 30 : 75, X(z[0] + te), sw ? 108 : 75, z[1], 3.5); });
      txt(svg, o.L, 146, 'what the bat can work out from the echoes', { size: fs(10), fill: c.ink2, anchor: 'start' }); line(svg, o.L, 240, o.R, 240, c.muted); for (i = 0; i <= 25; i += 5) { line(svg, X(i), 240, X(i), 245, c.muted); txt(svg, X(i), 258, String(i), { size: fs(9.5), fill: c.muted }); } txt(svg, (o.L + o.R) / 2, 275, 'milliseconds', { size: fs(10), fill: c.muted }); var wd = sw ? 0.02 : te, P = [], n = 900; function env(t, t0) { if (sw) { var x = (t - t0) * 50; return Math.abs(x) < 1e-6 ? 1 : Math.abs(Math.sin(Math.PI * x) / (Math.PI * x)) * (Math.abs(t - t0) < te ? 1 : 0); } return Math.max(0, 1 - Math.abs(t - t0) / te); } for (i = 0; i <= n; i++) { var t = tmx * i / n; P.push(t); } if (sw) { [t1, gap ? t2 : t1].forEach(function (z) { for (var j = -30; j <= 30; j++) P.push(z + j * 0.004); }); P.sort(function (a, b) { return a - b; }); } polyline(svg, P.map(function (t) { return [X(t), 240 - 74 * Math.min(1.15, env(t, t1) + (gap ? env(t, t2) : 0))]; }), { stroke: GREEN, 'stroke-width': 2 });
      var res = 34.3 / 2 * (sw ? 0.02 : te), ok = gap && gap > res; out.innerHTML = 'The first echo comes after <strong>' + t1.toFixed(1) + ' ms</strong>. This call separates objects from <strong>' + (res < 1 ? (10 * res).toFixed(0) + ' mm' : res.toFixed(0) + ' cm') + '</strong> apart.<br>' + (!gap ? 'One moth.' : ok ? '<strong>Two moths.</strong>' : 'The two echoes <strong>run together</strong>: the bat would notice only one moth.') + (te > t1 ? ' The call is so long that it covers its own echo.' : '') + NOTE + 'Plain call: 40 kHz. Swept call: from 80 to 30 kHz; an ideal ear compares each echo with the call sent. For the ear it is played 20 times slower, so that 80 kHz becomes 4 kHz.</span>';
    }
    live(draw);
  }); };

  /* Figure: beam */
  FIG['fig-sm10-beam'] = function (figEl) { mk(figEl, function (q) {
    var N = 32, a = 15, F = 30, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm10-N', 'Crystals', 1, 64, 1, N, '', function (v) { N = v; draw(); }); sld(ctr, 'sm10-a', 'Direction', -40, 40, 1, a, '°', function (v) { a = v; draw(); }); sld(ctr, 'sm10-F', 'Focus at', 8, 60, 1, F, 'mm', function (v) { F = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), lam = 1.54 / 2.5, p = lam / 2, k = 2 * Math.PI / lam, W0 = 60, D0 = 60, sc = Math.min(((w.clientWidth || q.clientWidth) - 20) / W0, 5), S = newSVG(w, q, D0 * sc + 60, 'Field of an ultrasound probe'), svg = S.svg, fs = S.fs, cx = S.W / 2, y0 = 46, nx = 60, ny = 60, E = [], i, j, m, th = a * Math.PI / 180, fx = F * Math.sin(th), fy = F * Math.cos(th), V = [], mx = 0, dl = []; for (m = 0; m < N; m++) { var ex = (m - (N - 1) / 2) * p; E.push([ex, k * (Math.hypot(fx - ex, fy) - F)]); dl.push(F - Math.hypot(fx - ex, fy)); } var mn = Math.min.apply(null, dl); for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) { var x = (i + 0.5) / nx * W0 - W0 / 2, y = (j + 0.5) / ny * D0, re = 0, im = 0; for (m = 0; m < N; m++) { var r = Math.hypot(x - E[m][0], y), ph = k * r - E[m][1], g = 1 / Math.sqrt(r + 0.3); re += g * Math.cos(ph); im += g * Math.sin(ph); } var v = Math.hypot(re, im); V.push(v); if (y > 4) mx = Math.max(mx, v); } mx = Math.max(mx, 1e-9); box(svg, cx - W0 / 2 * sc, y0, W0 * sc, D0 * sc, '#0b1020', 1); V.forEach(function (v, n) { var i = Math.floor(n / ny), j = n % ny, u = Math.min(1, v / mx); if (u > 0.06) tile(svg, cx + (i / nx * W0 - W0 / 2) * sc, y0 + j / ny * D0 * sc, W0 / nx * sc, D0 / ny * sc, '#fbbf24', u * u); });
      for (m = 0; m < N; m++) { var h = 3 + (dl[m] - mn) * 3.2; box(svg, cx + (E[m][0] - p * 0.4) * sc, y0 - 2 - h, p * 0.8 * sc, h, TEAL, 0.9); } txt(svg, cx - W0 / 2 * sc, 14, 'waiting time of each crystal', { size: fs(10), fill: TEAL, anchor: 'start', weight: 700 }); if (N > 1) { var X = cx + fx * sc, Y = y0 + fy * sc; line(svg, X - 6, Y, X + 6, Y, RED, 2); line(svg, X, Y - 6, X, Y + 6, RED, 2); } var ap = N * p, wd = Math.max(lam / 2, lam * F / (ap * Math.cos(th)));
      out.innerHTML = N === 1 ? '<strong>One crystal</strong> sends in all directions. No picture is possible with that.' : 'The beam points <strong>' + Math.abs(a) + '°</strong> ' + (a > 0 ? 'to the right' : a < 0 ? 'to the left' : 'straight ahead') + ' and is about <strong>' + wd.toFixed(1) + ' mm</strong> wide at the focus.<br>' + (N < 12 ? 'Few crystals, a wide beam.' : F > ap * ap / (4 * lam) ? 'This focus is too far away for such a short row: the beam stays wide.' : 'More crystals would make it narrower still.'); out.innerHTML += NOTE + '2.5 MHz in tissue, area 60 × 60 mm, crystals at a distance of half a wavelength. Red cross: the chosen focus. Damping in the tissue is left out.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-sm10'] = function (figEl) { quiz(figEl, [
    ['How does anti-noise work?', 'It adds the same wave upside down', 'It is louder than the noise', 'It heats the air', 'It blocks the ear', 'Pressure and counter-pressure cancel.'],
    ['Why is it poor at high tones?', 'A tiny delay is already a large part of a period', 'High tones are too loud', 'Loudspeakers cannot make them', 'We cannot hear them', 'At a sixth of a period nothing is gained.'],
    ['What stops high tones in headphones?', 'The padding', 'The battery', 'The cable', 'Nothing', 'Both methods complement each other.'],
    ['How large is the bubble of silence?', 'About a tenth of a wavelength', 'Ten wavelengths', 'The whole room', 'Always one metre', 'For 1,000 Hz about 3 cm.'],
    ['Where does active noise control work especially well?', 'In a pipe', 'In a forest', 'In a stadium', 'On a street', 'There the wave can only travel one way.'],
    ['How do bats judge distance?', 'By the delay of the echo', 'By smell', 'By the loudness of the wind', 'By the moon', 'Six thousandths of a second for one metre.'],
    ['Why does their call sweep through frequencies?', 'So that a long call still measures sharply', 'To frighten moths', 'Because of their age', 'To save breath', 'Each moment of the echo bears its own mark.'],
    ['Where did medical ultrasound get its equipment?', 'From testing metal for cracks', 'From telescopes', 'From telephones', 'From X-ray machines', 'Ian Donald borrowed the idea in the 1950s.'],
    ['How is the beam steered?', 'The crystals fire one after another', 'The probe turns', 'With a mirror', 'With a magnet', 'Only time changes, nothing moves.'],
    ['What is gained by higher ultrasound frequencies?', 'Finer details', 'Greater depth', 'Less cost', 'Louder sound', 'In exchange they do not reach as deep.']
  ]); };
})();
