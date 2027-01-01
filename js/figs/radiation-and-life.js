/* ==========================================================================
   RNLearn — Nuclear Physics: The Heart of the Atom | Radiation and Life, Part 9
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
  var SER_PART = 9;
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
  var ERAS = [{ name: 'Carefree', color: '#d97706' }, { name: 'Lessons', color: '#dc2626' }, { name: 'Healing', color: '#2563eb' }];
  var EVENTS = [
    { year: '1896', icon: '🖐️', era: 0, sec: 1, title: 'First burns', text: 'Only months after the discovery of X-rays people report burnt skin and lost hair.' },
    { year: '1903', icon: '🎗️', era: 2, sec: 6, title: 'Radium against tumours', text: 'The first successes with skin cancer.' },
    { year: '1917', icon: '⌚', era: 0, sec: 7, title: 'The Radium Girls', text: 'Workers paint luminous dials and point their brushes with their lips. Their lawsuits change labour law.' },
    { year: '1927', icon: '🪰', era: 1, sec: 1, title: 'Changed genes', text: 'Hermann Muller’s experiments with fruit flies.' },
    { year: '1928', icon: '📏', era: 1, sec: 5, title: 'First rules', text: 'An international commission for radiation protection is founded.' },
    { year: '1946', icon: '🎯', era: 2, sec: 6, title: 'Protons', text: 'Robert Wilson proposes them for therapy.' },
    { year: '1950', icon: '📋', era: 1, sec: 5, title: 'A study for life', text: 'Survivors of Hiroshima and Nagasaki are followed from now on.' },
    { year: '1990', icon: '🏥', era: 2, sec: 6, title: 'A hospital with an accelerator', text: 'In Loma Linda the first proton centre in a hospital opens.' }
  ];
  FIG['fig-np9-timeline'] = function (figEl) {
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
  /* Figure: mine */
  FIG['fig-np9-mine'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'np9-mine', { h: 2, r: 50, f: 10, x: 1, c: 0 }, [['s', 'h', 'Altitude of your home', 0, 30, 1, function (v) { return v * 100 + ' m'; }], ['s', 'r', 'Radon at home', 10, 400, 10, 'Bq/m³'], ['s', 'f', 'Hours in aeroplanes', 0, 800, 10, ''], ['s', 'x', 'X-rays of the lungs', 0, 10, 1, ''], ['s', 'c', 'CT scans', 0, 5, 1, '']], function (s, out) {
      var I = [['radon', s.r * 0.025, PURPLE], ['from space', 0.32 * Math.exp(s.h * 100 / 2100), BLUE], ['from the ground', 0.48, AMBER], ['food', 0.29, GREEN], ['flying', s.f * 0.005, TEAL], ['X-rays', s.x * 0.05, RED], ['CT scans', s.c * 7, RED]], t = sum(I.map(function (i) { return i[1]; })), h = canvas(s, 250, 'Yearly dose by source'), big = h.W > 520, x0 = big ? 130 : 108, W = h.W - x0 - 62, mx = Math.max(2, maxOf(I.map(function (i) { return i[1]; }))); I.forEach(function (a, i) { var y = 10 + i * 33, w = W * a[1] / mx; txt(h.svg, x0 - 10, y + 16, a[0], { size: h.fs(11.5), fill: h.c.ink, anchor: 'end' }); box(h.svg, x0, y, Math.max(1, w), 22, a[2], 0.8); txt(h.svg, x0 + w + 7, y + 16, a[1].toFixed(2), { size: h.fs(11), fill: h.c.ink2, anchor: 'start' }); }); say(out, 'Your year: <strong>' + t.toFixed(1) + ' millisieverts</strong>, ' + (t / 2.4).toFixed(1) + ' times the natural world average.<br>' + (s.f > 500 ? 'So many hours are flown by crews. They belong to the occupations with the highest doses.' : s.c > 1 ? 'The CT scans outweigh everything else. If they were needed, they were worth it.' : s.r > 200 ? 'With this much radon, airing and sealing the cellar are worthwhile.' : 'For comparison: a year next to a nuclear power station gives less than 0.01.'), 'Rounded mean values. Radon values indoors are mostly between 10 and 100 Bq/m³.');
    });
  }); };

  /* Figure: shield */
  FIG['fig-np9-shield'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'np9-shield', { d: 10, t: 30, b: 0 }, [['s', 'd', 'Distance', 2, 80, 1, function (v) { return (v / 10).toFixed(1) + ' m'; }], ['s', 't', 'Time', 1, 120, 1, 'min'], ['s', 'b', 'Lead', 0, 100, 1, 'mm']], function (s, out) {
      var d = s.d / 10, D = 8 * s.t / 60 / d / d * Math.pow(0.5, s.b / 6.5), h = canvas(s, 230, 'Source, shield and person'), x0 = 40, u = (h.W - 110) / 8, y = 120, xp = x0 + d * u, i, g = clipG(h.svg, 0, 4, h.W, 190), sh = s.b ? x0 + 20 : 0; for (i = -12; i <= 12; i++) { var a = i * 0.075, L = h.W, x1 = x0 + L * Math.cos(a), y1 = y + L * Math.sin(a), pass = ((i + 12) * 7 % 25) / 25 < Math.pow(0.5, s.b / 6.5); if (!s.b || pass) line(g, x0, y, x1, y1, AMBER, 1.2); else line(g, x0, y, sh + 4, y + (sh + 4 - x0) * Math.tan(a), AMBER, 1.2); } if (s.b) box(h.svg, sh, y - 46, 3 + s.b * 0.14, 92, h.c.ink2, 0.9); dot(h.svg, x0, y, 9, RED, h.c.surface); var P = D < 1 ? GREEN : D < 20 ? AMBER : RED; dot(h.svg, xp, y - 30, 9, P); box(h.svg, xp - 9, y - 19, 18, 34, P, 1); box(h.svg, xp - 9, y + 16, 7, 28, P, 1); box(h.svg, xp + 2, y + 16, 7, 28, P, 1); for (i = 0; i <= 8; i += 2) { line(h.svg, x0 + i * u, 198, x0 + i * u, 204, h.c.ink2, 1.4); txt(h.svg, x0 + i * u, 220, i + ' m', { size: h.fs(10), fill: h.c.muted }); } line(h.svg, x0, 198, x0 + 8 * u, 198, h.c.ink2, 1.4); say(out, 'Dose: <strong>' + (D < 0.01 ? D.toFixed(4) : D < 10 ? D.toFixed(2) : whole(D)) + ' millisieverts</strong>.<br>' + (D < 1 ? '<strong>Below the yearly limit</strong> of 1 millisievert for everybody.' : D < 20 ? 'Above the limit for the public, below the 20 a year for people who work with radiation.' : D < 100 ? 'Too much, even for professionals.' : D < 1000 ? 'Far too much: the risk of cancer rises measurably.' : 'Acute radiation sickness threatens.'), 'A strong source of caesium-137 as used in industry, 8 millisieverts an hour at a distance of one metre.');
    });
  }); };

  /* Figure: risk */
  FIG['fig-np9-risk'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'np9-risk', { d: 100, m: 0 }, [['s', 'd', 'Additional dose', 0, 1000, 10, 'mSv'], ['p', 'm', ['Proportional', 'With a threshold']]], function (s, out) {
      var f = function (d) { return s.m ? Math.max(0, d - 100) * 0.011 : d * 0.01; }, e = f(s.d), n = Math.round(10 * e), h = two(s, 280, 'A thousand people and the risk', null, { x0: 0, x1: 1000, y0: 0, y1: 12, yt: [0, 5, 10].map(function (v) { return [v, v + '%']; }), xl: 'additional dose, mSv', yl: 'additional cancers' }), o = h.A.o, big = h.big, nx = 40, c = Math.min((o.R - o.L + 20) / nx, 8), x0 = (o.L + o.R) / 2 - nx * c / 2 - 10, y0 = o.T + 2, i; for (i = 0; i < 1000; i++) { el('circle', { cx: x0 + (i % nx + 0.5) * c, cy: y0 + (Math.floor(i / nx) + 0.5) * c, r: c * 0.4, fill: i < 400 ? '#94a3b8' : i < 400 + n ? RED : h.c.border }, h.svg); } txt(h.svg, x0 + nx * c / 2, y0 + 25 * c + 18, 'grey: would get cancer anyway', { size: h.fs(10), fill: h.c.muted }); box(h.B.g, h.B.o.L, h.B.o.T, h.B.ax.X(100) - h.B.o.L, h.B.o.B - h.B.o.T, AMBER, 0.15); txt(h.svg, h.B.ax.X(115), h.B.ax.Y(11), 'left: hardly measurable', { size: h.fs(9.5), fill: AMBER, anchor: 'start', weight: 600 }); crv(h.B, f, RED, 3); crv(h.B, function (d) { return s.m ? d * 0.01 : Math.max(0, d - 100) * 0.011; }, h.c.muted, 1.5, '5 4'); mark(h.B, s.d, e, RED); [[200, 2], [500, 5.2], [800, 7.9], [1000, 10.1]].forEach(function (p) { dot(h.B.g, h.B.ax.X(p[0]), h.B.ax.Y(p[1]), 3.5, h.c.ink2); }); say(out, 'Of 1,000 people 400 get cancer at some point anyway. <strong>' + n + '</strong> would be added.<br>' + (s.d <= 100 ? 'In this range the two assumptions differ, and no study has been able to decide between them for certain.' : 'Here both assumptions say nearly the same, and the data fit both.'), 'Rounded risk for a mixed population. Dark dots: schematic data. Children are more sensitive, older people less.');
    });
  }); };

  /* Figure: beam */
  FIG['fig-np9-beam'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'np9-beam', { k: 0, d: 14, n: 1 }, [['p', 'k', ['X-rays', 'Protons']], ['s', 'd', 'Depth of the tumour', 5, 20, 1, 'cm'], ['s', 'n', 'Directions', 1, 12, 1, '']], function (s, out) {
      var w = 1.5, ph = function (x) { return x < 0 || x > 26 ? 0 : (1 - 0.6 * Math.exp(-x / 0.6)) * Math.exp(-0.045 * x); }, pr = function (x) { if (x < 0) return 0; var R = s.d + w; if (x > R + 0.4) return 0; if (x > R) return 1 - (x - R) / 0.4; if (x > s.d - w) return 1; return 0.62 + 0.38 * Math.pow(x / (s.d - w), 5) - 0.12 * (1 - x / (s.d - w)); }, f = s.k ? pr : function (x) { return ph(x) / ph(s.d); }, h = two(s, 280, 'Body with beams and dose against depth', null, { x0: 0, x1: 26, y0: 0, y1: 2.3, xl: 'depth along one beam, cm', yt: [[0, '0'], [1, '100%'], [2, '200%']], yl: 'dose' }), o = h.A.o, nx = 46, c = Math.floor(Math.min((o.R - o.L + 30) / nx, 5.2) * 2) / 2, x0 = (o.L + o.R) / 2 - nx * c / 2 - 10, y0 = (o.T + o.B) / 2 - nx * c / 2 + 14, u = 28 / nx, R = 13, tx0 = 0, ty = -(R - s.d), i, hel = 0, cnt = 0, mxh = 0; pic(h.svg, x0, y0, nx, nx, c, function (i, j) { var x = (i + 0.5 - nx / 2) * u, y = (j + 0.5 - nx / 2) * u; if (Math.hypot(x, y) > R) return h.c.surface; var D = 0, k; for (k = 0; k < s.n; k++) { var a = s.n === 1 ? 0 : 2 * Math.PI * k / s.n, dx = Math.sin(a), dy = Math.cos(a), px = x - tx0, py = y - ty, along = px * dx + py * dy, side = Math.abs(px * dy - py * dx), b = tx0 * dx + ty * dy, ent = b + Math.sqrt(Math.max(0, b * b - (ty * ty - R * R))), dep = ent + along; if (side < w + 0.2) { var depT = ent; var v = s.k ? (dep < 0 ? 0 : along > w + 0.3 ? 0 : along > -w ? 1 : 0.55 + 0.25 * Math.max(0, 1 + along / 12)) : ph(dep) / ph(depT); D += v / s.n; } } if (Math.hypot(x - tx0, y - ty) > w + 0.4) { hel += D; cnt++; if (D > mxh) mxh = D; } return rgbmix([232, 226, 214], [200, 30, 30], Math.min(1, D / 1.25)); }); el('circle', { cx: x0 + (tx0 / u + nx / 2) * c, cy: y0 + (ty / u + nx / 2) * c, r: (w + 0.3) / u * c, fill: 'none', stroke: h.c.ink, 'stroke-width': 2 }, h.svg); box(h.B.g, h.B.ax.X(s.d - w), h.B.o.T, h.B.ax.X(2 * w) - h.B.ax.X(0), h.B.o.B - h.B.o.T, AMBER, 0.2); txt(h.svg, h.B.ax.X(s.d), h.B.o.T + 12, 'tumour', { size: h.fs(10.5), fill: AMBER, weight: 700 }); crv(h.B, s.k ? function (x) { return ph(x) / ph(s.d); } : pr, h.c.muted, 1.5, '5 4', 500); crv(h.B, f, RED, 3, null, 500); say(out, 'Healthy tissue gets at most <strong>' + Math.round(100 * mxh) + '%</strong> of the dose in the tumour.<br>' + (s.k ? 'Behind the tumour nothing arrives.' : s.n === 1 ? 'With one beam the tissue in front gets more than the tumour. Use more directions.' : 'The beams overlap only in the tumour. But a little reaches almost everywhere.'), 'Cross-section of a body. Dashed: the other kind of rays. For protons several energies are overlaid so that the whole tumour is covered.');
    });
  }); };

  FIG['fig-quiz-np9'] = function (figEl) { quiz(figEl, [
    ['What does ionising mean?', 'Knocking electrons out of atoms', 'Warming', 'Making something glow', 'Making something radioactive', 'Alpha, beta and gamma rays all do it.'],
    ['Where does most of the natural dose come from?', 'From radon', 'From bananas', 'From nuclear power stations', 'From mobile phones', 'A gas from the ground.'],
    ['How large is the natural dose per year on average?', 'About 2.4 millisieverts', '100 sieverts', 'Zero', '2.4 sieverts', 'With large differences between places.'],
    ['How does the dose change at twice the distance?', 'It falls to a quarter', 'It falls by half', 'It stays the same', 'It doubles', 'Like light from a candle.'],
    ['What are iodine tablets for?', 'They fill the thyroid so that it takes in no radioactive iodine', 'They stop all rays', 'Against headaches', 'They repair DNA', 'They do not help against other substances.'],
    ['From whom do we know most about the risk?', 'From survivors of Hiroshima and Nagasaki', 'From mice only', 'From astronauts', 'From pilots', 'About 90,000 people over a lifetime.'],
    ['How large is the additional cancer risk at 100 millisieverts?', 'About 1%', 'About 50%', '100%', 'Exactly zero', 'In addition to about 40%.'],
    ['What is not known for certain?', 'Whether very small doses do any harm', 'Whether high doses are dangerous', 'Whether distance helps', 'Whether radon exists', 'Too small to be measured.'],
    ['What is special about protons in therapy?', 'They give off most energy just before they stop', 'They go through everything', 'They are cheap', 'They are light', 'The Bragg peak.'],
    ['Are mobile phones a source of ionising radiation?', 'No, their waves only warm', 'Yes', 'Only at night', 'Only when charging', 'They cannot knock out electrons.']
  ]); };
})();
