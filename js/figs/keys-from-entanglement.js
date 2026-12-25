/* ==========================================================================
   RNLearn — Quantum Communication | Keys from Entanglement, Part 6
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
  var SER_PART = 6;
  var SER_SLUGS = ['secrets-and-how-to-keep-them', 'photons-as-messengers', 'the-bb84-protocol', 'from-raw-bits-to-a-secret-key', 'weak-lasers-and-decoy-states', 'keys-from-entanglement', 'beating-the-distance-limit', 'hacking-quantum-cryptography', 'satellites-and-quantum-networks', 'repeaters-and-the-quantum-internet'];
  var SER_PARTS = [
    ['Secrets and How to Keep Them', 'Ciphers, the one-time pad and the problem of sharing a key.'],
    ['Photons as Messengers', 'Putting a bit on a photon, and losing most of them.'],
    ['The BB84 Protocol', 'Random bases, sifting and a thief who leaves traces.'],
    ['From Raw Bits to a Secret Key', 'Correcting errors and squeezing out what leaked.'],
    ['Weak Lasers and Decoy States', 'Ordinary lasers, extra photons and a clever test.'],
    ['Keys from Entanglement', 'Shared pairs, Bell tests and devices you need not trust.'],
    ['Beating the Distance Limit', 'Meeting in the middle, and twin fields.'],
    ['Hacking Quantum Cryptography', 'Blinded detectors, leaky boxes and how to answer them.'],
    ['Satellites and Quantum Networks', 'Keys from orbit and through cities.'],
    ['Repeaters and the Quantum Internet', 'Memories, swapping and purification.']
  ];
  var SER_SHORT = ['Secrets', 'Photons', 'BB84', 'Secret key', 'Decoys', 'Entangled', 'Distance', 'Hacking', 'Networks', 'Repeaters'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: the basic idea (Parts 1–4).'], [4, '#7c3aed', 'Purple: better protocols (5–7).'], [7, '#0d9488', 'Teal: the real world (8–10).']];
  FIG['fig-qk-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Tests of nature', color: '#7c3aed' }, { name: 'Keys from pairs', color: '#2563eb' }, { name: 'Trusting nothing', color: '#0d9488' }];
  var EVENTS = [
    { year: '1964', icon: '🔔', era: 0, sec: 4, title: 'Bell’s theorem', text: 'John Bell shows that some quantum correlations cannot come from instructions fixed in advance.' },
    { year: '1969', icon: '📏', era: 0, sec: 4, title: 'A test for the laboratory', text: 'John Clauser, Michael Horne, Abner Shimony and Richard Holt turn it into a number that can be measured.' },
    { year: '1991', icon: '🔗', era: 1, sec: 4, title: 'Ekert’s protocol', text: 'Artur Ekert, a doctoral student in Oxford, uses Bell’s test to guard a key.' },
    { year: '1992', icon: '✂️', era: 1, sec: 3, title: 'A simpler version', text: 'Bennett, Brassard and David Mermin show that two alphabets are enough.' },
    { year: '1998', icon: '🎁', era: 2, sec: 6, title: 'Untrusted boxes', text: 'Dominic Mayers and Andrew Yao ask whether equipment can prove its own honesty.' },
    { year: '2007', icon: '📐', era: 2, sec: 6, title: 'A formula', text: 'Antonio Acín and colleagues calculate how much key a given violation guarantees.' },
    { year: '2022', icon: '🏆', era: 2, sec: 8, title: 'Done at last', text: 'Groups in Oxford and Munich report the first device-independent experiments with trapped ions and atoms.' },
    { year: '2026', icon: '📡', era: 2, sec: 8, title: 'Over kilometres', text: 'Single atoms joined by 11 km of fibre yield a device-independent key with full error margins.' }
  ];
  FIG['fig-qk6-timeline'] = function (figEl) {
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
  function h2(x) { return x <= 0 || x >= 1 ? 0 : -x * Math.log2(x) - (1 - x) * Math.log2(1 - x); }

  /* Figure: pairs measured at two angles */
  FIG['fig-qk6-pair'] = function (figEl) { mk(figEl, function (q) {
    var a = 0, b = 0, seed = 1, w = div('', q); buttons(q, ['Measure 24 more pairs'], function () { seed++; draw(); }); var ctr = div('fig-controls', q); sld(ctr, 'qk6-a', 'Alice’s angle', 0, 180, 5, a, '°', function (x) { a = x; draw(); }); sld(ctr, 'qk6-b', 'Bob’s angle', 0, 180, 5, b, '°', function (x) { b = x; draw(); }); var out = readout(q);
    function draw() {
      var p = Math.pow(Math.cos(rad(a - b)), 2), r = warm(seed * 9), c = C(), nar = (q.clientWidth || 700) < 590, A = newSVG(w, q, nar ? 330 : 220, 'Results of 24 pairs and the chance that they agree'), svg = A.svg, fs = A.fs, per = nar ? 12 : 24, g = Math.min(30, (A.W - 54) / per), x0 = 50 + (A.W - 54 - g * per) / 2, same = 0, i;
      for (i = 0; i < 24; i++) { var A1 = r() < 0.5 ? 0 : 1, B1 = r() < p ? A1 : 1 - A1, row = Math.floor(i / per), x = x0 + (i % per + 0.5) * g, y = 14 + row * 96; if (A1 === B1) same++; el('line', { x1: x, y1: y + 26, x2: x, y2: y + 46, stroke: A1 === B1 ? GREEN : RED, 'stroke-width': 2, 'stroke-dasharray': '3 3' }, svg); [[A1, y, BLUE], [B1, y + 46, TEAL]].forEach(function (z) { el('rect', { x: x - g / 2 + 1.5, y: z[1], width: g - 3, height: 26, rx: 4, fill: z[2], 'fill-opacity': z[0] ? 0.45 : 0.12, stroke: z[2] }, svg); txt(svg, x, z[1] + 18, String(z[0]), { size: fs(11), weight: 600, fill: c.ink }); }); if (i % per === 0) { txt(svg, x0 - 6, y + 17, 'Alice', { anchor: 'end', size: fs(10), fill: BLUE }); txt(svg, x0 - 6, y + 63, 'Bob', { anchor: 'end', size: fs(10), fill: TEAL }); } }
      var Y = nar ? 236 : 130, L = 56, W = A.W - 80; el('rect', { x: L, y: Y, width: W, height: 20, rx: 4, fill: RED, 'fill-opacity': 0.35 }, svg); el('rect', { x: L, y: Y, width: W * p, height: 20, rx: 4, fill: GREEN, 'fill-opacity': 0.7 }, svg); txt(svg, L, Y + 40, 'agree: ' + pct(p, 0), { anchor: 'start', size: fs(11), fill: GREEN }); txt(svg, L + W, Y + 40, 'differ: ' + pct(1 - p, 0), { anchor: 'end', size: fs(11), fill: RED });
      var d = Math.abs(a - b) % 180;
      out.innerHTML = 'Alone, each sees a random row of 0s and 1s, whatever the angles. Together they find ' + same + ' of 24 results equal. ' + (d === 0 ? 'With equal angles they <strong>always agree</strong>, at any angle. That is a shared random key, and nobody sent it: the bits did not exist before the measurements.' : d === 45 || d === 135 ? 'At 45° apart, agreement is <strong>pure chance</strong>. This is the case of different alphabets, to be thrown away.' : d === 90 ? 'At 90° apart they <strong>always differ</strong>, which is just as good: Bob flips his bits.' : 'The angles are ' + num(Math.min(d, 180 - d), 0) + '° apart, and the chance of agreement is cos² of that: <strong>' + pct(p, 0) + '</strong>.') + NOTE + 'Pairs of photons in the state (|00⟩ + |11⟩)/√2, perfect equipment.</span>';
    }
    live(draw);
  }); };

  /* Figure: Ekert's protocol */
  FIG['fig-qk6-e91'] = function (figEl) { mk(figEl, function (q) {
    var ev = 0, v = 97, n = 3.5, w = div('', q), act = buttons(q, ['Nobody interferes', 'Eve measures each photon'], function (i) { ev = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'qk6-v', 'Quality of the pairs', 60, 100, 1, v, '%', function (x) { v = x; draw(); }); sld(ctr, 'qk6-n', 'Number of pairs, as log₁₀', 2, 5, 0.5, n, '', function (x) { n = x; draw(); }); var out = readout(q);
    function draw() {
      var V = v / 100, N = Math.round(Math.pow(10, n)), r = warm(5), AA = [0, 45, 22.5], BB = [22.5, 67.5, 0], T = [], i, j, c = C(); for (i = 0; i < 3; i++) { T.push([]); for (j = 0; j < 3; j++) T[i].push([0, 0]); }
      function corr(x, y) { return ev ? V * 0.5 * (Math.cos(2 * rad(x)) * Math.cos(2 * rad(y)) + Math.sin(2 * rad(x)) * Math.sin(2 * rad(y))) : V * Math.cos(2 * rad(x - y)); }
      for (var k = 0; k < N; k++) { i = Math.floor(r() * 3); j = Math.floor(r() * 3); T[i][j][1]++; T[i][j][0] += r() < (1 + corr(AA[i], BB[j])) / 2 ? 1 : -1; } var E = T.map(function (R) { return R.map(function (z) { return z[1] ? z[0] / z[1] : 0; }); }), S = E[0][0] - E[0][1] + E[1][0] + E[1][1];
      var pn = panes(q, 2, 250, [1.1, 1]), A = newSVG(w, q, pn.H, 'Correlations for nine pairs of settings and the Bell value'), svg = A.svg, fs = A.fs, P = pn.P[0], g = Math.min(78, (P.w - 70) / 3), x0 = P.x + 62 + (P.w - 70 - 3 * g) / 2, y0 = P.y + 50; txt(svg, x0 + 1.5 * g, P.y + 16, 'Bob’s angle', { size: fs(10), fill: TEAL }); BB.forEach(function (z, j) { txt(svg, x0 + (j + 0.5) * g, y0 - 10, num(z, 1) + '°', { size: fs(10.5), fill: c.ink2 }); }); AA.forEach(function (z, i) { txt(svg, x0 - 8, y0 + i * 58 + 32, (i === 0 && g > 60 ? 'Alice ' : '') + num(z, 1) + '°', { anchor: 'end', size: fs(10.5), fill: i === 0 ? BLUE : c.ink2 }); BB.forEach(function (y, j) { var key = z === y, bell = i < 2 && j < 2; el('rect', { x: x0 + j * g + 2, y: y0 + i * 58, width: g - 4, height: 54, rx: 5, fill: key ? GREEN : bell ? PURPLE : c.muted, 'fill-opacity': key || bell ? 0.2 : 0.07, stroke: c.border }, svg); txt(svg, x0 + (j + 0.5) * g, y0 + i * 58 + 25, num(E[i][j], 2), { size: fs(12), weight: 600, fill: c.ink }); txt(svg, x0 + (j + 0.5) * g, y0 + i * 58 + 43, key ? 'key' : bell ? 'test' : 'unused', { size: fs(9), fill: c.ink2 }); }); });
      var Q = pn.P[1], o = { L: Q.L, R: Q.R, T: Q.T + 50, B: Q.T + 82 }, X = function (s) { return o.L + (o.R - o.L) * clampS(s) / 3; }; function clampS(s) { return Math.max(0, Math.min(3, s)); } el('rect', { x: o.L, y: o.T, width: X(2) - o.L, height: 32, fill: c.muted, 'fill-opacity': 0.15 }, svg); el('rect', { x: X(2), y: o.T, width: X(2 * Math.SQRT2) - X(2), height: 32, fill: GREEN, 'fill-opacity': 0.2 }, svg); el('line', { x1: X(S), x2: X(S), y1: o.T - 8, y2: o.B + 8, stroke: RED, 'stroke-width': 4 }, svg); txt(svg, X(S), o.T - 14, 'S = ' + num(S, 2), { size: fs(12), weight: 700, fill: RED }); [[0, '0'], [2, '2'], [2 * Math.SQRT2, '2.83']].forEach(function (t) { txt(svg, X(t[0]), o.B + 24, t[1], { size: fs(10), fill: c.muted }); }); txt(svg, (o.L + X(2)) / 2, o.B + 46, 'Eve could know everything', { size: fs(9.5), fill: c.ink2 }); txt(svg, X(2) + 2, o.B + 66, 'secret', { anchor: 'start', size: fs(9.5), fill: GREEN });
      out.innerHTML = 'Each side picks one of three angles at random for every pair. The two green settings give the key. The four violet ones are combined into Bell’s number <strong>S = ' + num(S, 2) + '</strong>. ' + (S > 2.05 ? 'It is above 2, so the results cannot have been fixed in advance, and so nobody can have a full copy of them. The higher the number, the less Eve can know.' : S > 1.95 ? 'It is right at the limit of 2. More pairs are needed to be sure.' : 'It is below 2. The results may have been settled before they were measured, and whoever settled them knows the key. <strong>Stop.</strong>') + (ev ? ' Eve measured each photon at 0° or 45° and sent on what she found. That destroys the entanglement.' : '') + NOTE + N.toLocaleString('en-GB') + ' simulated pairs. S = E(0°, 22.5°) − E(0°, 67.5°) + E(45°, 22.5°) + E(45°, 67.5°).</span>';
    }
    live(draw);
  }); };

  /* Figure: key without trusting devices */
  FIG['fig-qk6-di'] = function (figEl) { mk(figEl, function (q) {
    var Q = 3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qk6-q', 'Error rate', 0, 12, 0.25, Q, '%', function (x) { Q = x; draw(); }); var out = readout(q);
    function Sv(e) { return 2 * Math.SQRT2 * (1 - 2 * e); } function di(e) { var s = Sv(e); return s <= 2 ? -h2(e) : 1 - h2(e) - h2((1 + Math.sqrt(s * s / 4 - 1)) / 2); } function dd(e) { return 1 - 2 * h2(e); }
    function draw() {
      var c = C(), A = newSVG(w, q, 260, 'Secret bits per pair against the error rate, with and without trust in the devices'), svg = A.svg, fs = A.fs, o = wide({ L: 56, R: A.W - 14, T: 14, B: 216, x0: 0, x1: 0.12, y0: 0, y1: 1.02, xl: 'error rate', yl: 'secret bits per pair' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: [[0, '0'], [0.03, '3%'], [0.06, '6%'], [0.09, '9%'], [0.12, '12%']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), e = Q / 100; [[dd, BLUE], [di, PURPLE]].forEach(function (f) { polyline(g, Array.from({ length: 121 }, function (_, i) { return [ax.X(i / 1000), ax.Y(f[0](i / 1000))]; }), { stroke: f[1], 'stroke-width': 2.6 }); dot(svg, ax.X(e), ax.Y(Math.max(0, f[0](e))), 5.5, f[1], c.surface); }); vleg(svg, [[BLUE, 'devices trusted'], [PURPLE, 'devices not trusted']], o.R - (A.W < 560 ? 130 : 160), o.T + 12, fs, c.ink2);
      out.innerHTML = 'At an error rate of <strong>' + num(Q, 2) + ' %</strong> the pairs reach a Bell value of S = ' + num(Sv(e), 2) + '. If Alice and Bob trust their devices, they obtain ' + (dd(e) > 0 ? num(dd(e), 2) + ' secret bits per pair' : 'nothing') + '. If they trust <em>nothing</em> but the Bell value, they still obtain ' + (di(e) > 0 ? '<strong>' + num(di(e), 2) + '</strong>' : '<strong>nothing</strong>') + '. The purple line ends at 7.1 %. The extra price buys something remarkable: the boxes may have been built by Eve herself.' + NOTE + 'Formulas of Shor and Preskill and of Acín and colleagues, for endless keys and no lost photons.</span>';
    }
    live(draw);
  }); };

  /* Figure: the detection gap */
  FIG['fig-qk6-det'] = function (figEl) { mk(figEl, function (q) {
    var d = 2, e = 95, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qk6-d', 'Distance between Alice and Bob', 0, 40, 0.5, d, 'km', function (x) { d = x; draw(); }); sld(ctr, 'qk6-e', 'Detector efficiency', 70, 100, 1, e, '%', function (x) { e = x; draw(); }); var out = readout(q);
    function draw() {
      var f = function (x) { var t = e / 100 * Math.pow(10, -0.01 * x); return 2 * Math.SQRT2 * t * t + 2 * (1 - t) * (1 - t); }, H = 2 * Math.SQRT2 * 0.95, c = C(), A = newSVG(w, q, 260, 'Bell value against distance for sent photons and for heralded atoms'), svg = A.svg, fs = A.fs, o = wide({ L: 50, R: A.W - 14, T: 14, B: 216, x0: 0, x1: 40, y0: 1, y1: 3, xl: 'distance (km)', yl: 'Bell value S' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 40, 4), yt: [[1, '1'], [2, '2'], [3, '3']] })); el('rect', { x: o.L, y: ax.Y(2 * Math.SQRT2), width: o.R - o.L, height: ax.Y(2) - ax.Y(2 * Math.SQRT2), fill: GREEN, 'fill-opacity': 0.1 }, svg); hline(svg, ax, o, 2, c.ink2); fplot(svg, ax, o, f, { stroke: BLUE, 'stroke-width': 2.6 }, 100); fplot(svg, ax, o, function () { return H; }, { stroke: PURPLE, 'stroke-width': 2.4 }, 2); txt(svg, o.R - 6, ax.Y(H) - 7, 'atoms with a herald', { anchor: 'end', size: fs(10), fill: PURPLE }); txt(svg, o.R - 6, ax.Y(f(34)) - 12, 'photons sent directly', { anchor: 'end', size: fs(10), fill: BLUE }); dot(svg, ax.X(d), ax.Y(f(d)), 5.5, BLUE, c.surface);
      var t = e / 100 * Math.pow(10, -0.01 * d), mx = Math.max(0, 100 * Math.log10(e / 82.84)), ratio = Math.pow(10, -0.02 * d);
      out.innerHTML = 'Without trust, a lost photon cannot simply be ignored: Eve’s boxes might report a loss whenever a question does not suit them. Losses must be counted as results. Here <strong>' + pct(t, 0) + '</strong> of the photons are detected on each side and S = <strong>' + num(f(d), 2) + '</strong>' + (f(d) > 2 ? ', still above 2.' : ', too low. <strong>The test proves nothing.</strong>') + (e > 82.8 ? ' With these detectors it fails beyond ' + num(mx, 1) + ' km.' : ' With these detectors it fails at any distance.') + ' Atoms avoid the problem. A signal announces that two atoms are entangled <em>before</em> any question is asked, and atoms are read out every time. Loss then costs only speed: ' + (ratio > 0.5 ? 'little at this distance.' : 'about ' + Math.round(1 / ratio) + ' times fewer photons arrive.') + NOTE + 'Blue: source in the middle, 0.2 dB/km, maximally entangled pairs, no-clicks counted as +1. The limit is 82.8 % on each side. Purple: assumed quality 95 %.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-qk6'] = function (figEl) { quiz(figEl, [
    ['Where does the key come from in an entanglement protocol?', 'From measuring shared pairs', 'Alice sends it', 'Bob sends it', 'From the source', 'The bits do not exist until they are measured.'],
    ['Both measure at the same angle. What do they find?', 'Random results that agree', 'Always 0', 'Results that never agree', 'Nothing', 'Random separately, equal together.'],
    ['Who may own the source of pairs?', 'Anyone, even Eve', 'Only Alice', 'Only Bob', 'Only a bank', 'The tests show whether the pairs are good.'],
    ['What limit does Bell’s number S obey if all results are fixed in advance?', '2', '2.83', '4', '0', 'This is the CHSH inequality.'],
    ['How large can S be in quantum physics?', '2√2, about 2.83', '2', '3.5', 'As large as you like', 'Reached with perfect pairs and the right angles.'],
    ['Why does S above 2 protect a key?', 'Results not fixed in advance cannot be known to Eve in full', 'It scares her', 'It makes photons faster', 'It does not', 'The link that Ekert saw in 1991.'],
    ['What does “device-independent” mean?', 'Security does not depend on how the devices work inside', 'No devices are needed', 'Any phone will do', 'The devices are independent of each other', 'Only their answers are tested.'],
    ['Why can’t lost photons be ignored in such a test?', 'Dishonest devices could use losses to cheat', 'They are heavy', 'They can', 'They come back', 'The detection loophole.'],
    ['How do atoms avoid the loss problem?', 'A signal announces success before the questions are asked', 'They do not move', 'They are cold', 'They are larger', 'Failed attempts are never part of the test.'],
    ['What must still be trusted?', 'That the laboratories do not leak, and that the choices are random', 'The maker of the boxes', 'The source', 'Nothing at all', 'A box with a hidden radio would defeat any scheme.']
  ]); };
})();
