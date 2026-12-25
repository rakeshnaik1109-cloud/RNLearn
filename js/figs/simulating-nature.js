/* ==========================================================================
   RNLearn — Quantum Computing from Scratch | Simulating Nature, Part 8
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
  var SER_PART = 8;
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
  var ERAS = [{ name: 'The idea', color: '#7c3aed' }, { name: 'Methods', color: '#2563eb' }, { name: 'First runs', color: '#0d9488' }];
  var EVENTS = [
    { year: '1982', icon: '💡', era: 0, sec: 1, title: 'Feynman’s suggestion', text: 'Richard Feynman proposes using quantum machines to simulate quantum physics.' },
    { year: '1996', icon: '👣', era: 1, sec: 4, title: 'Universal simulators', text: 'Seth Lloyd shows that small steps, one interaction at a time, are enough.' },
    { year: '2005', icon: '⚗️', era: 1, sec: 6, title: 'Molecular energies', text: 'Alán Aspuru-Guzik and colleagues show how to compute the energy of molecules on a quantum computer.' },
    { year: '2014', icon: '🔄', era: 2, sec: 7, title: 'The variational method', text: 'Alberto Peruzzo and colleagues let a quantum chip and an ordinary computer work together.' },
    { year: '2016', icon: '🧪', era: 2, sec: 6, title: 'Hydrogen on a chip', text: 'Peter O’Malley and colleagues compute the energy curve of H₂ with superconducting qubits.' },
    { year: '2023', icon: '🧲', era: 2, sec: 8, title: '127 spins', text: 'An IBM team simulates a magnet with 127 qubits, and classical methods soon catch up.' }
  ];
  FIG['fig-qc8-timeline'] = function (figEl) {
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
  function rot3(v, u, a) { var c = Math.cos(a), s = Math.sin(a), d = u[0] * v[0] + u[1] * v[1] + u[2] * v[2]; return [v[0] * c + (u[1] * v[2] - u[2] * v[1]) * s + u[0] * d * (1 - c), v[1] * c + (u[2] * v[0] - u[0] * v[2]) * s + u[1] * d * (1 - c), v[2] * c + (u[0] * v[1] - u[1] * v[0]) * s + u[2] * d * (1 - c)]; }

  /* Figure: Trotter steps */
  FIG['fig-qc8-trot'] = function (figEl) { mk(figEl, function (q) {
    var ord = 0, n = 3, T = 1.2, w = div('', q), act = buttons(q, ['Simple steps', 'Symmetric steps'], function (i) { ord = i; act(i); draw(); }), ctr = div('fig-controls', q); sld(ctr, 'qc8-n', 'Number of steps', 1, 30, 1, n, '', function (x) { n = x; draw(); }); sld(ctr, 'qc8-t', 'Time to simulate', 0.2, 2.2, 0.1, T, '', function (x) { T = x; draw(); }); var out = readout(q), XA = [1, 0, 0], ZA = [0, 0, 1], D = [Math.SQRT1_2, 0, Math.SQRT1_2]; act(0);
    function path(m, o, S) { var v = [0, 0, 1], P = [v], i, a = 2 * T / m; function go(u, b) { var k = S ? 8 : 1, j; for (j = 0; j < k; j++) { v = rot3(v, u, b / k); if (S) P.push(v); } } for (i = 0; i < m; i++) { if (o) { go(XA, a / 2); go(ZA, a); go(XA, a / 2); } else { go(XA, a); go(ZA, a); } } return S ? P : v; }
    function err(m, o) { var e = rot3([0, 0, 1], D, 2 * Math.SQRT2 * T), v = path(m, o, 0), d = e[0] * v[0] + e[1] * v[1] + e[2] * v[2], x = e[1] * v[2] - e[2] * v[1], y = e[2] * v[0] - e[0] * v[2], z = e[0] * v[1] - e[1] * v[0]; return deg(Math.atan2(Math.sqrt(x * x + y * y + z * z), d)); }
    function draw() {
      var c = C(), pn = panes(q, 2, 260), A = newSVG(w, q, pn.H, 'Exact motion of a qubit and its imitation in steps, with the error'), svg = A.svg, fs = A.fs, p = pn.P[0], cx = p.x + p.w / 2, cy = p.y + 126, pr = qbloch(svg, c, fs, cx, cy, 94), i, ex = []; for (i = 0; i <= 80; i++) ex.push(rot3([0, 0, 1], D, 2 * Math.SQRT2 * T * i / 80)); function scr(v) { var z = pr(v); return [z[0], z[1]]; } polyline(svg, ex.map(scr), { stroke: BLUE, 'stroke-width': 3 }); polyline(svg, path(n, ord, 1).map(scr), { stroke: RED, 'stroke-width': 1.8 }); var e = scr(ex[80]), g = scr(path(n, ord, 0)); dot(svg, e[0], e[1], 5.5, BLUE, c.surface); dot(svg, g[0], g[1], 5.5, RED, c.surface);
      var o = ext(pn.P[1], { x0: 0, x1: 1.5, y0: -3, y1: 2.3, xl: 'steps', yl: 'error (degrees)' }), ax = axes(svg, c, fs, ext(o, { xt: [1, 3, 10, 30].map(function (v) { return [Math.log10(v), String(v)]; }), yt: logT(-3, 2, 1) })), cg = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); [0, 1].forEach(function (k) { polyline(cg, Array.from({ length: 30 }, function (_, j) { return [ax.X(Math.log10(j + 1)), ax.Y(Math.log10(Math.max(err(j + 1, k), 1e-6)))]; }), { stroke: k ? GREEN : AMBER, 'stroke-width': 2 }); }); dot(svg, ax.X(Math.log10(n)), ax.Y(Math.log10(Math.max(err(n, ord), 1e-3))), 5.5, RED, c.surface); vleg(svg, [[AMBER, 'simple'], [GREEN, 'symmetric']], o.L + 10, o.B - 30, fs, c.ink2);
      out.innerHTML = 'Two influences act on this qubit at once: one turns it about the x axis, one about the z axis. Together they carry it smoothly along the blue path. A quantum computer can apply only one at a time, so it alternates in small steps (red). With <strong>' + n + ' step' + (n > 1 ? 's' : '') + '</strong> it ends up <strong>' + num(err(n, ord), err(n, ord) < 0.1 ? 3 : 1) + '°</strong> from the right place. ' + (ord ? 'Symmetric steps (half of one, all of the other, half of the first) are much better: twice as many cut the error about fourfold.' : 'Twice as many steps roughly halve the error.') + NOTE + 'Start: |0⟩. More steps mean more gates, and real gates add errors of their own.</span>';
    }
    live(draw);
  }); };

  /* Figure: a chain of spins */
  FIG['fig-qc8-chain'] = function (figEl) { mk(figEl, function (q) {
    var st = 0, dt = 0.4, D = 0, n = 8, w = div('', q), act = buttons(q, ['One flipped spin', 'Every other spin flipped'], function (i) { st = i; act(i); draw(); }), ctr = div('fig-controls', q); sld(ctr, 'qc8-d', 'Size of time step', 0.05, 1.5, 0.05, dt, '', function (x) { dt = x; draw(); }); sld(ctr, 'qc8-z', 'Extra pull between neighbours', 0, 3, 0.25, D, '', function (x) { D = x; draw(); }); var out = readout(q); act(0);
    function run(h, rec) { var N = 1 << n, R = new Float64Array(N), I = new Float64Array(N), s0 = st ? 0xAA : 1 << 4, i, b, m = Math.round(10 / h), O = [], co = Math.cos(h), si = Math.sin(h), pc = Math.cos(D * h / 2), ps = Math.sin(D * h / 2); R[s0] = 1; function meas() { var P = [], j; for (j = 0; j < n; j++) { var t = 0; for (i = 0; i < N; i++) if (i >> (n - 1 - j) & 1) t += R[i] * R[i] + I[i] * I[i]; P.push(t); } O.push(P); } meas(); for (var k = 1; k <= m; k++) { for (var par = 0; par < 2; par++) for (b = par; b < n - 1; b += 2) { var x = 1 << (n - 1 - b), y = 1 << (n - 2 - b); for (i = 0; i < N; i++) { var u = i & x, v = i & y; if (!u === !v) { var r = R[i]; R[i] = r * pc + I[i] * ps; I[i] = I[i] * pc - r * ps; } else if (u) { var j = i ^ x ^ y, a = R[i], c = I[i], d = R[j], e = I[j], p = co * a + si * e, z = co * c - si * d, f = co * d + si * c, g = co * e - si * a; R[i] = p * pc - z * ps; I[i] = z * pc + p * ps; R[j] = f * pc - g * ps; I[j] = g * pc + f * ps; } } } if (k % rec === 0) meas(); } return O; }
    function draw() {
      var ex = run(0.02, 5), tr = run(dt, 1), c = C(), pn = panes(q, 2, 250, [1, 1.1]), A = newSVG(w, q, pn.H, 'Flipped spins moving along a chain, and one spin in detail'), svg = A.svg, fs = A.fs, o = ext(pn.P[0], { x0: 0.5, x1: n + 0.5, y0: 0, y1: 10, xl: 'spin', yl: 'time' }), ax = axes(svg, c, fs, ext(o, { xt: [1, 2, 3, 4, 5, 6, 7, 8].map(function (v) { return [v, String(v)]; }), yt: niceTicks(0, 10, 5) })), cg = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); tr.forEach(function (P, k) { P.forEach(function (v, j) { el('rect', { x: ax.X(j + 0.5), y: ax.Y((k + 0.5) * dt) , width: ax.X(1) - ax.X(0) + 0.4, height: ax.Y(0) - ax.Y(dt) + 0.4, fill: PURPLE, 'fill-opacity': Math.min(1, v) }, cg); }); });
      var J = 3, o2 = ext(pn.P[1], { x0: 0, x1: 10, y0: 0, y1: 1.05, xl: 'time', yl: 'chance spin 4 is flipped' }), a2 = axes(svg, c, fs, ext(o2, { xt: niceTicks(0, 10, 5), yt: [[0, '0'], [0.5, '½'], [1, '1']] })); polyline(svg, ex.map(function (P, k) { return [a2.X(k * 0.1), a2.Y(P[J])]; }), { stroke: BLUE, 'stroke-width': 2 }); tr.forEach(function (P, k) { if (k * dt <= 10) dot(svg, a2.X(k * dt), a2.Y(P[J]), dt < 0.15 ? 2 : 3.6, RED, c.surface); });
      var m = Math.round(10 / dt), er = 0; tr.forEach(function (P, k) { var t = Math.round(k * dt / 0.1); if (ex[t]) er = Math.max(er, Math.abs(P[J] - ex[t][J])); });
      out.innerHTML = (st ? 'Every other spin starts flipped. Soon neighbours swap places in every direction at once and the pattern dissolves. ' : 'One flipped spin spreads along the chain as a wave, reflects from the ends and interferes with itself. ') + 'Red: what a quantum computer would give with steps of <strong>' + num(dt, 2) + '</strong>; blue: the exact answer. ' + (er < 0.05 ? 'They agree.' : er < 0.2 ? 'Small differences appear.' : 'The steps are too long and the imitation goes wrong.') + ' It takes <strong>' + 7 * m + '</strong> two-qubit gates for eight spins; for a hundred spins and the same time, about ' + (99 * m).toLocaleString('en-GB') + '. A classical computer has to track 256 amplitudes for eight spins, but 2¹⁰⁰ for a hundred' + (st && D ? '.' : ' (though in this simple case there are short cuts: ' + (st ? 'raise the extra pull' : 'start with more flips and raise the extra pull') + ' for a hard one).') + NOTE + 'Neighbouring spins exchange places at a fixed rate; the extra pull acts between equal and opposite neighbours. Left: darker means more likely flipped.</span>';
    }
    live(draw);
  }); };

  /* H2 in a minimal basis (STO-3G), all integrals computed here */
  var H2 = (function () {
    var z = 1.24 * 1.24, al = [2.22766, 0.405771, 0.109818].map(function (a) { return a * z; }), cf = [0.154329, 0.535328, 0.444635].map(function (c, i) { return c * Math.pow(2 * al[i] / Math.PI, 0.75); });
    function erf(x) { var t = 1 / (1 + 0.3275911 * x); return 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); }
    function F0(t) { return t < 1e-3 ? 1 - t / 3 + t * t / 10 : 0.5 * Math.sqrt(Math.PI / t) * erf(Math.sqrt(t)); }
    return function (R) {
      var X = [0, R], S = [[0, 0], [0, 0]], h = [[0, 0], [0, 0]], i, j, k, l, a, b, c, d; for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) for (a = 0; a < 3; a++) for (b = 0; b < 3; b++) { var p = al[a] + al[b], m = al[a] * al[b] / p, r2 = (X[i] - X[j]) * (X[i] - X[j]), K = Math.exp(-m * r2) * cf[a] * cf[b], s = K * Math.pow(Math.PI / p, 1.5), P = (al[a] * X[i] + al[b] * X[j]) / p; S[i][j] += s; h[i][j] += m * (3 - 2 * m * r2) * s; for (k = 0; k < 2; k++) h[i][j] -= 2 * Math.PI / p * K * F0(p * (P - X[k]) * (P - X[k])); }
      function eri(i, j, k, l) { var t = 0; for (a = 0; a < 3; a++) for (b = 0; b < 3; b++) { var p = al[a] + al[b], P = (al[a] * X[i] + al[b] * X[j]) / p, K1 = Math.exp(-al[a] * al[b] / p * (X[i] - X[j]) * (X[i] - X[j])) * cf[a] * cf[b]; for (c = 0; c < 3; c++) for (d = 0; d < 3; d++) { var g = al[c] + al[d], Q = (al[c] * X[k] + al[d] * X[l]) / g, K2 = Math.exp(-al[c] * al[d] / g * (X[k] - X[l]) * (X[k] - X[l])) * cf[c] * cf[d]; t += 2 * Math.pow(Math.PI, 2.5) / (p * g * Math.sqrt(p + g)) * K1 * K2 * F0(p * g / (p + g) * (P - Q) * (P - Q)); } } return t; }
      var N1 = 1 / Math.sqrt(2 + 2 * S[0][1]), N2 = 1 / Math.sqrt(2 - 2 * S[0][1]), G = [N1, N1], U = [N2, -N2]; function mo(A, B, D, E) { var t = 0; for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) for (k = 0; k < 2; k++) for (l = 0; l < 2; l++) t += A[i] * B[j] * D[k] * E[l] * eri(i, j, k, l); return t; } function one(A) { var t = 0; for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) t += A[i] * A[j] * h[i][j]; return t; }
      var e1 = 2 * one(G) + mo(G, G, G, G) + 1 / R, e2 = 2 * one(U) + mo(U, U, U, U) + 1 / R, K12 = mo(G, U, G, U); return { hf: e1, up: e2, k: K12, ex: (e1 + e2) / 2 - Math.sqrt((e1 - e2) * (e1 - e2) / 4 + K12 * K12) };
    };
  })();
  var HA = 27.2114, BO = 0.529177, E2H = 2 * -0.466582;

  /* Figure: the hydrogen molecule */
  FIG['fig-qc8-mol'] = function (figEl) { mk(figEl, function (q) {
    var d = 0.74, w = div('', q), ctr = div('fig-controls', q), G = [], i; for (i = 0; i <= 60; i++) { var r = 0.4 + i * 0.045; G.push([r, H2(r / BO)]); } sld(ctr, 'qc8-r', 'Distance between the nuclei', 0.4, 3.1, 0.01, d, 'Å', function (x) { d = x; draw(); }); var out = readout(q);
    function eV(e) { return (e - E2H) * HA; }
    function draw() {
      var c = C(), pn = panes(q, 2, 250, [1.4, 1]), A = newSVG(w, q, pn.H, 'Energy of the hydrogen molecule against distance'), svg = A.svg, fs = A.fs, o = ext(pn.P[0], { x0: 0.4, x1: 3.1, y0: -6, y1: 7, xl: 'distance (Å)', yl: 'energy (eV)' }), ax = axes(svg, c, fs, ext(o, { xt: [[1, '1'], [2, '2'], [3, '3']], yt: niceTicks(-6, 6, 6) })), cg = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), N = H2(d / BO); hline(svg, ax, o, 0, c.muted); [['hf', AMBER], ['ex', BLUE]].forEach(function (k) { polyline(cg, G.map(function (g) { return [ax.X(g[0]), ax.Y(eV(g[1][k[0]]))]; }), { stroke: k[1], 'stroke-width': 2.4 }); dot(svg, ax.X(d), ax.Y(Math.min(7, eV(N[k[0]]))), 5, k[1], c.surface); }); txt(svg, o.R - 4, ax.Y(3.6), 'one pattern', { anchor: 'end', size: fs(10), fill: AMBER }); txt(svg, o.R - 4, ax.Y(-1.5), 'both patterns', { anchor: 'end', size: fs(10), fill: BLUE });
      var t = Math.atan2(N.ex - N.hf, N.k), p2 = Math.pow(Math.sin(t), 2), P = pn.P[1], cy = P.y + 70, g = P.x + P.w / 2; [[1 - p2, 'both electrons in the low orbital', AMBER], [p2, 'both in the high orbital', PURPLE]].forEach(function (v, j) { var y = cy + j * 70, W = P.w - 40; el('rect', { x: P.x + 20, y: y, width: W, height: 22, rx: 4, fill: c.raised, stroke: c.border }, svg); el('rect', { x: P.x + 20, y: y, width: Math.max(1, W * v[0]), height: 22, rx: 4, fill: v[2], 'fill-opacity': 0.75 }, svg); txt(svg, P.x + 20, y - 7, v[1], { anchor: 'start', size: fs(10), fill: c.ink2 }); txt(svg, P.x + P.w - 26, y + 15, pct(v[0], 1), { anchor: 'end', size: fs(10.5), fill: c.ink }); });
      out.innerHTML = 'At <strong>' + num(d, 2) + ' Å</strong> the exact answer (blue) is ' + num(eV(N.ex), 2) + ' eV compared with two separate atoms; the simple picture, with both electrons in the lowest orbital, gives ' + num(eV(N.hf), 2) + ' eV. ' + (d < 1.1 ? 'Near the normal distance the simple picture is nearly right.' : d < 2 ? 'As the bond stretches the simple picture gets worse.' : 'For a stretched bond it fails badly: the true state is a <em>superposition</em> of two patterns of almost equal weight.') + ' Such strongly mixed states are where classical shortcuts fail. In larger molecules the number of patterns grows exponentially.' + NOTE + 'Computed here from the Schrödinger equation with one simple orbital per atom (the STO-3G set). This crude set makes the bond somewhat too strong: measured depth 4.75 eV, at 0.74 Å.</span>';
    }
    live(draw);
  }); };

  /* Figure: variational search */
  FIG['fig-qc8-vqe'] = function (figEl) { mk(figEl, function (q) {
    var th = 0.9, sh = 2, hist = [], seed = 5, N = H2(1.5 / BO), w = div('', q), a = (N.hf + N.up) / 2, b = (N.hf - N.up) / 2; buttons(q, ['Take one step', 'Take ten steps', 'Start again'], function (i) { if (i === 2) { hist = []; seed++; rn = warm(seed); th = 0.9; } else for (var k = 0; k < (i ? 10 : 1); k++) step(); draw(); }); var ctr = div('fig-controls', q); sld(ctr, 'qc8-s', 'Measurements per point, as log₁₀', 1, 5, 1, sh, '', function (x) { sh = x; draw(); }); var out = readout(q), rn = warm(seed);
    function E(t) { return a + b * Math.cos(2 * t) + N.k * Math.sin(2 * t); } function mean(m) { var n = Math.pow(10, sh), p = (1 + m) / 2; return n <= 1000 ? 2 * binom(n, Math.min(1, Math.max(0, p)), rn) / n - 1 : m + Math.sqrt(Math.max(0, 1 - m * m) / n) * gauss(rn); } function meas(t) { return a + b * mean(Math.cos(2 * t)) + N.k * mean(Math.sin(2 * t)); }
    function step() { hist.push([th, meas(th)]); var g = meas(th + Math.PI / 4) - meas(th - Math.PI / 4); th -= 0.55 * g; th = Math.max(-1.5, Math.min(1.5, th)); }
    function draw() {
      var c = C(), pn = panes(q, 2, 240), A = newSVG(w, q, pn.H, 'Energy against the angle of the trial state, and progress of the search'), svg = A.svg, fs = A.fs, eV = function (e) { return (e - E2H) * HA; }, hi = eV(a + Math.sqrt(b * b + N.k * N.k)), lo = eV(N.ex), o = ext(pn.P[0], { x0: -1.57, x1: 1.57, y0: Math.floor(lo - 3), y1: Math.ceil(hi + 2), xl: 'angle of trial state', yl: 'energy (eV)' }), ax = axes(svg, c, fs, ext(o, { xt: [[-1.5, '−1.5'], [0, '0'], [1.5, '1.5']], yt: niceTicks(o.y0, o.y1, 5) })); fplot(svg, ax, o, function (t) { return eV(E(t)); }, { stroke: BLUE, 'stroke-width': 2 }, 160); var cg = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); hist.forEach(function (h) { dot(cg, ax.X(h[0]), ax.Y(eV(h[1])), 3, AMBER, c.surface); }); dot(svg, ax.X(th), ax.Y(eV(E(th))), 6, RED, c.surface);
      var nn = Math.max(20, hist.length), o2 = ext(pn.P[1], { x0: 0, x1: nn, y0: o.y0, y1: o.y1, xl: 'step', yl: 'measured energy (eV)' }), a2 = axes(svg, c, fs, ext(o2, { xt: niceTicks(0, nn, 4), yt: niceTicks(o.y0, o.y1, 5) })), c2 = clipG(svg, o2.L, o2.T, o2.R - o2.L, o2.B - o2.T); hline(svg, a2, o2, lo, GREEN); txt(svg, o2.R - 4, a2.Y(lo) + 14, 'true lowest energy', { anchor: 'end', size: fs(9.5), fill: GREEN }); polyline(c2, hist.map(function (h, i) { return [a2.X(i + 1), a2.Y(eV(h[1]))]; }), { stroke: AMBER, 'stroke-width': 1.6 }); hist.forEach(function (h, i) { dot(c2, a2.X(i + 1), a2.Y(eV(h[1])), 3, AMBER, c.surface); });
      var df = eV(E(th)) - lo;
      out.innerHTML = 'H₂ stretched to 1.5 Å. The quantum computer prepares a mixture of the two patterns set by one angle, and measures its energy. A classical computer looks at the slope and suggests a better angle. After <strong>' + hist.length + '</strong> step' + (hist.length === 1 ? '' : 's') + ' the angle is ' + num(th, 3) + ', and the true energy of that state is <strong>' + num(df, df < 0.01 ? 4 : 2) + ' eV</strong> above the lowest possible. It can never be below: that is the <strong>variational principle</strong>. Single measurements are noisy, though. With ' + Math.pow(10, sh).toLocaleString('en-GB') + ' per point the scatter is about ' + num(HA * Math.sqrt((b * b + N.k * N.k) / Math.pow(10, sh)), 2) + ' eV. Chemistry needs about 0.04 eV.' + NOTE + 'One qubit is enough for two patterns. Real molecules need many angles, and the slopes can become too small to measure.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-qc8'] = function (figEl) { quiz(figEl, [
    ['Why are quantum systems hard to simulate classically?', 'The number of amplitudes doubles with every particle', 'They move too fast', 'They are secret', 'Computers dislike them', 'A quantum computer stores them naturally.'],
    ['What is a Hamiltonian?', 'The rule for the energy of a system, which sets how it changes', 'A type of qubit', 'A measuring device', 'A programming language', 'Its lowest value is the ground state energy.'],
    ['What is a Trotter step?', 'Applying the parts of the rule one after another for a short time', 'A dance', 'A measurement', 'An error-correcting code', 'Many short steps imitate the smooth motion.'],
    ['With simple Trotter steps, doubling their number…', 'Roughly halves the error', 'Doubles the error', 'Changes nothing', 'Removes the error', 'Symmetric steps cut it fourfold.'],
    ['Why not use as many steps as possible?', 'More gates bring more hardware errors', 'It would be too exact', 'Steps are expensive to print', 'It is always best', 'There is a best number.'],
    ['When does the simple one-pattern picture of H₂ fail?', 'When the bond is stretched', 'At the normal distance', 'Never', 'When it is cold', 'Then two patterns have nearly equal weight.'],
    ['What does the variational principle say?', 'The energy of any trial state is at least the lowest energy', 'Energy is always zero', 'All states have equal energy', 'Trial states are forbidden', 'So lower is always better.'],
    ['In the variational method, what does the quantum computer do?', 'Prepares trial states and measures their energy', 'Chooses the angles', 'Draws the molecule', 'Nothing', 'A classical computer chooses the next trial.'],
    ['To make the scatter of a measured energy ten times smaller you need…', '100 times as many measurements', '10 times', 'Twice as many', 'The same number', 'Scatter falls as 1/√n.'],
    ['After the 2023 experiment with 127 qubits, what happened?', 'Classical methods reproduced the results', 'It was withdrawn', 'It broke RSA', 'Nobody checked', 'A healthy contest between the two.']
  ]); };
})();
