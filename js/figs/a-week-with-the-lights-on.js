/* ==========================================================================
   RNLearn — Energy: How We Power the World | A Week with the Lights On, Part 10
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
  var SER_PART = 10;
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
  var ERAS = [{ name: 'Wood, coal, oil', color: '#78350f' }, { name: 'Quick changes', color: '#7c3aed' }, { name: 'Now', color: '#16a34a' }];
  var EVENTS = [
    { year: '1560', icon: '🪵', era: 0, sec: 5, title: 'Wood gets scarce', text: 'In England coal begins to replace wood. It takes a good hundred years and more.' },
    { year: '1900', icon: '🐴', era: 0, sec: 5, title: 'Find the car', text: 'On Fifth Avenue almost only carriages are on the road. Thirteen years later it is the other way round.' },
    { year: '1974', icon: '⚛️', era: 1, sec: 5, title: 'France decides', text: 'In fifteen years most of the electricity comes from nuclear power.' },
    { year: '2001', icon: '🌬️', era: 2, sec: 7, title: 'A windmill of scrap', text: 'William Kamkwamba lights the family’s house in Malawi.' },
    { year: '2012', icon: '🏭', era: 1, sec: 5, title: 'Britain switches', text: 'Still 40 per cent coal. Twelve years later the last coal power station closes.' },
    { year: '2015', icon: '🤝', era: 2, sec: 6, title: 'Paris', text: 'Almost all countries agree to limit global warming.' },
    { year: '2023', icon: '☀️', era: 2, sec: 5, title: 'The steep part', text: 'More solar power is added in one year than all other sources together.' }
  ];
  FIG['fig-en10-timeline'] = function (figEl) {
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
  function wk(k) { var r = warm([5, 21, 33][k]), A = [], w = [0.3, 0.42, 0.34][k], i; for (i = 0; i < 168; i++) { var hr = i % 24, d = i / 24, L = [16, 8, 12][k], su = Math.max(0, Math.sin((hr + 0.5 - (12 - L / 2)) / L * Math.PI)) * (hr + 0.5 > 12 - L / 2 && hr + 0.5 < 12 + L / 2 ? 1 : 0) * [0.72, 0.2, 0.5][k] * [1, 0.8, 1, 0.55, 0.9, 1, 0.75][Math.floor(d)]; var tg = [0.14, d < 1.3 ? 0.5 : d < 5.6 ? 0.045 : 0.55, 0.34][k]; w += 0.09 * (tg - w) + 0.018 * gauss(r); w = Math.max(0.02, Math.min(0.9, w)); var de = [60, 78, 66][k] + 11 * Math.sin((hr - 8) / 24 * 2 * Math.PI) + 7 * Math.exp(-Math.pow((hr - 19) / 2, 2)) + 4 * Math.exp(-Math.pow((hr - 8) / 2, 2)) - (d >= 5 ? 7 : 0); A.push([de, su, w]); } return A; }
  /* Figure: country */
  FIG['fig-en10-country'] = function (figEl) { mk(figEl, function (q) {
    var WK = [wk(0), wk(1), wk(2)];
    fig(q, 'en10-country', { k: 1, s: 150, w: 120, n: 0, b: 200, g: 40, h: 0 }, [['p', 'k', ['June', 'Dark January', 'April']], ['s', 's', 'Sun', 0, 500, 10, 'GW'], ['s', 'w', 'Wind', 0, 400, 10, 'GW'], ['s', 'n', 'Nuclear', 0, 80, 5, 'GW'], ['s', 'b', 'Batteries', 0, 2000, 50, 'GWh'], ['s', 'g', 'Reserve', 0, 100, 5, 'GW'], ['p', 'h', ['Reserve burns gas', 'Burns hydrogen']]], function (s, out) {
      var run = function (A) { var lv = s.b * 0.7, pmax = s.b / 4, R = [], gas = 0, miss = 0, sp = 0, hrs = 0, D = 0; A.forEach(function (a) { var nu = s.n * 0.93, v = s.s * a[1], w = s.w * a[2], need = a[0] - nu - v - w, bt = 0, g = 0, m = 0; if (need > 0) { var keep = s.g >= 30 ? 0 : 0; bt = Math.min(need, pmax, lv - keep); g = Math.min(need - bt, s.g); m = need - bt - g; lv -= bt; } else { var ch = Math.min(-need, pmax, (s.b - lv) / 0.9); lv += ch * 0.9; bt = -ch; sp += -need - ch; } gas += g; miss += m > 0.05 ? m : 0; if (m > 0.05) hrs++; D += a[0]; R.push([nu, w, v, Math.max(0, bt), g, m, a[0]]); }); return [R, gas, miss, sp, hrs, D]; }, X1 = run(WK[s.k]), R = X1[0], an = [0, 1, 2].map(function (k) { return run(WK[k]); }), gy = (an[0][1] * 16 + an[1][1] * 6 + an[2][1] * 30), Dy = an[0][5] * 16 + an[1][5] * 6 + an[2][5] * 30, cost = s.s * 48 + s.w * 130 + s.n * 620 + s.b * 14 + s.g * 65 + gy * (s.h ? 0.22 : 0.11), c1 = cost / Dy * 100 * 1e0 + 2, co = s.h ? 15 : gy * 380 / Dy + 15, h = chart(s, 300, 'Electricity hour by hour for a week', { x0: 0, x1: 7, y0: 0, y1: 130, xt: [0, 1, 2, 3, 4, 5, 6].map(function (v) { return [v + 0.5, ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'][v]]; }), yt: [0, 50, 100].map(function (v) { return [v, v + ' GW']; }), xl: '' }), C = [PURPLE, BLUE, AMBER, GREEN, '#78716c', RED], g0 = clipG(h.svg, h.o.L, h.o.T, h.o.R - h.o.L, h.o.B - h.o.T), wd = h.ax.X(1 / 24) - h.ax.X(0) + 0.5; R.forEach(function (r, i) { var y = 0; for (var j = 0; j < 6; j++) if (r[j] > 0.05) { box(g0, h.ax.X(i / 24), h.ax.Y(Math.min(140, y + r[j])), wd, h.ax.Y(y) - h.ax.Y(Math.min(140, y + r[j])), C[j], j === 5 ? 1 : 0.75); y += r[j]; } }); pts(h, R.map(function (r, i) { return [(i + 0.5) / 24, r[6]]; }), h.c.ink, 2.4); var it = [[PURPLE, 'nuclear'], [BLUE, 'wind'], [AMBER, 'sun'], [GREEN, 'battery'], ['#78716c', 'reserve'], [RED, 'missing']], nar = h.W < 520; it.forEach(function (t, i) { var x = h.o.L + 8 + (i % 3) * (nar ? 80 : 96), y = h.o.T + 8 + Math.floor(i / 3) * 15; box(h.svg, x, y - 7, 11, 9, t[0], 1); txt(h.svg, x + 16, y + 1, t[1], { size: h.fs(10), fill: h.c.ink2, anchor: 'start' }); }); var dark = an[0][4] + an[1][4] + an[2][4], A2 = X1; say(out, A2[4] ? '<strong>Lights out for ' + A2[4] + ' hours.</strong> At worst ' + Math.round(maxOf(R.map(function (r) { return r[5]; }))) + ' GW are missing.' : dark ? '<strong>This week the lights stay on.</strong> But in ' + [0, 1, 2].filter(function (k) { return an[k][4]; }).map(function (k) { return ['June', 'January', 'April'][k]; }).join(' and ') + ' they would go out.' : '<strong>The lights stay on in all three weeks.</strong>', 'Year as a whole: about <strong>' + c1.toFixed(1) + ' cents</strong> per kWh for generation and ' + Math.round(co) + ' g of CO₂ per kWh' + (co < 50 ? ' (a tenth of coal or less)' : '') + '. ' + (A2[3] > 0.25 * A2[5] ? 'A lot is being thrown away this week. ' : '') + 'Invented country, rough costs, grid not included.');
    });
  }); };

  /* Figure: year */
  FIG['fig-en10-year'] = function (figEl) { mk(figEl, function (q) {
    var r = warm(12), SU = [], WI = [], DE = [], w = 0.4, i; for (i = 0; i < 365; i++) { var ss = -Math.cos((i - 172 + 182.5) / 365 * 2 * Math.PI) * -1, sn = Math.cos((i - 172) / 365 * 2 * Math.PI); SU.push(Math.max(0.05, (1 + 0.78 * sn) * (0.72 + 0.56 * r()))); w += 0.28 * (0 - w) + 0.3 * gauss(r); WI.push(Math.max(0.08, (1 - 0.36 * sn) * Math.exp(w * 0.95 - 0.08))); DE.push(1 - 0.12 * sn); } var nm = function (A) { var m = sum(A) / 365; return A.map(function (v) { return v / m; }); }; SU = nm(SU); WI = nm(WI); DE = nm(DE);
    var store = function (m, o) { var c = 0, mx = 0, lo = 0; for (var y = 0; y < 2; y++) for (var i = 0; i < 365; i++) { c = Math.min(0, c + o * (m * WI[i] + (1 - m) * SU[i]) - DE[i]); if (y) lo = Math.min(lo, c); } return -lo; };
    fig(q, 'en10-year', { m: 20, o: 100 }, [['s', 'm', 'Share of wind', 0, 100, 5, '%'], ['s', 'o', 'Build', 100, 180, 5, '% of demand']], function (s, out) {
      var m = s.m / 100, o = s.o / 100, h = two(s, 280, 'Generation over the year and store needed', { x0: 0, x1: 365, y0: 0, y1: 2.6, xt: [[15, 'Jan'], [105, 'Apr'], [196, 'Jul'], [288, 'Oct']], yt: [[1, '100%']], xl: 'generation compared with mean demand' }, { x0: 0, x1: 100, y0: 0, y1: 110, xt: [0, 50, 100].map(function (v) { return [v, v + '%']; }), yt: [0, 50, 100].map(function (v) { return [v, v]; }), xl: 'share of wind', yl: 'store, days' }), P = [], Q = [], b = 9e9, bm = 0; for (var i = 3; i < 362; i++) { var a = 0, z = 0; for (var k = -3; k <= 3; k++) { a += SU[i + k] * (1 - m) * o / 7; z += WI[i + k] * m * o / 7; } P.push([i, a]); Q.push([i, a + z]); } var ar = function (A, B0, col) { var S = A.map(function (p) { return [h.A.ax.X(p[0]), h.A.ax.Y(Math.min(2.6, p[1]))]; }), T = B0.map(function (p) { return [h.A.ax.X(p[0]), h.A.ax.Y(Math.min(2.6, p[1]))]; }).reverse(); shape(h.svg, S.concat(T), { fill: col, 'fill-opacity': 0.65 }); }; ar(P, P.map(function (p) { return [p[0], 0]; }), AMBER); ar(Q, P, BLUE); pts(h.A, DE.map(function (v, i) { return [i, v]; }), h.c.ink, 2.4); for (i = 0; i <= 100; i += 5) { var d = store(i / 100, o); if (d < b) { b = d; bm = i; } } crv(h.B, function (x) { return Math.min(110, store(x / 100, o)); }, PURPLE, 3, null, 50); var D = store(m, o); mark(h.B, s.m, Math.min(110, D), RED, 6); say(out, 'Store needed: <strong>' + (D < 10 ? D.toFixed(1) : Math.round(D)) + ' days</strong> of demand. The best mixture here would be ' + bm + '% wind with ' + Math.round(b) + ' days.<br>' + (s.m < 30 ? 'Too much sun: mountains of it in July, and nothing in January.' : s.m > 85 ? 'Too much wind: summer gets scarce, and calms hurt.' : s.o > 120 ? '<strong>Building more shrinks the store a great deal.</strong> The surplus in summer is thrown away or made into hydrogen.' : 'The two complement each other. Now try building a little more than needed.'), 'Invented year as in Central Europe, daily values smoothed over a week, without losses in the store. Black: demand.');
    });
  }); };

  /* Figure: pace */
  FIG['fig-en10-pace'] = function (figEl) { mk(figEl, function (q) {
    var D = [['Cars replace horses (US)', 1910, 12, 1900, 1930, [[1900, 1], [1905, 4], [1910, 20], [1915, 60], [1920, 88], [1925, 96]]], ['Nuclear power in France', 1981, 13, 1970, 1995, [[1970, 5], [1975, 10], [1980, 24], [1985, 65], [1990, 75], [1995, 76]]], ['Britain leaves coal', 2014, 8, 2010, 2025, [[2010, 30], [2012, 0], [2014, 25], [2016, 77], [2018, 88], [2020, 95], [2024, 100]]], ['Electric cars in Norway', 2018, 9, 2010, 2025, [[2011, 2], [2014, 13], [2016, 16], [2018, 31], [2020, 54], [2022, 79], [2024, 89]]], ['Smartphones (US)', 2011, 9, 2005, 2020, [[2006, 4], [2009, 17], [2011, 35], [2013, 55], [2015, 69], [2018, 78], [2020, 82]]]];
    D[2][5] = [[2011, 25], [2012, 0], [2013, 8], [2014, 25], [2015, 43], [2016, 77], [2018, 87], [2020, 95], [2024, 99]];
    fig(q, 'en10-pace', { k: 3, m: 50, w: 20 }, [['p', 'k', D.map(function (d) { return d[0]; })], ['s', 'm', 'Half-way point', 0, 100, 1, '% of the time'], ['s', 'w', 'From 10 to 90% in', 2, 40, 1, 'years']], function (s, out) {
      var d = D[s.k], a = d[3], b = d[4], sat = [100, 77, 100, 100, 84][s.k], mid = a + (b - a) * s.m / 100, f = function (t) { return sat / (1 + Math.exp(-4.394 * (t - mid) / s.w)); }, h = chart(s, 290, 'Share over the years with your S-curve', { x0: a, x1: b, y0: 0, y1: 105, xt: [0, 1, 2, 3, 4, 5].map(function (i) { var y = a + Math.round((b - a) / 5) * i; return [y, y]; }), yt: [0, 50, 100].map(function (v) { return [v, v + '%']; }), xl: 'year' }), P = s.k === 2 ? d[5].slice(1) : d[5]; crv(h, f, RED, 3); P.forEach(function (p) { mark(h, p[0], p[1], BLUE, 5.5); }); var er = Math.sqrt(sum(P.map(function (p) { return Math.pow(f(p[0]) - p[1], 2); })) / P.length); say(out, 'Deviation of your curve: ' + Math.round(er) + ' points. ' + (er < 7 ? '<strong>That fits.</strong> The change took about ' + s.w + ' years from a tenth to nine tenths.' : 'Move the half-way point and the duration until the curve goes through the dots.'), (s.k === 2 ? 'Share of the coal power of 2012 that has gone. ' : s.k === 1 ? 'Share of nuclear power in French electricity. ' : s.k === 3 ? 'Share of fully electric cars among new cars. ' : 'Share among ' + (s.k ? 'adults. ' : 'vehicles in the cities, rough estimate. ')) + 'Rounded values.');
    });
  }); };

  /* Figure: swap */
  FIG['fig-en10-swap'] = function (figEl) { mk(figEl, function (q) {
    fig(q, 'en10-swap', { p: 30, c: 5, w: 10, i: 10 }, [['a', ['Today', 'Complete change'], function (s, i) { var v = [[30, 5, 10, 10], [95, 90, 90, 70]][i]; ['p', 'c', 'w', 'i'].forEach(function (k, j) { s[k] = v[j]; var e = document.getElementById('en10-swap-' + k); if (e) e.value = v[j]; setVal(s._q, 'en10-swap-' + k, v[j] + ' %'); }); }], ['s', 'p', 'Power without fire', 30, 100, 5, '%'], ['s', 'c', 'Vehicles electric', 5, 100, 5, '%'], ['s', 'w', 'Heat pumps', 10, 100, 5, '%'], ['s', 'i', 'Industry electric', 10, 100, 5, '%']], function (s, out) {
      var cl = function (v) { return Math.max(0, Math.min(1, v / 100)); }, p = cl(s.p), c = cl(s.c), w = cl(s.w), i1 = cl(s.i), el0 = 50, tr = 82 * (1 - c), trE = 82 * c * 0.3, ht = 70 * (1 - w), htE = 70 * w * 0.28, id = 65 * (1 - i1), idE = 65 * i1 * 0.8, E = el0 + trE + htE + idE, fo = E * (1 - p), lossP = fo * 1.45, cle = E * p, h = two(s, 280, 'Energy today and with your plan', { x0: 0, x1: 3, y0: 0, y1: 330, xt: [[0.8, 'today'], [2.2, 'your plan']], yt: [0, 100, 200, 300].map(function (v) { return [v, v]; }), xl: 'thousand TWh' }, { x0: 0, x1: 3, y0: 0, y1: 42, xt: [[0.8, 'today'], [2.2, 'your plan']], yt: [0, 20, 40].map(function (v) { return [v, v]; }), xl: 'billion tonnes of CO₂' }), T = [0.3, 0.05, 0.1, 0.1], Y = function (p, c, w, i1) { var E = 50 + 82 * c * 0.3 + 70 * w * 0.28 + 65 * i1 * 0.8, fo = E * (1 - p); return [[E * p, GREEN], [fo, '#57534e'], [82 * (1 - c), RED], [70 * (1 - w), AMBER], [65 * (1 - i1), PURPLE], [fo * 1.45, '#cbd5e1']]; }, G0 = function (p, c, w, i1) { var E = 50 + 82 * c * 0.3 + 70 * w * 0.28 + 65 * i1 * 0.8; return E * (1 - p) * 0.38 + 82 * (1 - c) * 0.1 + 70 * (1 - w) * 0.085 + 65 * (1 - i1) * 0.125; }; E = 50 + 82 * c * 0.3 * 1 + 70 * w * 0.28 + 65 * i1 * 0.8; var A = [Y.apply(null, T), Y(p, c, w, i1)], g = [G0.apply(null, T), G0(p, c, w, i1)], t2 = []; A.forEach(function (B, k) { var y = 0, x = h.A.ax.X(0.35 + k * 1.4), W = h.A.ax.X(0.9) - h.A.ax.X(0); B.forEach(function (b) { box(h.svg, x, h.A.ax.Y(y + b[0]), W, h.A.ax.Y(y) - h.A.ax.Y(y + b[0]), b[1], 0.85); y += b[0]; }); t2.push(y); txt(h.svg, x + W / 2, h.A.ax.Y(y) - 7, Math.round(y), { size: 14, fill: h.c.ink, weight: 700 }); var yb = h.B.ax.Y(g[k]); box(h.svg, h.B.ax.X(0.35 + k * 1.4), yb, W, h.B.o.B - yb, '#57534e', 0.85); txt(h.svg, h.B.ax.X(0.8 + k * 1.4), yb - 7, Math.round(g[k]), { size: 14, fill: h.c.ink, weight: 700 }); }); say(out, 'Energy needed: <strong>' + Math.round(100 * t2[1] / t2[0]) + '%</strong> of today. Electricity: ' + (E / 64).toFixed(1) + ' times as much. CO₂ from energy: <strong>' + Math.round(100 * g[1] / g[0]) + '%</strong>.<br>' + (c > 0.5 && p < 0.5 ? 'Electric cars with coal power: the exhaust only moves to another place.' : g[1] < 0.2 * g[0] ? '<strong>That is the great swap.</strong> Less energy, more electricity, hardly any CO₂.' : t2[1] < 0.75 * t2[0] ? 'The great waste is disappearing.' : 'Pull the sliders: which one brings the most?'), 'Green: clean electricity, dark: electricity from fire, light grey: its waste heat, red: fuel for vehicles, amber: heating, purple: industry. World, strongly rounded, demand as today.');
    });
  }); };

  FIG['fig-quiz-en10'] = function (figEl) { quiz(figEl, [
    ['What is a Dunkelflaute?', 'A spell with hardly any sun and wind', 'A dark beer', 'A power cut', 'A wind instrument', 'In winter, for some days to two weeks.'],
    ['What is hardest when replacing fossil electricity?', 'The last ten per cent', 'The first ten per cent', 'Summer noon', 'Sundays', 'For rare calms one needs something patient.'],
    ['Why do sun and wind go together well in Europe?', 'Sun delivers in summer, wind more in winter', 'Both blow at night', 'They cost the same', 'They need no lines', 'Together they are more even.'],
    ['What can replace a part of storage?', 'Building more than needed on average', 'Switching off the grid', 'Painting the turbines', 'More coal', 'One throws a little away in summer.'],
    ['How long did France need for its nuclear power stations?', 'About fifteen years', 'A hundred years', 'One year', 'They are not finished', 'From 8 to 75 per cent of the electricity.'],
    ['What does an S-curve look like?', 'Slow, then steep, then flat', 'Straight', 'Always steep', 'Like a circle', 'New technologies often spread that way.'],
    ['Would an electric world need more or less energy altogether?', 'Less', 'More', 'Exactly the same', 'None', 'The waste heat disappears.'],
    ['And how much electricity?', 'Two to three times as much', 'Half', 'The same', 'A hundred times as much', 'For cars, heat and industry.'],
    ['What is especially hard to replace?', 'Steel, cement and long flights', 'Lamps', 'Fridges', 'Bicycles', 'About 10 to 15 per cent of emissions.'],
    ['What does the change mainly lack?', 'Lines, craftspeople, money and agreement', 'A miracle machine', 'Sunlight', 'Physics', 'None of these is a law of nature.']
  ]); };
})();
