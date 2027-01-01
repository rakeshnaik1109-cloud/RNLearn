/* ==========================================================================
   RNLearn — How Structures Stand | The Trouble with Beams, Part 3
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
  function tap(n, f, label) { n.style.cursor = 'pointer'; n.setAttribute('role', 'button'); n.setAttribute('tabindex', '0'); n.setAttribute('aria-label', label); n.addEventListener('click', f); n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); return n; }
  function wid(s) { return Math.max(300, s._w.clientWidth || s._q.clientWidth || 700); }
  // colour for the share of strength used: green, amber, red
  function used(v) { v = Math.abs(v); return v >= 1 ? RED : v > 0.5 ? rgbmix([217, 119, 6], [220, 38, 38], (v - 0.5) * 2) : rgbmix([22, 163, 74], [217, 119, 6], v * 2); }
  // ground with hatching
  function ground(svg, x0, x1, y, col) { line(svg, x0, y, x1, y, col, 2); for (var x = x0 + 4; x < x1; x += 11) line(svg, x, y + 1, x - 6, y + 8, col, 1); }
  // triangular support with its tip at x, y
  function foot(svg, x, y, col) { shape(svg, [[x, y], [x - 9, y + 14], [x + 9, y + 14]], { fill: col, 'fill-opacity': 0.5, stroke: col }); }
  function person(svg, x, y, h, col) { dot(svg, x, y - h * 0.87, h * 0.13, col); line(svg, x, y - h * 0.74, x, y - h * 0.36, col, h * 0.12); line(svg, x, y - h * 0.38, x - h * 0.13, y, col, h * 0.08); line(svg, x, y - h * 0.38, x + h * 0.13, y, col, h * 0.08); line(svg, x - h * 0.2, y - h * 0.42, x, y - h * 0.68, col, h * 0.07); line(svg, x + h * 0.2, y - h * 0.42, x, y - h * 0.68, col, h * 0.07); }
  // solves A x = b by Gaussian elimination (A, b are changed)
  function solve(A, b) { var n = b.length, i, j, k; for (i = 0; i < n; i++) { var p = i; for (j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; var t = A[i]; A[i] = A[p]; A[p] = t; t = b[i]; b[i] = b[p]; b[p] = t; if (Math.abs(A[i][i]) < 1e-14) A[i][i] = 1e-14; for (j = i + 1; j < n; j++) { var f = A[j][i] / A[i][i]; if (f) { for (k = i; k < n; k++) A[j][k] -= f * A[i][k]; b[j] -= f * b[i]; } } } for (i = n - 1; i >= 0; i--) { for (k = i + 1; k < n; k++) b[i] -= A[i][k] * b[k]; b[i] /= A[i][i]; } return b; }
  // pin-jointed frame: N nodes [x, y], B bars [i, j], P loads [fx, fy] per node, fix list of fixed directions (2 i or 2 i + 1); returns { F: forces (pull positive), U: displacements, ok }
  function truss(N, B, P, fix) { var n = 2 * N.length, K = zeros(n), b = [], i; for (i = 0; i < N.length; i++) b.push(P[i][0], P[i][1]); var G = B.map(function (e) { var p = N[e[0]], q = N[e[1]], L = Math.hypot(q[0] - p[0], q[1] - p[1]), c = (q[0] - p[0]) / L, s = (q[1] - p[1]) / L, v = [-c, -s, c, s], d = [2 * e[0], 2 * e[0] + 1, 2 * e[1], 2 * e[1] + 1]; for (var a = 0; a < 4; a++) for (var z = 0; z < 4; z++) K[d[a]][d[z]] += v[a] * v[z] / L; return { v: v, d: d, L: L }; }); for (i = 0; i < n; i++) K[i][i] += 1e-7; fix.forEach(function (k) { K[k][k] += 1e7; }); var U = solve(K, b), mx = 0; U.forEach(function (u) { mx = Math.max(mx, Math.abs(u)); }); return { U: U, L: G.map(function (g) { return g.L; }), F: G.map(function (g) { return sum(g.v.map(function (v, k) { return v * U[g.d[k]]; })) / g.L; }), ok: mx < 1e4 }; }
  /* Series map */
  var SER_PART = 3;
  var SER_SLUGS = ['what-holds-a-house-up', 'how-materials-give-way', 'the-trouble-with-beams', 'the-magic-of-the-arch', 'triangles-build-bridges', 'hanging-by-a-thread', 'reaching-for-the-sky', 'when-the-ground-shakes', 'why-things-break', 'more-with-less'];
  var SER_PARTS = [
    ['What Holds a House Up', 'Pushing, pulling and the way down to the ground.'],
    ['How Materials Give Way', 'Stretch, yield, crack: what steel, stone and wood can do.'],
    ['The Trouble with Beams', 'Why an I-beam looks like an I.'],
    ['The Magic of the Arch', 'A hanging chain, turned upside down.'],
    ['Triangles Build Bridges', 'Build a bridge and load it until it fails.'],
    ['Hanging by a Thread', 'Cables, towers and two kilometres without a pillar.'],
    ['Reaching for the Sky', 'Towers, wind and a 660-tonne pendulum.'],
    ['When the Ground Shakes', 'How houses survive earthquakes.'],
    ['Why Things Break', 'Cracks, tiredness and the luck one shouldn’t need.'],
    ['More with Less', 'Bones, shells and building for a hot planet.']
  ];
  var SER_SHORT = ['Forces', 'Materials', 'Beams', 'Arches', 'Trusses', 'Cables', 'Towers', 'Quakes', 'Failure', 'Lightness'];
  var SER_GROUPS = [[0, '#dc2626', 'Red: forces, materials and beams (Parts 1–3).'], [3, '#d97706', 'Amber: the great forms, from the arch to the tower (4–7).'], [7, '#2563eb', 'Blue: shaking, breaking and building better (8–10).']];
  FIG['fig-hs-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Guessing', color: '#d97706' }, { name: 'The right formula', color: '#2563eb' }, { name: 'Rolled steel', color: '#6b7280' }];
  var EVENTS = [
    { year: 'c. 1500', icon: '📓', era: 0, sec: 1, title: 'Leonardo’s springs', text: 'In a notebook there is the right idea about bending. Nobody reads it.' },
    { year: '1638', icon: '🧱', era: 0, sec: 6, title: 'Two new sciences', text: 'Galileo writes about beams, bones and giants.' },
    { year: '1744', icon: '📐', era: 1, sec: 5, title: 'The bent line', text: 'Euler finds the equation for it.' },
    { year: '1826', icon: '📘', era: 1, sec: 4, title: 'Navier’s textbook', text: 'Now one can calculate beforehand how thick a beam must be.' },
    { year: '1850', icon: '🚂', era: 2, sec: 4, title: 'The Britannia Bridge', text: 'Trains drive through a hollow iron beam 140 metres long.' },
    { year: '1908', icon: '🏭', era: 2, sec: 4, title: 'Wide flanges', text: 'In Bethlehem, Pennsylvania, Grey’s girders are rolled in one piece.' },
    { year: '1936', icon: '🏠', era: 2, sec: 5, title: 'Fallingwater', text: 'Frank Lloyd Wright lets terraces stick out over a waterfall. They soon sag.' }
  ];
  FIG['fig-hs3-timeline'] = function (figEl) {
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
  /* Figure: plank */
  FIG['fig-hs3-plank'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'hs3-plank', { l: 3, m: 80, e: 0, d: 3 }, [['p', 'e', ['Flat', 'On edge']], ['s', 'l', 'Span', 1, 6, 0.1, 'm'], ['s', 'm', 'Load', 0, 300, 5, 'kg'], ['s', 'd', 'Thickness', 2, 10, 0.5, 'cm']], function (s, out) {
      var b = (s.e ? s.d : 20) / 100, hh = (s.e ? 20 : s.d) / 100, I = b * hh * hh * hh / 12, F = s.m * 9.81, d = F * Math.pow(s.l, 3) / 48 / 1e10 / I, sg = F * s.l / 4 / (b * hh * hh / 6) / 1e6, br = sg > 45, W = wid(s), h = canvas(s, 250, 'Plank across a ditch'), z = (W - 90) / 6, L = s.l * z, cx = W / 2, x0 = cx - L / 2, x1 = cx + L / 2, y0 = 112, tk = Math.max(5, hh * z * 0.9), N = 30, T = [], i, dz = Math.min(90, d * z), ps = Math.min(74, z * 1.3 + 20); box(h.svg, 0, y0 + tk, x0 + 9, 140, '#a8a29e', 0.5); box(h.svg, x1 - 9, y0 + tk, W - x1 + 9, 140, '#a8a29e', 0.5); box(h.svg, x0 + 9, 226, L - 18, 24, BLUE, 0.35); if (!br) { for (i = 0; i <= N; i++) { var u = i / N, v = u < 0.5 ? u : 1 - u; T.push([x0 - 8 + u * (L + 16), y0 + dz * (3 * v - 4 * v * v * v)]); } shape(h.svg, T.concat(T.slice().reverse().map(function (p) { return [p[0], p[1] + tk]; })), { fill: '#d6a25e', stroke: '#92400e' }); if (s.m) { var k = s.m / 80; person(h.svg, cx, y0 + dz, ps * Math.min(1.25, 0.75 + 0.25 * k), h.c.ink); } } else { shape(h.svg, [[x0 - 8, y0], [cx - 6, y0 + 76], [cx - 6, y0 + 76 + tk], [x0 - 8, y0 + tk]], { fill: '#d6a25e', stroke: RED }); shape(h.svg, [[x1 + 8, y0], [cx + 6, y0 + 76], [cx + 6, y0 + 76 + tk], [x1 + 8, y0 + tk]], { fill: '#d6a25e', stroke: RED }); txt(h.svg, cx, 62, 'crack!', { size: 20, fill: RED, weight: 700 }); } box(h.svg, 14, 14, b * 200, hh * 200, '#d6a25e', 1, '#92400e'); txt(h.svg, 20 + b * 200, 24, 'end view', { size: 11, fill: h.c.muted, anchor: 'start' }); say(out, br ? '<strong>Broken.</strong> The stress would be ' + Math.round(sg) + ' N/mm², and this wood bears 45.' : 'It sags by <strong>' + (d < 0.01 ? (d * 1000).toFixed(1) + ' mm' : (d * 100).toFixed(1) + ' cm') + '</strong>. ' + Math.round(sg / 45 * 100) + '% of its strength is used.<br>' + (s.e ? 'On edge: ' + Math.round(Math.pow(20 / s.d, 2)) + ' times as stiff as flat.' : 'Now turn it on edge.'), 'Board 20 cm wide, softwood. Load in the middle. ' + (d * z > 90 ? 'Sagging is drawn smaller. ' : '') + 'In practice one would allow only a quarter to a third of the strength.');
    });
  }); };

  /* Figure: section */
  FIG['fig-hs3-section'] = function (figEl) { mk(figEl, function (q) {
    // all 40 cm²: [name, inertia cm⁴, height cm, parts]
    var A = 40, a = Math.sqrt(A), h3 = Math.sqrt(3 * A), R = 8, r2 = R * R - A / Math.PI, M = [['Round bar', A * A / 4 / Math.PI, 2 * Math.sqrt(A / Math.PI)], ['Square bar', A * A / 12, a], ['Flat', h3 * Math.pow(h3 / 3, 3) / 12, h3 / 3], ['Upright', h3 / 3 * Math.pow(h3, 3) / 12, h3], ['Tube', Math.PI / 4 * (R * R * R * R - r2 * r2), 2 * R], ['I-beam', 2 * (10 * 1.2 * 9.4 * 9.4 + 10 * 1.728 / 12) + 0.909 * Math.pow(17.6, 3) / 12, 20]];
    fig(q, 'hs3-section', { m: 5 }, [['p', 'm', M.map(function (m) { return m[0]; })]], function (s, out) {
      var H = two(s, 290, 'Cross-section with its stresses and comparison of stiffness', null, null), o = H.A.o, cx = (o.L + o.R) / 2, cy = (o.T + o.B) / 2 + 8, z = Math.min(10.5, (o.B - o.T) / 21), m = M[s.m], hg = m[2], ht = 20, wd = function (y) { var t = Math.abs(y); if (t > hg / 2) return 0; if (s.m === 0) return 2 * Math.sqrt(Math.max(0, hg * hg / 4 - y * y)); if (s.m === 1) return a; if (s.m === 2) return h3; if (s.m === 3) return h3 / 3; if (s.m === 4) return 2 * Math.sqrt(Math.max(0, R * R - y * y)); return t > 8.8 ? 10 : 0.909; }, n = 120, i; for (i = 0; i < n; i++) { var y = (i + 0.5) / n * hg - hg / 2, v = y / (hg / 2), w = wd(y), col = v < 0 ? rgbmix([235, 235, 235], [37, 99, 235], -v) : rgbmix([235, 235, 235], [220, 38, 38], v), yy = cy + (y - hg / n / 2) * z; if (s.m === 4) { var inn = r2 - y * y > 0 ? 2 * Math.sqrt(r2 - y * y) : 0; box(H.svg, cx - w / 2 * z, yy, (w - inn) / 2 * z, hg / n * z + 0.6, col); box(H.svg, cx + inn / 2 * z, yy, (w - inn) / 2 * z, hg / n * z + 0.6, col); } else box(H.svg, cx - w / 2 * z, yy, w * z, hg / n * z + 0.6, col); } txt(H.svg, cx, o.T - 2, 'pushed', { size: 12, fill: BLUE, weight: 600 }); txt(H.svg, cx, cy + ht / 2 * z + 15, 'pulled', { size: 12, fill: RED, weight: 600 }); line(H.svg, cx - 70, cy, cx + 70, cy, H.c.muted, 1, '4 4'); var p = H.B.o, x0 = p.L + 26, rh = (p.B - p.T + 20) / 6, mx = M[5][1]; txt(H.svg, x0, p.T - 2, 'stiffness (square bar = 1)', { size: 12, fill: H.c.muted, anchor: 'start' }); M.forEach(function (k, i) { var y = p.T + 8 + i * rh, w = Math.max(2, k[1] / mx * (p.R - x0 - 34)); txt(H.svg, x0 - 6, y + rh * 0.5, k[0], { size: 12, fill: H.c.ink, anchor: 'end', weight: i === s.m ? 700 : 400 }); box(H.svg, x0, y + 3, w, rh - 10, i === s.m ? AMBER : H.c.muted, i === s.m ? 1 : 0.4); txt(H.svg, x0 + w + 5, y + rh * 0.5, (k[1] / M[1][1]).toFixed(1), { size: 12, fill: H.c.ink, anchor: 'start', weight: 600 }); }); var st = k2(s.m) / k2(1); say(out, '<strong>' + m[0] + ':</strong> ' + (m[1] / M[1][1]).toFixed(1) + ' times as stiff and ' + st.toFixed(1) + ' times as strong as a square bar of the same weight.<br>' + ['The middle is idle.', 'The yardstick.', 'Wide and low: wasted.', 'Height helps.', 'Good in every direction.', 'Nearly everything sits where it works.'][s.m], 'All have 40 cm² of steel and are drawn to the same scale. Strong colour: hard-working fibres.');
      function k2(i) { return M[i][1] / (M[i][2] / 2); }
    });
  }); };

  /* Figure: moment */
  FIG['fig-hs3-moment'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'hs3-moment', { t: 0, a: 2 }, [['p', 't', ['On two supports', 'Out of a wall', 'Clamped at both ends']], ['s', 'a', 'Where the person stands', 0, 4, 0.05, 'm']], function (s, out) {
      var L = 4, P = 785, a = s.a, b = L - a, MA = s.t === 2 ? -P * a * b * b / L / L : s.t === 1 ? -P * a : 0, RA = s.t === 0 ? P * b / L : s.t === 1 ? P : P * b * b * (3 * a + b) / L / L / L, f = function (x) { return MA + RA * x - (x > a ? P * (x - a) : 0); }, N = 200, D = [0], sl = 0, y = 0, i, mx = 0, xm = 0; for (i = 0; i <= N; i++) { var x = i / N * L, v = f(x); if (Math.abs(v) > mx + 1e-9) { mx = Math.abs(v); xm = x; } if (i) { sl -= f((i - 0.5) / N * L) * L / N; y += sl * L / N; D.push(y); } } if (s.t === 0) D = D.map(function (d, i) { return d - y * i / N; }); var W = wid(s), h = canvas(s, 340, 'Bent beam and its bending moment'), x0 = 44, x1 = W - 30, X = function (x) { return x0 + x / L * (x1 - x0); }, y0 = 104, k = 0.0125, T = D.map(function (d, i) { return [X(i / N * L), y0 + Math.min(62, d * k)]; }), yp = T[Math.round(a / L * N)][1]; if (s.t) box(h.svg, x0 - 22, y0 - 40, 22, 90, h.c.muted, 0.5); if (s.t === 2) box(h.svg, x1, y0 - 40, 22, 90, h.c.muted, 0.5); if (s.t === 0) { foot(h.svg, x0, y0 + 5, h.c.ink2); foot(h.svg, x1, y0 + 5, h.c.ink2); } polyline(h.svg, T, { stroke: '#b45309', 'stroke-width': 9 }); person(h.svg, X(a), yp - 5, 66, h.c.ink); var ym = 252, z = 62 / (s.t === 1 ? 3200 : 800); line(h.svg, x0, ym, x1, ym, h.c.ink2, 1.2); var Q = [[x0, ym]]; for (i = 0; i <= N; i++) Q.push([X(i / N * L), ym + f(i / N * L) * z]); Q.push([x1, ym]); shape(h.svg, Q, { fill: PURPLE, 'fill-opacity': 0.25, stroke: PURPLE, 'stroke-width': 2 }); dot(h.svg, X(xm), ym + f(xm) * z, 5, RED); txt(h.svg, x0, 182, 'bending moment', { size: 12, fill: PURPLE, anchor: 'start', weight: 600 }); if (s.t) txt(h.svg, x1, 182, 'above the line: top is pulled', { size: 11, fill: h.c.muted, anchor: 'end' }); say(out, 'Greatest moment: <strong>' + whole(mx) + ' N m</strong>, ' + (mx < 1 ? 'practically nothing.' : Math.abs(xm - a) < 0.03 && f(xm) > 0 ? 'right under the feet.' : 'at the ' + (xm > 2 ? 'right-hand ' : '') + (s.t === 1 ? 'wall' : 'clamp') + ', and there the <strong>top</strong> is pulled.') + (s.t === 1 ? '<br>At the end of the board four times as much as in the middle of a beam with two supports.' : s.t === 2 && Math.abs(a - 2) < 0.1 ? '<br>In the middle only half as much as with two loose supports.' : ''), 'Person of 80 kg, beam of 4 m. Purple: how hard the beam is bent at each place. Sagging exaggerated.');
    });
  }); };

  /* Figure: giant */
  FIG['fig-hs3-giant'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'hs3-giant', { k: 5, b: 0 }, [['s', 'k', 'Enlarged', 0.1, 12, 0.1, function (v) { return v.toFixed(1) + '×'; }], ['p', 'b', ['Same shape', 'With bones to match']]], function (s, out) {
      var k = s.k, W = wid(s), h = canvas(s, 300, 'Human being and enlarged one with thigh bones'), big = W > 560, H = 200, zz = H / 1.8 / Math.max(1, k), yb = 224, bone = function (x, y, L, t, col) { box(h.svg, x - t / 2, y, t, L, '#f5f0e1', 1, col); [[0, 0], [0, 1]].forEach(function (e) { var yy = y + e[1] * L; dot(h.svg, x - t * 0.5, yy, t * 0.62, '#f5f0e1', col); dot(h.svg, x + t * 0.5, yy, t * 0.62, '#f5f0e1', col); }); box(h.svg, x - t / 2 + 1, y - 2, t - 2, L + 4, '#f5f0e1'); }, st = s.b ? 1 : k, tr = s.b ? Math.sqrt(k) : 1, x1 = W * 0.14, x2 = W * (big ? 0.36 : 0.42); ground(h.svg, 8, W * 0.58, yb, h.c.muted); person(h.svg, x1, yb, 1.8 * zz, BLUE); person(h.svg, x2, yb, 1.8 * k * zz, st > 8 ? RED : AMBER); txt(h.svg, x1, yb + 24, '1.8 m', { size: 12, fill: h.c.ink2 }); txt(h.svg, x2, yb + 24, (1.8 * k).toFixed(1) + ' m', { size: 12, fill: h.c.ink2 }); txt(h.svg, x1, yb + 40, '75 kg', { size: 12, fill: h.c.ink2 }); var kg = 75 * k * k * k; txt(h.svg, x2, yb + 40, kg < 1 ? Math.round(kg * 1000) + ' g' : kg < 1000 ? whole(kg) + ' kg' : (kg / 1000).toFixed(1) + ' t', { size: 12, fill: h.c.ink, weight: 700 }); var bx = W * 0.7, by = W * 0.87; txt(h.svg, (bx + by) / 2, 18, 'thigh bones, drawn equally long', { size: big ? 12 : 10, fill: h.c.muted }); bone(bx, 50, 156, 11, BLUE); bone(by, 50, 156, Math.min(38, 11 * tr), st > 8 ? RED : AMBER); txt(h.svg, bx, yb + 24, 'you', { size: 12, fill: h.c.ink2 }); txt(h.svg, by, yb + 24, 'giant'.replace('giant', k < 1 ? 'dwarf' : 'giant'), { size: 12, fill: h.c.ink2 }); if (st > 8) { line(h.svg, by - 16, 118, by + 16, 138, RED, 4); } say(out, 'Weight <strong>× ' + (k * k * k < 10 ? (k * k * k).toPrecision(2) : whole(k * k * k)) + '</strong>, bone area × ' + (k * k * (s.b ? k : 1) < 10 ? (k * k * (s.b ? k : 1)).toPrecision(2) : whole(k * k * (s.b ? k : 1))) + ': each square centimetre carries <strong>' + st.toFixed(1) + ' times</strong> as much.<br>' + (s.b ? 'To stay safe the bones must be ' + tr.toFixed(1) + ' times as thick in proportion.' : st > 8 ? 'Already the first step breaks the bone.' : st > 3 ? 'Standing is possible, but jumping breaks the bones.' : st < 1 ? 'Small beings are strong in proportion and can jump from great heights.' : 'The reserve is shrinking.'), 'Our bones bear about 8 to 10 times what they carry when we stand or walk quietly.');
    });
  }); };

  FIG['fig-quiz-hs3'] = function (figEl) { quiz(figEl, [
    ['What happens in a bent beam lying on two supports?', 'The top is pushed, the bottom pulled', 'Everything is pulled', 'Everything is pushed', 'Nothing', 'And in the middle there is a neutral layer.'],
    ['How does stiffness grow if a beam is twice as high?', 'Eightfold', 'Twofold', 'Fourfold', 'Not at all', 'With the cube of the height.'],
    ['And how much more does one of twice the span sag?', 'Eight times', 'Twice', 'Four times', 'The same', 'Here too the cube applies.'],
    ['Why does an I-beam have this shape?', 'The material sits where it works', 'Because of the letter', 'It is easier to paint', 'So that it can float', 'The middle has hardly anything to do.'],
    ['What is a tube especially good for?', 'Bending from any direction', 'Being cheap', 'Sinking', 'Nothing', 'Grass stalks and bones use it.'],
    ['Where is a balcony most in danger?', 'At the wall, on the upper side', 'At the railing', 'In the middle below', 'Everywhere equally', 'That is where the steel must be.'],
    ['What is a bending moment?', 'Force times distance', 'A short time', 'A material', 'Weight divided by area', 'It tells how hard the beam is bent at a place.'],
    ['Why can’t there be giants shaped like people?', 'Weight grows faster than bone area', 'There is not enough food', 'The air is too thin', 'They would be too slow', 'Ten times as large means ten times the stress.'],
    ['Why can ants carry so much?', 'Because they are small', 'Because of their six legs', 'Because of special muscles', 'Because of their colour', 'Strength counts by area, weight by volume.'],
    ['How much does clamping both ends reduce the greatest moment of a load in the middle?', 'By half', 'Not at all', 'To a tenth', 'It doubles it', 'The ends help to carry.']
  ]); };
})();
