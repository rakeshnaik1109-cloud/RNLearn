/* ==========================================================================
   RNLearn — How Screens Make Pictures: The Science of Displays | The Screen in Your Pocket, Part 9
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
  var SER_PART = 9;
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
  var ERAS = [{ name: 'Touch', color: '#2563eb' }, { name: 'Phones', color: '#7c3aed' }, { name: 'Glass', color: '#0d9488' }];
  var EVENTS = [
    { year: '1962', icon: '🧂', era: 2, sec: 7, title: 'Chemcor', text: 'Corning starts strengthening glass in a bath of molten salt.' },
    { year: '1965', icon: '✈️', era: 0, sec: 3, title: 'First touch screen', text: 'Eric Johnson describes a capacitive touch display for air traffic control.' },
    { year: '1973', icon: '⚛️', era: 0, sec: 3, title: 'CERN', text: 'Beck and Stumpe build capacitive touch panels for an accelerator.' },
    { year: '1994', icon: '📟', era: 1, sec: 1, title: 'IBM Simon', text: 'A phone with a touchscreen worked with a pen.' },
    { year: '2007', icon: '📱', era: 1, sec: 1, title: 'All screen', text: 'A phone whose whole front is a multi-touch glass screen.' },
    { year: '2010', icon: '🔍', era: 1, sec: 4, title: '326 ppi', text: 'Apple calls a 326-pixel-per-inch screen a Retina display.' },
    { year: '2019', icon: '📖', era: 2, sec: 7, title: 'Folding phones', text: 'Folding phones with plastic covers go on sale (the first in late 2018).' },
    { year: '2020', icon: '🪟', era: 2, sec: 7, title: 'Ultra-thin glass', text: 'A folding phone with a cover glass about 30 µm thick.' }
  ];
  FIG['fig-ds9-timeline'] = function (figEl) {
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
  /* Figure: touch */
  FIG['fig-ds9-touch'] = function (figEl) { mk(figEl, function (q) {
    var fx = 23, fy = 14, two = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds9-x', 'Finger across', 2, 48, 0.5, fx, 'mm', function (v) { fx = v; draw(); }); sld(ctr, 'ds9-y', 'Finger down', 2, 28, 0.5, fy, 'mm', function (v) { fy = v; draw(); }); toggles(ctr, ['Second finger'], [two], function () { two = two ? 0 : 1; draw(); }); var out = readout(q);
    var NX = 11, NY = 7, P = 5, s = 3.6;
    function sig(x, y) { var v = Math.exp(-((x - fx) * (x - fx) + (y - fy) * (y - fy)) / (2 * s * s)); if (two) v += Math.exp(-((x - 40) * (x - 40) + (y - 8) * (y - 8)) / (2 * s * s)); return v; }
    function draw() {
      var c = C(), S = newSVG(w, q, 260, 'Signals at the crossings of a touch grid'), svg = S.svg, fs = S.fs, sc = Math.min((S.W - 40) / 52, 220 / 32), x0 = (S.W - 52 * sc) / 2, y0 = 10, i, j, X = function (x) { return x0 + (x + 1) * sc; }, Y = function (y) { return y0 + (y + 1) * sc; };
      box(svg, X(-1), Y(-1), 52 * sc, 32 * sc, c.raised, 1, c.border);
      for (i = 0; i < NX; i++) line(svg, X(i * P), Y(-1), X(i * P), Y(31), '#93c5fd', 1.5); for (j = 0; j < NY; j++) line(svg, X(-1), Y(j * P), X(51), Y(j * P), '#fca5a5', 1.5);
      var best = [0, 0, -1]; for (i = 0; i < NX; i++) for (j = 0; j < NY; j++) { var v = sig(i * P, j * P); if (Math.hypot(i * P - fx, j * P - fy) < 12 && v > best[2]) best = [i, j, v]; if (v > 0.02) el('circle', { cx: X(i * P), cy: Y(j * P), r: 2 + 9 * Math.min(1, v), fill: AMBER, 'fill-opacity': 0.75 }, svg); }
      var sx = 0, sy = 0, sw = 0; for (i = best[0] - 1; i <= best[0] + 1; i++) for (j = best[1] - 1; j <= best[1] + 1; j++) { if (i < 0 || j < 0 || i >= NX || j >= NY) continue; var u = sig(i * P, j * P); sx += u * i * P; sy += u * j * P; sw += u; }
      var ex = sx / sw, ey = sy / sw; el('circle', { cx: X(fx), cy: Y(fy), r: 4.5 * sc, fill: 'none', stroke: c.ink, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, svg); if (two) el('circle', { cx: X(40), cy: Y(8), r: 4.5 * sc, fill: 'none', stroke: c.ink, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, svg);
      line(svg, X(ex) - 7, Y(ey), X(ex) + 7, Y(ey), RED, 2.5); line(svg, X(ex), Y(ey) - 7, X(ex), Y(ey) + 7, RED, 2.5);
      out.innerHTML = 'The nearest crossing is ' + p2(Math.hypot(best[0] * P - fx, best[1] * P - fy)) + ' mm from the finger. Weighing the nine crossings around it puts the touch (red cross) <strong>' + p2(Math.hypot(ex - fx, ey - fy)) + ' mm</strong> from the true centre.' + (two ? ' The second finger shows up as a separate hill of signals, so both are seen at once.' : '') + NOTE + 'Electrodes 5 mm apart; blue lines send, red lines receive. Orange circles: the drop in charge at each crossing. Real phones also correct for noise, the screen’s own signals and water drops.</span>';
    }
    live(draw);
  }); };

  /* Figure: ppi */
  FIG['fig-ds9-ppi'] = function (figEl) { mk(figEl, function (q) {
    var DEV = [['Phone', 460, 30], ['Tablet', 264, 40], ['Laptop', 220, 55], ['55-inch 4K TV', 80, 300], ['Old SD TV', 20, 300]], ppi = 460, d = 30, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, DEV.map(function (x) { return x[0]; }), function (i) { ppi = DEV[i][1]; d = DEV[i][2]; setR(ctr, 'ds9-p', ppi); setVal(ctr, 'ds9-p', ppi + ' ppi'); setR(ctr, 'ds9-d', d); setVal(ctr, 'ds9-d', d + ' cm'); set(i); draw(); }); set(0); sld(ctr, 'ds9-p', 'Pixels per inch', 20, 600, 1, ppi, 'ppi', function (v) { ppi = v; draw(); }); sld(ctr, 'ds9-d', 'Viewing distance', 10, 400, 1, d, 'cm', function (v) { d = v; draw(); }); var out = readout(q);
    function draw() {
      var ppd = ppi * d / 2.54 * Math.tan(rad(1)), am = 60 / ppd, c = C(), S = newSVG(w, q, 230, 'A slanted line drawn with pixels as the eye sees it'), svg = S.svg, fs = S.fs, k = 4, sz = Math.min(S.W - 40, 300), x0 = (S.W - sz) / 2, y0 = 10, pxs = am * k, n = Math.ceil(sz / pxs), i, fid = 'b' + Math.round(Math.random() * 1e9);
      var f = el('filter', { id: fid, x: '-10%', y: '-10%', width: '120%', height: '120%' }, el('defs', {}, svg)); el('feGaussianBlur', { stdDeviation: (0.5 * k).toFixed(2) }, f);
      box(svg, x0, y0, sz, 180, '#fff', 1, c.border); var g = el('g', { filter: 'url(#' + fid + ')' }, clipG(svg, x0, y0, sz, 180));
      for (i = 0; i < n; i++) { var yy = 90 + (i * pxs - sz / 2) * 0.35; var yq = Math.round(yy / pxs) * pxs; box(g, x0 + i * pxs, y0 + yq - pxs / 2 + 1, pxs + 0.3, Math.max(pxs, 1.5), '#111'); }
      txt(svg, S.W / 2, y0 + 200, 'a patch 1.25° wide, magnified, blurred as by a normal eye', { size: fs(9.5), fill: c.muted });
      out.innerHTML = '<strong>' + p2(ppd) + ' pixels per degree</strong>: each pixel spans ' + p2(am) + ' arcminutes. ' + (ppd >= 90 ? 'Even a very sharp eye sees a smooth line.' : ppd >= 60 ? 'A normal eye can no longer see the steps.' : ppd >= 40 ? 'A sharp-eyed viewer sees slight steps.' : 'The pixels are clearly visible.') + NOTE + 'One arcminute is drawn as ' + k + ' screen pixels, and the blur imitates the eye’s optics for a normal eye of about 1 arcminute acuity. How the patch looks on your own screen also depends on your screen and distance.</span>';
    }
    live(draw);
  }); };

  /* Figure: sun */
  FIG['fig-ds9-sun'] = function (figEl) { mk(figEl, function (q) {
    var lx = 4, nits = 800, ri = 1, oled = 1, R = [['No coating (8%)', 0.08], ['Typical phone (4.5%)', 0.045], ['Anti-reflection (1.5%)', 0.015]], w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds9-l', 'Light around you', 1, 5, 0.05, lx, '', function (v) { lx = v; draw(); }); sld(ctr, 'ds9-n', 'Screen brightness', 100, 3000, 50, nits, 'cd/m²', function (v) { nits = v; draw(); }); var set = buttons(ctr, R.map(function (r) { return r[0]; }), function (i) { ri = i; set(i); draw(); }); set(1); var set2 = buttons(ctr, ['LCD', 'OLED'], function (i) { oled = i; set2(i); draw(); }); set2(1); var out = readout(q);
    function draw() {
      var E = Math.pow(10, lx), rf = R[ri][1] * E / Math.PI, wt = nits + rf, bk = (oled ? 0 : nits / 1500) + rf, cr = wt / bk, c = C(), S = newSVG(w, q, 200, 'A page of text on a screen in surrounding light'), svg = S.svg, fs = S.fs, pw = Math.min(170, (S.W - 50) / 2), x0 = S.W / 2 - pw - 10;
      setVal(ctr, 'ds9-l', Math.round(E).toLocaleString('en-GB') + ' lux');
      var g = function (v) { var u = clamp(v / wt, 0, 1); return css([u, u, u]); };
      box(svg, x0, 12, pw, 150, g(wt), 1, c.border); txt(svg, x0 + pw / 2, 100, 'Aa', { size: 48, weight: 700, fill: g(bk) });
      box(svg, x0 + pw + 20, 12, pw, 150, g(bk), 1, c.border); txt(svg, x0 + pw * 1.5 + 20, 100, 'Aa', { size: 48, weight: 700, fill: g(wt) });
      txt(svg, S.W / 2, 186, 'light mode and dark mode, relative to the brightest white', { size: fs(9.5), fill: c.muted });
      out.innerHTML = 'At <strong>' + Math.round(E).toLocaleString('en-GB') + ' lux</strong> the screen reflects ' + Math.round(rf) + ' cd/m². White is ' + Math.round(wt) + ' cd/m², black ' + Math.round(bk) + ' cd/m²: a contrast of <strong>' + (cr > 1e4 ? 'more than 10,000' : p2(cr)) + ' : 1</strong>. ' + (cr < 3 ? 'Hard to read.' : cr < 10 ? 'Readable with effort.' : 'Easy to read.') + NOTE + 'Typical light: 300 to 500 lux indoors, about 10,000 outdoors on a cloudy day, up to 100,000 in direct sun. The LCD is given a native contrast of 1500 : 1.</span>';
    }
    live(draw);
  }); };

  /* Figure: bend */
  FIG['fig-ds9-bend'] = function (figEl) { mk(figEl, function (q) {
    var lt = Math.log10(30), Rm = 2, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds9-t', 'Thickness of the glass', 1, 2.85, 0.01, lt, '', function (v) { lt = v; draw(); }); sld(ctr, 'ds9-r', 'Radius of the fold', 0.5, 20, 0.1, Rm, 'mm', function (v) { Rm = v; draw(); }); var out = readout(q);
    function draw() {
      var t = Math.pow(10, lt), eps = t / 1000 / (2 * Rm), sig = 70e3 * eps, c = C(), S = newSVG(w, q, 230, 'A folded sheet of glass and the stretch of its outer surface'), svg = S.svg, fs = S.fs, cx = S.W / 2, cy = 60, rr = 20 + Rm * 6, th = Math.max(2, Math.min(rr * 0.8, t / 40)), col = sig < 700 ? GREEN : sig < 1500 ? AMBER : RED;
      setVal(ctr, 'ds9-t', Math.round(t) + ' µm');
      var path = 'M ' + (cx - rr - 120) + ' ' + (cy + rr * 2) + ' L ' + (cx - rr) + ' ' + (cy + rr * 2) + ' A ' + rr + ' ' + rr + ' 0 0 1 ' + (cx - rr) + ' ' + cy + ' L ' + (cx - rr - 120) + ' ' + cy; el('path', { d: path.replace(/(\d+\.\d)\d+/g, '$1'), fill: 'none', stroke: col, 'stroke-width': th, 'stroke-linecap': 'butt', transform: 'translate(' + (rr + 60) + ',0)' }, svg);
      txt(svg, cx, 216, 'thickness drawn ' + (t / 40 > th ? 'not ' : '') + 'roughly to scale with the radius', { size: fs(9.5), fill: c.muted });
      out.innerHTML = 'Glass <strong>' + Math.round(t) + ' µm</strong> thick folded around <strong>' + Rm.toFixed(1) + ' mm</strong>: its outer surface is stretched by <strong>' + (100 * eps).toFixed(eps < 0.01 ? 2 : 1) + '%</strong>, a stress of about <strong>' + p2(sig) + ' MPa</strong>. ' + (sig < 700 ? 'Strengthened thin glass can survive this many thousands of times.' : sig < 1500 ? 'Near the limit: it may survive a few folds, but not daily use.' : 'Far beyond what any glass survives. It would shatter.') + NOTE + 'Strain = thickness/(2 × radius); stress = 70 GPa × strain. The limits are rough: real ultra-thin glass is strengthened and protected by plastic films, and lifetimes depend on the folding test.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-ds9'] = function (figEl) { quiz(figEl, [
    ['What does a phone touchscreen sense?', 'A drop in capacitance near the finger', 'Pressure', 'Heat', 'Light from the finger', 'A finger steals part of the electric field.'],
    ['Why can a phone find a finger more precisely than its 5 mm grid?', 'It weighs the signals of several crossings', 'The grid is invisible', 'It uses the camera', 'It guesses', 'Like finding the centre of a hill.'],
    ['Why does a glove usually stop a touchscreen from working?', 'It insulates the finger from the electric field', 'It is too soft', 'It is too warm', 'It reflects light', 'Special gloves have conductive fingertips.'],
    ['About how many pixels per degree match a normal eye?', 'About 60', 'About 6', 'About 600', 'About 6000', 'One arcminute per pixel.'],
    ['Why can many people not see 4K on a 55-inch TV from 3 metres?', 'HD already gives about 60 pixels per degree there', 'The TV is too dark', '4K is not real', 'The colours are the same', 'Sharpness depends on pixels per degree.'],
    ['Why does sunlight make screens hard to read?', 'Reflected light adds to black and white alike', 'The sun heats the pixels', 'The polariser fails', 'The touch sensor stops', 'Contrast collapses.'],
    ['How is phone cover glass strengthened?', 'Ion exchange puts its surface under compression', 'It is made thicker', 'It is mixed with plastic', 'It is cooled very fast only', 'Potassium replaces sodium.'],
    ['What is the surface strain of a sheet of thickness t bent to radius R?', 't/(2R)', 'R/t', 't × R', '2R/t', 'Thinner sheets bend more easily.'],
    ['Why do folding phones need ultra-thin glass?', 'Normal cover glass would be stretched far too much', 'For lighter phones', 'For brighter screens', 'For better touch', 'About 30 µm instead of 500 µm.'],
    ['Why does dark mode save power on an OLED phone?', 'Dark pixels use little current', 'The backlight dims', 'The processor slows down', 'It does not', 'An LCD saves almost nothing.']
  ]); };
})();
