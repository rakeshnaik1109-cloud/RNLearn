/* ==========================================================================
   RNLearn — Quantum Computing from Scratch | Building a Quantum Computer, Part 9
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
  /* Quantum Computing shared helpers */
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
  // Bloch sphere centred at (cx, cy); returns proj([x,y,z]) -> [px, py, depth]
  function blochP(cx, cy, R) { var a = -0.5, b = 0.32; return function (v) { var x = v[0] * Math.cos(a) - v[1] * Math.sin(a), y = v[0] * Math.sin(a) + v[1] * Math.cos(a); return [cx + R * y, cy - R * (v[2] * Math.cos(b) - x * Math.sin(b)), x * Math.cos(b) + v[2] * Math.sin(b)]; }; }
  function bloch(svg, c, fs, cx, cy, R) { var pr = blochP(cx, cy, R); el('circle', { cx: cx, cy: cy, r: R, fill: c.raised, 'fill-opacity': 0.6, stroke: c.border, 'stroke-width': 1.5 }, svg);
    var f = [], k; for (k = 0; k <= 72; k++) { var t = 2 * Math.PI * k / 72; f.push(pr([Math.cos(t), Math.sin(t), 0])); } polyline(svg, f, { stroke: c.faint, 'stroke-dasharray': '3 3' });
    var u = pr([0, 0, 1]), d = pr([0, 0, -1]); el('line', { x1: u[0], y1: u[1], x2: d[0], y2: d[1], stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
    txt(svg, u[0], u[1] - 7, '|1⟩', { size: fs(11), fill: c.ink2 }); txt(svg, d[0], d[1] + 16, '|0⟩', { size: fs(11), fill: c.ink2 }); return pr; }
  function vec(svg, pr, cx, cy, v, col, w) { var p = pr(v); arrow(svg, cx, cy, p[0], p[1], col, w || 2.6, 8); return p; }
  // quiz: items [question, right, wrong, wrong, wrong, explanation]
  function quiz(figEl, Q) { mk(figEl, function (q) { FIG.quiz(q, Q.map(function (a) { return { question: a[0], options: [a[1], a[2], a[3], a[4]], answer: 0, explanation: a[5] }; })); }); }
  // ---- state-vector simulator; qubit 0 is the top wire and the leftmost bit; amplitudes [re, im]
  var R2 = Math.SQRT1_2, GATES = { H: [[[R2, 0], [R2, 0]], [[R2, 0], [-R2, 0]]], X: [[[0, 0], [1, 0]], [[1, 0], [0, 0]]], Y: [[[0, 0], [0, -1]], [[0, 1], [0, 0]]], Z: [[[1, 0], [0, 0]], [[0, 0], [-1, 0]]], S: [[[1, 0], [0, 0]], [[0, 0], [0, 1]]], T: [[[1, 0], [0, 0]], [[0, 0], [R2, R2]]] };
  function cmul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
  function cadd(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function cabs2(a) { return a[0] * a[0] + a[1] * a[1]; }
  function ket0(n) { var s = [], k; for (k = 0; k < (1 << n); k++) s.push([k ? 0 : 1, 0]); return s; }
  function app(s, n, q, U, ctl) { if (typeof U === 'string') U = GATES[U]; var b = 1 << (n - 1 - q), o = s.slice(), k; for (k = 0; k < s.length; k++) if (!(k & b) && (ctl === undefined || (k & (1 << (n - 1 - ctl))))) { o[k] = cadd(cmul(U[0][0], s[k]), cmul(U[0][1], s[k | b])); o[k | b] = cadd(cmul(U[1][0], s[k]), cmul(U[1][1], s[k | b])); } return o; }
  function bits(k, n) { var t = k.toString(2); while (t.length < n) t = '0' + t; return t; }
  function ket(k, n) { return '|' + bits(k, n) + '⟩'; }
  function draws(p, r) { var u = r(), k = 0; while (k < p.length - 1 && (u -= p[k]) > 0) k++; return k; }
  // Bloch vector of a one-qubit state, and a sphere with |0> on top
  function bvec(s) { var a = s[0], b = s[1]; return [2 * (a[0] * b[0] + a[1] * b[1]), 2 * (a[0] * b[1] - a[1] * b[0]), cabs2(a) - cabs2(b)]; }
  function qbloch(svg, c, fs, cx, cy, R) { var pr = blochP(cx, cy, R), f = [], g = [], k; el('circle', { cx: cx, cy: cy, r: R, fill: c.raised, 'fill-opacity': 0.6, stroke: c.border, 'stroke-width': 1.5 }, svg);
    for (k = 0; k <= 72; k++) { var t = 2 * Math.PI * k / 72; f.push(pr([Math.cos(t), Math.sin(t), 0])); } polyline(svg, f, { stroke: c.faint, 'stroke-dasharray': '3 3' });
    [[[0, 0, 1], [0, 0, -1]], [[1, 0, 0], [-1, 0, 0]]].forEach(function (a) { var u = pr(a[0]), d = pr(a[1]); el('line', { x1: u[0], y1: u[1], x2: d[0], y2: d[1], stroke: c.faint, 'stroke-dasharray': '3 3' }, svg); });
    var u = pr([0, 0, 1]), d = pr([0, 0, -1]), p = pr([1.18, 0, 0]), m = pr([-1.18, 0, 0]); txt(svg, u[0], u[1] - 7, '|0⟩', { size: fs(11), fill: c.ink2 }); txt(svg, d[0], d[1] + 16, '|1⟩', { size: fs(11), fill: c.ink2 }); txt(svg, p[0], p[1] + 5, '|+⟩', { size: fs(10), fill: c.muted }); txt(svg, m[0], m[1] + 3, '|−⟩', { size: fs(10), fill: c.muted }); return pr; }
  // circuit: ops [name, q, (q2), (label)]; names: one-qubit letters, 'CX' ctl tgt, 'CZ' a b, 'SW' a b, 'BOX' q1 q2 label, 'M' q; '|' = barrier. returns {X(column), Y(q)}
  function circ(svg, c, fs, x0, x1, y0, dy, n, ops, o) { o = o || {}; var m = ops.length, lab = o.labels, xs = x0 + (lab ? 34 : 8), w = (x1 - xs) / Math.max(m, 1), g = Math.min(28, w * 0.86, dy * 0.8), X = function (i) { return xs + (i + 0.5) * w; }, Y = function (q) { return y0 + q * dy; }, q;
    for (q = 0; q < n; q++) { el('line', { x1: xs, y1: Y(q), x2: x1, y2: Y(q), stroke: c.muted, 'stroke-width': 1.4 }, svg); if (lab) txt(svg, xs - 6, Y(q) + 4, lab[q], { anchor: 'end', size: fs(10.5), fill: c.ink2 }); }
    ops.forEach(function (p, i) { var x = X(i), on = o.at === undefined || i < o.at, col = on ? (o.col || BLUE) : c.faint, k = p[0], a = p[1], b = p[2];
      function bx(y, h, t, wd) { wd = wd || g; el('rect', { x: x - wd / 2, y: y - h / 2, width: wd, height: h, rx: 4, fill: c.surface, stroke: col, 'stroke-width': 1.8 }, svg); txt(svg, x, y + 4, t, { size: fs(t.length > 3 ? 9 : 11), fill: on ? c.ink : c.muted, weight: 600 }); }
      if (k === '|') { el('line', { x1: x, y1: y0 - dy / 2 + 4, x2: x, y2: Y(n - 1) + dy / 2 - 4, stroke: c.muted, 'stroke-dasharray': '3 3' }, svg); return; }
      if (k === 'CX' || k === 'CZ' || k === 'SW' || k === 'CP') { el('line', { x1: x, y1: Y(a), x2: x, y2: Y(b), stroke: col, 'stroke-width': 1.8 }, svg); if (k !== 'SW') dot(svg, x, Y(a), 4.5, col); if (k === 'CZ') dot(svg, x, Y(b), 4.5, col); if (k === 'CP') bx(Y(b), g, p[3]); if (k === 'CX') { el('circle', { cx: x, cy: Y(b), r: 9, fill: c.surface, stroke: col, 'stroke-width': 1.8 }, svg); el('line', { x1: x - 9, y1: Y(b), x2: x + 9, y2: Y(b), stroke: col, 'stroke-width': 1.8 }, svg); el('line', { x1: x, y1: Y(b) - 9, x2: x, y2: Y(b) + 9, stroke: col, 'stroke-width': 1.8 }, svg); } if (k === 'SW') [a, b].forEach(function (z) { [-1, 1].forEach(function (s) { el('line', { x1: x - 5, y1: Y(z) - 5 * s, x2: x + 5, y2: Y(z) + 5 * s, stroke: col, 'stroke-width': 1.8 }, svg); }); }); return; }
      if (k === 'BOX') { bx((Y(a) + Y(b)) / 2, Y(b) - Y(a) + g, p[3], Math.min(w * 0.9, 64)); return; }
      if (k === 'M') { bx(Y(a), g, ''); el('path', { d: 'M' + (x - 8) + ' ' + (Y(a) + 5) + ' A 8 8 0 0 1 ' + (x + 8) + ' ' + (Y(a) + 5), fill: 'none', stroke: col, 'stroke-width': 1.5 }, svg); el('line', { x1: x, y1: Y(a) + 5, x2: x + 6, y2: Y(a) - 7, stroke: col, 'stroke-width': 1.5 }, svg); return; }
      bx(Y(a), g, k); }); return { X: X, Y: Y }; }
  // colour of a phase: 0 blue, pi red, between purple / teal
  function phcol(a) { var t = Math.atan2(a[1], a[0]); return Math.abs(t) < 0.4 ? BLUE : Math.abs(t) > Math.PI - 0.4 ? RED : t > 0 ? PURPLE : TEAL; }
  // bars of real amplitudes (or of probabilities when prob) for a state; axes box o with L R T B
  function ampBars(svg, c, fs, o, s, n, prob, mark) { var N = s.length, y0 = prob ? 0 : -1, oo = ext(o, { x0: 0, x1: N, y0: y0, y1: 1, yl: o.yl || (prob ? 'probability' : 'amplitude'), xl: o.xl || 'result', xt: o.xt || (N <= 16 ? s.map(function (_, k) { return [k + 0.5, N <= 8 ? bits(k, n) : String(k)]; }) : niceTicks(0, N, 4)), yt: prob ? [[0, '0'], [0.5, '0.5'], [1, '1']] : [[-1, '−1'], [0, '0'], [1, '1']] }), ax = axes(svg, c, fs, oo);
    s.forEach(function (a, k) { var v = prob ? cabs2(a) : Math.abs(a[1]) < 1e-9 ? a[0] : Math.sqrt(cabs2(a)); if (Math.abs(v) < 1e-9) return; el('rect', { x: ax.X(k + 0.12), y: ax.Y(Math.max(v, 0)), width: Math.max(0.8, ax.X(0.76) - ax.X(0)), height: Math.abs(ax.Y(v) - ax.Y(0)), fill: mark && mark(k) ? AMBER : prob ? BLUE : phcol(a), 'fill-opacity': 0.8 }, svg); }); if (!prob) el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.muted }, svg); return ax; }

  /* Series map */
  var SER_PART = 9;
  var SER_SLUGS = ['what-is-a-quantum-computer', 'one-qubit-and-its-gates', 'entangling-qubits', 'the-first-quantum-algorithms', 'grovers-search', 'the-quantum-fourier-transform', 'shors-algorithm', 'simulating-nature', 'building-a-quantum-computer', 'correcting-quantum-errors'];
  var SER_PARTS = [
    ['What Is a Quantum Computer?', 'Amplitudes, interference and what the machines are for.'],
    ['One Qubit and Its Gates', 'The Bloch sphere, the Hadamard gate and phase.'],
    ['Entangling Qubits', 'Registers, the CNOT gate, Bell pairs and circuits.'],
    ['The First Quantum Algorithms', 'Oracles, phase kickback and hidden strings.'],
    ['Grover’s Search', 'Finding a marked item in about √N steps.'],
    ['The Quantum Fourier Transform', 'Finding hidden rhythms and reading phases.'],
    ['Shor’s Algorithm', 'From periods to prime factors, and what it means for secrets.'],
    ['Simulating Nature', 'Molecules, materials and small steps in time.'],
    ['Building a Quantum Computer', 'Superconducting circuits, ions, atoms and photons.'],
    ['Correcting Quantum Errors', 'Syndromes, the surface code and the threshold.']
  ];
  var SER_SHORT = ['What', 'One qubit', 'Entangling', 'Algorithms', 'Search', 'Fourier', 'Factoring', 'Simulation', 'Hardware', 'Errors'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: the building blocks (Parts 1–3).'], [3, '#7c3aed', 'Purple: algorithms (4–8).'], [8, '#0d9488', 'Teal: real machines (9–10).']];
  FIG['fig-qc-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Proposals', color: '#7c3aed' }, { name: 'First qubits', color: '#2563eb' }, { name: 'Growing up', color: '#0d9488' }];
  var EVENTS = [
    { year: '1995', icon: '🪤', era: 0, sec: 5, title: 'Ions as qubits', text: 'Ignacio Cirac and Peter Zoller propose a quantum computer made of trapped ions.' },
    { year: '1999', icon: '❄️', era: 1, sec: 4, title: 'A superconducting qubit', text: 'Yasunobu Nakamura and colleagues control the quantum state of a tiny circuit.' },
    { year: '2000', icon: '📋', era: 0, sec: 1, title: 'A checklist', text: 'David DiVincenzo lists what any quantum computer must have.' },
    { year: '2001', icon: '💡', era: 0, sec: 8, title: 'Computing with light', text: 'Emanuel Knill, Raymond Laflamme and Gerard Milburn show how photons could do it.' },
    { year: '2007', icon: '🔌', era: 1, sec: 4, title: 'The transmon', text: 'A team at Yale designs a superconducting qubit that ignores stray charge.' },
    { year: '2023', icon: '🔦', era: 2, sec: 5, title: 'Atoms in parallel', text: 'A Harvard-led team runs 99.5 % gates on up to 60 neutral atoms at a time.' },
    { year: '2025', icon: '🚀', era: 2, sec: 5, title: 'Ninety-eight ions', text: 'Quantinuum describes a 98-qubit ion machine with two-qubit errors below 0.1 %.' }
  ];
  FIG['fig-qc9-timeline'] = function (figEl) {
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
  /* Figure: gate time against lifetime */
  FIG['fig-qc9-plat'] = function (figEl) { mk(figEl, function (q) {
    var k = 0, P = [['Superconducting', -7.3, -3.7, 0.003, BLUE, 'Tiny circuits at a hundredth of a degree above absolute zero. Very fast, made like computer chips, but no two are identical, each links only to its neighbours, and all need wires into a refrigerator.'], ['Trapped ions', -4, 1, 0.0008, RED, 'Charged atoms held by electric fields. All alike, long-lived, with the best gates of all and links between any pair. But the gates are slow and long chains are hard to control.'], ['Neutral atoms', -6.4, 0.3, 0.005, GREEN, 'Atoms held in rows of light traps. Thousands can be loaded and moved around during a calculation. Gates are quick, but moving and reading atoms takes far longer, and atoms get lost.'], ['Spins in silicon', -6.5, -2.7, 0.005, PURPLE, 'Single electrons in transistor-like devices. Very small, and chip factories could make them, but control is delicate and arrays are still small.']], w = div('', q), act = buttons(q, P.map(function (p) { return p[0]; }), function (i) { k = i; act(i); draw(); }), out = readout(q); act(0);
    function tm(l) { var v = Math.pow(10, l); return v < 1e-6 ? sig(v * 1e9) + ' ns' : v < 1e-3 ? sig(v * 1e6) + ' µs' : v < 1 ? sig(v * 1e3) + ' ms' : sig(v) + ' s'; } function sig(x) { return x >= 95 ? String(Math.round(x / 100) * 100) : x >= 9.5 ? String(Math.round(x / 10) * 10) : String(Math.round(x)); }
    function draw() {
      var c = C(), A = newSVG(w, q, 290, 'Lifetime of a qubit against the time for a two-qubit gate'), svg = A.svg, fs = A.fs, o = wide({ L: 66, R: A.W - 14, T: 14, B: 246, x0: -8, x1: -3, y0: -5, y1: 2, xl: 'time for a two-qubit gate', yl: 'coherence time' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: [[-8, '10 ns'], [-6, '1 µs'], [-4, '100 µs']], yt: [[-4, '100 µs'], [-3, '1 ms'], [-2, '10 ms'], [-1, '0.1 s'], [0, '1 s'], [1, '10 s'], [2, '100 s']] })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); [2, 3, 4, 5, 6, 7].forEach(function (d) { el('line', { x1: ax.X(-8), x2: ax.X(-3), y1: ax.Y(-8 + d), y2: ax.Y(-3 + d), stroke: c.border, 'stroke-dasharray': '4 4' }, g); }); [[3, -4.3], [5, -7.2], [7, -7.3]].forEach(function (z) { txt(svg, ax.X(z[1]), ax.Y(z[1] + z[0]) - 4, '10' + sup(z[0]) + ' gates', { size: fs(9), fill: c.muted }); });
      P.forEach(function (p, i) { el('ellipse', { cx: ax.X(p[1]), cy: ax.Y(p[2]), rx: ax.X(0.3) - ax.X(0), ry: ax.Y(0) - ax.Y(0.4), fill: p[4], 'fill-opacity': i === k ? 0.6 : 0.22, stroke: p[4], 'stroke-width': i === k ? 2.4 : 1 }, svg); txt(svg, ax.X(p[1]), ax.Y(p[2]) + (i === 0 ? 36 : i === 3 ? -26 : 34), p[0], { size: fs(10), fill: c.ink, weight: i === k ? 700 : 400 }); });
      var z = P[k], n = z[2] - z[1];
      out.innerHTML = '<strong>' + z[0] + '.</strong> ' + z[5] + ' Typical figures: a two-qubit gate in about ' + tm(z[1]) + ', a coherence time of about ' + tm(z[2]) + '. That leaves room for some <strong>10' + sup(Math.round(n)) + '</strong> gates, though in practice other faults limit the error to about ' + num(z[3] * 100, z[3] < 0.001 ? 2 : 1) + ' % per two-qubit gate on good machines.' + NOTE + 'Rounded to the order of magnitude, for machines and experiments of about 2023–2025. Single records are considerably better. Along a dashed line the ratio is constant.</span>';
    }
    live(draw);
  }); };

  /* Figure: transmon levels */
  FIG['fig-qc9-tran'] = function (figEl) { mk(figEl, function (q) {
    var EJ = 15, EC = 0.25, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qc9-j', 'Strength of the junction', 5, 30, 1, EJ, 'GHz', function (x) { EJ = x; draw(); }); sld(ctr, 'qc9-c', 'Charging energy', 0.1, 0.5, 0.05, EC, 'GHz', function (x) { EC = x; draw(); }); var out = readout(q);
    function draw() {
      var wp = Math.sqrt(8 * EJ * EC), Ev = function (n) { return wp * (n + 0.5) - EC / 12 * (6 * n * n + 6 * n + 3); }, f1 = Ev(1) - Ev(0), f2 = Ev(2) - Ev(1), c = C(), pn = panes(q, 2, 250), A = newSVG(w, q, pn.H, 'Energy levels of an ordinary circuit and of a transmon'), svg = A.svg, fs = A.fs, top = 5.2 * wp; ['ordinary circuit', 'with a Josephson junction'].forEach(function (name, j) { var o = ext(pn.P[j], { x0: -Math.PI, x1: Math.PI, y0: 0, y1: top, xl: 'phase across the circuit', yl: 'energy (GHz)' }), ax = axes(svg, c, fs, ext(o, { xt: [[-Math.PI, '−π'], [0, '0'], [Math.PI, 'π']], yt: niceTicks(0, top, 5) })), V = function (x) { return j ? EJ * (1 - Math.cos(x)) : EJ * x * x / 2; }, g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), n; polyline(g, Array.from({ length: 121 }, function (_, i) { var x = -Math.PI + i * Math.PI / 60; return [ax.X(x), ax.Y(V(x))]; }), { stroke: c.muted, 'stroke-width': 1.8 }); for (n = 0; n < 4; n++) { var e = j ? Ev(n) : wp * (n + 0.5); if (j && e > 2 * EJ) break; var xm = j ? Math.acos(Math.max(-1, 1 - e / EJ)) : Math.sqrt(2 * e / EJ); el('line', { x1: ax.X(-xm), x2: ax.X(xm), y1: ax.Y(e), y2: ax.Y(e), stroke: n < 2 && j ? BLUE : c.ink2, 'stroke-width': n < 2 && j ? 3 : 1.5 }, g); if (n < 2 && j) txt(svg, ax.X(0), ax.Y(e) - 5, '|' + n + '⟩', { size: fs(10), fill: BLUE }); } txt(svg, (o.L + o.R) / 2, o.T + 10, name, { size: fs(10.5), fill: c.ink2 }); });
      out.innerHTML = 'An ordinary circuit rings like a bell: its levels are evenly spaced, so a pulse that lifts it from 0 to 1 also lifts it from 1 to 2, and it is no qubit. A Josephson junction bends the energy curve and squeezes the higher levels together. Here the step from 0 to 1 needs <strong>' + num(f1, 2) + ' GHz</strong> and the next only <strong>' + num(f2, 2) + ' GHz</strong>. A pulse tuned to the first leaves the second alone, if it lasts well over ' + num(1 / (2 * Math.PI * (f1 - f2)), 1) + ' ns. The ratio of junction to charging energy is ' + Math.round(EJ / EC) + (EJ / EC < 40 ? '. That is rather low: stray charge would disturb the qubit.' : ', high enough to ignore stray charge.') + NOTE + 'Standard approximate formula for the transmon. 5 GHz corresponds to a temperature of 0.24 K, so the chip must be much colder than that.</span>';
    }
    live(draw);
  }); };

  /* Figure: connectivity */
  FIG['fig-qc9-conn'] = function (figEl) { mk(figEl, function (q) {
    var k = 1, n = 25, seed = 2, w = div('', q), act = buttons(q, ['Row', 'Square grid', 'Any to any'], function (i) { k = i; act(i); draw(); }); buttons(q, ['Another pair'], function () { seed++; draw(); }); var ctr = div('fig-controls', q); sld(ctr, 'qc9-n', 'Number of qubits', 9, 100, 1, n, '', function (x) { n = Math.round(Math.sqrt(x)) * Math.round(Math.sqrt(x)); draw(); }); var out = readout(q); act(1);
    function draw() {
      var m = Math.round(Math.sqrt(n)), r = warm(seed * 7 + 1), a = Math.floor(r() * n), b = Math.floor(r() * (n - 1)); if (b >= a) b++; var c = C(), A = newSVG(w, q, 270, 'Layout of ' + n + ' qubits and the path between two of them'), svg = A.svg, fs = A.fs, cx = A.W / 2, cy = 135, pos = [], i, g = Math.min(230 / (m - 1 || 1), 46); for (i = 0; i < n; i++) { if (k === 0) { var row = Math.floor(i / m), col = i % m; pos.push([cx + ((row % 2 ? m - 1 - col : col) - (m - 1) / 2) * g, cy + (row - (m - 1) / 2) * g]); } else if (k === 1) pos.push([cx + (i % m - (m - 1) / 2) * g, cy + (Math.floor(i / m) - (m - 1) / 2) * g]); else pos.push([cx + 118 * Math.sin(2 * Math.PI * i / n), cy - 118 * Math.cos(2 * Math.PI * i / n)]); }
      function ln(i, j, col, wd, op) { el('line', { x1: pos[i][0], y1: pos[i][1], x2: pos[j][0], y2: pos[j][1], stroke: col, 'stroke-width': wd, 'stroke-opacity': op }, svg); } var j; if (k === 0) for (i = 0; i < n - 1; i++) ln(i, i + 1, c.muted, 1.2, 0.7); else if (k === 1) for (i = 0; i < n; i++) { if (i % m < m - 1) ln(i, i + 1, c.muted, 1.2, 0.7); if (i + m < n) ln(i, i + m, c.muted, 1.2, 0.7); } else for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) if (n <= 36 || (i * 7 + j) % 5 === 0) ln(i, j, c.muted, 0.6, 0.25);
      var path = [a], u = a; if (k === 0) while (u !== b) { u += b > u ? 1 : -1; path.push(u); } else if (k === 1) { while (u % m !== b % m) { u += b % m > u % m ? 1 : -1; path.push(u); } while (u !== b) { u += b > u ? m : -m; path.push(u); } } else path.push(b); for (i = 1; i < path.length; i++) ln(path[i - 1], path[i], RED, 3, 0.9); pos.forEach(function (p, i) { dot(svg, p[0], p[1], n > 64 ? 4 : 5.5, i === a || i === b ? RED : BLUE, c.surface); });
      var d = path.length - 1, avg = k === 0 ? (n + 1) / 3 : k === 1 ? 2 * m / 3 : 1, sw = Math.max(0, d - 1);
      out.innerHTML = n + ' qubits, ' + ['in a row (drawn folded)', 'in a square grid, each linked to four neighbours', 'where any pair can meet'][k] + '. These two are <strong>' + d + '</strong> link' + (d > 1 ? 's' : '') + ' apart, so ' + (sw ? 'their states must first be brought together by <strong>' + sw + '</strong> swap' + (sw > 1 ? 's' : '') + ', which cost ' + 3 * sw + ' extra two-qubit gates.' : 'a gate between them needs no swaps.') + ' On average a random pair is <strong>' + num(avg, 1) + '</strong> links apart. ' + ['In a row this grows in proportion to the number of qubits.', 'In a grid it grows only as the square root of the number of qubits.', 'It never grows, but keeping such links while adding qubits is a challenge of its own.'][k] + NOTE + 'Superconducting chips are mostly grids. In ion and atom machines the particles themselves can be moved together, which takes time instead of gates. The slider jumps between square numbers.</span>';
    }
    live(draw);
  }); };

  /* Figure: randomised benchmarking */
  FIG['fig-qc9-rb'] = function (figEl) { mk(figEl, function (q) {
    var le = -2.5, rd = 3, seed = 1, w = div('', q); buttons(q, ['Repeat the experiment'], function () { seed++; draw(); }); var ctr = div('fig-controls', q); sld(ctr, 'qc9-e', 'Error per gate, as log₁₀', -4, -1.5, 0.1, le, '', function (x) { le = x; draw(); }); sld(ctr, 'qc9-r', 'Reading errors', 0, 15, 1, rd, '%', function (x) { rd = x; draw(); }); var out = readout(q);
    function draw() {
      var e = Math.pow(10, le), p = 1 - 2 * e, r = warm(seed), M = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024], A0 = 0.5 * (1 - 2 * rd / 100), Y = M.map(function (m) { return binom(1000, 0.5 + A0 * Math.pow(p, m), r) / 1000; }), sx = 0, sy = 0, sxx = 0, sxy = 0, sw = 0; M.forEach(function (m, i) { var z = Y[i] - 0.5; if (z < 0.06) return; var W = z * z, l = Math.log(z); sw += W; sx += W * m; sy += W * l; sxx += W * m * m; sxy += W * m * l; }); var sl = (sw * sxy - sx * sy) / (sw * sxx - sx * sx), est = (1 - Math.exp(sl)) / 2, ic = Math.exp((sy - sl * sx) / sw);
      var c = C(), A = newSVG(w, q, 260, 'Chance of returning to the start after longer and longer random sequences'), svg = A.svg, fs = A.fs, o = wide({ L: 56, R: A.W - 14, T: 14, B: 216, x0: 0, x1: 3.05, y0: 0.4, y1: 1.02, xl: 'number of gates', yl: 'chance of correct result' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: [[0, '1'], [1, '10'], [2, '100'], [3, '1000']], yt: [[0.5, '0.5'], [0.75, '0.75'], [1, '1']] })); hline(svg, ax, o, 0.5, c.muted); fplot(svg, ax, o, function (l) { return 0.5 + ic * Math.exp(sl * Math.pow(10, l)); }, { stroke: BLUE, 'stroke-width': 2 }, 200); M.forEach(function (m, i) { dot(svg, ax.X(Math.log10(m)), ax.Y(Y[i]), 4.5, RED, c.surface); });
      out.innerHTML = 'Apply random gates that ought to cancel, then check whether the qubit is back at the start. The longer the sequence, the less often it is. From the rate of decay the error per gate comes out as <strong>' + pct(est, est < 0.001 ? 3 : 2) + '</strong> (true value ' + pct(e, e < 0.001 ? 3 : 2) + '). Raise the <strong>reading errors</strong>: the whole curve drops, but the rate, and with it the result, hardly changes. That is the beauty of the method, since reading errors are often larger than the gate errors we want to know.' + NOTE + 'Simulated data, 1000 runs per point, one qubit.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-qc9'] = function (figEl) { quiz(figEl, [
    ['What matters more than how long a qubit lives?', 'How many gates fit into its lifetime, and how good they are', 'Its size', 'Its colour', 'Its price', 'Slow gates need long lives.'],
    ['What does a Josephson junction do for a circuit?', 'Makes its energy levels unevenly spaced', 'Heats it', 'Makes it larger', 'Stores data', 'Then two levels can be used alone.'],
    ['Why are superconducting qubits kept near 0.01 K?', 'Heat would lift them out of |0⟩', 'To save power', 'Because helium is cheap', 'To make them bigger', '5 GHz corresponds to 0.24 K.'],
    ['What is a great advantage of ions and atoms?', 'Every one is identical', 'They are easy to see by eye', 'They need no lasers', 'They never get lost', 'Nature makes them all alike.'],
    ['Two qubits are 5 links apart on a grid. How many swaps bring them together?', '4', '5', '10', '0', 'Then they are neighbours.'],
    ['A swap costs how many CNOT gates?', '3', '1', '10', '0', 'As Part 3 showed.'],
    ['What does randomised benchmarking measure?', 'The average error per gate', 'The number of qubits', 'The temperature', 'The price', 'From the decay with sequence length.'],
    ['Why is that method unaffected by reading errors?', 'They lower every point but not the rate of decay', 'It has no readings', 'They cancel in pairs', 'It is affected', 'Only the rate is used.'],
    ['What is the main problem for photons as qubits?', 'They get lost, and hardly interact with each other', 'They are too slow', 'They are too cold', 'They are too large', 'Gates between them succeed only some of the time.'],
    ['Which kind of qubit has won?', 'None so far', 'Superconducting', 'Ions', 'Photons', 'Each leads in something.']
  ]); };
})();
