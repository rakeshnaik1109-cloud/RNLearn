/* ==========================================================================
   RNLearn — Quantum Sensing | Diamond NV Centres, Part 8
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
  var SER_PART = 8;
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
  var ERAS = [{ name: 'The defect', color: '#d97706' }, { name: 'The sensor', color: '#2563eb' }, { name: 'Applications', color: '#0d9488' }];
  var EVENTS = [
    { year: '1997', icon: '💎', era: 0, sec: 3, title: 'One defect at a time', text: 'Jörg Wrachtrup’s group detects the magnetic resonance of single NV centres with light.' },
    { year: '2004', icon: '🔄', era: 0, sec: 3, title: 'Controlling one spin', text: 'Fedor Jelezko and colleagues drive coherent oscillations of a single electron spin at room temperature.' },
    { year: '2008', icon: '🧲', era: 1, sec: 4, title: 'Nanoscale magnetometry', text: 'Teams at Harvard and Stuttgart use single NV centres to measure magnetic fields.' },
    { year: '2010', icon: '🌡️', era: 1, sec: 6, title: 'A thermometer too', text: 'Victor Acosta and colleagues measure how the NV resonance shifts with temperature.' },
    { year: '2013', icon: '🔬', era: 2, sec: 7, title: 'A few cubic nanometres', text: 'Two groups detect nuclear spins in tiny volumes outside a diamond.' },
    { year: '2013', icon: '🦠', era: 2, sec: 6, title: 'Inside living cells', text: 'Georg Kucsko and colleagues measure temperature inside a living human cell with nanodiamonds.' },
    { year: '2013', icon: '🧭', era: 2, sec: 5, title: 'Magnetic bacteria', text: 'David Le Sage and colleagues image the magnetism of living bacteria with a diamond chip.' }
  ];
  FIG['fig-qs8-timeline'] = function (figEl) {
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
  function odmr(svg, ax, o, lines, wid, dep, col) { fplot(svg, ax, o, function (f) { var s = 1; lines.forEach(function (l) { var u = (f - l) / (wid / 2); s -= dep / (1 + u * u); }); return s; }, { stroke: col, 'stroke-width': 2.2 }, 1400); }

  /* Figure: ODMR */
  FIG['fig-qs8-odmr'] = function (figEl) { mk(figEl, function (q) {
    var B = 2, W0 = 4, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs8-b', 'Field along the NV axis', 0, 10, 0.1, B, 'mT', function (x) { B = x; draw(); }); sld(ctr, 'qs8-w', 'Width of each dip', 0.5, 15, 0.5, W0, 'MHz', function (x) { W0 = x; draw(); });
    var out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 250, [1, 1.8]), A = newSVG(w, q, pn.H, 'Energy levels of the NV centre and its glow against microwave frequency'), svg = A.svg, fs = A.fs, p = pn.P[0], x0 = p.x + 50, x1 = p.x + p.w - 60, mid = (x0 + x1) / 2, y0 = p.y + 200, yu = p.y + 78, dy = B * 4.6;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, stroke: c.ink, 'stroke-width': 2.5 }, svg); txt(svg, x1 + 8, y0 + 4, 'm = 0', { anchor: 'start', size: fs(10), fill: c.ink2 }); txt(svg, mid, y0 + 20, 'glows brightly', { size: fs(9.5), fill: RED });
      [[1, BLUE, 'm = +1'], [-1, TEAL, 'm = −1']].forEach(function (s, i) { var y = yu - s[0] * dy; el('line', { x1: x0, y1: y, x2: x1, y2: y, stroke: s[1], 'stroke-width': 2.5 }, svg); if (B > 1.2 || i === 0) txt(svg, x1 + 8, y + 4, B > 1.2 ? s[2] : 'm = ±1', { anchor: 'start', size: fs(10), fill: s[1] }); arrow(svg, mid + s[0] * 14, y0 - 4, mid + s[0] * 14, y + 4, s[1], 1.6, 7); }); txt(svg, mid - 26, (y0 + yu) / 2 + 12, '2.87 GHz', { anchor: 'end', size: fs(9.5), fill: c.muted });
      var o = ext(pn.P[1], { x0: 2570, x1: 3170, y0: 0.9, y1: 1.01, xl: 'microwave frequency (MHz)', yl: 'red glow (relative)', xt: niceTicks(2600, 3100, 5) }), ax = axes(svg, c, fs, ext(o, { yt: [[0.9, '0.90'], [0.95, '0.95'], [1, '1.00']] })), g = 28.025 * B; odmr(svg, ax, o, [2870 - g, 2870 + g], W0, 0.03, RED); txt(svg, ax.X(2870 - g), ax.Y(0.935), num(2870 - g, 0), { size: fs(9.5), fill: TEAL }); if (B > 1.2) txt(svg, ax.X(2870 + g), ax.Y(0.935), num(2870 + g, 0), { size: fs(9.5), fill: BLUE });
      out.innerHTML = 'Green light makes the defect glow red, a little more brightly in the state m = 0. Microwaves at the right frequency move the spin to m = ±1 and the glow dips. With <strong>' + num(B, 1) + ' mT</strong> along the axis the dips lie at <strong>' + num(2870 - g, 0) + '</strong> and <strong>' + num(2870 + g, 0) + ' MHz</strong>, <strong>' + num(2 * g, 0) + ' MHz</strong> apart: 56 MHz for every millitesla. ' + (2 * g < W0 ? 'Here the splitting is smaller than the width of the dips and cannot be seen directly.' : 'Read the gap and you have the field, with no calibration.') + ' Narrower dips show smaller fields.' + NOTE + 'Optically detected magnetic resonance; 3 % contrast. Strain and splitting by the nitrogen nucleus are left out.</span>';
    }
    live(draw);
  }); };

  /* Figure: four axes, a vector sensor */
  FIG['fig-qs8-vec'] = function (figEl) { mk(figEl, function (q) {
    var B = 3, th = 35, ph = 20, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs8-v', 'Field strength', 0.5, 6, 0.1, B, 'mT', function (x) { B = x; draw(); }); sld(ctr, 'qs8-t', 'Tilt from vertical', 0, 180, 5, th, '°', function (x) { th = x; draw(); }); sld(ctr, 'qs8-p', 'Direction around', 0, 360, 5, ph, '°', function (x) { ph = x; draw(); });
    var out = readout(q), s3 = Math.sqrt(3), AX = [[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]], CO = [RED, BLUE, GREEN, PURPLE];
    function draw() {
      var t = rad(th), f = rad(ph), n = [Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)], c = C(), pn = panes(q, 2, 250, [1, 1.8]), A = newSVG(w, q, pn.H, 'Four defect directions in diamond with the field, and the eight dips they give'), svg = A.svg, fs = A.fs, p = pn.P[0], cx = p.x + p.w / 2, cy = p.y + 118, pr = blochP(cx, cy, 82);
      AX.forEach(function (a, i) { var e = pr([a[0] / s3, a[1] / s3, a[2] / s3]); el('line', { x1: cx, y1: cy, x2: e[0], y2: e[1], stroke: CO[i], 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-opacity': 0.7 }, svg); dot(svg, e[0], e[1], 7, CO[i], c.surface); }); dot(svg, cx, cy, 6, c.ink2); vec(svg, pr, cx, cy, n.map(function (v) { return v * 1.15; }), AMBER, 3.4); txt(svg, cx, p.y + 230, 'orange arrow: the field', { size: fs(9.5), fill: c.muted });
      var o = ext(pn.P[1], { x0: 2690, x1: 3050, y0: 0.955, y1: 1.003, xl: 'microwave frequency (MHz)', yl: 'red glow (relative)', xt: niceTicks(2700, 3050, 4) }), ax = axes(svg, c, fs, ext(o, { yt: [[0.96, '0.96'], [0.98, '0.98'], [1, '1.00']] })), L = [], pj = AX.map(function (a) { return (a[0] * n[0] + a[1] * n[1] + a[2] * n[2]) / s3 * B; }); pj.forEach(function (v) { L.push(2870 - 28.025 * Math.abs(v), 2870 + 28.025 * Math.abs(v)); }); odmr(svg, ax, o, L, 4, 0.008, c.ink2);
      pj.forEach(function (v, i) { [-1, 1].forEach(function (s) { var x = ax.X(2870 + s * 28.025 * Math.abs(v)); el('line', { x1: x, y1: ax.Y(0.9595) - i * 4, x2: x, y2: ax.Y(0.9595) + 12 - i * 4, stroke: CO[i], 'stroke-width': 3 }, svg); }); }); var ss = 0; pj.forEach(function (v) { ss += v * v; });
      out.innerHTML = 'In diamond, NV centres point along four directions, the four bonds of a carbon atom. Each feels only the part of the field along its own axis, so a crowd of them gives up to four pairs of dips. Here the four projections are ' + pj.map(function (v, i) { return '<strong style="color:' + CO[i] + '">' + num(Math.abs(v), 2) + '</strong>'; }).join(', ') + ' mT. From these the full strength follows: √(¾ × the sum of their squares) = <strong>' + num(Math.sqrt(0.75 * ss), 2) + ' mT</strong>, and the direction too, apart from the symmetry of the crystal. One small chip is a complete three-axis compass.' + NOTE + 'Small-field approximation: only the field along each axis is counted.</span>';
    }
    live(draw);
  }); };

  /* Figure: temperature and field together */
  FIG['fig-qs8-temp'] = function (figEl) { mk(figEl, function (q) {
    var dT = 20, B = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs8-k', 'Warming above 25 °C', -20, 100, 5, dT, '°C', function (x) { dT = x; draw(); }); sld(ctr, 'qs8-f', 'Field along the axis', 0, 1.5, 0.05, B, 'mT', function (x) { B = x; draw(); });
    var out = readout(q);
    function draw() {
      var D = 2870 - 0.0742 * dT, g = 28.025 * B, c = C(), A = newSVG(w, q, 240, 'NV spectrum before and after a change in temperature'), svg = A.svg, fs = A.fs, o = wide({ L: 58, R: A.W - 14, T: 14, B: 196, x0: 2820, x1: 2920, y0: 0.95, y1: 1.005, xl: 'microwave frequency (MHz)', yl: 'red glow (relative)', xt: niceTicks(2820, 2920, 5) }, A.W), ax = axes(svg, c, fs, ext(o, { yt: [[0.96, '0.96'], [0.98, '0.98'], [1, '1.00']] }));
      odmr(svg, ax, o, [2870 - g, 2870 + g], 1.5, 0.03, c.faint); odmr(svg, ax, o, [D - g, D + g], 1.5, 0.03, RED); vline(svg, ax, o, 2870, c.faint); vline(svg, ax, o, D, RED); vleg(svg, [[RED, 'now'], [c.faint, 'at 25 °C']], o.L + 10, o.B - 30, fs, c.ink2);
      out.innerHTML = 'Warmth and magnetism leave different marks. A field pushes the two dips <strong>apart</strong>; warming the diamond stretches the crystal and slides both <strong>the same way</strong>, by −74 kHz per degree. Here the centre has moved by <strong>' + num(D - 2870, 2) + ' MHz</strong>, so the diamond is ' + (dT === 0 ? 'at 25 °C' : Math.abs(dT) + ' °C ' + (dT > 0 ? 'warmer' : 'cooler')) + ', while the gap of ' + num(2 * g, 1) + ' MHz still gives the field. Average the two dips for temperature and subtract them for the field. The same trick guards a magnetometer against drifts in temperature.' + NOTE + 'Shift taken as linear, −74.2 kHz/K, which holds near room temperature.</span>';
    }
    live(draw);
  }); };

  /* Figure: nanoscale NMR */
  FIG['fig-qs8-nmr'] = function (figEl) { mk(figEl, function (q) {
    var d = 8, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs8-d', 'Depth of the NV below the surface', 2, 50, 1, d, 'nm', function (x) { d = x; draw(); });
    var out = readout(q), rho = 6e28, K = 1e-7 * 1.0546e-34 * 2.6752e8; function Br(d) { return Math.sqrt(rho * K * K * 5 * Math.PI / (96 * Math.pow(d * 1e-9, 3))) * 1e9; }
    function draw() {
      var N = rho * Math.pow(d * 1e-9, 3), pol = 2.6752e8 * 1.0546e-34 * 0.05 / (2 * 1.38e-23 * 298), c = C(), pn = panes(q, 2, 250, [1, 1.5]), A = newSVG(w, q, pn.H, 'A shallow NV centre sensing protons above the diamond, and their field against depth'), svg = A.svg, fs = A.fs, p = pn.P[0], cx = p.x + p.w / 2, ys = p.y + 112, sc = 2.1, r = warm(6), i, L = p.x + 14, R = p.x + p.w - 14;
      el('rect', { x: L, y: ys, width: R - L, height: 118, fill: BLUE, 'fill-opacity': 0.1, stroke: c.border }, svg); el('rect', { x: L, y: p.y + 14, width: R - L, height: 98, fill: AMBER, 'fill-opacity': 0.12 }, svg); for (i = 0; i < 110; i++) { var px = L + (R - L) * r(), py = p.y + 16 + 94 * r(), rr = Math.sqrt((px - cx) * (px - cx) + Math.pow(py - ys - d * sc, 2)), inn = rr < 2.1 * d * sc; dot(svg, px, py, inn ? 2.6 : 1.7, inn ? RED : c.faint); } dot(svg, cx, ys + d * sc, 6, PURPLE, c.surface); txt(svg, cx + 11, ys + d * sc + 4, 'NV', { anchor: 'start', size: fs(10), fill: PURPLE, weight: 600 }); txt(svg, L + 6, ys + 112, 'diamond', { anchor: 'start', size: fs(9.5), fill: c.ink2 }); txt(svg, L + 6, p.y + 27, 'sample', { anchor: 'start', size: fs(9.5), fill: c.ink2 });
      var o = ext(pn.P[1], { x0: 0.301, x1: 1.699, y0: 1, y1: 4, xl: 'depth (nm)', yl: 'field at the NV (nT)', xt: [[0.301, '2'], [0.699, '5'], [1, '10'], [1.301, '20'], [1.699, '50']], yt: [[1, '10'], [2, '100'], [3, '1000'], [4, '10⁴']] }), ax = plotAxes(svg, c, fs, o); fplot(svg, ax, o, function (x) { return Math.log10(Br(Math.pow(10, x))); }, { stroke: PURPLE, 'stroke-width': 2.4 }); dot(svg, ax.X(Math.log10(d)), ax.Y(Math.log10(Br(d))), 5.5, RED, c.surface);
      out.innerHTML = 'Hydrogen nuclei in a sample resting on the diamond make a fluctuating field at the NV. At a depth of <strong>' + d + ' nm</strong> it is about <strong>' + p2(Br(d)) + ' nT</strong>, falling as depth<sup>−3/2</sup>, and it comes mostly from a volume about as wide as the depth, holding some <strong>' + (N > 1e4 ? sci(N, 1) : p2(N)) + '</strong> protons. A hospital scanner relies on the slight lining-up of spins by its magnet; at 50 mT that would add up here to only ' + (N * pol < 0.01 ? sci(N * pol, 1) : p2(N * pol)) + ' protons. But random fluctuations leave an imbalance of about √N = <strong>' + p2(Math.sqrt(N)) + '</strong> protons, and that is what the NV detects. At this scale chance beats alignment.' + NOTE + 'Proton density 6 × 10²⁸ m⁻³, (100) diamond surface. Drawing not to scale; red: protons that matter most.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-qs8'] = function (figEl) { quiz(figEl, [
    ['An NV centre is…', 'A nitrogen atom next to a missing carbon atom in diamond', 'A nickel atom in vanadium', 'A crack in a crystal', 'A type of laser', 'Nitrogen plus vacancy.'],
    ['How is the spin state of an NV centre read?', 'By how brightly it glows red', 'By its weight', 'By its sound', 'By its electric charge', 'The m = 0 state is brighter.'],
    ['In zero field the resonance lies near…', '2.87 GHz', '9.19 GHz', '50 Hz', '430 THz', 'The zero-field splitting.'],
    ['A field along the axis splits the two dips by…', '56 MHz per millitesla', '2.87 GHz per millitesla', '56 Hz per tesla', 'Nothing', 'Twice 28 MHz per mT.'],
    ['Why can a collection of NV centres measure direction?', 'They point along four different crystal directions', 'They rotate', 'They are magnetised', 'They are all alike', 'Each senses its own projection.'],
    ['Warming the diamond…', 'Shifts both dips the same way', 'Pushes the dips apart', 'Removes the dips', 'Has no effect', 'About −74 kHz per degree.'],
    ['Why do NV centres suit living cells?', 'They work at room temperature and diamond is not toxic', 'They need liquid helium', 'They are radioactive', 'They are larger than cells', 'Nanodiamonds can be placed inside cells.'],
    ['Why bring the NV close to the surface?', 'The sample’s field falls steeply with distance', 'It is warmer there', 'Light cannot get in', 'It makes diamond harder', 'As depth to the power −3/2.'],
    ['What is the main drawback of very shallow NV centres?', 'Noise from the surface shortens their coherence', 'They are too bright', 'They melt', 'They lose their nitrogen', 'Surface spins and charges disturb them.'],
    ['A nanoscale sample’s nuclear signal comes mainly from…', 'Random √N imbalances', 'Alignment by a strong magnet', 'Radioactivity', 'Electric currents', 'Statistical polarisation wins for small N.']
  ]); };
})();
