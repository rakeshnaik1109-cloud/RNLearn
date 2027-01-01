/* ==========================================================================
   RNLearn — Nuclear Physics: The Heart of the Atom | When Reactors Fail, Part 7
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
    out = readout(q); live(run);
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
  // binding energy of a nucleus in MeV from the liquid-drop formula; terms() lists volume, surface, Coulomb, asymmetry, pairing
  function terms(Z, A) { var N = A - Z; return [15.75 * A, -17.8 * Math.pow(A, 2 / 3), -0.711 * Z * (Z - 1) / Math.pow(A, 1 / 3), -23.7 * (N - Z) * (N - Z) / A, Z % 2 === 0 && N % 2 === 0 ? 11.18 / Math.sqrt(A) : Z % 2 && N % 2 ? -11.18 / Math.sqrt(A) : 0]; }
  function bind(Z, A) { return A < 1 ? 0 : Math.max(0, sum(terms(Z, A))); }
  function bestZ(A) { return A / (2 + 0.015 * Math.pow(A, 2 / 3)); }
  var ELEM = 'n H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
  function span(t) { return t < 90 ? t.toFixed(t < 10 ? 1 : 0) + ' seconds' : t < 5400 ? (t / 60).toFixed(t < 600 ? 1 : 0) + ' minutes' : t < 172800 ? (t / 3600).toFixed(t < 36000 ? 1 : 0) + ' hours' : t < 6.3e7 ? (t / 86400).toFixed(t < 864000 ? 1 : 0) + ' days' : t < 3.15e13 ? whole(t / 3.156e7) + ' years' : t < 3.15e16 ? (t / 3.156e13).toFixed(1) + ' million years' : (t / 3.156e16).toFixed(2) + ' billion years'; }
  /* Series map */
  var SER_PART = 7;
  var SER_SLUGS = ['a-fly-in-a-cathedral', 'when-atoms-fall-apart', 'the-price-of-holding-together', 'clocks-in-bone-and-stone', 'splitting-the-atom', 'run-a-reactor', 'when-reactors-fail', 'the-fire-of-the-stars', 'radiation-and-life', 'atoms-at-work'];
  var SER_PARTS = [
    ['A Fly in a Cathedral', 'How the nucleus was found, and what it is made of.'],
    ['When Atoms Fall Apart', 'Radioactivity, half-life and three kinds of rays.'],
    ['The Price of Holding Together', 'Binding energy and where nuclear power comes from.'],
    ['Clocks in Bone and Stone', 'How decay tells the age of things.'],
    ['Splitting the Atom', 'Fission and the chain reaction.'],
    ['Run a Reactor', 'Control rods, delayed neutrons and xenon.'],
    ['When Reactors Fail', 'Accidents, safety and waste.'],
    ['The Fire of the Stars', 'Fusion in the Sun and on Earth.'],
    ['Radiation and Life', 'Dose, risk and healing.'],
    ['Atoms at Work', 'Tracers, space probes and new elements.']
  ];
  var SER_SHORT = ['Nucleus', 'Decay', 'Binding', 'Dating', 'Fission', 'Reactor', 'Safety', 'Fusion', 'Dose', 'At work'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: the nucleus and its decay (Parts 1–4).'], [4, '#d97706', 'Amber: energy from the nucleus (5–8).'], [8, '#0d9488', 'Teal: radiation and people (9–10).']];
  FIG['fig-np-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Early accidents', color: '#64748b' }, { name: 'The great ones', color: '#dc2626' }, { name: 'Consequences', color: '#16a34a' }];
  var EVENTS = [
    { year: '1957', icon: '🔥', era: 0, sec: 1, title: 'Windscale', text: 'A graphite reactor burns in England. Milk from the region is poured away.' },
    { year: '1957', icon: '🛢️', era: 0, sec: 6, title: 'Kyshtym', text: 'In the Urals a tank of waste explodes. It was kept secret for decades.' },
    { year: '1975', icon: '🧮', era: 0, sec: 1, title: 'The Rasmussen report', text: 'For the first time the risk is worked out with fault trees.' },
    { year: '1979', icon: '🔧', era: 1, sec: 3, title: 'Harrisburg', text: 'A stuck valve and a misleading lamp.' },
    { year: '1986', icon: '☢️', era: 1, sec: 4, title: 'Chernobyl', text: 'The worst accident in the history of nuclear power.' },
    { year: '2011', icon: '🌊', era: 1, sec: 3, title: 'Fukushima', text: 'A tsunami takes away the cooling of three reactors.' },
    { year: '2016', icon: '🏟️', era: 2, sec: 4, title: 'The great arch', text: 'A steel hall is pushed over the ruin of Chernobyl.' },
    { year: '2020s', icon: '🪨', era: 2, sec: 6, title: 'Onkalo', text: 'Finland gets the first repository for spent fuel ready.' }
  ];
  FIG['fig-np7-timeline'] = function (figEl) {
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
  /* Figure: race */
  FIG['fig-np7-race'] = function (figEl) { mk(figEl, function (q) {
    var P0 = 3000, h0 = function (t) { t = Math.max(1, t); return 0.066 * (Math.pow(t, -0.2) - Math.pow(t + 3e7, -0.2)); };
    fig(q, 'np7-race', { f: 0, w: 200 }, [['s', 'f', 'Cooling lasts for', 0, 72, 1, 'hours'], ['s', 'w', 'Water above the fuel', 50, 1000, 50, 'tonnes']], function (s, out) {
      var t, w = s.w, L = [[0, s.w]], dry = null, T = s.f * 3600; for (t = 0; t < 96 * 3600; t += 120) { if (t >= T) w -= h0(t) * P0 * 1e6 * 120 / 2.3e6 / 1000; if (w <= 0) { w = 0; if (dry === null) dry = t; } L.push([(t + 120) / 3600, w]); } var h = two(s, 270, 'Heat of decay and water level', { x0: 0, x1: 96, y0: 0, y1: 130, xt: [0, 24, 48, 72, 96].map(function (v) { return [v, v]; }), yt: [0, 50, 100].map(function (v) { return [v, v]; }), xl: 'hours after shutdown', yl: 'heat, MW' }, { x0: 0, x1: 96, y0: 0, y1: s.w * 1.1, xt: [0, 24, 48, 72, 96].map(function (v) { return [v, v]; }), xl: 'hours after shutdown', yl: 'water, tonnes' }); crv(h.A, function (x) { return h0(x * 3600) * P0; }, RED, 3, null, 500); if (s.f) { vline(h.svg, h.A.ax, h.A.o, s.f, h.c.muted); vline(h.svg, h.B.ax, h.B.o, s.f, h.c.muted); } pts(h.B, L, BLUE, 3); if (dry !== null) { mark(h.B, dry / 3600, 0, RED, 7); } var P = h0(T) * P0; say(out, 'When the cooling stops, the fuel still gives off <strong>' + Math.round(P) + ' MW</strong>.<br>' + (dry !== null ? 'The water is used up <strong>' + ((dry - T) / 3600).toFixed(1) + ' hours</strong> later. Then the fuel begins to melt.' : '<strong>The water lasts</strong> beyond the fourth day. Plenty of time to bring in more.'), 'Plant with 3,000 MW of heat, water already at the boil. Simplified: in reality pressure and leaks matter as well.');
    });
  }); };

  /* Figure: sign */
  FIG['fig-np7-sign'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'np7-sign', { a: -4, d: 2 }, [['s', 'a', 'Feedback', -10, 6, 1, function (v) { return v < 0 ? 'damping ' + -v : v > 0 ? 'amplifying ' + v : 'none'; }], ['s', 'd', 'Push', 1, 5, 1, '']], function (s, out) {
      var n = 1, c = 1, T = 1, P = [[-10, 1], [0, 1]], t, bad = null; for (t = 0; t < 120; t += 0.05) { var rho = Math.min(0.97, s.d * 0.03 + s.a * 0.05 * (T - 1)); n = c / (1 - rho); c += 0.05 * 0.08 * (n - c); T += 0.05 * (n - T) / 6; P.push([t, Math.min(n, 20)]); if (n > 10 && bad === null) bad = t; if (n > 20) break; } var mx = maxOf(P.map(function (p) { return p[1]; })), h = two(s, 270, 'A ball and the power over time', null, { x0: -10, x1: 120, y0: 0, y1: Math.max(2, Math.min(10, mx * 1.15)), yt: Math.max(2, mx * 1.15) > 5 ? [[1, '100%'], [5, '500%'], [10, '1000%']] : [[0, '0%'], [1, '100%'], [2, '200%'], [3, '300%'], [4, '400%']].filter(function (v) { return v[0] <= Math.max(2, mx * 1.15); }), xl: 'power over time, s' }), o = h.A.o, cx = (o.L + o.R) / 2, W = Math.min(110, (o.R - o.L) / 2), Q = [], x, g = clipG(h.svg, o.L - 40, 0, o.R - o.L + 60, o.B + 20), Y = function (x) { return 150 + s.a * 11 * x * x * (s.a < 0 ? 1 : 1); }; for (x = -1; x <= 1.001; x += 0.05) Q.push([cx + x * W, Y(x)]); polyline(g, Q, { stroke: h.c.ink2, 'stroke-width': 3, fill: 'none' }); var X = s.a < 0 ? 0.16 * s.d * Math.min(1, 3 / -s.a) : s.a > 0 ? 0.5 : 0.4; dot(g, cx + X * W, Y(X) - 12, 11, bad !== null ? RED : BLUE); arrow(h.svg, cx - 60, 44, cx - 60 + 14 * s.d, 44, AMBER, 4, 12); txt(h.svg, cx - 60, 32, 'push', { size: h.fs(10), fill: AMBER, weight: 600, anchor: 'start' }); txt(h.svg, cx, o.B + 24, s.a < 0 ? 'a bowl' : s.a > 0 ? 'a hill' : 'a flat table', { size: h.fs(11), fill: h.c.muted }); hline(h.svg, h.B.ax, h.B.o, 1, h.c.muted); pts(h.B, P, bad !== null ? RED : BLUE, 3); say(out, bad !== null ? '<strong>The power runs away</strong> and exceeds 1,000% after ' + Math.round(bad) + ' seconds.' : s.a < 0 ? 'After the push the power settles at <strong>' + Math.round(100 * n) + '%</strong>.' + (mx > n * 1.1 ? ' On the way it overshoots to ' + Math.round(100 * mx) + '%.' : '') : 'It grows steadily, neither braked nor driven.', 'The ball is a picture for it: in a bowl it rolls back, on a hill it rolls away. Damping: hotter fuel, less dense water. Amplifying: steam bubbles in Chernobyl.');
    });
  }); };

  /* Figure: toll */
  FIG['fig-np7-toll'] = function (figEl) { mk(figEl, function (q) {
    var S = [['coal', 24.6], ['oil', 18.4], ['biomass', 4.6], ['natural gas', 2.8], ['hydropower', 1.3], ['wind', 0.04], ['nuclear', 0.03], ['solar', 0.02]];
    fig(q, 'np7-toll', { k: 6, E: 500 }, [['p', 'k', S.map(function (s) { return s[0]; })], ['s', 'E', 'Electricity per year', 50, 5000, 50, 'TWh']], function (s, out) {
      var h = canvas(s, 262, 'Deaths per terawatt hour'), big = h.W > 520, x0 = big ? 130 : 100, W = h.W - x0 - 80, mx = 24.6; S.forEach(function (a, i) { var y = 8 + i * 31, on = i === s.k; txt(h.svg, x0 - 10, y + 15, a[0], { size: h.fs(11.5), fill: on ? h.c.ink : h.c.ink2, weight: on ? 700 : 400, anchor: 'end' }); box(h.svg, x0, y, Math.max(1.5, W * a[1] / mx), 21, on ? RED : h.c.muted, on ? 0.85 : 0.5); txt(h.svg, x0 + Math.max(1.5, W * a[1] / mx) + 8, y + 15, a[1], { size: h.fs(11.5), fill: h.c.ink2, anchor: 'start' }); }); var d = S[s.k][1] * s.E; say(out, whole(s.E) + ' TWh a year from ' + S[s.k][0] + ': about <strong>' + whole(d) + ' deaths a year</strong>.<br>With coal it would be ' + whole(24.6 * s.E) + '.' + (s.E === 500 ? ' 500 TWh is about what Germany or France uses.' : ''), 'Deaths per terawatt hour from accidents and air pollution, including Chernobyl and Fukushima, as compiled by Our World in Data. For hydropower one single dam failure, Banqiao 1975, makes up most of it. Climate damage is not included.');
    });
  }); };

  /* Figure: wait */
  FIG['fig-np7-wait'] = function (figEl) { mk(figEl, function (q) {
    var h2 = function (a, T, t) { return a * Math.pow(0.5, t / T); }, F = function (t) { return h2(600, 30, t) + 0.02; }, M = function (t) { return h2(200, 432, t) + h2(3, 7370, t) + 0.05; }, P = function (t) { return h2(60, 6561, t) + h2(50, 24110, t) + h2(0.9, 3e5, t); };
    fig(q, 'np7-wait', { m: 0, t: 30 }, [['p', 'm', ['Everything', 'Without plutonium', 'Only the fragments']], ['s', 't', 'Time', 10, 60, 1, function (v) { var y = Math.pow(10, v / 10); return whole(y < 100 ? y : Math.round(y / Math.pow(10, Math.floor(v / 10) - 1)) * Math.pow(10, Math.floor(v / 10) - 1)) + ' years'; }]], function (s, out) {
      var tot = function (t) { return F(t) + (s.m < 2 ? M(t) : 0) + (s.m < 1 ? P(t) : 0); }, lg = Math.log10, h = chart(s, 290, 'Danger of the waste over time', { x0: 1, x1: 6, y0: -2, y1: 3.2, xt: [[1, '10'], [2, '100'], [3, '1,000'], [4, '10,000'], [5, '100,000'], [6, '1 million']], yt: [[-2, '1/100'], [-1, '1/10'], [0, 'ore'], [1, '× 10'], [2, '× 100'], [3, '× 1,000']], xl: 'years' }), y = Math.pow(10, s.t / 10), w = 10; while (tot(w) > 1 && w < 1e7) w *= 1.01; box(h.g, h.o.L, h.ax.Y(0), h.o.R - h.o.L, h.o.B - h.ax.Y(0), GREEN, 0.1); txt(h.svg, h.o.L + 8, h.ax.Y(-1.2), h.W > 500 ? 'no worse than the ore' : 'like the ore', { size: h.fs(10), fill: GREEN, weight: 600, anchor: 'start' }); crv(h, function (x) { return lg(F(Math.pow(10, x))); }, AMBER, 1.8, '5 4'); if (s.m < 2) crv(h, function (x) { return lg(M(Math.pow(10, x))); }, BLUE, 1.8, '2 3'); if (s.m < 1) crv(h, function (x) { return lg(P(Math.pow(10, x))); }, PURPLE, 1.8, '7 3'); crv(h, function (x) { return lg(tot(Math.pow(10, x))); }, RED, 3.2); mark(h, s.t / 10, lg(tot(y)), RED); key(h, [[RED, 'together'], [AMBER, 'fragments', '5 4']].concat(s.m < 2 ? [[BLUE, 'americium and others', '2 3']] : []).concat(s.m < 1 ? [[PURPLE, 'plutonium', '7 3']] : []), (h.o.R - h.o.L) * (h.W > 500 ? 0.66 : 0.46), 2); var ev = y < 60 ? 'The reactor has just been taken down.' : y < 400 ? 'So long ago people rode in coaches.' : y < 3000 ? 'As long as since the Middle Ages or antiquity.' : y < 8000 ? 'As long as since the pyramids.' : y < 2e4 ? 'As long as since the last ice age.' : y < 2e5 ? 'Several ice ages have passed.' : 'As long as since early humans learned to use fire.'; say(out, 'Danger compared with the original ore: <strong>' + (tot(y) >= 10 ? whole(tot(y)) : tot(y).toPrecision(2) * 1) + ' times</strong>. ' + ev + '<br>As harmless as the ore after about <strong>' + whole(w > 1e5 ? Math.round(w / 1e4) * 1e4 : w > 1e3 ? Math.round(w / 1e3) * 1e3 : Math.round(w / 10) * 10) + ' years</strong>.', 'If one swallowed the waste. Rounded course for fuel from water reactors. Both axes are logarithmic.');
    });
  }); };

  FIG['fig-quiz-np7'] = function (figEl) { quiz(figEl, [
    ['Why must a reactor be cooled after shutdown?', 'The fragments go on decaying and give off heat', 'The chain reaction goes on', 'The water freezes', 'It need not be', 'At first several per cent of full power.'],
    ['What went wrong in Harrisburg?', 'A valve stayed open and the display was misleading', 'A bomb went off', 'An earthquake', 'The dome collapsed', 'The crew thought there was too much water.'],
    ['What caused the meltdowns in Fukushima?', 'The tsunami took away the cooling', 'The rods did not drop in', 'An explosion of the uranium', 'An operating error', 'The diesels stood in the cellars.'],
    ['What was the basic fault of the reactor in Chernobyl?', 'Steam bubbles made the chain stronger', 'It had too much water', 'It was too small', 'It had no fuel', 'An amplifying feedback.'],
    ['How did most people in Fukushima die who are counted as victims of the accident?', 'Because of the evacuation', 'Of radiation', 'In the explosion', 'Of hunger', 'More than 2,000, mostly elderly.'],
    ['Which source costs the most lives per unit of electricity?', 'Coal', 'Nuclear power', 'Wind', 'Solar', 'Mainly through fine dust.'],
    ['How long do the fragments stay dangerous?', 'Some 300 years', 'A week', 'A million years', 'For ever', 'Plutonium takes far longer.'],
    ['How long until all the waste is as harmless as the ore?', 'More than 100,000 years', '100 years', '1,000 years', 'It never was harmful', 'Because of plutonium.'],
    ['What is Onkalo?', 'A repository in Finland', 'A reactor', 'A mineral', 'A kind of radiation', 'More than 400 metres deep in granite.'],
    ['What does defence in depth mean?', 'Several independent barriers', 'A very deep cellar', 'One very strong wall', 'A military guard', 'Each may fail as long as the next one holds.']
  ]); };
})();
