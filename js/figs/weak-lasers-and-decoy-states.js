/* ==========================================================================
   RNLearn — Quantum Communication | Weak Lasers and Decoy States, Part 5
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
  var SER_PART = 5;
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
  var ERAS = [{ name: 'The leak', color: '#dc2626' }, { name: 'The answer', color: '#2563eb' }, { name: 'In use', color: '#0d9488' }];
  var EVENTS = [
    { year: '1995', icon: '⚠️', era: 0, sec: 4, title: 'A warning', text: 'Bruno Huttner and colleagues point out that pulses with two photons give a key away.' },
    { year: '2000', icon: '🔪', era: 0, sec: 4, title: 'How bad is it?', text: 'Gilles Brassard and colleagues show that most experiments of the time were not secure.' },
    { year: '2003', icon: '🎭', era: 1, sec: 6, title: 'Decoys', text: 'Won-Young Hwang proposes mixing in pulses of another brightness to trap Eve.' },
    { year: '2005', icon: '📐', era: 1, sec: 6, title: 'A practical recipe', text: 'Two groups, one led by Hoi-Kwong Lo and one by Xiang-Bin Wang, turn the idea into a rigorous method.' },
    { year: '2006', icon: '🧪', era: 2, sec: 8, title: 'First test', text: 'Yi Zhao and colleagues in Toronto demonstrate decoy pulses in a 15-km fibre.' },
    { year: '2018', icon: '📏', era: 2, sec: 8, title: '421 kilometres', text: 'A team in Geneva sends a key through 421 km of low-loss fibre with decoy pulses.' },
    { year: '2023', icon: '⚡', era: 2, sec: 8, title: '100 megabits a second', text: 'A Chinese team reports more than 110 million secret bits per second over 10 km.' }
  ];
  FIG['fig-qk5-timeline'] = function (figEl) {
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

  /* Figure: photon numbers in a weak pulse */
  FIG['fig-qk5-pois'] = function (figEl) { mk(figEl, function (q) {
    var mu = 0.5, seed = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qk5-m', 'Average photons per pulse', 0.05, 3, 0.05, mu, '', function (x) { mu = x; draw(); }); buttons(q, ['Fire 60 more pulses'], function () { seed++; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 230, [1.2, 1]), A = newSVG(w, q, pn.H, 'Sixty laser pulses and the chances of each number of photons'), svg = A.svg, fs = A.fs, P = pn.P[0], per = 12, g = Math.min(34, (P.w - 16) / per), x0 = P.x + (P.w - g * per) / 2, r = warm(seed * 3 + 1), i, j; for (i = 0; i < 60; i++) { var n = Math.min(9, poisson(mu, r)), x = x0 + (i % per) * g, y = P.y + 14 + Math.floor(i / per) * 38; el('rect', { x: x + 1.5, y: y, width: g - 3, height: 32, rx: 4, fill: n === 0 ? c.raised : n === 1 ? GREEN : RED, 'fill-opacity': n ? 0.3 : 1, stroke: c.border }, svg); for (j = 0; j < Math.min(n, 6); j++) dot(svg, x + g / 2 + (n > 1 ? (j % 2 ? 1 : -1) * g * 0.17 : 0), y + 16 + (n > 2 ? (Math.floor(j / 2) - (Math.ceil(Math.min(n, 6) / 2) - 1) / 2) * 9 : 0), n > 4 ? 2.6 : 3.6, n === 1 ? GREEN : RED, c.surface); } txt(svg, P.x + P.w / 2, P.y + 220, 'sixty pulses', { size: fs(9.5), fill: c.muted });
      var p = [], f = 1; for (i = 0; i < 6; i++) { p.push(Math.exp(-mu) * Math.pow(mu, i) / f); f *= i + 1; } var o = ext(pn.P[1], { x0: 0, x1: 6, y0: 0, y1: 1, xl: 'photons in the pulse', yl: 'chance' }), ax = axes(svg, c, fs, ext(o, { xt: p.map(function (_, i) { return [i + 0.5, String(i)]; }), yt: [[0, '0'], [0.5, '50%'], [1, '100%']] })); p.forEach(function (v, i) { el('rect', { x: ax.X(i + 0.15), y: ax.Y(v), width: ax.X(0.7) - ax.X(0), height: ax.Y(0) - ax.Y(v), fill: i === 0 ? c.muted : i === 1 ? GREEN : RED, 'fill-opacity': 0.6 }, svg); });
      var m = 1 - p[0] - p[1], s = m / (1 - p[0]);
      out.innerHTML = 'With an average of <strong>' + num(mu, 2) + '</strong> photons, ' + pct(p[0], 0) + ' of the pulses are empty, ' + pct(p[1], 0) + ' hold exactly one photon and ' + pct(m, m < 0.01 ? 2 : 1) + ' hold more. Of the pulses that contain any light at all, <strong>' + pct(s, s < 0.1 ? 1 : 0) + '</strong> hold two or more (red), and those are the dangerous ones. ' + (mu < 0.15 ? 'Dimming the laser makes them rare, but most pulses are now empty and the key grows slowly.' : 'Dimming helps, at the price of more empty pulses.') + NOTE + 'Photons from a laser arrive independently, which gives the Poisson distribution.</span>';
    }
    live(draw);
  }); };

  /* Figure: the photon-number-splitting attack */
  FIG['fig-qk5-pns'] = function (figEl) { mk(figEl, function (q) {
    var mu = 0.2, d = 60, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qk5-u', 'Average photons per pulse', 0.01, 1, 0.01, mu, '', function (x) { mu = x; draw(); }); sld(ctr, 'qk5-d', 'Distance', 0, 200, 5, d, 'km', function (x) { d = x; draw(); }); var out = readout(q);
    function draw() {
      var M = 1 - Math.exp(-mu) * (1 + mu), T = function (x) { return 1 - Math.exp(-mu * 0.1 * Math.pow(10, -0.02 * x)); }, dc = 0; while (dc < 300 && T(dc) > M) dc++; var c = C(), A = newSVG(w, q, 260, 'Clicks that Bob expects against pulses with several photons'), svg = A.svg, fs = A.fs, o = wide({ L: 60, R: A.W - 14, T: 14, B: 216, x0: 0, x1: 200, y0: -7, y1: 0, xl: 'distance (km)', yl: 'share of pulses' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 200, 4), yt: logT(-7, 0, 1) })), Lm = Math.log10(M); if (dc < 200) el('rect', { x: ax.X(dc), y: o.T, width: o.R - ax.X(dc), height: o.B - o.T, fill: RED, 'fill-opacity': 0.07 }, svg); fplot(svg, ax, o, function (x) { return Math.log10(T(x)); }, { stroke: BLUE, 'stroke-width': 2.6 }, 100); fplot(svg, ax, o, function () { return Lm; }, { stroke: RED, 'stroke-width': 2.4 }, 2); dot(svg, ax.X(d), ax.Y(Math.log10(T(d))), 5.5, BLUE, c.surface); txt(svg, o.R - 6, ax.Y(Lm) - 7, 'two or more photons', { anchor: 'end', size: fs(10), fill: RED }); txt(svg, ax.X(62), ax.Y(Math.log10(T(62))) + 34, 'clicks Bob expects', { anchor: 'end', size: fs(10), fill: BLUE });
      out.innerHTML = 'Eve does this: she counts the photons in each pulse without touching their polarisation. From pulses with two or more she keeps one photon and sends the rest to Bob over a perfect line. The others she blocks. At <strong>' + d + ' km</strong> Bob expects a click for ' + sci(T(d), 1) + ' of the pulses, and ' + sci(M, 1) + ' of them have several photons. ' + (M >= T(d) ? '<strong>She can supply every click from those.</strong> Bob sees nothing unusual, no errors at all, and Eve knows the whole key.' : 'That is not enough to supply all his clicks, so she knows only a part of the key: at most ' + pct(M / T(d), 0) + '.') + ' At this brightness all secrecy ends at ' + (dc === 0 ? 'any distance' : dc >= 300 ? 'more than 300 km' : 'about <strong>' + dc + ' km</strong>') + '.' + NOTE + '0.2 dB/km, detectors with 10 % efficiency, no decoy pulses.</span>';
    }
    live(draw);
  }); };

  /* Figure: decoys */
  FIG['fig-qk5-dec'] = function (figEl) { mk(figEl, function (q) {
    var ev = 0, d = 50, mu = 0.5, nu = 0.1, w = div('', q), act = buttons(q, ['Honest line', 'Eve splits pulses'], function (i) { ev = i; act(i); draw(); }), ctr = div('fig-controls', q); sld(ctr, 'qk5-v', 'Brightness of the decoys', 0.02, 0.4, 0.02, nu, '', function (x) { nu = x; draw(); }); sld(ctr, 'qk5-k', 'Distance', 10, 100, 5, d, 'km', function (x) { d = x; draw(); }); var out = readout(q); act(0);
    function draw() {
      var eta = 0.1 * Math.pow(10, -0.02 * d), G = function (m) { return 1 - Math.exp(-m * eta); }, Mu = function (m) { return 1 - Math.exp(-m) * (1 + m); }, y1 = 0, y2 = G(mu) / Mu(mu); if (y2 > 1) { y2 = 1; y1 = (G(mu) - Mu(mu)) / (mu * Math.exp(-mu)); } var E = function (m) { return y1 * m * Math.exp(-m) + y2 * Mu(m); }, obs = [ev ? E(mu) : G(mu), ev ? E(nu) : G(nu)], ex = [G(mu), G(nu)], c = C(), A = newSVG(w, q, 250, 'Clicks per pulse for signals and decoys, expected and observed'), svg = A.svg, fs = A.fs, o = wide({ L: 60, R: A.W - 14, T: 20, B: 206, x0: 0, x1: 2, y0: 0, y1: ex[0] * 1.25, yl: 'clicks per thousand pulses' }, A.W, 620), ax = axes(svg, c, fs, ext(o, { xt: [[0.5, 'signals (0.5)'], [1.5, 'decoys (' + num(nu, 2) + ')']], yt: niceTicks(0, ex[0] * 1250, 4).map(function (t) { return Array.isArray(t) ? [t[0] / 1000, t[1]] : [t / 1000, String(t)]; }) }));
      [0, 1].forEach(function (j) { [[ex[j], c.muted, 0.12], [obs[j], j ? AMBER : BLUE, 0.52]].forEach(function (b, k) { el('rect', { x: ax.X(j + b[2]), y: ax.Y(b[0]), width: ax.X(0.34) - ax.X(0), height: ax.Y(0) - ax.Y(b[0]), fill: b[1], 'fill-opacity': k ? 0.75 : 0.35 }, svg); txt(svg, ax.X(j + b[2] + 0.17), ax.Y(b[0]) - 6, k ? 'seen' : 'expected', { size: fs(9.5), fill: c.ink2 }); }); });
      var ra = obs[1] / ex[1];
      out.innerHTML = (ev ? 'Eve blocks ' + (y1 > 0 ? 'most' : 'all') + ' single photons and lets multi-photon pulses through. She has tuned the attack so that the signals click exactly as often as Bob expects. But she cannot tell a signal from a decoy: a pulse with two photons looks the same whichever it came from. Decoys rarely hold two photons, so they now click ' + (ra < 0.97 ? 'only <strong>' + pct(ra, 0) + '</strong> as often as they should. <strong>The trap has closed.</strong>' : 'almost as often as they should. At this short distance she blocks little, and learns little.') : 'Alice mixes two brightnesses at random. On an honest line every photon has the same chance of arriving, so signals and decoys both click as often as expected. Only after Bob has measured does Alice say which pulses were decoys.') + NOTE + 'Signals: 0.5 photons on average. 0.2 dB/km, 10 % detectors, false clicks neglected.</span>';
    }
    live(draw);
  }); };

  /* Figure: best brightness */
  FIG['fig-qk5-mu'] = function (figEl) { mk(figEl, function (q) {
    var d = 60, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qk5-x', 'Distance', 0, 250, 5, d, 'km', function (x) { d = x; draw(); }); var out = readout(q), Y0 = 2e-7, ed = 0.01, f = 1.16;
    function R(mu, x, dec) { var eta = 0.2 * Math.pow(10, -0.02 * x), Q = Y0 + 1 - Math.exp(-eta * mu), E = (0.5 * Y0 + ed * (1 - Math.exp(-eta * mu))) / Q, Q1, e1; if (dec) { var Y1 = Y0 + eta - Y0 * eta; Q1 = Y1 * mu * Math.exp(-mu); e1 = (0.5 * Y0 + ed * eta) / Y1; } else { Q1 = Q - (1 - Math.exp(-mu) * (1 + mu)); if (Q1 <= 0) return 0; e1 = E * Q / Q1; } if (e1 >= 0.5) return 0; return Math.max(0, 0.5 * (Q1 * (1 - h2(e1)) - f * Q * h2(E))); }
    function best(x, dec) { var b = [0, 0]; for (var i = 0; i <= 160; i++) { var m = Math.pow(10, -4 + i * 0.0265), r = R(m, x, dec); if (r > b[0]) b = [r, m]; } return b; }
    function draw() {
      var c = C(), A = newSVG(w, q, 270, 'Secret bits per pulse against the brightness of the pulses'), svg = A.svg, fs = A.fs, o = wide({ L: 60, R: A.W - 14, T: 14, B: 226, x0: -4, x1: 0.3, y0: -9, y1: -1, xl: 'average photons per pulse', yl: 'secret bits per pulse' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: logT(-4, 0, 1), yt: logT(-9, -1, 2) })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), B = [best(d, 1), best(d, 0)]; [1, 0].forEach(function (k) { var P = [], i; for (i = 0; i <= 200; i++) { var x = -4 + i * 0.0215, r = R(Math.pow(10, x), d, k); if (r > 1e-12) P.push([ax.X(x), ax.Y(Math.log10(r))]); } if (P.length > 1) polyline(g, P, { stroke: k ? BLUE : AMBER, 'stroke-width': 2.6 }); var b = B[1 - k]; if (b[0] > 1e-9) dot(svg, ax.X(Math.log10(b[1])), ax.Y(Math.log10(b[0])), 5.5, k ? BLUE : AMBER, c.surface); }); vleg(svg, [[BLUE, 'with decoys'], [AMBER, 'without']], o.L + 12, o.T + 12, fs, c.ink2);
      out.innerHTML = 'At <strong>' + d + ' km</strong>, ' + (B[1][0] > 0 ? 'without decoys the laser must be dimmed to ' + (B[1][1] < 0.01 ? num(B[1][1], 4) : num(B[1][1], 2)) + ' photons per pulse, giving ' + sci(B[1][0], 1) + ' secret bits per pulse. ' : 'without decoys <strong>no brightness</strong> gives a key. ') + (B[0][0] > 0 ? 'With decoys the best brightness is about <strong>' + num(B[0][1], 2) + '</strong>, giving ' + sci(B[0][0], 1) + (B[1][0] > 0 ? ', <strong>' + (B[0][0] / B[1][0] >= 10 ? Math.round(B[0][0] / B[1][0]).toLocaleString('en-GB') : num(B[0][0] / B[1][0], 1)) + ' times</strong> as much.' : '.') + ' It hardly depends on distance.' : 'Even with decoys, false clicks now drown the key.') + NOTE + '0.2 dB/km, 20 % detectors, 1 % optical errors, false clicks 2 × 10⁻⁷ per pulse, endless key and an ideal set of decoys.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-qk5'] = function (figEl) { quiz(figEl, [
    ['Why not simply use true single-photon sources?', 'Good, fast ones at telecom wavelengths are hard to make', 'They are forbidden', 'They are too bright', 'Bob dislikes them', 'Dimmed lasers are cheap and very fast.'],
    ['A pulse holds 0.1 photons on average. What does that mean?', 'Most pulses are empty, some hold one, a few more', 'Each holds a tenth of a photon', 'Every tenth photon is red', 'All pulses are equal', 'Photons are never divided.'],
    ['What does Eve do with a two-photon pulse?', 'Keeps one photon and lets the other go', 'Blocks it', 'Copies it', 'Nothing', 'She waits for the alphabet to be announced, then measures hers.'],
    ['Why does this attack cause no errors?', 'Bob’s photon is untouched', 'Eve corrects them', 'Bob does not look', 'It does cause errors', 'The error test is blind to it.'],
    ['How does Eve hide that she blocks single photons?', 'She replaces the lossy line by a better one', 'She tells Bob', 'She makes noise', 'She cannot', 'Bob expects most photons to be lost anyway.'],
    ['What is a decoy pulse?', 'A pulse of different brightness, mixed in at random', 'A false message', 'A pulse with no colour', 'A pulse from Eve', 'It looks no different to Eve.'],
    ['Why can’t Eve treat decoys and signals differently?', 'A pulse with n photons looks the same whichever it came from', 'She has no time', 'She does not know of decoys', 'She can', 'Only the statistics differ.'],
    ['When does Alice reveal which pulses were decoys?', 'After Bob has measured', 'Before sending', 'Never', 'While sending', 'Otherwise Eve could adapt.'],
    ['About how bright are signals in a decoy system?', 'About half a photon per pulse', 'Exactly one', 'A thousand photons', '0.0001 photons', 'Almost independent of the distance.'],
    ['What must also be random in each pulse?', 'Its overall phase', 'Its colour', 'Its length', 'Its speed', 'Otherwise the photon-number picture does not hold.']
  ]); };
})();
