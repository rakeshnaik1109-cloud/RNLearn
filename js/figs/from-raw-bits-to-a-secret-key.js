/* ==========================================================================
   RNLearn — Quantum Communication | From Raw Bits to a Secret Key, Part 4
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
  var ERAS = [{ name: 'Methods', color: '#2563eb' }, { name: 'Proofs', color: '#7c3aed' }, { name: 'Real numbers', color: '#0d9488' }];
  var EVENTS = [
    { year: '1948', icon: '📐', era: 0, sec: 4, title: 'The cost of errors', text: 'Claude Shannon works out how much must be said to correct a given error rate.' },
    { year: '1988', icon: '🗜️', era: 0, sec: 5, title: 'Privacy amplification', text: 'Charles Bennett, Gilles Brassard and Jean-Marc Robert show how to squeeze a partly known key into a secret one.' },
    { year: '1994', icon: '🔎', era: 0, sec: 4, title: 'Cascade', text: 'Gilles Brassard and Louis Salvail publish an efficient way to find errors by comparing parities.' },
    { year: '1999', icon: '✅', era: 1, sec: 6, title: 'Secure against everything', text: 'Hoi-Kwong Lo and Hoi Fung Chau prove security against any attack, given quantum computers at both ends.' },
    { year: '2005', icon: '🧱', era: 1, sec: 6, title: 'A modern foundation', text: 'Renato Renner’s doctoral thesis gives proofs that say exactly what “secure” means.' },
    { year: '2012', icon: '🔢', era: 2, sec: 7, title: 'Short keys', text: 'Marco Tomamichel and colleagues show how many photons a proven key needs in practice.' }
  ];
  FIG['fig-qk4-timeline'] = function (figEl) {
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

  /* Figure: estimating the error rate from a sample */
  FIG['fig-qk4-est'] = function (figEl) { mk(figEl, function (q) {
    var l = 2.5, e = 4, seed = 1, w = div('', q); buttons(q, ['Take another sample'], function () { seed++; draw(); }); var ctr = div('fig-controls', q); sld(ctr, 'qk4-n', 'Size of the sample, as log₁₀', 1.5, 5, 0.25, l, '', function (x) { l = x; draw(); }); sld(ctr, 'qk4-e', 'True error rate', 1, 12, 0.5, e, '%', function (x) { e = x; draw(); }); var out = readout(q);
    function draw() {
      var n = Math.round(Math.pow(10, l)), p = e / 100, k = binom(n, p, warm(seed * 7)), z = k / n, mu = Math.sqrt(Math.log(1e10) / (2 * n)), s = Math.sqrt(p * (1 - p) / n), up = z + mu, c = C(), A = newSVG(w, q, 230, 'Range of sample results and the safe estimate'), svg = A.svg, fs = A.fs, o = wide({ L: 20, R: A.W - 14, T: 20, B: 186, x0: 0, x1: 0.3, y0: 0, y1: 1.15, xl: 'error rate' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: [[0, '0'], [0.05, '5%'], [0.1, '10%'], [0.15, '15%'], [0.2, '20%'], [0.25, '25%'], [0.3, '30%']], yt: [] })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); el('rect', { x: ax.X(0.11), y: o.T, width: o.R - ax.X(0.11), height: o.B - o.T, fill: RED, 'fill-opacity': 0.07 }, svg); txt(svg, o.R - 6, o.T + 12, 'no key possible', { anchor: 'end', size: fs(9.5), fill: RED }); polyline(g, Array.from({ length: 1201 }, function (_, i) { var x = i * 0.00025; return [ax.X(x), ax.Y(Math.exp(-Math.pow((x - p) / s, 2) / 2))]; }), { stroke: BLUE, 'stroke-width': 2 }); vline(svg, ax, o, z, GREEN); if (up < 0.3) vline(svg, ax, o, up, AMBER); txt(svg, ax.X(z) + 5, o.T + 40, 'sample', { anchor: 'start', size: fs(10), fill: GREEN }); if (up < 0.29) txt(svg, ax.X(up) + 5, o.T + 60, 'safe estimate', { anchor: 'start', size: fs(10), fill: AMBER });
      out.innerHTML = 'Alice and Bob compare <strong>' + n.toLocaleString('en-GB') + '</strong> bits and find ' + k.toLocaleString('en-GB') + ' error' + (k === 1 ? '' : 's') + ': <strong>' + pct(z, 1) + '</strong>. But a sample can be lucky, and Eve may hope for that. To be wrong less than once in ten billion times they must add a safety margin of ' + pct(mu, 1) + ' and reckon with <strong>' + pct(up, 1) + '</strong>. ' + (up > 0.11 ? 'That is above 11 %, so <strong>no key</strong> can be made, even though the line is good. A larger sample would help.' : 'That is below 11 %, so a key can be made. A larger sample would shrink the margin.') + NOTE + 'Blue: spread of possible sample results. Margin by Hoeffding’s inequality with a failure chance of 10⁻¹⁰.</span>';
    }
    live(draw);
  }); };

  /* Figure: finding an error by parity */
  FIG['fig-qk4-par'] = function (figEl) { mk(figEl, function (q) {
    var n = 32, seed = 3, st = 0, E, K, w = div('', q); buttons(q, ['Next question', 'New block'], function (i) { if (i) { seed++; fresh(); } else st++; draw(); }); var out = readout(q); function fresh() { var r = warm(seed * 5 + 1); K = []; for (var i = 0; i < n; i++) K.push(r() < 0.5 ? 0 : 1); E = Math.floor(r() * n); st = 0; } fresh();
    function draw() {
      var c = C(), A = newSVG(w, q, (q.clientWidth || 700) < 590 ? 196 : 100, 'Alice’s and Bob’s bits, with the part being compared'), svg = A.svg, fs = A.fs, two = A.W < 560, per = two ? 16 : 32, g = Math.min(26, (A.W - 60) / per), x0 = 52 + (A.W - 60 - g * per) / 2, lo = 0, hi = n, t, L = []; for (t = 0; t < Math.min(st, 6); t++) { if (t === 0) { L.push([0, n, 1]); continue; } var m = (lo + hi) / 2, odd = E < m; L.push([lo, m, odd ? 1 : 0]); if (odd) hi = m; else lo = m; } var done = st >= 6, ask = L.length ? L[L.length - 1] : null;
      for (var r = 0; r < n / per; r++) [0, 1].forEach(function (who) { var y = 16 + r * 88 + who * 34; txt(svg, x0 - 8, y + 16, who ? 'Bob' : 'Alice', { anchor: 'end', size: fs(10), fill: c.ink2 }); for (var i = 0; i < per; i++) { var j = r * per + i, b = K[j] ^ (who && j === E && !done ? 1 : 0), inA = ask && j >= ask[0] && j < ask[1], cand = j >= lo && j < hi; el('rect', { x: x0 + i * g + 0.8, y: y, width: g - 1.6, height: 24, rx: 3, fill: done && j === E ? GREEN : inA ? AMBER : st && !cand ? c.surface : c.raised, 'fill-opacity': done && j === E ? 0.6 : inA && !done ? 0.45 : 1, stroke: c.border }, svg); txt(svg, x0 + (i + 0.5) * g, y + 16, String(b), { size: fs(10.5), fill: st && !cand && !inA ? c.faint : c.ink }); } });
      out.innerHTML = (st === 0 ? 'One of these 32 bits differs between Alice and Bob. They must find it by talking on an open line, giving away as little as possible.' : done ? 'Found and corrected (green) after <strong>6</strong> questions. Each answer was one bit spoken aloud, so Eve has learned six facts about the block. Those must be removed later.' : 'Question ' + st + ': “Is the number of 1s in the amber part odd or even?” The answers are <strong>' + (ask[2] ? 'different, so the error is in there' : 'the same, so the error is in the other half') + '</strong>. ' + (hi - lo === 1 ? 'Only one bit is left.' : (hi - lo) + ' candidates remain.')) + NOTE + 'This is the heart of the Cascade method. Blocks with two errors look fine at first and are caught by mixing the bits and repeating.</span>';
    }
    live(draw);
  }); };

  /* Figure: privacy amplification with random parities */
  FIG['fig-qk4-priv'] = function (figEl) { mk(figEl, function (q) {
    var k = 10, m = 6, n = 20, seed = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qk4-k', 'Bits that Eve knows (of 20)', 0, 20, 1, k, '', function (x) { k = x; draw(); }); sld(ctr, 'qk4-m', 'Length of the final key', 1, 20, 1, m, '', function (x) { m = x; draw(); }); buttons(q, ['New random recipe'], function () { seed++; draw(); }); var out = readout(q), T = {};
    function rank(R) { var r = 0; R = R.slice(); for (var b = 0; b < 20; b++) { var p = -1, i; for (i = r; i < R.length; i++) if (R[i] >> b & 1) { p = i; break; } if (p < 0) continue; var t = R[p]; R[p] = R[r]; R[r] = t; for (i = 0; i < R.length; i++) if (i !== r && (R[i] >> b & 1)) R[i] ^= R[r]; r++; } return r; }
    function leak(mm, kk, r) { var u = n - kk, R = []; for (var i = 0; i < mm; i++) R.push(Math.floor(r() * Math.pow(2, u))); return mm - (u ? rank(R) : 0); }
    function avg(kk) { if (T[kk]) return T[kk]; var r = warm(77), o = []; for (var mm = 1; mm <= 20; mm++) { var s = 0; for (var t = 0; t < 120; t++) s += leak(mm, kk, r); o.push(s / 120); } return (T[kk] = o); }
    function draw() {
      var c = C(), pn = panes(q, 2, 250, [1, 1.1]), A = newSVG(w, q, pn.H, 'A long, partly known key squeezed into a short secret one'), svg = A.svg, fs = A.fs, P = pn.P[0], r = warm(seed * 3), g = Math.min(17, (P.w - 20) / n), x0 = P.x + (P.w - g * n) / 2, xm = P.x + (P.w - g * m) / 2, i, j, M = []; for (j = 0; j < m; j++) { M.push([]); for (i = 0; i < n; i++) M[j].push(r() < 0.5 ? 1 : 0); }
      M.forEach(function (R, j) { R.forEach(function (v, i) { if (v) el('line', { x1: x0 + (i + 0.5) * g, y1: P.y + 58, x2: xm + (j + 0.5) * g, y2: P.y + 176, stroke: i < k ? RED : BLUE, 'stroke-opacity': 0.22 }, svg); }); }); for (i = 0; i < n; i++) el('rect', { x: x0 + i * g + 1, y: P.y + 38, width: g - 2, height: 20, rx: 3, fill: i < k ? RED : BLUE, 'fill-opacity': 0.6 }, svg);
      var rows = M.map(function (R) { var v = 0; for (i = k; i < n; i++) if (R[i]) v += Math.pow(2, i - k); return v; }), lk = m - (k < n ? rank(rows) : 0); for (j = 0; j < m; j++) el('rect', { x: xm + j * g + 1, y: P.y + 176, width: g - 2, height: 20, rx: 3, fill: GREEN, 'fill-opacity': 0.7 }, svg); txt(svg, P.x + P.w / 2, P.y + 26, '20 bits, ' + k + ' known to Eve (red)', { size: fs(10), fill: c.ink2 }); txt(svg, P.x + P.w / 2, P.y + 214, 'final key: ' + m + ' bit' + (m > 1 ? 's' : ''), { size: fs(10), fill: c.ink2 });
      var V = avg(k), o = ext(pn.P[1], { x0: 0, x1: 20, y0: 0, y1: 20, xl: 'length of the final key', yl: 'bits Eve knows about it' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 20, 4), yt: niceTicks(0, 20, 4) })); vline(svg, ax, o, n - k, AMBER); polyline(svg, [[ax.X(0), ax.Y(0)]].concat(V.map(function (v, i) { return [ax.X(i + 1), ax.Y(v)]; })), { stroke: RED, 'stroke-width': 2.4 }); dot(svg, ax.X(m), ax.Y(V[m - 1]), 5.5, RED, c.surface);
      out.innerHTML = 'Every bit of the final key is the parity (odd or even) of a random half of the raw bits. Miss a single one of them and you know nothing about the result. Eve knows ' + k + ' of 20. ' + (m <= n - k - 3 ? 'With a final key of ' + m + ' bits she knows on average only <strong>' + num(V[m - 1], 2) + '</strong> of a bit.' : m <= n - k ? 'With a final key of ' + m + ' bits she knows on average <strong>' + num(V[m - 1], 2) + '</strong> of a bit. A little shorter would be safer.' : 'A final key of ' + m + ' bits is too long: she knows about <strong>' + num(V[m - 1], 1) + '</strong> bits of it.') + ' The rule: shorten the key by what she knows (amber line: ' + (n - k) + '), and then by a few bits more. Each extra bit removed halves what is left to her.' + NOTE + 'In this recipe Eve knows ' + lk + ' bit' + (lk === 1 ? '' : 's') + '. The recipe is public, and chosen only after the photons have been measured. Curve: average over random recipes.</span>';
    }
    live(draw);
  }); };

  /* Figure: finite keys */
  FIG['fig-qk4-fin'] = function (figEl) { mk(figEl, function (q) {
    var l = 5, Q = 2, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qk4-b', 'Kept bits in one block, as log₁₀', 3, 9, 0.25, l, '', function (x) { l = x; draw(); }); sld(ctr, 'qk4-q', 'Error rate', 0, 11, 0.5, Q, '%', function (x) { Q = x; draw(); }); var out = readout(q);
    function rate(N, e) { var b = [0, 0]; [0.02, 0.05, 0.1, 0.2, 0.3, 0.5].forEach(function (f) { var k = f * N, n = N - k, mu = Math.sqrt((n + k) / (n * k) * (k + 1) / k * Math.log(2 / 1e-10)), r = e + mu >= 0.5 ? 0 : (n * (1 - h2(e + mu)) - 1.1 * n * h2(e) - Math.log2(2 / (1e-20 * 1e-10))) / N; if (r > b[0]) b = [r, f]; }); return b; }
    function draw() {
      var c = C(), A = newSVG(w, q, 260, 'Secret bits per kept bit against the size of a block'), svg = A.svg, fs = A.fs, o = wide({ L: 56, R: A.W - 14, T: 14, B: 216, x0: 3, x1: 9, y0: 0, y1: 1.02, xl: 'kept bits in one block', yl: 'secret bits per kept bit' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: logT(3, 9, 1), yt: [[0, '0'], [0.5, '0.5'], [1, '1']] })), e = Q / 100, inf = Math.max(0, 1 - 2.1 * h2(e)), i, P = []; for (i = 0; i <= 120; i++) P.push([ax.X(3 + i / 20), ax.Y(rate(Math.pow(10, 3 + i / 20), e)[0])]); hline(svg, ax, o, inf, AMBER); txt(svg, o.L + 6, ax.Y(inf) - 6, 'endless key', { anchor: 'start', size: fs(9.5), fill: AMBER }); polyline(svg, P, { stroke: BLUE, 'stroke-width': 2.6 }); var R = rate(Math.pow(10, l), e); dot(svg, ax.X(l), ax.Y(R[0]), 5.5, RED, c.surface);
      out.innerHTML = 'From a block of <strong>' + Math.round(Math.pow(10, l)).toLocaleString('en-GB') + '</strong> kept bits with ' + num(Q, 1) + ' % errors one gets ' + (R[0] > 0 ? '<strong>' + num(R[0], 2) + '</strong> secret bits per kept bit, ' + Math.round(R[0] * Math.pow(10, l)).toLocaleString('en-GB') + ' in all. About ' + Math.round(R[1] * 100) + ' % of the bits are best used for testing.' : '<strong>no key at all</strong>. The safety margins eat everything.') + ' For an endless block the figure would be ' + num(inf, 2) + '. Short blocks pay heavily for being sure, which matters when photons are scarce, as on a passing satellite.' + NOTE + 'Ideal single photons, formula of Tomamichel and colleagues; total failure chance of the order of 10⁻¹⁰; error correction 10 % above the Shannon limit.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-qk4'] = function (figEl) { quiz(figEl, [
    ['What are the four steps after the photons are measured?', 'Sift, estimate errors, correct them, amplify privacy', 'Copy, paste, print, send', 'Encrypt, decrypt, sign, seal', 'Measure, repeat, stop, wait', 'All by ordinary computers over an open line.'],
    ['Why add a safety margin to the measured error rate?', 'A sample may be better than the whole by luck', 'To slow Eve down', 'Because detectors are cold', 'To use up bits', 'Larger samples need smaller margins.'],
    ['What is a parity?', 'Whether the number of 1s is odd or even', 'The number of zeros', 'A kind of photon', 'A copy of the key', 'One bit of information about many bits.'],
    ['How many questions locate one error among 1024 bits?', '11', '1024', '2', '512', 'One to notice it and ten halvings.'],
    ['Why does error correction help Eve?', 'Every parity spoken aloud tells her something', 'It creates errors', 'It slows Bob', 'It does not', 'The same number of bits is removed afterwards.'],
    ['What does privacy amplification do?', 'Turns a long, partly known key into a shorter, secret one', 'Makes the key louder', 'Adds photons', 'Hides Alice’s name', 'By taking parities of many random bits.'],
    ['Eve knows 300 of 1000 bits. How long can the final key be, at most?', 'A little under 700 bits', '1000 bits', '300 bits', 'Any length', 'Shorten it by what she knows, plus a margin.'],
    ['What secret fraction does BB84 give at an error rate Q, for long keys?', '1 − 2h(Q)', '1 − Q', 'Q', '2Q', 'One h for correcting, one for what Eve may know.'],
    ['Why are short blocks inefficient?', 'Statistical margins take a large share', 'They are too fast', 'Photons are heavier', 'They are not', 'Certainty costs a nearly fixed amount.'],
    ['What does “secure to 10⁻¹⁰” mean?', 'The key differs from a perfect one with a chance of at most 1 in 10 billion', 'It lasts 10 years', 'It has 10 digits', 'Eve needs 10 computers', 'A statement about the whole procedure.']
  ]); };
})();
