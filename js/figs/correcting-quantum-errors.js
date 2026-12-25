/* ==========================================================================
   RNLearn — Quantum Computing from Scratch | Correcting Quantum Errors, Part 10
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
  var SER_PART = 10;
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
  var ERAS = [{ name: 'The idea', color: '#2563eb' }, { name: 'Theory of large machines', color: '#7c3aed' }, { name: 'In the laboratory', color: '#0d9488' }];
  var EVENTS = [
    { year: '1995', icon: '🛟', era: 0, sec: 4, title: 'Nine qubits for one', text: 'Peter Shor shows that quantum errors can be corrected after all.' },
    { year: '1996', icon: '7️⃣', era: 0, sec: 4, title: 'Seven are enough', text: 'Andrew Steane builds a quantum code from a classical one.' },
    { year: '1997', icon: '🚪', era: 1, sec: 6, title: 'A threshold', text: 'Dorit Aharonov, Michael Ben-Or and others prove that below a certain error rate calculations can go on as long as needed.' },
    { year: '1997', icon: '🧵', era: 1, sec: 5, title: 'Codes on a surface', text: 'Alexei Kitaev invents codes that need only links between neighbours.' },
    { year: '2005', icon: '✨', era: 1, sec: 8, title: 'Magic states', text: 'Sergey Bravyi and Alexei Kitaev show how to supply the missing gates.' },
    { year: '2025', icon: '📉', era: 2, sec: 7, title: 'Larger is better', text: 'Google Quantum AI reports a surface code whose errors halve each time it grows a step.' },
    { year: '2026', icon: '🧱', era: 2, sec: 8, title: 'All the pieces', text: 'A Harvard-led team combines the parts of an error-corrected machine with up to 448 atoms.' }
  ];
  FIG['fig-qc10-timeline'] = function (figEl) {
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
  function sCode(d) {
    var id = {}, Z = [], X = [], i, j, r, c, V = [], E = []; for (i = 0; i <= d; i++) for (j = 0; j <= d; j++) { var even = (i + j) % 2 === 0, inn = i > 0 && i < d && j > 0 && j < d; if (even && j > 0 && j < d) { id[i + ',' + j] = Z.length; Z.push([i, j]); } else if (!even && i > 0 && i < d) X.push([i, j]); }
    var B = Z.length; for (i = 0; i <= B; i++) V.push([]); for (r = 0; r < d; r++) for (c = 0; c < d; c++) { var a = (r + c) % 2 === 0 ? [[r, c], [r + 1, c + 1]] : [[r, c + 1], [r + 1, c]], n = a.map(function (v) { var k = id[v[0] + ',' + v[1]]; return k === undefined ? B : k; }), e = r * d + c; E.push(n); V[n[0]].push([n[1], e]); V[n[1]].push([n[0], e]); }
    var P = V.map(function (_, s) { var dist = Array(B + 1).fill(-1), prev = [], Q = [s]; dist[s] = 0; while (Q.length) { var u = Q.shift(); if (u === B && s !== B) continue; V[u].forEach(function (w) { if (dist[w[0]] < 0) { dist[w[0]] = dist[u] + 1; prev[w[0]] = [u, w[1]]; Q.push(w[0]); } }); } return { d: dist, p: prev }; });
    return { d: d, Z: Z, X: X, E: E, B: B, P: P };
  }
  function sSyn(C, err) { var s = Array(C.B + 1).fill(0); err.forEach(function (v, e) { if (v) C.E[e].forEach(function (k) { s[k] ^= 1; }); }); return s; }
  function sDecode(C, syn) {
    var D = [], i, B = C.B, cor = Array(C.d * C.d).fill(0); for (i = 0; i < B; i++) if (syn[i]) D.push(i); function add(a, b) { while (b !== a) { var p = C.P[a].p[b]; cor[p[1]] ^= 1; b = p[0]; } }
    while (D.length > 15) { var bs = [1e9]; for (i = 0; i < D.length; i++) for (var j = i + 1; j < D.length; j++) { var w = C.P[D[i]].d[D[j]]; if (w > 0 && w < bs[0]) bs = [w, i, j]; } add(D[bs[1]], D[bs[2]]); D.splice(bs[2], 1); D.splice(bs[1], 1); }
    var memo = {}, n = D.length; function best(m) { if (!m) return [0]; if (memo[m]) return memo[m]; var a = 0; while (!(m >> a & 1)) a++; var r = m & ~(1 << a), q = [C.P[D[a]].d[B] + best(r)[0], a, -1, r]; for (var b = a + 1; b < n; b++) if (r >> b & 1) { var d = C.P[D[a]].d[D[b]]; if (d < 0) continue; var t = r & ~(1 << b), v = d + best(t)[0]; if (v < q[0]) q = [v, a, b, t]; } return (memo[m] = q); }
    var m = (1 << n) - 1; while (m) { var q = best(m); add(D[q[1]], q[2] < 0 ? B : D[q[2]]); m = q[3]; } return cor;
  }
  function sFail(C, err, cor) { var p = 0; for (var r = 0; r < C.d; r++) p ^= err[r * C.d] ^ cor[r * C.d]; return p; }
  var SCP = [0, 0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.08, 0.09, 0.1, 0.11, 0.12, 0.13, 0.14, 0.15, 0.17, 0.2], SCL = { 3: [0, 0.0067, 0.0144, 0.0242, 0.0385, 0.0505, 0.0661, 0.0844, 0.1015, 0.121, 0.1347, 0.156, 0.181, 0.1944, 0.2146, 0.2522, 0.308], 5: [0, 0.002, 0.0062, 0.0141, 0.0239, 0.0384, 0.0555, 0.077, 0.0995, 0.1275, 0.15, 0.1775, 0.2085, 0.2331, 0.2528, 0.3069, 0.3714], 7: [0, 0.0006, 0.0027, 0.0075, 0.0166, 0.0292, 0.0473, 0.0691, 0.0969, 0.1286, 0.1618, 0.1877, 0.2301, 0.2642, 0.2881, 0.347, 0.4115] };

  /* Figure: repetition and majority vote */
  FIG['fig-qc10-rep'] = function (figEl) { mk(figEl, function (q) {
    var d = 5, p = 0.1, seed = 1, w = div('', q); buttons(q, ['Send again'], function () { seed++; draw(); }); var ctr = div('fig-controls', q); sld(ctr, 'qc10-d', 'Copies of each bit', 1, 15, 2, d, '', function (x) { d = x; draw(); }); sld(ctr, 'qc10-p', 'Chance of a flip', 0.01, 0.6, 0.01, p, '', function (x) { p = x; draw(); }); var out = readout(q);
    function LL(x, n) { var s = 0, k, c = 1; for (k = 0; k <= n; k++) { if (k > n / 2) s += c * Math.pow(x, k) * Math.pow(1 - x, n - k); c = c * (n - k) / (k + 1); } return s; }
    function draw() {
      var r = warm(seed * 11), c = C(), pn = panes(q, 2, 250), A = newSVG(w, q, pn.H, 'Blocks of repeated bits with errors, and the error rate after a majority vote'), svg = A.svg, fs = A.fs, P = pn.P[0], g = Math.min(19, (P.w - 70) / d), x0 = P.x + (P.w - 60 - g * d) / 2, i, j, bad = 0; for (i = 0; i < 10; i++) { var n = 0, y = P.y + 12 + i * 21; for (j = 0; j < d; j++) { var f = r() < p; if (f) n++; el('rect', { x: x0 + j * g + 1, y: y, width: g - 2, height: 16, rx: 3, fill: f ? RED : BLUE, 'fill-opacity': f ? 0.8 : 0.3 }, svg); } var L = n > d / 2; if (L) bad++; txt(svg, x0 + d * g + 10, y + 13, L ? '✗ wrong' : '✓', { anchor: 'start', size: fs(10.5), fill: L ? RED : GREEN }); } txt(svg, P.x + P.w / 2, P.y + 238, 'ten blocks (red: flipped)', { size: fs(9.5), fill: c.muted });
      var o = ext(pn.P[1], { x0: 0, x1: 0.6, y0: 0, y1: 0.8, xl: 'chance of a flip', yl: 'chance that the vote is wrong' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 0.6, 3), yt: niceTicks(0, 0.8, 4) })); el('line', { x1: ax.X(0), y1: ax.Y(0), x2: ax.X(0.6), y2: ax.Y(0.6), stroke: c.muted, 'stroke-dasharray': '5 4' }, svg); fplot(svg, ax, o, function (x) { return LL(x, d); }, { stroke: BLUE, 'stroke-width': 2.4 }, 160); dot(svg, ax.X(p), ax.Y(LL(p, d)), 5.5, RED, c.surface); txt(svg, ax.X(0.5) + 6, ax.Y(0.5) + 16, 'no code', { anchor: 'start', size: fs(9.5), fill: c.muted });
      var l = LL(p, d);
      out.innerHTML = 'Each bit is sent as <strong>' + d + '</strong> cop' + (d > 1 ? 'ies' : 'y') + ' and the receiver takes a majority vote. With a ' + pct(p, 0) + ' chance of a flip, a block is read wrongly with a chance of <strong>' + (l > 0.001 ? pct(l, l < 0.01 ? 2 : 1) : sci(l, 1)) + '</strong>' + (d === 1 ? ', the same as without a code.' : p < 0.5 ? ', which is lower. More copies make it smaller still.' : p > 0.5 ? ', which is <em>higher</em>. More copies make it worse!' : '. At exactly one half a vote is useless.') + ' The turning point is 50 %: below it, more copies help; above it, they harm. This is the simplest example of a <strong>threshold</strong>.' + NOTE + 'Among the ten blocks shown, ' + bad + ' went wrong.</span>';
    }
    live(draw);
  }); };

  /* Figure: parity checks on an encoded qubit */
  FIG['fig-qc10-syn'] = function (figEl) { mk(figEl, function (q) {
    var k = 2, th = 90, w = div('', q), act = buttons(q, ['No error', 'Qubit 1', 'Qubit 2', 'Qubit 3'], function (i) { k = i; act(i); draw(); }), ctr = div('fig-controls', q); sld(ctr, 'qc10-t', 'Strength of the error (180° is a full flip)', 0, 180, 10, th, '°', function (x) { th = x; draw(); }); var out = readout(q); act(2);
    function draw() {
      var n = 5, al = 0.6, be = 0.8, s = ket0(n), t = k ? rad(th) / 2 : 0; s[0] = [al, 0]; s[parseInt('11100', 2)] = [be, 0]; if (k) s = app(s, n, k - 1, [[[Math.cos(t), 0], [0, -Math.sin(t)]], [[0, -Math.sin(t)], [Math.cos(t), 0]]]); [[0, 3], [1, 3], [1, 4], [2, 4]].forEach(function (g) { s = app(s, n, g[1], 'X', g[0]); }); var P = [0, 0, 0, 0]; s.forEach(function (a, i) { P[i & 3] += cabs2(a); });
      var c = C(), pn = panes(q, 2, 250, [1.5, 1]), A = newSVG(w, q, pn.H, 'Circuit for two parity checks and the chances of their results'), svg = A.svg, fs = A.fs, p = pn.P[0], ops = []; ops.push(['BOX', 0, 2, 'error']); ops.push(['CX', 0, 3], ['CX', 1, 3], ['CX', 1, 4], ['CX', 2, 4], ['M', 3], ['M', 4]); circ(svg, c, fs, p.x + 8, p.x + p.w - 10, p.y + 30, 42, 5, ops, { labels: ['1', '2', '3', 'A', 'B'] });
      var o = ext(pn.P[1], { x0: 0, x1: 4, y0: 0, y1: 1.05, xl: 'results of checks A and B', yl: 'chance' }), ax = axes(svg, c, fs, ext(o, { xt: ['0 0', '0 1', '1 0', '1 1'].map(function (l, i) { return [i + 0.5, l]; }), yt: [[0, '0'], [0.5, '½'], [1, '1']] })); P.forEach(function (v, i) { el('rect', { x: ax.X(i + 0.18), y: ax.Y(v), width: ax.X(0.64) - ax.X(0), height: ax.Y(0) - ax.Y(v), fill: i ? RED : GREEN, 'fill-opacity': 0.7 }, svg); });
      var ps = Math.pow(Math.sin(t), 2), sy = ['0 0', '1 0', '1 1', '0 1'][k];
      out.innerHTML = 'The state 0.6|000⟩ + 0.8|111⟩ carries one qubit of information. Check A asks “are qubits 1 and 2 equal?”, check B the same of 2 and 3. ' + (k === 0 ? 'Without an error both say yes (0 0). Neither reveals whether the qubits are 0 or 1, so the superposition survives.' : 'A ' + (th === 180 ? 'full flip' : th === 0 ? 'rotation of zero degrees (no error at all)' : 'partial flip') + ' of qubit ' + k + ' gives <strong>' + sy + '</strong> with a chance of <strong>' + pct(ps, 0) + '</strong>, and then a single X on qubit ' + k + ' repairs it completely. ' + (ps < 1 ? 'With a chance of ' + pct(1 - ps, 0) + ' the result is 0 0, and then the measurement itself has <em>undone</em> the error. ' : '') + 'So any in-between error turns into “flip” or “no flip”. That is why a finite list of corrections is enough.') + NOTE + 'This code handles flips of one qubit only, not phase errors. Exact calculation with five qubits.</span>';
    }
    live(draw);
  }); };

  /* Figure: the surface code */
  FIG['fig-qc10-surf'] = function (figEl) { mk(figEl, function (q) {
    var ds = [3, 5, 7], k = 1, p = 0.08, seed = 4, show = true, w = div('', q), code, err, ses = [0, 0], act = buttons(q, ['Distance 3', 'Distance 5', 'Distance 7'], function (i) { k = i; act(i); fresh(); draw(); }); buttons(q, ['New random errors', 'Clear', 'Show or hide the correction'], function (i) { if (i === 0) { fresh(); } else if (i === 1) err = err.map(function () { return 0; }); else show = !show; draw(); }); var ctr = div('fig-controls', q); sld(ctr, 'qc10-q', 'Chance of an error on each qubit', 0.01, 0.2, 0.01, p, '', function (x) { p = x; fresh(); draw(); }); var out = readout(q); act(1);
    function fresh() { seed++; var r = warm(seed * 13), d = ds[k], i; code = sCode(d); err = []; for (i = 0; i < d * d; i++) err.push(r() < p ? 1 : 0); }
    fresh();
    function draw() {
      var d = ds[k], syn = sSyn(code, err), cor = sDecode(code, syn), fail = sFail(code, err, cor), c = C(), pn = panes(q, 2, 290), A = newSVG(w, q, pn.H, 'A patch of the surface code with errors, alarms and corrections, and logical error rates'), svg = A.svg, fs = A.fs, P = pn.P[0], g = Math.min(230 / d, (P.w - 30) / d), X0 = P.x + P.w / 2 - g * (d - 1) / 2, Y0 = P.y + 138 - g * (d - 1) / 2;
      function face(z, col, op) { var x = X0 + (z[1] - 0.5) * g, y = Y0 + (z[0] - 0.5) * g, L = Math.max(x - g / 2, X0), R = Math.min(x + g / 2, X0 + g * (d - 1)), T = Math.max(y - g / 2, Y0), B = Math.min(y + g / 2, Y0 + g * (d - 1)), h = g * 0.3; if (z[0] === 0) { T = Y0 - h; B = Y0; } if (z[0] === d) { T = Y0 + g * (d - 1); B = T + h; } if (z[1] === 0) { L = X0 - h; R = X0; } if (z[1] === d) { L = X0 + g * (d - 1); R = L + h; } el('rect', { x: L, y: T, width: R - L, height: B - T, fill: col, 'fill-opacity': op, stroke: c.border }, svg); return [(L + R) / 2, (T + B) / 2]; }
      code.X.forEach(function (z) { face(z, c.muted, 0.12); }); code.Z.forEach(function (z, i) { var m = face(z, syn[i] ? AMBER : TEAL, syn[i] ? 0.75 : 0.16); if (syn[i]) txt(svg, m[0], m[1] + 5, '!', { size: fs(13), weight: 700, fill: c.ink }); });
      err.forEach(function (v, i) { var x = X0 + (i % d) * g, y = Y0 + Math.floor(i / d) * g, R = Math.min(10, g * 0.24); if (show && cor[i]) el('circle', { cx: x, cy: y, r: R + 4, fill: 'none', stroke: GREEN, 'stroke-width': 3 }, svg); var o = el('circle', { cx: x, cy: y, r: R, fill: v ? RED : c.surface, stroke: v ? RED : c.ink2, 'stroke-width': 1.6 }, svg), h = el('circle', { cx: x, cy: y, r: Math.max(R + 4, g * 0.42), fill: 'transparent' }, svg); h.style.cursor = 'pointer'; h.addEventListener('click', function () { err[i] ^= 1; draw(); }); });
      var o2 = ext(pn.P[1], { x0: 0, x1: 0.2, y0: 0, y1: 0.42, xl: 'error chance per qubit', yl: 'chance of a logical error' }), ax = axes(svg, c, fs, ext(o2, { xt: [[0, '0'], [0.05, '5%'], [0.1, '10%'], [0.15, '15%'], [0.2, '20%']], yt: [[0, '0'], [0.1, '10%'], [0.2, '20%'], [0.3, '30%'], [0.4, '40%']] })); ds.forEach(function (D, i) { polyline(svg, SCP.map(function (x, j) { return [ax.X(x), ax.Y(SCL[D][j])]; }), { stroke: [AMBER, BLUE, PURPLE][i], 'stroke-width': i === k ? 3 : 1.6 }); }); vline(svg, ax, o2, p, RED); vleg(svg, [[AMBER, 'distance 3'], [BLUE, 'distance 5'], [PURPLE, 'distance 7']], o2.L + 12, o2.T + 12, fs, c.ink2);
      var ne = err.reduce(function (a, b) { return a + b; }, 0), na = syn.slice(0, code.B).reduce(function (a, b) { return a + b; }, 0), L = 0, j; for (j = 1; j < SCP.length; j++) if (p <= SCP[j] + 1e-9) { L = SCL[d][j - 1] + (SCL[d][j] - SCL[d][j - 1]) * (p - SCP[j - 1]) / (SCP[j] - SCP[j - 1]); break; }
      out.innerHTML = '<strong>' + ne + '</strong> of the ' + d * d + ' data qubits ' + (ne === 1 ? 'has' : 'have') + ' flipped (red). The computer cannot see that. It sees only the <strong>' + na + '</strong> alarm' + (na === 1 ? '' : 's') + ' (!), raised where a coloured tile touches an odd number of flipped qubits. A decoder looks for the fewest flips that explain them (green rings). ' + (ne === 0 ? 'Tap a qubit to flip it.' : fail ? '<strong>This time it guessed wrong.</strong> Errors and correction together form a chain from the left edge to the right, which no check notices, and the stored qubit is flipped.' : '<strong>The stored qubit is safe.</strong> The rings need not match the errors: closed loops, and detours back to the same edge, do no harm.') + ' At ' + pct(p, 0) + ' per qubit this patch fails about ' + pct(L, 1) + ' of the time.' + (p < 0.095 ? ' Below about 10 % larger patches are better.' : p > 0.105 ? ' Above about 10 % larger patches are worse.' : ' Here, near 10 %, size makes no difference.') + NOTE + 'Tap a qubit to flip it back or forth. Flip errors only, with perfect checks; grey tiles look for phase errors. When checks fail too, the threshold drops to roughly 1 %. Curves: simulated with this same decoder.</span>';
    }
    live(draw);
  }); };

  /* Figure: how large must a logical qubit be? */
  FIG['fig-qc10-scale'] = function (figEl) { mk(figEl, function (q) {
    var L = 2.14, T = 10, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qc10-l', 'Improvement per step, Λ', 1.2, 10, 0.02, L, '', function (x) { L = x; draw(); }); sld(ctr, 'qc10-g', 'Cycles to survive, as log₁₀', 4, 15, 1, T, '', function (x) { T = x; draw(); }); var out = readout(q);
    function draw() {
      var e = function (d) { return Math.log10(0.00143) - (d - 7) / 2 * Math.log10(L); }, d = Math.max(3, 2 * Math.ceil(((T + Math.log10(0.00143)) * 2 / Math.log10(L) + 7 - 1) / 2 - 1e-9) + 1), c = C(), A = newSVG(w, q, 270, 'Logical error per cycle against the distance of the code'), svg = A.svg, fs = A.fs, xm = Math.max(31, Math.min(151, Math.ceil(d * 1.25))), o = wide({ L: 60, R: A.W - 14, T: 14, B: 226, x0: 3, x1: xm, y0: -16, y1: -1, xl: 'distance of the code', yl: 'logical error per cycle' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(3, xm, 6).filter(function (t) { return (t[0] === undefined ? t : t[0]) >= 3; }), yt: logT(-16, -2, 2) })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); hline(svg, ax, o, -T, GREEN); txt(svg, o.R - 4, ax.Y(-T) - 6, 'needed', { anchor: 'end', size: fs(9.5), fill: GREEN }); polyline(g, [3, xm].map(function (x) { return [ax.X(x), ax.Y(e(x))]; }), { stroke: BLUE, 'stroke-width': 2.4 }); dot(svg, ax.X(7), ax.Y(e(7)), 5.5, AMBER, c.surface); txt(svg, ax.X(7) + 9, ax.Y(e(7)) + 2, 'measured, 2025', { anchor: 'start', size: fs(9.5), fill: AMBER }); if (d <= xm) dot(svg, ax.X(d), ax.Y(e(d)), 5.5, RED, c.surface);
      var nq = 2 * d * d - 1;
      out.innerHTML = 'Each time the distance grows by 2, the error falls by the factor <strong>Λ = ' + num(L, 2) + '</strong>. To survive about 10' + sup(T) + ' cycles the code needs distance <strong>' + d + '</strong>, which means <strong>' + nq.toLocaleString('en-GB') + '</strong> physical qubits for one logical qubit' + (d > 60 ? '. That is far too many' : '') + '. A thousand logical qubits would take about ' + (nq > 1e4 ? num(nq / 1e3, 0) : num(nq / 1e3, 1)) + ' million, before the extra space for special gates. Now raise Λ by a little: better qubits save far more than they cost.' + NOTE + 'Starting point: 0.143 % per cycle at distance 7 and Λ = 2.14, reported by Google Quantum AI in 2025. The straight line assumes that nothing new goes wrong at larger sizes. Qubit count 2d² − 1.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-qc10'] = function (figEl) { quiz(figEl, [
    ['Why can’t you simply copy a qubit three times?', 'An unknown quantum state cannot be copied', 'Copies are too expensive', 'You can', 'Three is too few', 'The code spreads one state over several entangled qubits instead.'],
    ['What does a parity check reveal?', 'Whether two or more qubits agree, but not their values', 'The value of each qubit', 'Nothing', 'The temperature', 'So the superposition survives.'],
    ['Checks on qubits 1–2 and 2–3 both raise an alarm. Which qubit flipped?', 'Qubit 2', 'Qubit 1', 'Qubit 3', 'None', 'It is the only one in both checks.'],
    ['What happens to a small, partial error when the checks are measured?', 'It becomes either a full error or none', 'It grows', 'It stays partial', 'It spreads', 'Measurement forces the choice.'],
    ['What must happen for an error to defeat the surface code?', 'Errors and correction together form a chain across the patch', 'One qubit must flip', 'All qubits must flip', 'The alarms must go off', 'Such a chain raises no alarm.'],
    ['What is the threshold?', 'The error rate below which larger codes work better', 'The lowest temperature', 'The number of qubits needed', 'A type of gate', 'Above it, extra qubits only add errors.'],
    ['How many errors is a distance-7 code sure to correct?', '3', '7', '1', '49', '(7 − 1)/2.'],
    ['About how many physical qubits does a distance-25 surface code use?', 'About 1250', '25', '50', 'About 1 million', '2 × 25² − 1 = 1249.'],
    ['Which job does the decoder do?', 'Works out the likely errors from the alarms', 'Reads secret messages', 'Cools the chip', 'Applies T gates', 'It is an ordinary computer, and must keep up.'],
    ['Why do logical T gates need magic states?', 'No code can do all gates in the simple, protected way', 'For good luck', 'T gates are not allowed', 'They make the qubits colder', 'A theorem of Eastin and Knill.']
  ]); };
})();
