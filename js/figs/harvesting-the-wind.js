/* ==========================================================================
   RNLearn — Energy: How We Power the World | Harvesting the Wind, Part 4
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

  /* Series helpers */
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
  // eigenvalues and eigenvectors of a real symmetric matrix (Jacobi), sorted by value: { e: [...], v: [vector, …] }
  function eigs(M) {
    var n = M.length, A = M.map(function (r) { return r.slice(); }), V = A.map(function (_, i) { return A.map(function (_, j) { return i === j ? 1 : 0; }); }), s, p, q, k;
    for (s = 0; s < 30; s++) {
      var off = 0; for (p = 0; p < n; p++) for (q = p + 1; q < n; q++) off += A[p][q] * A[p][q]; if (off < 1e-16) break;
      for (p = 0; p < n; p++) for (q = p + 1; q < n; q++) { var a = A[p][q]; if (Math.abs(a) < 1e-12) continue; var th = (A[q][q] - A[p][p]) / (2 * a), t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), z = t * c, x, y; for (k = 0; k < n; k++) { x = A[k][p]; y = A[k][q]; A[k][p] = c * x - z * y; A[k][q] = z * x + c * y; } var P = A[p], Q = A[q]; for (k = 0; k < n; k++) { x = P[k]; y = Q[k]; P[k] = c * x - z * y; Q[k] = z * x + c * y; } for (k = 0; k < n; k++) { x = V[k][p]; y = V[k][q]; V[k][p] = c * x - z * y; V[k][q] = z * x + c * y; } }
    }
    var o = A.map(function (_, i) { return i; }).sort(function (i, j) { return A[i][i] - A[j][j]; }); return { e: o.map(function (i) { return A[i][i]; }), v: o.map(function (i) { return V.map(function (r) { return r[i]; }); }) };
  }
  function zeros(n) { var a = [], i, j; for (i = 0; i < n; i++) { a.push([]); for (j = 0; j < n; j++) a[i].push(0); } return a; }
  // two-pane layout that stacks on phones: returns { S, a, b }
  function duo(w, q, H, label) { var W = w.clientWidth || q.clientWidth || 700, big = W >= 560, S = newSVG(w, q, big ? H : 2 * H - 16, label); return { S: S, big: big, a: big ? { L: 50, R: S.W * 0.5 - 12, T: 18, B: H - 46 } : { L: 46, R: S.W - 12, T: 18, B: H - 52 }, b: big ? { L: S.W * 0.5 + 54, R: S.W - 14, T: 18, B: H - 46 } : { L: 46, R: S.W - 12, T: H + 6, B: 2 * H - 62 } }; }
  function hsv(h) { h = ((h % 1) + 1) % 1; var f = function (n) { var k = (n + h * 6) % 6; return Math.round(235 - 190 * Math.max(0, Math.min(k, 4 - k, 1))); }; return 'rgb(' + f(5) + ',' + f(3) + ',' + f(1) + ')'; }
  function lim(o, x) { for (var k in x) o[k] = x[k]; return o; }
  // figure frame: state s, controls ['s', key, label, min, max, step, unit or formatter], ['p', key, names], ['t', key, names], ['a', names, fn]
  function fig(q, id, s, ctl, draw) {
    s._w = div('', q); s._q = q; var ctr = div('fig-controls', q), out;
    function run() { ctl.forEach(function (k) { if (k[0] === 's' && typeof k[6] === 'function') setVal(ctr, id + '-' + k[1], k[6](s[k[1]])); }); draw(s, out); }
    ctl.forEach(function (k) {
      if (k[0] === 's') sld(ctr, id + '-' + k[1], k[2], k[3], k[4], k[5], s[k[1]], typeof k[6] === 'string' ? k[6] : '', function (v) { s[k[1]] = v; run(); });
      else if (k[0] === 'p') { var set = buttons(ctr, k[2], function (i) { s[k[1]] = i; set(i); run(); }); set(s[k[1]]); }
      else if (k[0] === 't') toggles(ctr, k[2], s[k[1]], run);
      else acts(ctr, k[1], function (i) { k[2](s, i); run(); });
    });
    s._run = run; out = readout(q); live(run);
  }
  function tx(x) { if (!x.xt) x.xt = niceTicks(x.x0, x.x1, 5); if (!x.yt) x.yt = niceTicks(x.y0, x.y1, 4); return x; }
  function chart(s, H, label, x, pw) { var S = newSVG(s._w, s._q, H, label), c = C(), o = wide(lim({ L: 54, R: S.W - 14, T: 16, B: H - 46 }, tx(x)), S.W, pw || 720, 54); return { S: S, svg: S.svg, fs: S.fs, W: S.W, c: c, o: o, ax: axes(S.svg, c, S.fs, o), g: clipO(S.svg, o) }; }
  function two(s, H, label, xa, xb) { var D = duo(s._w, s._q, H, label), S = D.S, c = C(), p = function (o, x) { var h = { S: S, svg: S.svg, fs: S.fs, c: c, o: o }; if (x) { lim(o, tx(x)); h.ax = axes(S.svg, c, S.fs, o); } h.g = clipO(S.svg, o); return h; }; return { S: S, svg: S.svg, fs: S.fs, W: S.W, c: c, big: D.big, A: p(D.a, xa), B: p(D.b, xb) }; }
  function canvas(s, H, label) { var S = newSVG(s._w, s._q, H, label); return { S: S, svg: S.svg, fs: S.fs, W: S.W, c: C() }; }
  function crv(h, f, col, w, da, n) { return fplot(h.g, h.ax, h.o, f, { stroke: col, 'stroke-width': w || 2.6, 'stroke-dasharray': da || 'none' }, n || 240); }
  function pts(h, P, col, w, da) { return poly(h.g, P, h.ax.X, h.ax.Y, { stroke: col, 'stroke-width': w || 2.6, 'stroke-dasharray': da || 'none' }); }
  function mark(h, x, y, col, r) { return dot(h.svg, h.ax.X(x), h.ax.Y(y), r || 6, col || RED, h.c.surface); }
  function key(h, items, dx, dy) { vleg(h.svg, items, h.o.L + (dx || 12), h.o.T + (dy || 8), h.fs, h.c.ink2); }
  function say(out, a, b) { out.innerHTML = a + (b ? NOTE + b + '</span>' : ''); }
  // colour picture of f(i, j) → colour, nx × ny cells of size s
  function pic(svg, x0, y0, nx, ny, s, f) { for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) cell(svg, x0 + i * s, y0 + j * s, s, s, f(i, j)); }
  function size(W, n, mx) { return Math.max(2, Math.floor(Math.min(mx, (W - 16) / n) * 2) / 2); }
  function fit(s, n, mx) { return size(s._w.clientWidth || s._q.clientWidth || 700, n, mx); }
  function glow(v) { v = Math.max(0, Math.min(1, v)); return v < 0.5 ? rgbmix([13, 11, 30], [200, 50, 40], v * 2) : rgbmix([200, 50, 40], [255, 236, 130], v * 2 - 1); }
  // colour of a wavelength in nanometres
  function wcol(l) { var r = 0, g = 0, b = 0; if (l < 440) { r = (440 - l) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = (510 - l) / 20; } else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = (645 - l) / 65; } else r = 1; var f = function (v) { return Math.round(230 * Math.pow(Math.max(0, Math.min(1, v)), 0.8)); }; return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; }
  // layered stack at normal incidence: L = [[index, thickness], …] between air and index ns; returns reflected share
  function stackR(L, lam, ns) { var a = 1, b = 0, c = 0, d = 1, i; for (i = 0; i < L.length; i++) { var n = L[i][0], p = 2 * Math.PI * n * L[i][1] / lam, C1 = Math.cos(p), S1 = Math.sin(p), A = a * C1 - b * n * S1, B = a * S1 / n + b * C1, Cc = c * C1 + d * n * S1, Dd = -c * S1 / n + d * C1; a = A; b = B; c = Cc; d = Dd; } /* M = [[a, i b], [i c, d]] */ var x = a - d * ns, y = b * ns - c, u = a + d * ns, v = b * ns + c; return (x * x + y * y) / (u * u + v * v); }
  function grey(v) { v = Math.round(255 * Math.max(0, Math.min(1, v))); return 'rgb(' + v + ',' + v + ',' + v + ')'; }
  /* Series map */
  var SER_PART = 4;
  var SER_SLUGS = ['what-a-kilowatt-hour-can-do', 'the-power-of-fire', 'sunlight-in-the-socket', 'harvesting-the-wind', 'falling-water-and-hot-rock', 'a-box-full-of-electricity', 'fifty-times-a-second', 'keeping-warm-wisely', 'getting-from-a-to-b', 'a-week-with-the-lights-on'];
  var SER_PARTS = [
    ['What a Kilowatt-Hour Can Do', 'The coin in which energy is counted.'],
    ['The Power of Fire', 'Two hundred years of steam, and the bill.'],
    ['Sunlight in the Socket', 'How a solar cell works and why it got so cheap.'],
    ['Harvesting the Wind', 'Why a wind turbine has three blades and has to be big.'],
    ['Falling Water and Hot Rock', 'Dams, tides and the heat under our feet.'],
    ['A Box Full of Electricity', 'How batteries work, age and get better.'],
    ['Fifty Times a Second', 'The largest machine in the world.'],
    ['Keeping Warm Wisely', 'Insulation, heat pumps and the biggest item on the bill.'],
    ['Getting from A to B', 'Cars, trains, ships and planes.'],
    ['A Week with the Lights On', 'Run a country without coal.']
  ];
  var SER_SHORT = ['Counting', 'Fire', 'Sun', 'Wind', 'Water', 'Batteries', 'Grid', 'Heat', 'Transport', 'A week'];
  var SER_GROUPS = [[0, '#dc2626', 'Red: what energy is and where we have got it from so far (Parts 1–2).'], [2, '#d97706', 'Amber: sun, wind, water and the Earth’s heat (3–5).'], [5, '#2563eb', 'Blue: storing, distributing and using (6–10).']];
  FIG['fig-en-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Mills', color: '#d97706' }, { name: 'Pioneers', color: '#2563eb' }, { name: 'Giants', color: '#16a34a' }];
  var EVENTS = [
    { year: '900', icon: '🌾', era: 0, sec: 1, title: 'Mills in the storm', text: 'In Sistan wind grinds grain on vertical axes.' },
    { year: '1887', icon: '🏡', era: 1, sec: 1, title: 'A cottage with light', text: 'James Blyth charges batteries with a windmill.' },
    { year: '1919', icon: '📐', era: 1, sec: 4, title: 'The limit', text: 'Albert Betz works out how much one can take from the wind.' },
    { year: '1957', icon: '🇩🇰', era: 1, sec: 1, title: 'Gedser', text: 'The model for all that follow: three blades facing the wind.' },
    { year: '1978', icon: '🏫', era: 1, sec: 1, title: 'Built by a school', text: 'Teachers and pupils of Tvind build the largest turbine in the world.' },
    { year: '1991', icon: '🌊', era: 2, sec: 7, title: 'Into the sea', text: 'The first offshore park, with eleven turbines, off Vindeby in Denmark.' },
    { year: '2017', icon: '🛟', era: 2, sec: 7, title: 'Afloat', text: 'The first floating wind farm swims off Scotland.' }
  ];
  FIG['fig-en4-timeline'] = function (figEl) {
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
  /* Figure: year */
  FIG['fig-en4-year'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'en4-year', { k: 1, H: 120, D: 140 }, [['p', 'k', ['Forest inland', 'Open plain', 'Coast', 'Open sea']], ['s', 'H', 'Height of the hub', 40, 200, 5, 'm'], ['s', 'D', 'Rotor diameter', 40, 260, 5, 'm']], function (s, out) {
      var v0 = [4.6, 6, 7.2, 8.9][s.k], al = [0.28, 0.17, 0.13, 0.1][s.k], m = v0 * Math.pow(s.H / 100, al), A = m / 0.886, A2 = Math.PI * s.D * s.D / 4, rat = A2 * 320 / 1e6, P = function (v) { return v < 3 || v > 25 ? 0 : Math.min(rat, 0.5 * 1.22 * A2 * v * v * v * 0.45 / 1e6); }, f = function (v) { return 2 * v / A / A * Math.exp(-v * v / A / A); }, E = 0, v; for (v = 0.25; v < 30; v += 0.5) E += f(v) * 0.5 * 8760 * P(v); var h = chart(s, 290, 'Hours of wind and energy by wind speed', { x0: 0, x1: 27, y0: 0, y1: 1.4, xt: [0, 5, 10, 15, 20, 25].map(function (v) { return [v, v]; }), yt: [], xl: 'wind speed, metres per second', yl: '' }), mx = 0, M2 = 0; for (v = 0; v < 27; v++) { mx = Math.max(mx, f(v + 0.5)); M2 = Math.max(M2, f(v + 0.5) * P(v + 0.5)); } for (v = 0; v < 27; v++) { var w = h.ax.X(0.42) - h.ax.X(0), y = f(v + 0.5) / mx * 0.9, z = f(v + 0.5) * P(v + 0.5) / M2 * 0.9; box(h.svg, h.ax.X(v + 0.06), h.ax.Y(y), w, h.o.B - h.ax.Y(y), BLUE, 0.45); box(h.svg, h.ax.X(v + 0.5), h.ax.Y(z), w, h.o.B - h.ax.Y(z), GREEN, 0.85); } crv(h, function (v) { return P(v) / rat * 0.95; }, AMBER, 2.6); key(h, [[BLUE, 'hours per year'], [GREEN, 'energy per year'], [AMBER, 'power of the turbine']], (h.o.R - h.o.L) * (h.W > 500 ? 0.7 : 0.5)); say(out, 'Mean wind <strong>' + m.toFixed(1) + ' m/s</strong>. Yield: <strong>' + (E / 1000 < 10 ? (E / 1000).toFixed(1) : Math.round(E / 1000)) + ' million kWh</strong> a year, enough for about ' + whole(Number((E * 1000 / 3200).toPrecision(2))) + ' households.<br>' + (s.H < s.D / 2 + 20 ? '<strong>The blades would nearly touch the ground:</strong> the tower has to be taller.' : 'Running at ' + Math.round(100 * E / rat / 8760) + '% of full power on average. Most of the energy comes from the few windy hours.'), 'Turbine with ' + rat.toFixed(1) + ' MW. Blue: how often, green: how much.');
    });
  }); };

  /* Figure: betz */
  FIG['fig-en4-betz'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'en4-betz', { r: 70 }, [['s', 'r', 'Speed left over behind it', 0, 100, 1, '%']], function (s, out) {
      var b = s.r / 100, cp = 0.5 * (1 + b) * (1 - b * b), h = two(s, 270, 'Stream tube and yield', null, { x0: 0, x1: 100, y0: 0, y1: 70, xt: [0, 33, 66, 100].map(function (v) { return [v, v + '%']; }), yt: [0, 20, 40, 60].map(function (v) { return [v, v + '%']; }), xl: 'speed left over behind the turbine' }), o = h.A.o, cx = (o.L + o.R) / 2, cy = (o.T + o.B) / 2, R = 48, vd = (1 + b) / 2, r1 = R * Math.sqrt(vd), r2 = Math.min(118, R * Math.sqrt(vd / Math.max(0.1, b))), W = (o.R - o.L) / 2, sm = function (x) { return 1 / (1 + Math.exp(-x * 7)); }, rad1 = function (u) { return u < 0 ? r1 + (R - r1) * 2 * sm(u) : R + (r2 - R) * (2 * sm(u) - 1); }, U = [], L = []; for (var i = -30; i <= 30; i++) { U.push([cx + i / 30 * W, cy - rad1(i / 30)]); L.unshift([cx + i / 30 * W, cy + rad1(i / 30)]); } shape(h.svg, U.concat(L), { fill: BLUE, 'fill-opacity': 0.16, stroke: BLUE, 'stroke-width': 1.5 }); [-0.5, 0, 0.5].forEach(function (k) { arrow(h.svg, cx - W + 6, cy + k * r1 * 1.3, cx - W + 56, cy + k * r1 * 1.3, BLUE, 2.5, 9); if (b > 0.02) arrow(h.svg, cx + W - 66, cy + k * r2 * 1.3, cx + W - 66 + 50 * b + 6, cy + k * r2 * 1.3, TEAL, 2.5, 9); }); el('ellipse', { cx: cx, cy: cy, rx: 7, ry: R, fill: AMBER, 'fill-opacity': 0.85 }, h.svg); crv(h.B, function (x) { var b = x / 100; return 50 * (1 + b) * (1 - b * b); }, GREEN, 3); hline(h.svg, h.B.ax, h.B.o, 59.26, RED); txt(h.svg, h.B.o.R - 4, h.B.ax.Y(59.26) - 7, 'Betz limit', { size: h.fs(10.5), fill: RED, anchor: 'end', weight: 600 }); mark(h.B, s.r, 100 * cp, AMBER, 6); say(out, 'The turbine takes <strong>' + Math.round(100 * cp) + '%</strong> of the wind’s energy.<br>' + (b > 0.85 ? 'It hardly brakes, and so it gets hardly anything.' : b < 0.12 ? 'It brakes so hard that half of the air goes round the outside.' : Math.abs(b - 1 / 3) < 0.04 ? '<strong>The best place:</strong> a third of the speed is left, and the yield is 16/27.' : 'Air that leaves more slowly needs more room: the stream widens.'), 'Real turbines with friction and swirl reach 45 to 50%.');
    });
  }); };

  /* Figure: blade */
  FIG['fig-en4-blade'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'en4-blade', { r: 60, v: 10, p: 6 }, [['s', 'r', 'Distance from the axis', 10, 100, 5, '%'], ['s', 'v', 'Wind', 4, 24, 1, 'm/s'], ['s', 'p', 'Angle of the blade', -5, 60, 1, '°']], function (s, out) {
      var R = 70, om = Math.min(1.14, 8 * s.v / R), vt = om * R * s.r / 100, vw = s.v * 0.67, phi = Math.atan2(vw, vt), al = phi * 180 / Math.PI - s.p, W = Math.hypot(vt, vw), cl = al < 14 ? Math.max(-1, 0.11 * (al + 3)) : Math.max(0.5, 1.87 - 0.13 * (al - 14)), cd = 0.01 + (al > 13 ? 0.035 * (al - 13) : 0) + (al < -6 ? 0.02 : 0), k = 0.05 * W * W, L = k * cl, D = k * cd, Ft = L * Math.sin(phi) - D * Math.cos(phi), h = canvas(s, 290, 'Blade section with wind and forces'), cx = h.W / 2 + 30, cy = 160, be = s.p * Math.PI / 180, c = 120, P = [], N = 24, i, th = 0.16; var f = function (x) { return 5 * th * c * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1015 * x * x * x * x); }, cb = function (x) { return 0.16 * c * x * (1 - x); }, tr = function (x, y) { var X = (x - 0.3) * c; return [cx + X * Math.cos(be) - y * Math.sin(be) * 1, cy - (X * Math.sin(be) * -1) * -1 - y * Math.cos(be) * 1]; }; for (i = 0; i <= N; i++) P.push(tr(i / N, cb(i / N) + f(i / N))); for (i = N; i >= 0; i--) P.push(tr(i / N, cb(i / N) - f(i / N))); shape(h.svg, P, { fill: '#94a3b8', stroke: h.c.ink2, 'stroke-width': 1.5 }); var z = Math.min(1.7, 150 / Math.max(1, W)), nx = cx - 0.3 * c - 8, ny = cy + 4; arrow(h.svg, nx - vt * z, ny + vw * z, nx, ny, PURPLE, 3, 10); arrow(h.svg, nx - vt * z, ny + vw * z, nx - vt * z, ny + 3, BLUE, 2, 8); arrow(h.svg, nx - vt * z, ny, nx - 4, ny, TEAL, 2, 8); txt(h.svg, nx - vt * z * 0.5, ny + vw * z + 24, 'air as the blade feels it', { size: h.fs(10.5), fill: PURPLE, weight: 600 }); var q1 = Math.min(1, 105 / Math.max(1, Math.abs(L))), ax = cx, ay = cy - 8; arrow(h.svg, ax, ay, ax - L * q1 * Math.sin(phi), ay - L * q1 * Math.cos(phi), GREEN, 4, 11); txt(h.svg, ax - L * q1 * Math.sin(phi), ay - L * q1 * Math.cos(phi) - 8, 'lift', { size: h.fs(11.5), fill: GREEN, weight: 700 }); if (D * q1 > 4) arrow(h.svg, ax, ay, ax + D * q1 * Math.cos(phi), ay - D * q1 * Math.sin(phi), RED, 3, 9); arrow(h.svg, 90, 36, 30, 36, h.c.muted, 2, 9); txt(h.svg, 60, 24, 'direction of turning', { size: h.fs(10.5), fill: h.c.muted }); say(out, 'This piece of blade moves at <strong>' + Math.round(vt * 3.6) + ' km/h</strong>. The air strikes it at ' + Math.round(al) + '°.<br>' + (al > 14 ? '<strong>Stall:</strong> the air tears off, lift collapses and drag grows. Turn the blade more.' : al < 0 ? 'Too flat against the air: hardly any pull forward. In a storm that is done on purpose.' : Ft < 0.5 ? 'The lift just outweighs the drag.' : al > 4 && al < 11 ? '<strong>Ideal:</strong> strong lift, and a part of it pulls the blade forward.' : 'It pulls forward, but more is possible.') + ' Near the axis the blade must be turned much further than at the tip.', 'Blades 70 metres long. The wind blows from below to above in the picture. Forces shortened to fit.');
    });
  }); };

  /* Figure: farm */
  FIG['fig-en4-farm'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'en4-farm', { d: 4, n: 4, a: 0, m: 0 }, [['s', 'd', 'Distance in rotor diameters', 2, 12, 1, ''], ['s', 'n', 'Turbines per side', 2, 6, 1, ''], ['s', 'a', 'Wind direction', 0, 45, 1, '°'], ['p', 'm', ['Straight rows', 'Staggered']]], function (s, out) {
      var a = s.a * Math.PI / 180, T = [], i, j, kw = 0.05, ct = 0.8; for (j = 0; j < s.n; j++) for (i = 0; i < s.n; i++) T.push([(i - (s.n - 1) / 2) * s.d, (j - (s.n - 1) / 2) * s.d + (s.m && i % 2 ? s.d / 2 : 0)]); var R = T.map(function (t) { return [t[0] * Math.cos(a) + t[1] * Math.sin(a), -t[0] * Math.sin(a) + t[1] * Math.cos(a)]; }), V = R.map(function (p, k) { var q2 = 0; R.forEach(function (o, m) { var dx = p[0] - o[0], dy = Math.abs(p[1] - o[1]), rw = 0.5 + kw * dx; if (m !== k && dx > 0.3 && dy < rw + 0.5) { var ov = Math.min(1, rw + 0.5 - dy), df = (1 - Math.sqrt(1 - ct)) / Math.pow(1 + 2 * kw * dx, 2) * ov; q2 += df * df; } }); return 1 - Math.sqrt(q2); }), eff = sum(V.map(function (v) { return v * v * v; })) / V.length, h = canvas(s, 300, 'Wind farm from above with wakes'), ext1 = (s.n - 1) * s.d + 6, z = Math.min((h.W - 40) / (ext1 + 6), 260 / (ext1 + 2)), cx = h.W / 2 - 2.5 * z, cy = 150, g = clipG(h.svg, 4, 4, h.W - 8, 292); R.forEach(function (p, k) { var t = T[k], L = 14, X = cx + t[0] * z, Y = cy + t[1] * z, e = [Math.cos(a), Math.sin(a)], n = [-e[1], e[0]], w1 = 0.5 * z, w2 = (0.5 + kw * L) * z; shape(g, [[X + n[0] * w1, Y + n[1] * w1], [X + e[0] * L * z + n[0] * w2, Y + e[1] * L * z + n[1] * w2], [X + e[0] * L * z - n[0] * w2, Y + e[1] * L * z - n[1] * w2], [X - n[0] * w1, Y - n[1] * w1]], { fill: BLUE, 'fill-opacity': 0.1 }); }); T.forEach(function (t, k) { var X = cx + t[0] * z, Y = cy + t[1] * z, v = Math.pow(V[k], 3); line(h.svg, X - Math.sin(a) * z * 0.5, Y + Math.cos(a) * z * 0.5, X + Math.sin(a) * z * 0.5, Y - Math.cos(a) * z * 0.5, h.c.ink, 3); dot(h.svg, X, Y, Math.max(5, Math.min(9, z * 0.35)), v > 0.9 ? GREEN : v > 0.6 ? AMBER : RED, h.c.surface); }); arrow(h.svg, 14, 20, 14 + 46 * Math.cos(a), 20 + 46 * Math.sin(a), BLUE, 3.5, 11); txt(h.svg, 20, 14, 'wind', { size: h.fs(11), fill: BLUE, weight: 700, anchor: 'start' }); var km2 = Math.pow(s.n * s.d * 0.15, 2); say(out, 'The ' + T.length + ' turbines deliver <strong>' + Math.round(100 * eff) + '%</strong> of what they would manage singly. The park covers about ' + (km2 < 10 ? km2.toFixed(1) : Math.round(km2)) + ' km².<br>' + (eff < 0.6 ? '<strong>The ones at the back starve.</strong> More distance, or another layout.' : eff < 0.85 ? 'The front row takes wind from the others.' : 'They hardly disturb one another.') + ' Turn the wind and see how much luck is involved.', 'Green: full yield, red: in the wake. Rotors of 150 metres, simple wake model (Jensen).');
    });
  }); };

  FIG['fig-quiz-en4'] = function (figEl) { quiz(figEl, [
    ['Twice the wind speed gives how much power?', 'Eight times', 'Twice', 'Four times', 'The same', 'Two to the power of three.'],
    ['Why are turbines so tall?', 'Higher up the wind is stronger and steadier', 'For the view', 'To keep them dry', 'Because of the noise only', 'Trees and houses brake it below.'],
    ['How much of the wind’s energy can a turbine take at most?', '59 per cent', '100 per cent', '20 per cent', '85 per cent', 'The Betz limit.'],
    ['Why not everything?', 'The air must be able to flow away', 'The blades would melt', 'It is forbidden', 'The wind would get hot', 'Otherwise it goes round the outside.'],
    ['What drives modern blades?', 'Lift, as on a wing', 'The wind pushing from behind', 'A motor', 'Gravity', 'They fly in a circle.'],
    ['How fast is the tip of a blade?', 'About 300 km/h', '30 km/h', 'As fast as light', '3,000 km/h', 'Hence only three blades are needed.'],
    ['Why is a blade twisted?', 'The air meets it at a different angle at each radius', 'It looks better', 'Through wear', 'To save paint', 'The tip moves much faster than the root.'],
    ['Why do wind turbines need distance?', 'They take wind from each other', 'For the tractors only', 'They might collide', 'Because of the cables', 'The wake recovers only after one to two kilometres.'],
    ['What did the neighbours say of James Blyth’s light?', 'It was the work of the devil', 'It was too dim', 'It was too expensive', 'They wanted more', 'The surplus had been offered to them free.'],
    ['What kills by far more birds than wind turbines?', 'Windows and cats', 'Kites', 'Umbrellas', 'Lighthouses', 'For rare birds of prey the place still matters.']
  ]); };
})();
