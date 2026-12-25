/* ==========================================================================
   RNLearn — Quantum Sensing | What Is a Quantum Sensor?, Part 1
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
  /* Quantum Sensing shared helpers */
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

  /* Series map */
  var SER_PART = 1;
  var SER_SLUGS = ['what-is-a-quantum-sensor', 'the-qubit-as-a-probe', 'ramsey-interferometry', 'noise-and-coherence', 'atomic-clocks', 'atom-interferometers', 'quantum-magnetometers', 'diamond-nv-centres', 'squeezed-light-and-gravitational-waves', 'the-quantum-limits'];
  var SER_PARTS = [
    ['What Is a Quantum Sensor?', 'Why fragile quantum states make sensitive probes.'],
    ['The Qubit as a Probe', 'The Bloch sphere, pulses, phase and readout.'],
    ['Ramsey Interferometry', 'Two pulses, fringes and turning phase into a measurement.'],
    ['Noise and Coherence', 'Relaxation, dephasing, echoes and dynamical decoupling.'],
    ['Atomic Clocks', 'Caesium fountains, optical lattices and time as a sensor of gravity.'],
    ['Atom Interferometers', 'Matter waves that measure gravity and rotation.'],
    ['Quantum Magnetometers', 'SQUIDs, vapour cells and the magnetic fields of the brain.'],
    ['Diamond NV Centres', 'A single defect as a nanoscale sensor at room temperature.'],
    ['Squeezed Light and Gravitational Waves', 'Getting below shot noise in kilometre-long detectors.'],
    ['The Quantum Limits', 'Fisher information, entanglement and the Heisenberg limit.']
  ];
  var SER_SHORT = ['Sensors', 'Qubit', 'Ramsey', 'Coherence', 'Clocks', 'Atom waves', 'Magnetism', 'NV centres', 'Squeezing', 'Limits'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: how quantum sensing works (Parts 1–4).'], [4, '#0d9488', 'Teal: atoms as sensors (5–7).'], [7, '#d97706', 'Amber: sensing in solids and with light (8–9).'], [9, '#7c3aed', 'Purple: the ultimate limits (10).']];
  FIG['fig-qs-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Foundations', color: '#2563eb' }, { name: 'Atomic probes', color: '#0d9488' }, { name: 'New platforms', color: '#d97706' }];
  var EVENTS = [
    { year: '1938', icon: '🧲', era: 0, sec: 3, title: 'Molecular-beam resonance', text: 'Isidor Rabi and colleagues flip nuclear spins with radio waves and read magnetic moments from the resonance.' },
    { year: '1950', icon: '〰️', era: 0, sec: 4, title: 'Separated fields', text: 'Norman Ramsey splits the pulse in two and makes the resonance far sharper.' },
    { year: '1955', icon: '⏱️', era: 1, sec: 7, title: 'The caesium clock', text: 'Louis Essen and Jack Parry run the first practical caesium atomic clock in England.' },
    { year: '1964', icon: '🔁', era: 1, sec: 7, title: 'Interference in superconductors', text: 'Robert Jaklevic and colleagues see quantum interference between two Josephson junctions, the principle of the SQUID.' },
    { year: '1991', icon: '🌊', era: 1, sec: 7, title: 'Atoms as waves', text: 'Mark Kasevich and Steven Chu build a light-pulse atom interferometer that senses gravity.' },
    { year: '1993', icon: '🎲', era: 0, sec: 5, title: 'Projection noise', text: 'Wayne Itano and colleagues measure the random scatter that quantum measurement itself imposes.' },
    { year: '2008', icon: '💎', era: 2, sec: 7, title: 'Diamond magnetometers', text: 'Two teams use single nitrogen-vacancy centres in diamond as nanoscale magnetic sensors.' },
    { year: '2017', icon: '📖', era: 2, sec: 4, title: 'A field with a name', text: 'Christian Degen, Friedemann Reinhard and Paola Cappellaro set out a common framework for quantum sensing.' }
  ];
  FIG['fig-qs1-timeline'] = function (figEl) {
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

  /* Figure: choosing a transition */
  FIG['fig-qs1-shift'] = function (figEl) { mk(figEl, function (q) {
    var S = [['Electron spin', RED, function (B) { return 28.025 * B * 1000; }], ['Proton spin', BLUE, function (B) { return 0.042577 * B * 1000; }], ['Caesium clock transition', TEAL, function (B) { return 0.0427 * B * B * 1; }]], B = 50, w = div('', q);
    var ctr = div('fig-controls', q); sld(ctr, 'qs1-b', 'Magnetic field', 1, 100, 1, B, 'µT', function (x) { B = x; draw(); });
    var out = readout(q);
    function f(v) { return v >= 1e6 ? num(v / 1e6, 2) + ' MHz' : v >= 1e3 ? num(v / 1e3, 2) + ' kHz' : num(v, v < 10 ? 2 : 0) + ' Hz'; }
    function draw() {
      var c = C(), A = newSVG(w, q, 250, 'Frequency shift against magnetic field for three transitions, on a logarithmic scale'), svg = A.svg, fs = A.fs;
      var o = wide({ L: 56, R: A.W - 14, T: 14, B: 206, x0: 1, x1: 100, y0: -2, y1: 7, xl: 'magnetic field (µT)', yl: 'frequency shift (Hz)', xt: [[1, '1'], [25, '25'], [50, '50'], [75, '75'], [100, '100']], yt: [[-2, '0.01'], [0, '1'], [3, '10³'], [6, '10⁶']] }, A.W), ax = plotAxes(svg, c, fs, o);
      S.forEach(function (s) { fplot(svg, ax, o, function (x) { return Math.log10(s[2](x)); }, { stroke: s[1], 'stroke-width': 2.4 }); dot(svg, ax.X(B), ax.Y(Math.log10(s[2](B))), 5, s[1], c.surface); });
      vline(svg, ax, o, B, c.muted); S.forEach(function (s) { txt(svg, o.R - 4, ax.Y(Math.log10(s[2](88))) - 8, s[0], { anchor: 'end', size: fs(9.5), fill: s[1], weight: 600 }); });
      out.innerHTML = 'In a field of <strong>' + B + ' µT</strong> (the Earth’s is about 25 to 65 µT) the electron-spin frequency is <strong>' + f(S[0][2](B)) + '</strong>, the proton’s is <strong>' + f(S[1][2](B)) + '</strong>, and the caesium clock transition moves by only <strong>' + f(S[2][2](B)) + '</strong> out of 9.19 billion hertz. A magnetometer wants the steepest line it can get; a clock wants the flattest. The clock line also starts out flat, growing with the square of the field, which is why clocks run in a small steady field.' + NOTE + 'Slopes: electron 28.0 GHz/T, proton 42.6 MHz/T; caesium 0.0427 Hz per µT². Vertical scale is logarithmic.</span>';
    }
    live(draw);
  }); };

  /* Figure: the sensing recipe */
  FIG['fig-qs1-recipe'] = function (figEl) { mk(figEl, function (q) {
    var step = 0, B = 0.35, w = div('', q);
    var act = buttons(q, ['1. Prepare', '2. Superpose', '3. Sense', '4. Convert', '5. Read out'], function (i) { step = i; act(i); draw(); });
    var ctr = div('fig-controls', q); sld(ctr, 'qs1-r', 'Phase picked up from the signal', 0, 180, 5, 70, '°', function (x) { B = x / 180; draw(); }); B = 70 / 180;
    var out = readout(q); act(0);
    var T = ['<strong>Prepare.</strong> Every probe starts in the same known state, here |0⟩, usually by shining laser light on it.', '<strong>Superpose.</strong> A quarter-turn pulse tips the state to the equator: an equal superposition of |0⟩ and |1⟩, as sensitive to its surroundings as a two-level system can be.', '<strong>Sense.</strong> The quantity being measured changes the energy gap, so the state turns about the vertical axis. The longer it waits, the larger the angle, called the <strong>phase</strong>.', '<strong>Convert.</strong> A phase cannot be seen directly: measuring now would give 50:50 whatever the angle. A second quarter-turn pulse turns the phase into a height on the sphere.', '<strong>Read out.</strong> The measurement gives |0⟩ or |1⟩ at random, with a chance set by the height. Repeating many times reveals the chance, hence the phase, hence the signal.'];
    function draw() {
      var c = C(), A = newSVG(w, q, 240, 'State of the probe on the Bloch sphere at each step of a sensing cycle'), svg = A.svg, fs = A.fs, W = A.W, cx = W < 560 ? W * 0.33 : W * 0.3, cy = 122, R = 86, ph = Math.PI * B;
      var pr = bloch(svg, c, fs, cx, cy, R), v = [[0, 0, -1], [1, 0, 0], [Math.cos(ph), Math.sin(ph), 0], [0, Math.sin(ph), Math.cos(ph)], [0, Math.sin(ph), Math.cos(ph)]][step], P = [], k;
      if (step === 2) { for (k = 0; k <= 30; k++) P.push(pr([Math.cos(ph * k / 30), Math.sin(ph * k / 30), 0])); polyline(svg, P, { stroke: AMBER, 'stroke-width': 2.4 }); }
      if (step === 1) { for (k = 0; k <= 30; k++) P.push(pr([Math.sin(Math.PI / 2 * k / 30), 0, -Math.cos(Math.PI / 2 * k / 30)])); polyline(svg, P, { stroke: AMBER, 'stroke-width': 2.4 }); }
      vec(svg, pr, cx, cy, v, BLUE, 3);
      var p1 = (1 + v[2]) / 2, bx = W < 560 ? W * 0.72 : W * 0.62, bw = Math.min(46, W * 0.09), H = 150;
      [['|0⟩', 1 - p1, TEAL], ['|1⟩', p1, RED]].forEach(function (b, i) { var x = bx + i * (bw + 22); el('rect', { x: x, y: 40, width: bw, height: H, fill: 'none', stroke: c.border }, svg); el('rect', { x: x, y: 40 + H * (1 - b[1]), width: bw, height: H * b[1], fill: b[2], 'fill-opacity': step === 4 ? 0.85 : 0.35 }, svg); txt(svg, x + bw / 2, 208, b[0], { size: fs(11), fill: c.ink2 }); txt(svg, x + bw / 2, 32, Math.round(100 * b[1]) + '%', { size: fs(10), fill: c.ink2 }); });
      txt(svg, bx + bw + 11, 230, 'chance if measured now', { size: fs(9.5), fill: c.muted });
      out.innerHTML = T[step] + (step === 4 ? ' Here the phase of ' + Math.round(B * 180) + '° gives |1⟩ with a chance of ' + Math.round(100 * p1) + ' %.' : '') + NOTE + 'The sphere is the Bloch sphere, explained in Part 2; no noise is included.</span>';
    }
    live(draw);
  }); };

  /* Figure: projection noise */
  FIG['fig-qs1-proj'] = function (figEl) { mk(figEl, function (q) {
    var lN = 2, p = 0.5, seed = 1, w = div('', q);
    buttons(q, ['Measure again'], function () { seed++; draw(); });
    var ctr = div('fig-controls', q); sld(ctr, 'qs1-n', 'Number of atoms, as log₁₀ N', 0.5, 5, 0.5, lN, '', function (x) { lN = x; draw(); }); sld(ctr, 'qs1-p', 'True chance of |1⟩', 0, 1, 0.05, p, '', function (x) { p = x; draw(); });
    var out = readout(q);
    function draw() {
      var N = Math.round(Math.pow(10, lN)), r = warm(seed), a = [], i, m = 0, s = 0; for (i = 0; i < 300; i++) a.push(binom(N, p, r) / N); a.forEach(function (v) { m += v / 300; }); a.forEach(function (v) { s += (v - m) * (v - m) / 299; }); s = Math.sqrt(s); var th = Math.sqrt(p * (1 - p) / N);
      var c = C(), pn = panes(q, 2, 230), A = newSVG(w, q, pn.H, 'Three hundred repeated measurements and their distribution'), svg = A.svg, fs = A.fs;
      var o = ext(pn.P[0], { x0: 0, x1: 300, y0: 0, y1: 1, xl: 'repeat', yl: 'fraction found in |1⟩' }), ax = plotAxes(svg, c, fs, o); a.forEach(function (v, k) { dot(svg, ax.X(k), ax.Y(v), 1.8, BLUE); }); hline(svg, ax, o, p, RED);
      var h = hist(a, -0.005, 1.005, 101), mx = Math.max.apply(null, h), o2 = ext(pn.P[1], { x0: 0, x1: 1, y0: 0, y1: mx * 1.1, xl: 'fraction found in |1⟩', yl: 'number of repeats', yt: niceTicks(0, mx, 3) }), a2 = plotAxes(svg, c, fs, o2); bars(svg, a2, h, -0.005, 1.005, 1, BLUE, 0.7);
      out.innerHTML = 'Each repeat measures <strong>' + N.toLocaleString('en-GB') + ' atoms</strong> once and reports the fraction found in |1⟩. Each atom answers only 0 or 1, so the fraction scatters by <strong>' + p3(s) + '</strong> in this run; theory gives √(p(1 − p)/N) = <strong>' + p3(th) + '</strong>. ' + (p === 0 || p === 1 ? 'With p at 0 or 1 there is no scatter at all: the atoms are already in a definite state.' : 'This <strong>quantum projection noise</strong> is there even with perfect equipment. A hundred times more atoms makes it only ten times smaller.') + NOTE + 'Simulated: 300 repeats with independent atoms.</span>';
    }
    live(draw);
  }); };

  /* Figure: averaging and drift */
  FIG['fig-qs1-avg'] = function (figEl) { mk(figEl, function (q) {
    var eta = 10, fl = -1, w = div('', q);
    var ctr = div('fig-controls', q); sld(ctr, 'qs1-e', 'Sensitivity η', 1, 50, 1, eta, 'pT/√Hz', function (x) { eta = x; draw(); }); sld(ctr, 'qs1-d', 'Drift after 1 s, as log₁₀ pT', -3, 1, 0.5, fl, '', function (x) { fl = x; draw(); });
    var out = readout(q);
    function draw() {
      var c = C(), A = newSVG(w, q, 250, 'Uncertainty against averaging time on logarithmic axes'), svg = A.svg, fs = A.fs, D = Math.pow(10, fl);
      var o = wide({ L: 56, R: A.W - 14, T: 14, B: 206, x0: 0, x1: 5, y0: -3, y1: 3, xl: 'averaging time (s)', yl: 'uncertainty (pT)', xt: logT(0, 5), yt: [[-3, '0.001'], [-1, '0.1'], [1, '10'], [3, '1000']] }, A.W), ax = plotAxes(svg, c, fs, o);
      function wn(x) { return eta / Math.sqrt(Math.pow(10, x)); } function dr(x) { return D * Math.sqrt(Math.pow(10, x)); }
      fplot(svg, ax, o, function (x) { return Math.log10(wn(x)); }, { stroke: BLUE, 'stroke-width': 1.8, 'stroke-dasharray': '6 3' }); fplot(svg, ax, o, function (x) { return Math.log10(dr(x)); }, { stroke: AMBER, 'stroke-width': 1.8, 'stroke-dasharray': '6 3' });
      fplot(svg, ax, o, function (x) { return Math.log10(Math.sqrt(wn(x) * wn(x) + dr(x) * dr(x))); }, { stroke: PURPLE, 'stroke-width': 3 });
      var tb = eta / D, best = Math.sqrt(2 * eta * D), lt = Math.log10(tb); if (lt <= 5) dot(svg, ax.X(Math.max(0, lt)), ax.Y(Math.log10(best)), 6, PURPLE, c.surface);
      vleg(svg, [[PURPLE, 'total'], [BLUE, 'random noise', '6 3'], [AMBER, 'drift', '6 3']], o.R - 110, o.T + 10, fs, c.ink2);
      out.innerHTML = 'A sensitivity of <strong>' + eta + ' pT/√Hz</strong> means an uncertainty of ' + eta + ' pT after one second, a tenth of that after 100 s: random noise averages down as 1/√time. Real instruments also drift, and drift grows. ' + (lt <= 5 ? 'Here averaging stops helping after about <strong>' + duration(tb) + '</strong>, where the uncertainty is ' + p2(best) + ' pT.' : 'Here drift is so small that averaging still helps after a day.') + ' Sensitivity says how fast a sensor learns; stability says how long it can go on learning.' + NOTE + 'White noise plus a random-walk drift, added in quadrature. Both axes are logarithmic.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-qs1'] = function (figEl) { quiz(figEl, [
    ['What makes quantum systems good sensors?', 'They respond strongly and predictably to their surroundings', 'They are immune to disturbance', 'They are always very large', 'They need no calibration of any kind ever', 'Fragility is what is being used.'],
    ['Which transition suits a magnetometer?', 'One whose frequency changes steeply with field', 'One that ignores the field', 'Any transition equally', 'Only an optical one', 'A steep slope turns small fields into large shifts.'],
    ['Why does a caesium clock use a transition with a flat response to field?', 'So stray fields barely change the time', 'So it can measure fields', 'To save power', 'To make it louder', 'A clock should respond to nothing but time.'],
    ['Why is a superposition used while sensing?', 'Its phase turns with the energy gap', 'It is brighter', 'It never decays', 'It avoids measurement', 'A definite state gains no observable phase.'],
    ['Quantum projection noise comes from…', 'Each atom giving a random 0 or 1', 'Faulty electronics', 'Earthquakes', 'Rounding in the computer', 'It remains even with perfect detectors.'],
    ['To halve projection noise you need…', 'Four times as many atoms', 'Twice as many atoms', 'Half as many atoms', 'Eight times as many atoms', 'The noise falls as 1/√N.'],
    ['Projection noise vanishes when…', 'The atoms are all in a definite state', 'p is one half', 'There is one atom', 'The field is on', 'At p = 0 or 1 every atom gives the same answer.'],
    ['A sensitivity of 10 pT/√Hz gives, after 100 s of white-noise averaging…', '1 pT', '10 pT', '0.1 pT', '1000 pT', '10/√100 = 1.'],
    ['Why can’t a sensor average for ever?', 'Slow drifts eventually dominate', 'Atoms run out of numbers', 'Phase is always zero', 'Noise grows as time squared', 'Drift grows while random noise falls.'],
    ['Which of these is a quantum sensor?', 'A SQUID magnetometer', 'A mercury thermometer', 'A bathroom scale', 'A sundial', 'It uses interference of a superconducting current.']
  ]); };
})();
