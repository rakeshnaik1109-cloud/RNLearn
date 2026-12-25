/* ==========================================================================
   RNLearn — Quantum Computing from Scratch | The First Quantum Algorithms, Part 4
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
  var SER_PART = 4;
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
  var ERAS = [{ name: 'First hints', color: '#2563eb' }, { name: 'Clear separations', color: '#7c3aed' }, { name: 'In the laboratory', color: '#0d9488' }];
  var EVENTS = [
    { year: '1985', icon: '🧮', era: 0, sec: 4, title: 'Deutsch’s problem', text: 'David Deutsch gives the first task on which a quantum computer beats a classical one.' },
    { year: '1992', icon: '⚖️', era: 0, sec: 5, title: 'Constant or balanced?', text: 'David Deutsch and Richard Jozsa extend the idea to functions of many bits.' },
    { year: '1993', icon: '🔡', era: 1, sec: 6, title: 'A hidden string', text: 'Ethan Bernstein and Umesh Vazirani lay the foundations of quantum complexity theory.' },
    { year: '1994', icon: '🕵️', era: 1, sec: 7, title: 'Simon’s problem', text: 'Daniel Simon finds a problem with an exponential quantum advantage, and inspires Shor.' },
    { year: '1998', icon: '🧪', era: 2, sec: 8, title: 'Run on real qubits', text: 'Two groups carry out Deutsch’s algorithm with nuclear spins in liquids.' },
    { year: '1998', icon: '🔁', era: 0, sec: 4, title: 'A common pattern', text: 'Richard Cleve and colleagues show that the early algorithms share one idea, phase kickback.' }
  ];
  FIG['fig-qc4-timeline'] = function (figEl) {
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
  function par(x) { var p = 0; while (x) { p ^= x & 1; x >>= 1; } return p; }
  function hAll(s, n) { for (var i = 0; i < n; i++) s = app(s, n, i, 'H'); return s; }

  /* Figure: phase kickback, Deutsch's algorithm */
  FIG['fig-qc4-kick'] = function (figEl) { mk(figEl, function (q) {
    var f = 2, k = 4, F = [[0, 0], [1, 1], [0, 1], [1, 0]], N = ['f = 0', 'f = 1', 'f(x) = x', 'f(x) = NOT x'], w = div('', q), a1 = buttons(q, N, function (i) { f = i; a1(i); draw(); }), ctr = div('fig-controls', q); sld(ctr, 'qc4-k', 'Steps carried out', 0, 4, 1, k, '', function (x) { k = x; draw(); }); var out = readout(q); a1(2);
    function draw() {
      var s = ket0(2); s = app(s, 2, 1, 'X'); if (k > 0) s = hAll(s, 2); if (k > 1) { if (F[f][0]) { s = [s[1], s[0], s[2], s[3]]; } if (F[f][1]) { s = [s[0], s[1], s[3], s[2]]; } } if (k > 2) s = app(s, 2, 0, 'H'); var v = [0, 0, 0], i; for (i = 0; i < 2; i++) { var u = bvec([s[i], s[i + 2]]); v[0] += u[0]; v[1] += u[1]; v[2] += u[2]; } var bal = F[f][0] !== F[f][1];
      var c = C(), pn = panes(q, 2, 230, [1.5, 1]), A = newSVG(w, q, pn.H, 'Deutsch’s circuit and the state of the top qubit'), svg = A.svg, fs = A.fs, p = pn.P[0], at = [0, 2, 3, 4, 5][k], K = circ(svg, c, fs, p.x + 12, p.x + p.w - 14, p.y + 66, 66, 2, [['H', 0], ['H', 1], ['BOX', 0, 1, 'f'], ['H', 0], ['M', 0]], { labels: ['|0⟩', '|1⟩'], at: at }); txt(svg, K.X(2), p.y + 174, 'one question to f', { size: fs(9.5), fill: c.muted });
      var P = pn.P[1], cx = P.x + P.w / 2, cy = P.y + 114, pr = qbloch(svg, c, fs, cx, cy, 76); vec(svg, pr, cx, cy, v, BLUE, 3.4); txt(svg, cx, P.y + 220, 'the top qubit', { size: fs(9.5), fill: c.muted });
      var T = ['The top qubit starts as |0⟩ and the bottom one as |1⟩.', 'Hadamards turn them into |+⟩ and |−⟩.', 'The box flips the bottom qubit if f(x) = 1. But flipping |−⟩ only multiplies it by −1, so the bottom qubit does not change. The minus sign lands on the top qubit instead: this is <strong>phase kickback</strong>. Here the signs are ' + F[f].map(function (z) { return z ? '−' : '+'; }).join(' and ') + ', so the top qubit is ' + (bal ? 'turned to |−⟩.' : 'still |+⟩, whichever common sign it carries.'), 'A last Hadamard turns the sign into a bit: the top qubit is |' + (bal ? 1 : 0) + '⟩.', 'Measured: <strong>' + (bal ? 1 : 0) + '</strong>, with certainty, so f(0) and f(1) are <strong>' + (bal ? 'different' : 'equal') + '</strong>. One question was enough. Classically you would have to ask for both f(0) and f(1).'];
      out.innerHTML = T[k] + NOTE + 'We learn only whether the two values are equal, not what they are.</span>';
    }
    live(draw);
  }); };

  /* Figure: Deutsch–Jozsa */
  FIG['fig-qc4-dj'] = function (figEl) { mk(figEl, function (q) {
    var kd = 1, n = 4, seed = 3, w = div('', q), act = buttons(q, ['Constant', 'Balanced', 'Neither'], function (i) { kd = i; seed++; act(i); draw(); }), out = readout(q); act(1);
    function draw() {
      var N = 1 << n, r = warm(seed), f = [], i, j, t; for (i = 0; i < N; i++) f.push(0); if (kd === 0) { if (r() < 0.5) f = f.map(function () { return 1; }); } else { var m = kd === 1 ? N / 2 : 3; for (i = 0; i < m; i++) f[i] = 1; for (i = N - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = f[i]; f[i] = f[j]; f[j] = t; } }
      var s = hAll(ket0(n), n).map(function (a, x) { return f[x] ? [-a[0], 0] : a; }); s = hAll(s, n); var p0 = cabs2(s[0]), need = 1; while (need < N && f[need] === f[0]) need++;
      var c = C(), pn = panes(q, 2, 230), A = newSVG(w, q, pn.H, 'A function of four bits and the result of the Deutsch–Jozsa algorithm'), svg = A.svg, fs = A.fs, p = pn.P[0], g = Math.min(40, (p.w - 40) / 4, 44), x0 = p.x + p.w / 2 - 2 * g, y0 = p.y + 26; f.forEach(function (v, x) { var X = x0 + (x % 4) * g, Y = y0 + Math.floor(x / 4) * g; el('rect', { x: X + 1, y: Y + 1, width: g - 2, height: g - 2, rx: 4, fill: v ? AMBER : c.raised, 'fill-opacity': v ? 0.7 : 1, stroke: c.border }, svg); txt(svg, X + g / 2, Y + g / 2 + 5, String(v), { size: fs(12), fill: c.ink, weight: 600 }); }); txt(svg, p.x + p.w / 2, y0 + 4 * g + 18, 'f for the 16 inputs', { size: fs(10), fill: c.muted }); ampBars(svg, c, fs, ext(pn.P[1], { xl: 'result of the quantum run' }), s, n, true, function (m) { return m === 0; });
      out.innerHTML = 'The function is <strong>' + ['constant', 'balanced (as many 0s as 1s)', 'neither constant nor balanced'][kd] + '</strong>. After one question to f, the chance of reading 0000 is <strong>' + pct(p0, 0) + '</strong>. ' + (kd === 0 ? 'All sixteen paths to 0000 have the same sign and add up, so it is certain.' : kd === 1 ? 'Eight paths to 0000 carry a plus and eight a minus. They cancel exactly, so 0000 <em>never</em> appears. Any other result proves that f is not constant.' : 'The cancellation is incomplete and one run proves nothing. The algorithm works because we were promised that f is constant or balanced.') + (kd < 2 ? ' Checking inputs one by one, certainty can take up to 9 questions; here ' + (kd === 0 ? 'it would take all 9' : 'the first difference shows up after ' + (need + 1)) + '.' : '') + NOTE + 'Four input bits. Amber on the right: the result 0 (0000).</span>';
    }
    live(draw);
  }); };

  /* Figure: Bernstein–Vazirani */
  FIG['fig-qc4-bv'] = function (figEl) { mk(figEl, function (q) {
    var S = 22, k = 3, n = 5, w = div('', q), act = buttons(q, ['Start', 'H on all', 'Ask f once', 'H on all again'], function (i) { k = i; act(i); draw(); }), ctr = div('fig-controls', q); sld(ctr, 'qc4-s', 'The hidden string, as a number', 0, 31, 1, S, '', function (x) { S = x; draw(); }); var out = readout(q); act(3);
    function draw() {
      var s = ket0(n); if (k > 0) s = hAll(s, n); if (k > 1) s = s.map(function (a, x) { return par(x & S) ? [-a[0], 0] : a; }); if (k > 2) s = hAll(s, n); var c = C(), pn = panes(q, 2, 230), A = newSVG(w, q, pn.H, 'Amplitudes and chances in the hidden string algorithm'), svg = A.svg, fs = A.fs; ampBars(svg, c, fs, pn.P[0], s, n, false); ampBars(svg, c, fs, pn.P[1], s, n, true, function (m) { return m === S; });
      var T = ['All five qubits start in |0⟩.', 'Every string from 00000 to 11111 now has the same amplitude.', 'The function has put a minus sign on every string that shares an odd number of 1s with the hidden string. The chances are still all equal, but the <em>pattern of signs</em> is a fingerprint of the string.', 'The Hadamards turn each such pattern into a single string. Out comes <strong>' + bits(S, n) + '</strong>, with certainty.'];
      out.innerHTML = 'Hidden string: <strong>' + bits(S, n) + '</strong> (' + S + '). ' + T[k] + (k === 3 ? ' Classically each question reveals at most one bit, so five are needed; here one does the job.' : '') + NOTE + 'f(x) is 1 if x and the hidden string have an odd number of 1s in common. Left: amplitudes, blue plus and red minus.</span>';
    }
    live(draw);
  }); };

  /* Figure: Simon's problem */
  FIG['fig-qc4-simon'] = function (figEl) { mk(figEl, function (q) {
    var S = 11, n = 4, got = [], r = warm(7), w = div('', q); buttons(q, ['Run once', 'Start again'], function (i) { if (i) got = []; else if (got.length < 12) { var y; do y = Math.floor(r() * 16); while (par(y & S)); got.push(y); } draw(); }); var ctr = div('fig-controls', q); sld(ctr, 'qc4-h', 'The hidden string, as a number', 1, 15, 1, S, '', function (x) { S = x; got = []; draw(); }); var out = readout(q);
    function draw() {
      var left = [], i; for (i = 1; i < 16; i++) if (got.every(function (y) { return !par(y & i); })) left.push(i); var c = C(), pn = panes(q, 2, 250), A = newSVG(w, q, pn.H, 'Results so far and the hidden strings still possible'), svg = A.svg, fs = A.fs, p = pn.P[0]; txt(svg, p.x + p.w / 2, p.y + 20, 'f pairs up the inputs', { size: fs(10.5), fill: c.ink2 });
      var g = Math.min(52, (p.w - 30) / 4), h = 42, x0 = p.x + p.w / 2 - 2 * g, y0 = p.y + 36, col = {}, nc = 0, PAL = [BLUE, RED, GREEN, AMBER, PURPLE, TEAL, '#db2777', '#65a30d']; for (i = 0; i < 16; i++) { var m = Math.min(i, i ^ S); if (col[m] === undefined) col[m] = nc++; var X = x0 + (i % 4) * g, Y = y0 + Math.floor(i / 4) * h; el('rect', { x: X + 2, y: Y + 2, width: g - 4, height: h - 4, rx: 5, fill: PAL[col[m]], 'fill-opacity': 0.28, stroke: PAL[col[m]] }, svg); txt(svg, X + g / 2, Y + h / 2 + 4, bits(i, 4), { size: fs(11), fill: c.ink }); } txt(svg, p.x + p.w / 2, y0 + 4 * h + 18, 'same colour: same value of f', { size: fs(9.5), fill: c.muted });
      var P = pn.P[1]; x0 = P.x + P.w / 2 - 2 * g; y0 = P.y + 36; txt(svg, P.x + P.w / 2, P.y + 20, 'strings still possible', { size: fs(10.5), fill: c.ink2 }); for (i = 0; i < 16; i++) { var ok = left.indexOf(i) >= 0; X = x0 + (i % 4) * g; Y = y0 + Math.floor(i / 4) * h; el('rect', { x: X + 2, y: Y + 2, width: g - 4, height: h - 4, rx: 5, fill: ok ? (left.length === 1 ? GREEN : BLUE) : c.raised, 'fill-opacity': ok ? 0.5 : 0.4, stroke: ok ? BLUE : c.border }, svg); txt(svg, X + g / 2, Y + h / 2 + 4, bits(i, 4), { size: fs(11), fill: ok ? c.ink : c.faint }); }
      out.innerHTML = 'Here f gives the same value for x and for x with the bits of a hidden string flipped. ' + (got.length ? 'Results of the quantum runs: <strong>' + got.map(function (y) { return bits(y, 4); }).join(', ') + '</strong>. Each is random, but every one shares an <em>even</em> number of 1s with the hidden string, which rules out about half of what remains. ' : 'Each quantum run asks f once and returns a random clue. Press “Run once”. ') + (left.length === 1 ? 'Only one string is left: <strong>' + bits(left[0], 4) + '</strong>, found with ' + got.length + ' question' + (got.length > 1 ? 's' : '') + '.' : left.length + ' strings are still possible.') + ' For n bits about n runs are enough. A classical computer must stumble on two inputs with the same value, which takes about 2<sup>n/2</sup> tries: for 100 bits, some 10¹⁵ against about 100.' + NOTE + 'Quantum results drawn from the exact distribution. The string 0000 is excluded.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-qc4'] = function (figEl) { quiz(figEl, [
    ['What is an oracle in a quantum algorithm?', 'A black box that computes a function when asked', 'A person', 'A random number generator', 'A kind of qubit', 'We count how often it is used.'],
    ['In phase kickback, the target qubit is prepared in…', '|−⟩', '|0⟩', '|1⟩', 'A random state', 'A flip then only multiplies it by −1.'],
    ['Deutsch’s algorithm tells you…', 'Whether f(0) and f(1) are equal', 'The value of f(0)', 'Both values', 'Nothing', 'A joint property, from one question.'],
    ['Why does 0000 never appear for a balanced function?', 'Its plus and minus paths cancel', 'It is not allowed', 'The computer is broken', 'It is measured first', 'As many paths carry − as +.'],
    ['How many questions does Bernstein–Vazirani need for 100 hidden bits?', '1', '100', '50', '10', 'A classical computer needs 100.'],
    ['What makes Simon’s problem special?', 'Its quantum speed-up is exponential, even against random guessing', 'It has no hidden string', 'It needs no qubits', 'It is easy for anyone', 'It inspired Shor’s algorithm.'],
    ['Each run of Simon’s algorithm gives…', 'A random clue about the hidden string', 'The hidden string itself', 'Nothing useful', 'The value of f', 'Clues are combined by ordinary algebra.'],
    ['Deutsch–Jozsa beats random sampling by…', 'Very little, since a few samples give near certainty', 'A million times', 'An exponential factor', 'It loses', 'The gap is large only if certainty is required.'],
    ['What pattern do all these algorithms share?', 'Superpose, ask, interfere, measure', 'Measure, ask, measure', 'Copy, compare, delete', 'Guess and check', 'Hadamard, oracle, Hadamard.'],
    ['Does a large gap in number of questions prove a faster real program?', 'Not by itself, since the box must also be cheap to build', 'Yes, always', 'Only for prime numbers', 'Only for even numbers', 'Real problems must supply the box.']
  ]); };
})();
