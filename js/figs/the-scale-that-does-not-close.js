/* ==========================================================================
   RNLearn — Sound and Music: The Physics of What We Hear | The Scale That Does Not Close, Part 6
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
  var SER_PART = 6;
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
  var ERAS = [{ name: 'Numbers', color: '#2563eb' }, { name: 'Practice', color: '#d97706' }, { name: 'The ear', color: '#dc2626' }];
  var EVENTS = [
    { year: '6th c. BC', icon: '🔢', era: 0, sec: 4, title: 'Scales from fifths', text: 'Followers of Pythagoras build a scale from the ratio 3 to 2.' },
    { year: '16th c.', icon: '🐺', era: 1, sec: 5, title: 'Pure thirds, one wolf', text: 'The meantone tuning spreads in Europe. One fifth howls.' },
    { year: '1584', icon: '🧮', era: 0, sec: 5, title: 'Zhu Zaiyu', text: 'A Ming prince calculates twelve equal steps.' },
    { year: '1722', icon: '🎹', era: 1, sec: 1, title: 'All keys', text: 'Bach writes the first book of The Well-Tempered Clavier.' },
    { year: '1939', icon: '🍴', era: 1, sec: 7, title: '440 hertz', text: 'A conference in London agrees on the pitch of the A.' },
    { year: '1965', icon: '📉', era: 2, sec: 3, title: 'Roughness measured', text: 'Plomp and Levelt trace consonance back to the critical bandwidth of the ear.' },
    { year: '2016', icon: '🌿', era: 2, sec: 3, title: 'Not everyone cares', text: 'The Tsimane’ in Bolivia do not prefer smooth chords.' }
  ];
  FIG['fig-sm6-timeline'] = function (figEl) {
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
  function rub(f1, f2) { var a = Math.min(f1, f2), s = 0.24 / (0.0207 * a + 18.96), x = Math.abs(f2 - f1); return Math.exp(-3.5 * s * x) - Math.exp(-5.75 * s * x); }
  function strings(F) { var P = []; F.forEach(function (f) { for (var n = 1; n <= 8; n++) P.push([f * n, 1 / Math.pow(n, 1.1), 2.4 / n + 0.5]); }); return mix(P); }

  /* Figure: rough */
  FIG['fig-sm6-rough'] = function (figEl) { mk(figEl, function (q) {
    var K = 6, x = 702, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm6-K', 'Harmonics', 1, 9, 1, K, '', function (v) { K = v; pre(); draw(); }); sld(ctr, 'sm6-x', 'Interval', 0, 1300, 1, x, 'cents', function (v) { x = v; draw(); }); acts(ctr, ['▶ Play', '▶ Glide', 'Stop'], function (i) { var f = 262, P, n; if (i === 2) return hush(); if (i === 0) { P = []; for (n = 1; n <= K; n++) { P.push([f * n, Math.pow(0.85, n)]); P.push([f * n * Math.pow(2, x / 1200), Math.pow(0.85, n)]); } return play(mix(P), 1.8); } var ph = 0, l = 0; play(function (t) { ph += f * Math.pow(2, 1250 * t / 7 / 1200) * (t - l); l = t; var y = 0, m, s = 0; for (m = 1; m <= Math.min(5, K); m++) { var a = Math.pow(0.85, m); s += 1.5 * a; y += a * (Math.sin(2 * Math.PI * f * m * t) + Math.sin(2 * Math.PI * m * ph)); } return y / s; }, 7); motion(7, function (t) { x = Math.round(1250 * t / 7); setR(ctr, 'sm6-x', x); setVal(ctr, 'sm6-x', x + ' cents'); draw(); }); }); var out = readout(q), D, mx, R = [[2, 1, 'octave'], [3, 2, 'fifth'], [4, 3, 'fourth'], [5, 4, 'major third'], [6, 5, 'minor third'], [5, 3, 'major sixth']];
    function ro(ce) { var f = 262, g = f * Math.pow(2, ce / 1200), s = 0, i, j; for (i = 1; i <= K; i++) for (j = 1; j <= K; j++) s += Math.pow(0.85, i + j) * rub(f * i, g * j); return s; }
    function pre() { D = []; for (var i = 0; i <= 325; i++) D.push([i * 4, ro(i * 4)]); mx = maxOf(D.map(function (d) { return d[1]; })); }
    function draw() {
      var c = C(), S = newSVG(w, q, 260, 'Roughness of two notes'), svg = S.svg, fs = S.fs, o = wide({ L: 30, R: S.W - 14, T: 40, B: 212, x0: 0, x1: 1300, y0: 0, y1: 1.05, xl: 'distance of the two notes in cents (100 = one semitone)', yl: 'roughness' }, S.W, 860, 30), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 1300, S.W < 560 ? 4 : 13) })); if (K > 1) R.forEach(function (r) { if (r[0] > K + 1) return; var ce = cents(r[1], r[0]); line(svg, ax.X(ce), o.T - 2, ax.X(ce), o.B, AMBER, 1.2, '4 3'); txt(svg, ax.X(ce), o.T - (r[0] === 6 || r[0] === 4 ? 22 : 8), r[0] + '/' + r[1], { size: fs(9.5), fill: AMBER, weight: 700 }); }); poly(svg, D.map(function (d) { return [d[0], d[1] / mx]; }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.4 }); var v = ro(x) / mx; vline(svg, ax, o, x, RED); dot(svg, ax.X(x), ax.Y(v), 7, RED, c.surface);
      var b = R.reduce(function (p, r) { var d = Math.abs(cents(r[1], r[0]) - x); return d < p[0] ? [d, r] : p; }, [99, null]); out.innerHTML = 'Roughness: <strong>' + Math.round(100 * v) + '%</strong> of the greatest value. ' + (x < 6 ? 'Both notes are the same.' : b[0] < 6 ? '<strong>A pure ' + b[1][2] + '.</strong> Harmonics fall on each other.' : b[0] < 25 ? 'Just beside a pure ' + b[1][2] + ': the harmonics rub.' : '') + '<br>' + (K === 1 ? 'With pure tones the curve is smooth: beyond a third all intervals are equally good.' : 'The valleys lie at simple ratios.') + NOTE + 'Lower note: 262 Hz. Calculated with a formula fitted to the measurements of Plomp and Levelt.</span>';
    }
    pre(); live(draw);
  }); };

  /* Figure: spiral */
  FIG['fig-sm6-spiral'] = function (figEl) { mk(figEl, function (q) {
    var n = 5, N = ['C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'C♯', 'A♭', 'E♭', 'B♭', 'F'], w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm6-n', 'Fifths', 0, 53, 1, n, '', function (v) { n = v; draw(); }); acts(ctr, ['▶ Last note and C', 'Twelve', 'Stop'], function (i) { if (i === 2) return hush(); if (i === 1) { n = 12; setR(ctr, 'sm6-n', 12); setVal(ctr, 'sm6-n', '12'); draw(); } play(strings([262, 262 * Math.pow(2, ce(n) / 1200)]), 2.2); }); var out = readout(q); function ce(k) { return (k * 1200 * Math.log(1.5) / Math.LN2) % 1200; }
    function draw() {
      var c = C(), S = newSVG(w, q, 320, 'Fifths wound round the octave'), svg = S.svg, fs = S.fs, cx = S.W / 2, cy = 160, P = [], k, A = function (v) { return 2 * Math.PI * v / 1200 - Math.PI / 2; }, r = function (k) { return 60 + 60 * Math.min(1, k / Math.max(12, n)) + (k ? 0 : 0); }; for (k = 0; k < 12; k++) line(svg, cx + 130 * Math.cos(A(k * 100)), cy + 130 * Math.sin(A(k * 100)), cx + 138 * Math.cos(A(k * 100)), cy + 138 * Math.sin(A(k * 100)), c.muted, 1.5); el('circle', { cx: cx, cy: cy, r: 130, fill: 'none', stroke: c.border }, svg);
      for (k = 0; k <= n * 12; k++) { var z = k / 12, a = A(z * 701.955); P.push([cx + r(z) * Math.cos(a), cy + r(z) * Math.sin(a)]); } polyline(svg, P, { stroke: BLUE, 'stroke-width': 1.2, 'stroke-opacity': 0.5 }); line(svg, cx, cy, cx + 128 * Math.cos(A(0)), cy + 128 * Math.sin(A(0)), GREEN, 1.4, '4 3'); for (k = 0; k <= n; k++) { var b = A(ce(k)), x = cx + r(k) * Math.cos(b), y = cy + r(k) * Math.sin(b); dot(svg, x, y, k === n ? 8 : n > 20 ? 3.5 : 5.5, k === n ? RED : k ? BLUE : GREEN, c.surface); if (k < 12) txt(svg, cx + 150 * Math.cos(b), cy + 150 * Math.sin(b) + 4, N[k], { size: fs(11), fill: k === n ? RED : c.ink, weight: k === n ? 700 : 500 }); }
      var g = ce(n); if (g > 600) g -= 1200; var best = true; for (k = 1; k < n; k++) { var h = ce(k); if (h > 600) h -= 1200; if (Math.abs(h) <= Math.abs(g)) best = false; } out.innerHTML = '<strong>' + n + ' fifths</strong>: ' + (n ? 'the distance to the starting note is <strong>' + Math.abs(g).toFixed(1) + ' cents</strong> ' + (g > 0 ? 'above' : 'below') + ' it.' : 'the start.') + '<br>' + (n && best ? 'Closer than ever before. ' : '') + (n === 12 ? '<strong>The Pythagorean comma.</strong> Twelve is the first good near miss.' : n === 53 ? 'So close that hardly anyone hears the difference. But who wants 53 keys per octave?' : n > 12 ? 'Beyond twelve, new notes squeeze in between the old ones.' : 'Octaves are left out: one turn of the circle is an octave.') + NOTE + 'One turn is 1,200 cents. The marks outside are the twelve equal steps of the piano.</span>';
    }
    live(draw);
  }); };

  /* Figure: tunings */
  FIG['fig-sm6-tunings'] = function (figEl) { mk(figEl, function (q) {
    var J = [1, 16 / 15, 9 / 8, 6 / 5, 5 / 4, 4 / 3, 45 / 32, 3 / 2, 8 / 5, 5 / 3, 9 / 5, 15 / 8].map(function (r) { return cents(1, r); }), CH = [0, 7, 2, -3, 4, -1, 6, 1, 8, 3, -2, 5], ch = function (f) { return CH.map(function (k) { return ((k * f) % 1200 + 1200) % 1200; }); }, T = [['Pythagorean', ch(701.955)], ['Meantone', ch(696.578)], ['Just (in C)', J], ['Equal', ch(700)]], k = 1, key = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, T.map(function (t) { return t[0]; }), function (i) { k = i; set(i); draw(); }); set(1); sld(ctr, 'sm6-key', 'Key', 0, 11, 1, key, '', function (v) { key = v; draw(); }); acts(ctr, ['▶ Chord', '▶ Pure chord', 'Stop'], function (i) { if (i === 2) return hush(); var f = 262 * Math.pow(2, T[k][1][key] / 1200); if (f > 380) f /= 2; play(strings([f, f * (i ? 1.25 : Math.pow(2, iv(key, 4) / 1200)), f * (i ? 1.5 : Math.pow(2, iv(key, 7) / 1200))]), 2.6); }); var out = readout(q);
    function iv(r, s) { var t = T[k][1]; return ((t[(r + s) % 12] - t[r]) % 1200 + 1200) % 1200; }
    function draw() {
      setVal(ctr, 'sm6-key', NAMES[key] + ' major'); var c = C(), S = newSVG(w, q, 250, 'Error of fifths and thirds in every key'), svg = S.svg, fs = S.fs, o = wide({ L: 44, R: S.W - 14, T: 16, B: 196, x0: 0, x1: 12, y0: -45, y1: 45, yl: 'error in cents' }, S.W, 820, 44), ax = axes(svg, c, fs, ext(o, { yt: [-40, -20, 0, 20, 40].map(function (v) { return [v, String(v).replace('-', '−')]; }) })), i, d = ax.X(1) - ax.X(0); box(svg, ax.X(key), o.T, d, o.B - o.T, AMBER, 0.13); box(svg, o.L, ax.Y(5), o.R - o.L, ax.Y(-5) - ax.Y(5), GREEN, 0.1); line(svg, o.L, ax.Y(0), o.R, ax.Y(0), c.muted, 1.2); for (i = 0; i < 12; i++) { [[iv(i, 4) - 386.314, RED, 0.16], [iv(i, 7) - 701.955, BLUE, 0.52]].forEach(function (b) { var v = Math.max(-45, Math.min(45, b[0])); box(svg, ax.X(i) + d * b[2], ax.Y(Math.max(v, 0)), d * 0.32, Math.max(1.5, Math.abs(ax.Y(v) - ax.Y(0))), b[1], 0.8); }); txt(svg, ax.X(i + 0.5), o.B + 16, NAMES[i], { size: fs(10), fill: i === key ? c.ink : c.ink2, weight: i === key ? 700 : 400 }); } legend(svg, [[RED, 'major third'], [BLUE, 'fifth']], o.L + 4, 240, fs, c);
      var a = iv(key, 4) - 386.314, b = iv(key, 7) - 701.955, f = function (v) { return (v < -0.05 ? '−' : v > 0.05 ? '+' : '') + Math.abs(v).toFixed(1); }; out.innerHTML = '<strong>' + NAMES[key] + ' major, ' + T[k][0].toLowerCase() + ':</strong> third ' + f(a) + ' cents, fifth ' + f(b) + ' cents.<br>' + (Math.abs(b) > 30 ? '<strong>This is the wolf.</strong>' : Math.abs(a) > 30 ? 'The third is painfully wide.' : Math.abs(a) < 3 && Math.abs(b) < 6 ? 'Almost pure. Listen how still the chord stands.' : 'Usable. The third trembles a little.') + NOTE + 'Green: errors of up to 5 cents, which are hardly noticed. “Pure chord” plays the ratio 4 : 5 : 6 for comparison. The chain of fifths runs from E♭ to G♯ (here called A♭).</span>';
    }
    live(draw);
  }); };

  /* Figure: equal */
  FIG['fig-sm6-equal'] = function (figEl) { mk(figEl, function (q) {
    var N = 12, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm6-N', 'Steps in the octave', 5, 60, 1, N, '', function (v) { N = v; draw(); }); acts(ctr, ['▶ Chord', '▶ Scale', 'Stop'], function (i) { if (i === 2) return hush(); if (i === 0) return play(strings([262, 262 * Math.pow(2, Math.round(N * 0.32193) / N), 262 * Math.pow(2, Math.round(N * 0.58496) / N)]), 2.4); var d = Math.min(0.3, 4 / (N + 1)), G = []; for (var j = 0; j <= N; j++) G.push(mix([[262 * Math.pow(2, j / N), 1], [524 * Math.pow(2, j / N), 0.3]])); play(function (t) { var j = Math.min(N, Math.floor(t / d)), s = t - j * d; return G[j](t) * Math.min(1, s / 0.01) * Math.min(1, Math.max(0, d - s) / 0.02); }, d * (N + 1)); }); var out = readout(q); function er(n, r) { var x = n * Math.log(r) / Math.LN2; return Math.abs(Math.round(x) - x) / n * 1200; }
    function draw() {
      var c = C(), S = newSVG(w, q, 250, 'Error of fifth and third for scales with equal steps'), svg = S.svg, fs = S.fs, o = wide({ L: 44, R: S.W - 14, T: 16, B: 200, x0: 4.4, x1: 60.6, y0: 0, y1: 60, xl: 'steps in the octave', yl: 'error in cents' }, S.W, 860, 44), ax = axes(svg, c, fs, ext(o, { xt: (S.W < 560 ? [5, 12, 19, 31, 41, 53] : [5, 7, 12, 19, 24, 31, 41, 53]).map(function (v) { return [v, String(v)]; }), yt: niceTicks(0, 60, 6) })), n, d = ax.X(1) - ax.X(0); for (n = 5; n <= 60; n++) { var a = Math.min(60, er(n, 1.25)), b = Math.min(60, er(n, 1.5)), me = n === N; if (me) box(svg, ax.X(n) - d * 0.5, o.T, d, o.B - o.T, AMBER, 0.25); box(svg, ax.X(n) - d * 0.42, ax.Y(a), d * 0.4, o.B - ax.Y(a), RED, me ? 1 : 0.55); box(svg, ax.X(n) + d * 0.02, ax.Y(b), d * 0.4, o.B - ax.Y(b), BLUE, me ? 1 : 0.55); } vleg(svg, [[RED, 'major third'], [BLUE, 'fifth']], o.R - 100, o.T + 10, fs, c.ink2);
      out.innerHTML = '<strong>' + N + ' steps</strong> of ' + (1200 / N).toFixed(1) + ' cents each. The fifth is off by <strong>' + er(N, 1.5).toFixed(1) + '</strong>, the major third by <strong>' + er(N, 1.25).toFixed(1) + '</strong> cents.<br>' + (N === 12 ? 'Our piano: excellent fifths, mediocre thirds.' : N === 19 ? 'Better thirds, somewhat poorer fifths. Proposed as early as the 16th century.' : N === 31 ? 'Fokker’s organ: nearly pure thirds.' : N === 53 ? 'Both nearly perfect.' : N === 24 ? 'Quarter tones: fifth and third gain nothing compared with 12.' : N === 5 || N === 7 ? 'Close to scales that are used in parts of Asia and Africa.' : er(N, 1.5) > 15 ? 'The fifth is poor. Music for this scale would have to be quite different.' : 'Compare with 12, 19, 31 and 53.') + NOTE + 'Shorter bars are better.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-sm6'] = function (figEl) { quiz(figEl, [
    ['Why do two notes a fifth apart sound smooth?', 'Many of their harmonics coincide', 'They are equally loud', 'They have no harmonics', 'They are far apart', 'Every third harmonic of one falls on every second of the other.'],
    ['What is roughness?', 'Beats too fast to count', 'Noise from the instrument', 'A very low tone', 'A fault in the ear', 'It arises when two tones lie close together.'],
    ['Why do twelve pure fifths never make exactly seven octaves?', 'No power of 3 equals a power of 2', 'The ear is not accurate', 'Strings are never exact', 'They do', 'One is odd, the other even.'],
    ['How large is the Pythagorean comma?', 'About a quarter of a semitone', 'A semitone', 'An octave', 'Exactly zero', '23.5 cents.'],
    ['What was the wolf?', 'A badly mistuned fifth', 'A low organ pipe', 'A composer', 'A type of drum', 'The price of pure thirds in other keys.'],
    ['What is the ratio of a semitone on the piano?', 'The twelfth root of 2', '9/8', '1.5', '2', 'Twelve equal factors make an octave.'],
    ['Which interval is worst on a piano?', 'The major third', 'The octave', 'The fifth', 'The fourth', 'It is 14 cents too wide.'],
    ['What is good about equal temperament?', 'All keys are equally usable', 'All intervals are pure', 'It has no error', 'It is the oldest tuning', 'The error is spread evenly.'],
    ['Which number of steps gives nearly pure thirds?', '31', '12', '13', '5', 'The third is then off by less than one cent.'],
    ['What did the study with the Tsimane’ show?', 'Preference for smooth chords is not the same everywhere', 'They cannot hear beats', 'They have no music', 'Everyone loves consonance', 'They heard the difference but did not mind.']
  ]); };
})();
